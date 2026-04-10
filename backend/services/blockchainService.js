// backend/services/blockchainService.js
const { ethers } = require('ethers');
require('dotenv').config();

const RPC_URL        = process.env.RPC_URL        || 'https://rpc-amoy.polygon.technology';
const PRIVATE_KEY    = process.env.PRIVATE_KEY;
const CONTRACT_ADDR  = process.env.CONTRACT_ADDRESS;

// Minimal ABI matching the upgraded TrustChainSBT.sol
const ABI = [
  // Issue
  'function issueCredential(address to, string ipfsCID, string documentHash, string studentName, string courseName, string grade, string credentialType) external returns (uint256)',
  // Verify by hash
  'function verifyDocumentHash(string documentHash) external view returns (bool isValid, uint256 tokenId, string courseName, string studentName, string grade, address issuer, uint256 issuedAt)',
  // Fetch tokens by owner
  'function getTokensByOwner(address owner) external view returns (uint256[])',
  // Fetch single credential
  'function getCredential(uint256 tokenId) external view returns (tuple(string ipfsCID, string documentHash, string studentName, string courseName, string grade, string credentialType, address issuer, uint256 issuedAt, bool revoked))',
];

/** @returns {ethers.Contract | null} */
const getContract = () => {
  if (!PRIVATE_KEY || !CONTRACT_ADDR) {
    console.warn('[BC] Missing PRIVATE_KEY or CONTRACT_ADDRESS – running in read-only fallback mode.');
    return null;
  }
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet   = new ethers.Wallet(PRIVATE_KEY, provider);
  return new ethers.Contract(CONTRACT_ADDR, ABI, wallet);
};

/** In-memory credential store for demo/fallback (matches real data shape exactly) */
const _inMemoryStore = [];
let   _idCounter = 1;

/**
 * Mint a soulbound credential on-chain (or add to in-memory store if no keys).
 */
const mintCredential = async ({ to, ipfsCID, documentHash, studentName, courseName, grade, credentialType }) => {
  const contract = getContract();

  if (!contract) {
    // Simulation mode: store locally so verifyHash still works in the same session
    const tokenId = _idCounter++;
    _inMemoryStore.push({ tokenId, owner: to, ipfsCID, documentHash, studentName, courseName, grade, credentialType, issuer: '0xSimulatedIssuer', issuedAt: Math.floor(Date.now() / 1000), revoked: false });
    const fakeTx = `0x${Buffer.from(`sim-tx-${tokenId}-${Date.now()}`).toString('hex').slice(0, 64)}`;
    console.log(`[BC] ⚠ Simulation mint – tokenId ${tokenId}  txHash ${fakeTx}`);
    return { txHash: fakeTx, tokenId };
  }

  const tx      = await contract.issueCredential(to, ipfsCID, documentHash, studentName, courseName, grade, credentialType);
  const receipt = await tx.wait();
  // Parse CredentialIssued event to get tokenId
  const event   = receipt.logs.map(l => { try { return contract.interface.parseLog(l); } catch { return null; } }).find(e => e?.name === 'CredentialIssued');
  const tokenId = event ? Number(event.args.tokenId) : null;
  console.log(`[BC] ✓ Minted on-chain – tokenId ${tokenId}  txHash ${receipt.hash}`);
  return { txHash: receipt.hash, tokenId };
};

/**
 * Verify a document by its SHA-256 hash.
 * Returns null if not found; returns credential data if found.
 */
const verifyByHash = async (documentHash) => {
  const contract = getContract();

  if (!contract) {
    const found = _inMemoryStore.find(c => c.documentHash === documentHash);
    if (!found || found.revoked) return null;
    return { isValid: true, ...found };
  }

  const result = await contract.verifyDocumentHash(documentHash);
  if (!result.isValid) return null;
  return {
    isValid:     true,
    tokenId:     Number(result.tokenId),
    courseName:  result.courseName,
    studentName: result.studentName,
    grade:       result.grade,
    issuer:      result.issuer,
    issuedAt:    Number(result.issuedAt)
  };
};

/**
 * Fetch all credentials for a wallet address.
 */
const getCredentialsByWallet = async (ownerAddress) => {
  const contract = getContract();

  if (!contract) {
    return _inMemoryStore.filter(c => c.owner?.toLowerCase() === ownerAddress.toLowerCase() && !c.revoked);
  }

  const tokenIds = await contract.getTokensByOwner(ownerAddress);
  const creds = await Promise.all(tokenIds.map(async (id) => {
    const c = await contract.getCredential(id);
    return {
      tokenId:        Number(id),
      ipfsCID:        c.ipfsCID,
      documentHash:   c.documentHash,
      studentName:    c.studentName,
      courseName:     c.courseName,
      grade:          c.grade,
      credentialType: c.credentialType,
      issuer:         c.issuer,
      issuedAt:       Number(c.issuedAt),
      revoked:        c.revoked
    };
  }));
  return creds.filter(c => !c.revoked);
};

module.exports = { mintCredential, verifyByHash, getCredentialsByWallet };
