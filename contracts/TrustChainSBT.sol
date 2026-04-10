// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title TrustChainSBT
 * @notice ERC-721 Soulbound Token (non-transferable) representing a verified credential.
 * @dev Stores IPFS metadata CID AND the SHA-256 hash of the original credential document.
 *      Tamper detection: if the document is altered, its hash differs from the on-chain record.
 */
contract TrustChainSBT is ERC721, AccessControl {
    uint256 private _tokenIdTracker;

    // Roles
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    bytes32 public constant ADMIN_ROLE  = keccak256("ADMIN_ROLE");

    // Full credential data structure
    struct Credential {
        string  ipfsCID;          // IPFS metadata CID (pinned via Pinata)
        string  documentHash;     // SHA-256 hex hash of the original document file (tamper-proof seal)
        string  studentName;      // Recipient name
        string  courseName;       // Course / achievement name
        string  grade;            // Grade / score
        string  credentialType;   // e.g. "Certification", "Achievement"
        address issuer;           // Issuer wallet address
        uint256 issuedAt;         // Block timestamp
        bool    revoked;          // Revocation flag
    }

    // tokenId => Credential
    mapping(uint256 => Credential) public credentials;

    // documentHash => tokenId (for fast tamper-check lookups)
    mapping(string => uint256) public hashToTokenId;

    // wallet => list of tokenIds
    mapping(address => uint256[]) private _walletTokens;

    // Revocation voting
    struct RevocationProposal {
        uint256 tokenId;
        uint256 approvals;
        uint256 deadline;
        bool    executed;
        mapping(address => bool) voted;
    }
    mapping(uint256 => RevocationProposal) public revocationProposals;
    uint256 public constant QUORUM        = 1;
    uint256 public constant VOTING_PERIOD = 3 days;

    // Events
    event CredentialIssued(
        uint256 indexed tokenId,
        address indexed to,
        string  ipfsCID,
        string  documentHash,
        string  courseName
    );
    event CredentialRevoked(uint256 indexed tokenId);
    event RevocationVoted(uint256 indexed tokenId, address indexed voter, bool approve);

    // ──────────────────────────────────────────────────────────────
    constructor() ERC721("TrustChain Credential", "TCC") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE,         msg.sender);
        _grantRole(ISSUER_ROLE,        msg.sender);
    }

    // ─── Issuer Management ────────────────────────────────────────
    function grantIssuer(address account) external onlyRole(ADMIN_ROLE) {
        grantRole(ISSUER_ROLE, account);
    }
    function revokeIssuer(address account) external onlyRole(ADMIN_ROLE) {
        revokeRole(ISSUER_ROLE, account);
    }

    // ─── Mint / Issue ─────────────────────────────────────────────
    /**
     * @notice Issue a new soulbound credential.
     * @param to             Recipient wallet address.
     * @param ipfsCID        IPFS CID of the JSON metadata file.
     * @param documentHash   SHA-256 hex hash of the original credential document/PDF.
     * @param studentName    Recipient's name.
     * @param courseName     Course or achievement name.
     * @param grade          Grade / level / score.
     * @param credentialType Category string (e.g. "Certification").
     */
    function issueCredential(
        address to,
        string memory ipfsCID,
        string memory documentHash,
        string memory studentName,
        string memory courseName,
        string memory grade,
        string memory credentialType
    ) external onlyRole(ISSUER_ROLE) returns (uint256) {
        require(bytes(documentHash).length > 0, "TCC: documentHash required");
        require(hashToTokenId[documentHash] == 0, "TCC: document already certified");

        _tokenIdTracker += 1;
        uint256 tokenId = _tokenIdTracker;
        _safeMint(to, tokenId);

        credentials[tokenId] = Credential({
            ipfsCID:        ipfsCID,
            documentHash:   documentHash,
            studentName:    studentName,
            courseName:     courseName,
            grade:          grade,
            credentialType: credentialType,
            issuer:         msg.sender,
            issuedAt:       block.timestamp,
            revoked:        false
        });

        hashToTokenId[documentHash] = tokenId;
        _walletTokens[to].push(tokenId);

        emit CredentialIssued(tokenId, to, ipfsCID, documentHash, courseName);
        return tokenId;
    }

    // ─── Read / Verify ────────────────────────────────────────────
    /// @notice Check if a SHA-256 document hash corresponds to a valid, non-revoked credential.
    function verifyDocumentHash(string memory documentHash) external view returns (
        bool isValid,
        uint256 tokenId,
        string memory courseName,
        string memory studentName,
        string memory grade,
        address issuer,
        uint256 issuedAt
    ) {
        tokenId = hashToTokenId[documentHash];
        if (tokenId == 0) return (false, 0, "", "", "", address(0), 0);
        Credential storage c = credentials[tokenId];
        isValid    = !c.revoked;
        courseName = c.courseName;
        studentName = c.studentName;
        grade      = c.grade;
        issuer     = c.issuer;
        issuedAt   = c.issuedAt;
    }

    /// @notice Get all tokenIds owned by a wallet.
    function getTokensByOwner(address owner) external view returns (uint256[] memory) {
        return _walletTokens[owner];
    }

    /// @notice Get full credential data for a token.
    function getCredential(uint256 tokenId) external view returns (Credential memory) {
        require(_ownerOf(tokenId) != address(0), "TCC: token does not exist");
        return credentials[tokenId];
    }

    // ─── Revocation ───────────────────────────────────────────────
    function proposeRevocation(uint256 tokenId) external onlyRole(ISSUER_ROLE) {
        require(_ownerOf(tokenId) != address(0), "TCC: token does not exist");
        RevocationProposal storage p = revocationProposals[tokenId];
        require(!p.executed, "TCC: already executed");
        require(p.deadline == 0, "TCC: proposal active");
        p.tokenId  = tokenId;
        p.deadline = block.timestamp + VOTING_PERIOD;
    }

    function voteRevocation(uint256 tokenId, bool approve) external onlyRole(ISSUER_ROLE) {
        RevocationProposal storage p = revocationProposals[tokenId];
        require(p.deadline != 0,                    "TCC: no active proposal");
        require(block.timestamp <= p.deadline,      "TCC: voting ended");
        require(!p.voted[msg.sender],               "TCC: already voted");
        p.voted[msg.sender] = true;
        if (approve) { p.approvals += 1; }
        emit RevocationVoted(tokenId, msg.sender, approve);
        if (p.approvals >= QUORUM) {
            credentials[tokenId].revoked = true;
            p.executed = true;
            emit CredentialRevoked(tokenId);
        }
    }

    // ─── Soulbound Overrides ──────────────────────────────────────
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        require(from == address(0), "SBT: transfer disabled");
        return super._update(to, tokenId, auth);
    }

    function approve(address, uint256) public pure override { revert("SBT: approve disabled"); }
    function setApprovalForAll(address, bool) public pure override { revert("SBT: setApprovalForAll disabled"); }
    function transferFrom(address, address, uint256) public pure override { revert("SBT: transfer disabled"); }
    function safeTransferFrom(address, address, uint256) public pure override { revert("SBT: safeTransfer disabled"); }
    function safeTransferFrom(address, address, uint256, bytes memory) public pure override { revert("SBT: safeTransfer disabled"); }

    // Required by Solidity for multiple inheritance
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
