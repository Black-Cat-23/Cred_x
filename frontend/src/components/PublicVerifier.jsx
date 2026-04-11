import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, UploadCloud, FileText, XCircle, ChevronRight, CheckCircle2, AlertCircle, Lock, Activity, Hash, User, GraduationCap, Award, Calendar, Copy, ExternalLink } from 'lucide-react'
import axios from 'axios'
import confetti from 'canvas-confetti'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function calculateLocalHash(file) {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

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

const DataRow = ({ icon: Icon, label, value, mono = false, copyable = false }) => (
  <div className="flex items-start gap-3 py-3 border-b border-white/[0.04] last:border-0">
    <Icon size={14} className="text-teal-400 mt-0.5 shrink-0" />
    <div className="flex-1 min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45 mb-1">{label}</p>
      <p className={`text-sm text-white/85 break-all ${mono ? 'font-mono text-xs' : ''}`}>{value || '—'}</p>
    </div>
    {copyable && value && <CopyButton text={value} />}
  </div>
)

const PublicVerifier = () => {
  const [file, setFile] = useState(null)
  const [localHash, setLocalHash] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [scanStep, setScanStep] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const steps = [
    { title: 'Computing SHA-256 Hash', detail: 'Binary integrity analysis in progress' },
    { title: 'Blockchain Lookup', detail: 'Searching on-chain credential records' },
    { title: 'Embedded Proof Extraction', detail: 'Extracting PDF metadata signatures' },
    { title: 'Finalizing Verdict', detail: 'Cross-referencing all data sources' }
  ]

  const handleFileSelect = async (selectedFile) => {
    if (!selectedFile) return
    setFile(selectedFile)
    const hash = await calculateLocalHash(selectedFile)
    setLocalHash(hash)
    setResult(null)
    setError('')
  }

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await handleFileSelect(e.target.files[0])
    }
  }

  const handleDrop = async (e) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileSelect(e.dataTransfer.files[0])
    }
  }

  const handleVerify = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    setScanStep(0)
    
    const runScan = async () => {
      for (let i = 0; i < 4; i++) {
        setScanStep(i)
        await new Promise(r => setTimeout(r, 1000))
      }
    }

    try {
      const data = new FormData()
      data.append('file', file)
      const [apiRes] = await Promise.all([
        axios.post(`${API_URL}/api/verify-document`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        }),
        runScan()
      ])
      
      setResult(apiRes.data)
      if (apiRes.data.authentic) {
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 }, colors: ['#6366f1', '#10b981', '#ffffff'] })
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not connect to verification node. Is the backend running?')
    }
    setLoading(false)
  }

  const handleClear = () => {
    setFile(null)
    setLocalHash('')
    setResult(null)
    setError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="max-w-4xl mx-auto py-20 relative z-10">
      {/* Header */}
      <div className="mb-12">
        <span className="section-label">Verification</span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2 mb-3">
          Audit Terminal
        </h1>
        <p className="text-white/55 max-w-lg">
          Upload any credential document to verify its authenticity against the blockchain. Supports PDF, images, and any file type.
        </p>
      </div>

      {/* Upload / Result Area */}
      <div className="card p-8 sm:p-10 relative overflow-hidden">
        
        {!file ? (
          /* ── Upload Zone ── */
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`w-full py-20 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${
              dragOver ? 'border-teal-500/50 bg-teal-500/5' : 'border-white/[0.08] hover:border-white/20 hover:bg-white/[0.02]'
            }`}
            id="upload-zone"
          >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            <div className="w-14 h-14 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/50 mb-5">
              <UploadCloud size={24} />
            </div>
            <h3 className="font-semibold text-lg mb-1">Drop your document here</h3>
            <p className="text-sm text-white/45">or click to browse — PDF, IMG, JSON, any file</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {loading ? (
              /* ── Scanning Progress ── */
              <motion.div 
                key="scanning"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="py-16 flex flex-col items-center space-y-8"
              >
                <div className="w-full max-w-md space-y-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="section-label mb-1">Scanning</p>
                      <p className="text-xl font-bold">{steps[scanStep].title}</p>
                    </div>
                    <span className="text-lg font-mono font-bold text-teal-400">
                      {Math.round(((scanStep + 1) / 4) * 100)}%
                    </span>
                  </div>
                  <div className="h-1 w-full bg-white/[0.06] rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-teal-500 rounded-full"
                      animate={{ width: `${((scanStep + 1) / 4) * 100}%` }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                  <p className="text-sm text-white/30 text-center">{steps[scanStep].detail}</p>
                </div>
              </motion.div>
            ) : result ? (
              /* ── Result Display ── */
              <motion.div 
                key="result"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {/* Verdict Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      result.authentic 
                        ? 'bg-emerald-500/10 text-emerald-500' 
                        : 'bg-red-500/10 text-red-500'
                    }`}>
                      {result.authentic ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">
                        {result.authentic ? 'Credential Verified' : 'Verification Failed'}
                      </h3>
                      <p className="text-xs text-white/30 mt-0.5">
                        Verdict: <span className={`font-semibold ${result.authentic ? 'text-emerald-400' : 'text-red-400'}`}>
                          {result.verdict}
                        </span> · {new Date().toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={handleClear} 
                    className="p-2 rounded-lg hover:bg-white/[0.06] text-white/30 transition-colors"
                    id="clear-result-btn"
                  >
                    <XCircle size={20} />
                  </button>
                </div>

                {/* Data Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column — Identity Info */}
                  <div className="card p-6 hover:bg-white/[0.03]">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-white/20 mb-4">
                      {result.authentic ? 'Credential Data' : 'Scan Result'}
                    </h4>
                    {result.authentic ? (
                      <>
                        <DataRow icon={User} label="Student Name" value={result.studentName} />
                        <DataRow icon={GraduationCap} label="Course" value={result.courseName} />
                        <DataRow icon={Award} label="Grade" value={result.grade} />
                        <DataRow icon={Lock} label="Issuer" value={result.issuer} />
                        <DataRow icon={Calendar} label="Issued At" value={result.issuedAt ? new Date(result.issuedAt).toLocaleDateString() : '—'} />
                        <DataRow icon={Hash} label="Token ID" value={result.tokenId} mono />
                      </>
                    ) : (
                      <>
                        <DataRow icon={AlertCircle} label="Status" value={result.message} />
                      </>
                    )}
                  </div>

                  {/* Right Column — Cryptographic Proof */}
                  <div className="card p-6 hover:bg-white/[0.03]">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-white/20 mb-4">Cryptographic Proof</h4>
                    <DataRow icon={Hash} label="Document SHA-256" value={result.documentHash} mono copyable />
                    <DataRow icon={Hash} label="Local Computed Hash" value={localHash} mono copyable />
                    <DataRow icon={Activity} label="Hash Match" value={
                      result.documentHash === localHash ? '✓ Hashes match perfectly' : '✗ Hash mismatch detected'
                    } />
                    
                    {/* Embedded Info (from PDF metadata) */}
                    {result.embeddedInfo && (
                      <>
                        <div className="mt-4 pt-4 border-t border-white/[0.04]">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-400 mb-3">Embedded Proof (PDF Metadata)</p>
                          <DataRow icon={User} label="Embedded Name" value={result.embeddedInfo.name} />
                          <DataRow icon={Lock} label="Embedded Wallet" value={result.embeddedInfo.wallet} mono copyable />
                          <DataRow icon={GraduationCap} label="Embedded Course" value={result.embeddedInfo.course} />
                          <DataRow icon={Hash} label="Embedded Proof Hash" value={result.embeddedInfo.proof} mono copyable />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Verify Another */}
                <button onClick={handleClear} className="btn btn-outline w-full" id="verify-another-btn">
                  Verify Another Document
                </button>
              </motion.div>
            ) : (
              /* ── File Ready / Pre-verify ── */
              <div className="flex flex-col items-center py-12 space-y-8">
                <div className="card p-6 flex items-center gap-5 w-full max-w-lg">
                  <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/15 flex items-center justify-center text-teal-400">
                    <FileText size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{file.name}</p>
                    <p className="text-xs text-white/25 font-mono mt-0.5">
                      {(file.size / 1024).toFixed(1)} KB · SHA-256 computed
                    </p>
                  </div>
                  <button onClick={handleClear} className="p-2 rounded-lg hover:bg-white/[0.06] text-white/30 transition-colors">
                    <XCircle size={18} />
                  </button>
                </div>
                
                {/* Show local hash */}
                <div className="w-full max-w-lg">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/20 mb-2 ml-1">Local SHA-256 Hash</p>
                  <div className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.06] rounded-lg px-4 py-2.5">
                    <p className="text-xs font-mono text-teal-400/70 break-all flex-1">{localHash}</p>
                    <CopyButton text={localHash} />
                  </div>
                </div>

                {error && (
                  <div className="w-full max-w-lg p-4 rounded-xl bg-red-500/5 border border-red-500/15 text-red-400 text-sm">
                    {error}
                  </div>
                )}
                
                <button 
                  onClick={handleVerify}
                  className="btn btn-primary w-full max-w-lg py-3.5 group"
                  id="verify-btn"
                >
                  Verify Document <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export default PublicVerifier
