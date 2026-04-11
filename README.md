# CredX: Elite Credential Integrity Protocol

CredX is a production-grade Web3 platform designed to eliminate credential fraud via **Smart Cryptographic Proofs** and **Soulbound Tokens (SBTs)**. Built for high-stakes enterprise environments, it combines on-chain auditability with seamless, automated identity resolution.

LIVE DEPLOYED WEBSITE - https://credx-frontend.onrender.com

---

## 🏗️ Technical Innovation: The Smart Credential
Unlike traditional dApps that require manual wallet searching, TrustChainX implements **Embedded Proofs**.
- **Metadata Injection**: Using `pdf-lib`, we embed cryptographic signatures directly into PDF metadata.
- **Instant Audit**: The system resolves identity *instantly* upon file upload, before performing a deep on-chain consistency check.
- **Tamper Immunity**: SHA-256 local binary analysis detects even single-pixel alterations.

---

## 🚀 Running the Protocol

### 1. Backend Core
1. Navigate to `backend/`.
2. Install dependencies: `npm install`.
3. (Optional) Configure `.env` with `PINATA_API_KEY`, `PINATA_SECRET_KEY`, and `PRIVATE_KEY`.
4. Start the engine: `node server.js`.

### 2. Stealth Frontend
1. Navigate to `frontend/`.
2. Install dependencies: `npm install`.
3. Launch the terminal: `npm run dev`.

---

## 🔄 The Protocol Workflow

1.  **Issue (Authority Port)**: Anchor an asset. The system hashes the file, embeds the proof, pins it to IPFS, and mints an SBT on Polygon.
2.  **Audit (Identity Audit)**: Drop a "Smart PDF". The system instantly resolves the name and wallet from the file metadata and confirms integrity via the blockchain ledger.
3.  **Trace (Trust Profile)**: Search any wallet index to generate a high-density "Intelligence Report" on their trust standing and career history.

---

## 🛠️ Technology Stack
- **Web3**: Solidity, SBTs (ERC-721), Polygon Amoy, Ethers.js v6.
- **Storage**: Pinata / IPFS (Immutable Data Lattice).
- **Core**: Node.js, Express, React, Tailwind CSS (Stealth Design).
- **Cryptography**: SHA-256, `pdf-lib` (Metadata Engineering), `pdf-parse`.

---
Built for the Global Hackathon. Empowering Truth in a Decentralized World. 🌐🛡️
