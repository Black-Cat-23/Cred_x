// backend/routes/api.js
const express  = require('express');
const multer   = require('multer');
const crypto   = require('crypto');
const { PDFDocument } = require('pdf-lib');
const pdf      = require('pdf-parse');
const router   = express.Router();
const trustEngine = require('../ai/trustEngine');
const { uploadMetadataToIPFS, uploadFileToIPFS } = require('../services/ipfsService');
const { mintCredential, verifyByHash, getCredentialsByWallet } = require('../services/blockchainService');

// Multer: in-memory storage for file uploads (max 10 MB)
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// ── Utility ───────────────────────────────────────────────────────────────────
const sha256Hex = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');

// ── Routes ────────────────────────────────────────────────────────────────────

/**
 * POST /api/issue-certificate
 * Accepts multipart/form-data with an optional certificate file.
 * Steps:
 *   1. Compute SHA-256 of the uploaded file.
 *   2. Pin file (or metadata JSON) to IPFS via Pinata.
 *   3. Pin JSON metadata to IPFS.
 *   4. Mint SBT on-chain (or in-memory for demo).
 */
router.post('/issue-certificate', upload.single('certificateFile'), async (req, res) => {
  try {
    const { name, wallet, course, grade, date, credentialType } = req.body;

    if (!name || !wallet || !course) {
      return res.status(400).json({ success: false, error: 'name, wallet, and course are required.' });
    }

    let documentHash;
    let fileCID = null;
    let processedBuffer = null;

    // 1. Hash + Process PDF if provided
    if (req.file) {
      documentHash = sha256Hex(req.file.buffer);
      processedBuffer = req.file.buffer;

      // Embed Metadata if it's a PDF
      if (req.file.mimetype === 'application/pdf') {
        try {
          const pdfDoc = await PDFDocument.load(req.file.buffer);
          const metadata = {
            proof: documentHash,
            wallet: wallet,
            name: name,
            course: course,
            v: "1.0"
          };
          pdfDoc.setSubject(JSON.stringify(metadata));
          pdfDoc.setProducer('TrustChainX Cryptographic Authority');
          processedBuffer = Buffer.from(await pdfDoc.save());
          console.log(`[API] Embedded proof in PDF subject for ${name}`);
        } catch (embedError) {
          console.warn('[API] Could not embed metadata, continuing with original buffer:', embedError);
        }
      }

      fileCID = await uploadFileToIPFS(processedBuffer, req.file.originalname || 'credential.pdf');
      console.log(`[API] Document SHA-256: ${documentHash}`);
    } else {
      const deterministicInput = `${name}|${wallet}|${course}|${grade}|${date}`;
      documentHash = sha256Hex(Buffer.from(deterministicInput));
    }

    // 2. Build + pin JSON metadata to IPFS
    const metadata = {
      name:          `TrustChainX Certificate – ${course}`,
      description:   `Soulbound credential issued to ${name} for completion of "${course}"`,
      studentName:   name,
      walletAddress: wallet,
      courseName:    course,
      grade:         grade || 'N/A',
      credentialType: credentialType || 'Certification',
      issueDate:     date || new Date().toISOString(),
      documentHash,
      documentCID:   fileCID || null,
      issuer:        'TrustChainX Authority',
      standard:      'ERC-721 Soulbound Token',
    };

    const metadataCID = await uploadMetadataToIPFS(metadata, `Cert-${name}-${course}`);

    // 3. Mint on-chain
    const { txHash, tokenId } = await mintCredential({
      to:             wallet,
      ipfsCID:        metadataCID,
      documentHash,
      studentName:    name,
      courseName:     course,
      grade:          grade || 'N/A',
      credentialType: credentialType || 'Certification',
    });

    res.json({
      success: true,
      tokenId,
      txHash,
      ipfsCID:      metadataCID,
      documentHash,
      fileCID,
      ipfsGatewayURL: `https://gateway.pinata.cloud/ipfs/${metadataCID}`,
      message: 'Credential minted with embedded cryptographic proof.',
    });
  } catch (err) {
    console.error('[API /issue-certificate] Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/verify-document
 * Accepts multipart/form-data with a file.
 * Computes the SHA-256 of the uploaded file and checks the blockchain.
 * CORE TAMPER DETECTION ENDPOINT.
 */
router.post('/verify-document', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded.' });
    }

    const hash = sha256Hex(req.file.buffer);
    let embeddedInfo = null;

    // Try to extract embedded proof if it's a PDF
    if (req.file.mimetype === 'application/pdf') {
      try {
        const pdfDoc = await PDFDocument.load(req.file.buffer);
        const subject = pdfDoc.getSubject();
        if (subject && subject.startsWith('{')) {
          embeddedInfo = JSON.parse(subject);
          console.log(`[API] Resolved identity mapping via embedded proof: ${embeddedInfo.name}`);
        }
      } catch (e) {
        console.warn('[API] Could not extract embedded metadata');
      }
    }

    const result = await verifyByHash(hash);

    if (!result) {
      return res.json({
        authentic:    false,
        documentHash: hash,
        verdict:      'FORGED_OR_UNKNOWN',
        embeddedInfo,
        message:      'Hash not found on-chain. This document is either tampered or unregistered.',
      });
    }

    res.json({
      authentic:    true,
      documentHash: hash,
      verdict:      'AUTHENTIC',
      tokenId:      result.tokenId,
      studentName:  result.studentName,
      courseName:   result.courseName,
      grade:        result.grade,
      issuer:       result.issuer,
      issuedAt:     result.issuedAt ? new Date(result.issuedAt * 1000).toISOString() : null,
      embeddedInfo,
      message:      `Cryptographic integrity confirmed. Resolved identity: ${result.studentName}.`,
    });
  } catch (err) {
    console.error('[API /verify-document] Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/verify-hash
 * Body: { documentHash: "sha256hexstring" }
 * Verify a pre-computed hash against the blockchain. Useful when browser already computed it.
 */
router.post('/verify-hash', async (req, res) => {
  try {
    const { documentHash } = req.body;
    if (!documentHash || documentHash.length !== 64) {
      return res.status(400).json({ success: false, error: 'Invalid documentHash (must be 64-char hex).' });
    }

    const result = await verifyByHash(documentHash);

    if (!result) {
      return res.json({
        authentic:    false,
        documentHash,
        verdict:      'FORGED_OR_UNKNOWN',
        message:      'Hash not found on blockchain. Document may be tampered or unregistered.',
      });
    }

    res.json({
      authentic:   true,
      documentHash,
      verdict:     'AUTHENTIC',
      tokenId:     result.tokenId,
      studentName: result.studentName,
      courseName:  result.courseName,
      grade:       result.grade,
      issuer:      result.issuer,
      issuedAt:    result.issuedAt ? new Date(result.issuedAt * 1000).toISOString() : null,
      message:     'Document hash matches on-chain record. Credential is AUTHENTIC.',
    });
  } catch (err) {
    console.error('[API /verify-hash] Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/certificates/:wallet
 * Fetch all credentials linked to a wallet address + AI trust analysis.
 */
router.get('/certificates/:wallet', async (req, res) => {
  try {
    const { wallet } = req.params;
    const certs      = await getCredentialsByWallet(wallet);
    const analysis   = trustEngine.calculateScore(certs, wallet);

    res.json({ wallet, certificates: certs, analysis });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/verify/:wallet
 * Quick check — returns trust score verdict for a wallet.
 */
router.get('/verify/:wallet', async (req, res) => {
  try {
    const { wallet } = req.params;
    const certs      = await getCredentialsByWallet(wallet);
    const analysis   = trustEngine.calculateScore(certs, wallet);

    res.json({
      wallet,
      isVerified:       certs.length > 0,
      trustScore:       analysis.score,
      verdict:          analysis.verdict,
      breakdown:        analysis.breakdown,
      flags:            analysis.flags,
      certificateCount: certs.length,
      lastVerified:     new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
