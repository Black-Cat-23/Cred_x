/**
 * AI Trust Scoring Engine v2
 * Produces a detailed score breakdown per trust dimension — no static data.
 */

const KNOWN_ISSUERS = {
  'VeriCertX Academy':    95,
  'Polygon Labs':         98,
  'MIT OpenCourseWare':   99,
  'Coursera':             88,
  'Udacity':              82,
  'HackTheChain':         90,
  'TrustChainX Authority':97,
};

class TrustEngine {
  /**
   * Calculate a full, multi-dimensional trust analysis for a wallet's credentials.
   * @param {Array}  credentials  List of credential objects from the blockchain.
   * @param {string} walletAddress
   * @returns {Object} Full analysis with score, verdict, breakdown, and flags.
   */
  calculateScore(credentials, walletAddress) {
    if (!credentials || credentials.length === 0) {
      return {
        score: 0,
        verdict: 'NEW_IDENTITY',
        breakdown: {
          issuerReputation:     { score: 0, weight: 0.25, label: 'Issuer Reputation' },
          hashIntegrity:        { score: 0, weight: 0.30, label: 'On-Chain Hash Integrity' },
          temporalConsistency:  { score: 0, weight: 0.15, label: 'Temporal Consistency' },
          credentialDiversity:  { score: 0, weight: 0.15, label: 'Credential Diversity' },
          sybilResistance:      { score: 0, weight: 0.15, label: 'Sybil Resistance' },
        },
        flags: ['NO_CREDENTIALS_ON_CHAIN'],
        credentialCount: 0,
        analysedAt: new Date().toISOString(),
      };
    }

    const flags = [];
    const now   = Date.now();

    // ── 1. Issuer Reputation (30%) ───────────────────────────────
    const issuerScores = credentials.map(c => {
      const repKey = Object.keys(KNOWN_ISSUERS).find(k =>
        (c.courseName || '').toLowerCase().includes(k.toLowerCase()) ||
        (c.issuer     || '').toLowerCase().includes(k.toLowerCase())
      );
      return repKey ? KNOWN_ISSUERS[repKey] : 60; // Unknown issuers get 60 (neutral)
    });
    const avgIssuerRep = issuerScores.reduce((a, b) => a + b, 0) / issuerScores.length;

    // ── 2. Hash Integrity (35%) ──────────────────────────────────
    // All credentials that came from the blockchain already have a verified hash.
    // A credential without a documentHash is suspicious.
    const withHash    = credentials.filter(c => c.documentHash && c.documentHash.length === 64).length;
    const hashScore   = Math.round((withHash / credentials.length) * 100);
    if (hashScore < 100) {
      flags.push('SOME_CREDENTIALS_LACK_HASH_VERIFICATION');
    }

    // ── 3. Temporal Consistency (20%) ────────────────────────────
    const timestamps   = credentials
      .map(c => c.issuedAt ? (typeof c.issuedAt === 'string' ? new Date(c.issuedAt).getTime() : c.issuedAt * 1000) : 0)
      .filter(t => t > 0)
      .sort((a, b) => a - b);

    let temporalScore = 85; // Default good
    if (timestamps.length > 1) {
      const minGap        = timestamps[1] - timestamps[0]; // gap between first two certs
      const futureDates   = timestamps.filter(t => t > now + 86400000); // > 1 day in future
      if (futureDates.length > 0) {
        temporalScore -= 40;
        flags.push('FUTURE_DATED_CREDENTIALS_DETECTED');
      }
      if (credentials.length > 5 && minGap < 3600000) { // 5+ certs in under 1 hour gap
        temporalScore -= 30;
        flags.push('SUSPICIOUS_RAPID_ISSUANCE');
      }
    }
    temporalScore = Math.max(0, Math.min(100, temporalScore));

    // ── 4. Credential Diversity (15%) ────────────────────────────
    const types         = new Set(credentials.map(c => c.credentialType || 'Unknown'));
    const issuers       = new Set(credentials.map(c => c.issuer));
    const uniqueCIDs    = new Set(credentials.map(c => c.ipfsCID));
    if (uniqueCIDs.size < credentials.length) {
      flags.push('DUPLICATE_IPFS_CIDS_DETECTED');
    }
    const diversityScore = Math.min(100, (types.size * 20) + (issuers.size * 15) + Math.min(credentials.length, 5) * 5);

    // ── 5. Sybil Resistance (15%) ────────────────────────────────
    // Detects rapid-fire certificate acquisition or cluster collusion.
    let sybilScore = 100;
    const oneDay = 86400000;
    const certsLast24h = credentials.filter(c => {
        const t = c.issuedAt ? (typeof c.issuedAt === 'string' ? new Date(c.issuedAt).getTime() : c.issuedAt * 1000) : 0;
        return (now - t) < oneDay;
    }).length;

    if (certsLast24h > 3) {
        sybilScore -= 40;
        flags.push('SYBIL_ALERT: UNUSUAL_VELOCITY_DETECTED');
    }
    if (issuers.size === 1 && credentials.length > 4) {
        sybilScore -= 20;
        flags.push('REPUTATION_CLUSTER: SINGLE_ISSUER_DEPENDENCY');
    }
    sybilScore = Math.max(0, sybilScore);

    // ── Weighted Final Score ──────────────────────────────────────
    const finalScore = Math.round(
      avgIssuerRep    * 0.25 +
      hashScore       * 0.30 +
      temporalScore   * 0.15 +
      diversityScore  * 0.15 +
      sybilScore      * 0.15
    );

    // ── Verdict ───────────────────────────────────────────────────
    let verdict = 'TRUSTED';
    if      (finalScore >= 90) verdict = 'HIGHLY_TRUSTED';
    else if (finalScore >= 70) verdict = 'TRUSTED';
    else if (finalScore >= 50) verdict = 'NEUTRAL';
    else if (finalScore >= 30) verdict = 'SUSPICIOUS';
    else                       verdict = 'HIGH_RISK';

    return {
      score:   finalScore,
      verdict,
      breakdown: {
        issuerReputation:    { score: Math.round(avgIssuerRep),  weight: 0.25, label: 'Issuer Reputation'       },
        hashIntegrity:       { score: hashScore,                 weight: 0.30, label: 'On-Chain Hash Integrity'  },
        temporalConsistency: { score: temporalScore,             weight: 0.15, label: 'Temporal Consistency'     },
        credentialDiversity: { score: diversityScore,            weight: 0.15, label: 'Credential Diversity'     },
        sybilResistance:     { score: sybilScore,                weight: 0.15, label: 'Sybil Resistance'         },
      },
      flags,
      credentialCount: credentials.length,
      analysedAt:      new Date().toISOString(),
    };
  }
}

module.exports = new TrustEngine();
