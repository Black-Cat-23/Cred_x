// backend/services/ipfsService.js
const axios = require('axios');
const FormData = require('form-data');
require('dotenv').config();

const PINATA_API_KEY    = process.env.PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;

const pinataHeaders = () => ({
  'pinata_api_key':        PINATA_API_KEY,
  'pinata_secret_api_key': PINATA_SECRET_KEY
});

/**
 * Upload JSON metadata object to IPFS via Pinata.
 * @param {Object} metadata  Plain JS object to pin.
 * @param {string} name      Human‑readable pin name.
 * @returns {Promise<string>} IPFS CID
 */
const uploadMetadataToIPFS = async (metadata, name = 'TrustChainX-Credential') => {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
    console.warn('[IPFS] No Pinata keys – using deterministic fallback CID.');
    return `Qm_fallback_${Buffer.from(JSON.stringify(metadata)).toString('hex').slice(0, 24)}`;
  }

  const response = await axios.post(
    'https://api.pinata.cloud/pinning/pinJSONToIPFS',
    {
      pinataContent:  metadata,
      pinataMetadata: { name }
    },
    { headers: { 'Content-Type': 'application/json', ...pinataHeaders() } }
  );

  const cid = response.data.IpfsHash;
  console.log(`[IPFS] Metadata pinned ✓  CID: ${cid}`);
  return cid;
};

/**
 * Upload a raw file buffer to IPFS via Pinata.
 * @param {Buffer} buffer     Raw file data.
 * @param {string} filename   Original filename (for pinata metadata).
 * @returns {Promise<string>} IPFS CID
 */
const uploadFileToIPFS = async (buffer, filename = 'credential-document') => {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
    console.warn('[IPFS] No Pinata keys – returning fallback file CID.');
    return `Qm_file_fallback_${Date.now()}`;
  }

  const form = new FormData();
  form.append('file', buffer, { filename });
  form.append('pinataMetadata', JSON.stringify({ name: filename }));

  const response = await axios.post(
    'https://api.pinata.cloud/pinning/pinFileToIPFS',
    form,
    { headers: { ...form.getHeaders(), ...pinataHeaders() } }
  );

  const cid = response.data.IpfsHash;
  console.log(`[IPFS] File pinned ✓  CID: ${cid}`);
  return cid;
};

module.exports = { uploadMetadataToIPFS, uploadFileToIPFS };
