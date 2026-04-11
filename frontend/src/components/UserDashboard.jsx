import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Award, ChevronRight, FileText, ShieldCheck, Loader2, Search, XCircle, Hash, User, Calendar, AlertTriangle, TrendingUp, Copy, CheckCircle2, ExternalLink } from 'lucide-react'
import axios from 'axios'
import EvidenceLattice from './EvidenceLattice'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button onClick={handleCopy} className="p-1 rounded hover:bg-white/10 transition-colors text-white/30 hover:text-white/60" title="Copy">
      {copied ? <CheckCircle2 size={12} className="text-emerald-400" /> : <Copy size={12} />}
    </button>
  )
}

const UserDashboard = () => {
  const [data, setData] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expandedCert, setExpandedCert] = useState(null)
  
  const fetchData = async (addr) => {
    if (!addr) return
    setLoading(true)
    setError('')
    try {
      const res = await axios.get(`${API_URL}/api/certificates/${addr}`)
      setData(res.data)
    } catch (e) {
      setError(e.response?.data?.error || 'Could not resolve wallet. Is the backend running?')
      setData(null)
    }
    setLoading(false)
  }

  const handleClear = () => {
    setData(null)
    setSearchQuery('')
    setError('')
    setExpandedCert(null)
  }

  // ── Search Screen ─────────────────────────────────────
  if (!data && !loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center py-20 relative z-10">
        <div className="text-center mb-12">
          <span className="section-label">Trust Profile</span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2 mb-3">
            Credential Lookup
          </h1>
          <p className="text-white/55 max-w-md mx-auto">
            Enter a wallet address to view their credential portfolio and AI-computed trust analysis.
          </p>
        </div>

        <div className="w-full max-w-xl">
          <div className="card flex items-center overflow-hidden">
            <Search className="text-white/20 ml-5 shrink-0" size={18} />
            <input 
              type="text" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Wallet address (0x...)"
              className="bg-transparent border-none outline-none flex-1 py-4 px-4 text-sm font-mono text-white placeholder:text-white/15"
              onKeyDown={(e) => e.key === 'Enter' && fetchData(searchQuery)}
              id="wallet-search-input"
            />
            <button 
              onClick={() => fetchData(searchQuery)}
              className="btn btn-primary m-1.5 px-6 shrink-0"
              id="wallet-search-btn"
            >
              Search
            </button>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 rounded-xl bg-red-500/5 border border-red-500/15 text-red-400 text-sm"
            >
              {error}
            </motion.div>
          )}
        </div>
      </div>
    )
  }

  // ── Loading ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6">
        <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
        <span className="text-sm text-white/50">Resolving wallet credentials...</span>
      </div>
    )
  }

  // ── Profile View ───────────────────────────────────────
  const analysis = data?.analysis || {}
  const breakdown = analysis?.breakdown || {}
  const flags = analysis?.flags || []
  const certs = data?.certificates || []

  const getVerdictColor = (verdict) => {
    if (verdict === 'HIGHLY_TRUSTED') return 'text-emerald-400'
    if (verdict === 'TRUSTED') return 'text-emerald-400'
    if (verdict === 'NEUTRAL') return 'text-yellow-400'
    if (verdict === 'SUSPICIOUS') return 'text-orange-400'
    return 'text-red-400'
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'bg-emerald-500'
    if (score >= 60) return 'bg-yellow-500'
    if (score >= 40) return 'bg-orange-500'
    return 'bg-red-500'
  }

  return (
    <div className="py-12 relative z-10">
      
      {/* Header with search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
        <div>
          <span className="section-label">Trust Profile</span>
          <div className="flex items-center gap-4 mt-2">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/15 flex items-center justify-center text-teal-400">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-mono tracking-tight text-white/90">
                {data?.wallet ? `${data.wallet.substring(0, 8)}...${data.wallet.substring(data.wallet.length - 6)}` : '—'}
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <CopyButton text={data?.wallet || ''} />
                <span className="text-[10px] text-white/40">Full address</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="card flex items-center overflow-hidden max-w-xs">
            <input 
              type="text" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search another..."
              className="bg-transparent border-none outline-none flex-1 px-4 py-2.5 text-xs font-mono text-white/60 placeholder:text-white/30 w-40"
              onKeyDown={(e) => e.key === 'Enter' && fetchData(searchQuery)}
            />
            <button onClick={() => fetchData(searchQuery)} className="p-2.5 text-white/50 hover:text-white transition-colors">
              <Search size={14} />
            </button>
          </div>
          <button onClick={handleClear} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-white/30 hover:text-white/60 transition-colors" title="Clear">
            <XCircle size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ── Left Column — Score + Lattice ── */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Trust Score Card */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/40">Trust Score</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/[0.04] ${getVerdictColor(analysis.verdict)}`}>
                {analysis.verdict?.replace(/_/g, ' ') || 'N/A'}
              </span>
            </div>
            
            <div className="flex items-end gap-3 mb-6">
              <span className="text-5xl font-extrabold tracking-tight">{analysis.score ?? 0}</span>
              <span className="text-white/40 text-sm font-medium mb-1.5">/ 100</span>
            </div>

            <div className="h-1.5 w-full bg-white/[0.04] rounded-full overflow-hidden mb-6">
              <motion.div 
                className={`h-full rounded-full ${getScoreColor(analysis.score || 0)}`}
                initial={{ width: 0 }} 
                animate={{ width: `${analysis.score || 0}%` }} 
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            <div className="text-[10px] text-white/40 flex items-center justify-between">
              <span>{certs.length} credential{certs.length !== 1 ? 's' : ''} analysed</span>
              <span>{analysis.analysedAt ? new Date(analysis.analysedAt).toLocaleTimeString() : ''}</span>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="card p-6">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-5">Score Breakdown</h4>
            <div className="space-y-4">
              {Object.entries(breakdown).map(([key, dim]) => (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-white/65">{dim.label}</span>
                    <span className="text-xs font-mono font-semibold text-white/75">{dim.score}</span>
                  </div>
                  <div className="h-1 w-full bg-white/[0.04] rounded-full overflow-hidden">
                    <motion.div 
                      className={`h-full rounded-full ${getScoreColor(dim.score)}`}
                      initial={{ width: 0 }} 
                      animate={{ width: `${dim.score}%` }}
                      transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                  <p className="text-[10px] text-white/35 mt-1">Weight: {(dim.weight * 100).toFixed(0)}%</p>
                </div>
              ))}
            </div>
          </div>

          {/* Flags */}
          {flags.length > 0 && (
            <div className="card p-6 border-orange-500/10">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle size={14} className="text-orange-400" />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-orange-400">AI Flags ({flags.length})</h4>
              </div>
              <div className="space-y-2">
                {flags.map((flag, i) => (
                  <div key={i} className="flex items-start gap-2 py-2 border-b border-white/[0.03] last:border-0">
                    <div className="w-1 h-1 rounded-full bg-orange-400 mt-1.5 shrink-0" />
                    <p className="text-xs text-white/60 font-mono">{flag}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Evidence Lattice */}
          {certs.length > 0 && (
            <div className="card p-6">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-4">Identity Graph</h4>
              <EvidenceLattice credentials={certs} />
            </div>
          )}
        </div>

        {/* ── Right Column — Credentials ── */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50 flex items-center gap-2">
              <FileText size={14} className="text-teal-400" />
              Credentials ({certs.length})
            </h3>
          </div>

          {certs.length === 0 ? (
            <div className="card p-16 text-center">
              <p className="text-white/40 text-sm">No credentials found for this wallet address.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {certs.map((cert, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="card overflow-hidden"
                >
                  {/* Main Row */}
                  <button
                    onClick={() => setExpandedCert(expandedCert === index ? null : index)}
                    className="w-full p-6 flex items-center justify-between gap-6 text-left hover:bg-white/[0.03] transition-colors"
                    id={`cert-card-${index}`}
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-white/50">
                        <Award size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white/90">{cert.courseName}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] text-white/45">{cert.credentialType || 'Certification'}</span>
                          <div className="w-0.5 h-0.5 rounded-full bg-white/15" />
                          <span className="text-[10px] text-white/45">{cert.grade || 'N/A'}</span>
                          <div className="w-0.5 h-0.5 rounded-full bg-white/15" />
                          <span className="text-[10px] text-white/45">
                            {cert.issuedAt 
                              ? new Date(typeof cert.issuedAt === 'number' ? cert.issuedAt * 1000 : cert.issuedAt).toLocaleDateString() 
                              : '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight 
                      size={16} 
                      className={`text-white/15 transition-transform duration-200 ${expandedCert === index ? 'rotate-90' : ''}`} 
                    />
                  </button>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {expandedCert === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 pt-2 border-t border-white/[0.04] space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="bg-white/[0.02] rounded-lg p-3">
                              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Student Name</p>
                              <p className="text-sm text-white/70">{cert.studentName || '—'}</p>
                            </div>
                            <div className="bg-white/[0.02] rounded-lg p-3">
                              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Token ID</p>
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-mono text-white/70">{cert.tokenId ?? '—'}</p>
                                {cert.tokenId != null && <CopyButton text={String(cert.tokenId)} />}
                              </div>
                            </div>
                            <div className="bg-white/[0.02] rounded-lg p-3">
                              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Issuer</p>
                              <p className="text-xs font-mono text-white/50 break-all">{cert.issuer || '—'}</p>
                            </div>
                            <div className="bg-white/[0.02] rounded-lg p-3">
                              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Credential Type</p>
                              <p className="text-sm text-white/70">{cert.credentialType || '—'}</p>
                            </div>
                            {cert.documentHash && (
                              <div className="bg-white/[0.02] rounded-lg p-3 sm:col-span-2">
                                <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Document Hash</p>
                                <div className="flex items-center gap-2">
                                  <p className="text-[10px] font-mono text-teal-400/60 break-all">{cert.documentHash}</p>
                                  <CopyButton text={cert.documentHash} />
                                </div>
                              </div>
                            )}
                            {cert.ipfsCID && (
                              <div className="bg-white/[0.02] rounded-lg p-3 sm:col-span-2">
                                <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">IPFS CID</p>
                                <div className="flex items-center gap-2">
                                  <p className="text-[10px] font-mono text-teal-400/60 break-all">{cert.ipfsCID}</p>
                                  <CopyButton text={cert.ipfsCID} />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UserDashboard
