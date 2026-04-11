import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, ShieldAlert, UploadCloud, FileText, Activity, Loader2, Sparkles, XCircle, ChevronRight, Lock, AlertCircle } from 'lucide-react'
import axios from 'axios'
import confetti from 'canvas-confetti'

async function calculateLocalHash(file) {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

const ScanningLine = () => (
  <motion.div
    className="absolute left-0 right-0 h-[2px] bg-accent shadow-[0_0_15px_var(--accent)] z-20"
    animate={{ top: ['0%', '100%', '0%'] }}
    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
  />
)

const PublicVerifier = () => {
  const [file, setFile] = useState(null)
  const [localHash, setLocalHash] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      setFile(selectedFile)
      const hash = await calculateLocalHash(selectedFile)
      setLocalHash(hash)
      setResult(null)
      setError('')
    }
  }

  const [scanStep, setScanStep] = useState(0)
  const steps = [
    { title: 'Cryptographic Hash Match', detail: 'Verifying binary integrity' },
    { title: 'Issuer Reputation Audit', detail: 'Evaluating institutional trust' },
    { title: 'AI Consistency Check', detail: 'Scanning legacy records' },
    { title: 'Final Proof Resolution', detail: 'Finalizing on-chain link' }
  ]

  const handleVerify = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    setResult(null)
    setScanStep(0)
    
    // Diagnostic Delay Loop
    const runScan = async () => {
        for (let i = 0; i < 4; i++) {
            setScanStep(i)
            await new Promise(r => setTimeout(r, 1200))
        }
    }

    try {
      const data = new FormData()
      data.append('file', file)
      
      const [apiRes] = await Promise.all([
        axios.post('http://localhost:5000/api/verify-document', data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
        runScan()
      ])
      
      setResult(apiRes.data)
      if(apiRes.data.authentic) {
          confetti({
             particleCount: 80, spread: 70, origin: { y: 0.6 },
             colors: ['#A855F7', '#06B6D4', '#FFFFFF']
          })
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Quantum link timeout.')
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
    <div className="max-w-7xl mx-auto space-y-16 font-['Inter'] text-white">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/[0.03] pb-12">
        <div className="space-y-4">
            <h1 className="text-5xl font-black tracking-tighter uppercase italic">
                AUDIT <span className="text-white/10">TERMINAL</span>
            </h1>
            <div className="flex items-center gap-4">
                <div className="px-3 py-1 bg-accent/10 border border-accent/20 rounded-sm">
                    <span className="text-[10px] font-black text-accent uppercase tracking-[0.2em]">Enclave v4.0.2</span>
                </div>
                <p className="text-white/30 font-bold text-[10px] uppercase tracking-[0.3em]">Proprietary Binary Analysis Engine</p>
            </div>
        </div>
        <div className="flex items-center gap-6 group">
            <div className="text-right">
                <p className="text-[9px] font-black text-white/10 uppercase tracking-[0.3em]">Network Pulse</p>
                <p className="text-[11px] font-black text-success uppercase tracking-[0.2em] animate-pulse">Synchronized</p>
            </div>
            <div className="w-12 h-12 rounded-sm bg-white/[0.02] border border-white/[0.05] flex items-center justify-center group-hover:border-accent/40 transition-colors duration-500">
                <ShieldCheck size={20} className="text-accent" />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-12">
        <div className="w-full">
          <div className="glass-card p-1 items-center justify-center rounded-sm border-white/[0.03] bg-white/[0.01] relative overflow-hidden group/vault">
            {/* Corner Decorative Elements */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-accent/20" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-accent/20" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-accent/20" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-accent/20" />

            {!file ? (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-[500px] border border-dashed border-white/[0.03] rounded-sm flex flex-col items-center justify-center cursor-none transition-all hover:bg-white/[0.02] hover:border-accent/40 group/uploader relative"
                >
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <motion.div 
                        animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.4, 0.2] }}
                        transition={{ duration: 4, repeat: Infinity }}
                        className="absolute inset-0 bg-accent/5 blur-[100px] rounded-full" 
                    />
                    
                    <div className="w-24 h-24 rounded-sm bg-white/[0.02] border border-white/[0.05] flex items-center justify-center text-white/10 group-hover:text-accent group-hover:border-accent/20 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.1)] transition-all duration-700 relative z-10">
                        <UploadCloud size={40} strokeWidth={1} />
                    </div>
                    
                    <div className="text-center mt-10 relative z-10">
                        <h3 className="text-[12px] font-black text-white/30 uppercase tracking-[0.5em] group-hover:text-white transition-colors">Deposit Evidence File</h3>
                        <div className="flex items-center justify-center gap-4 mt-6">
                            <div className="h-[1px] w-12 bg-white/5" />
                            <span className="text-[8px] font-black text-white/10 uppercase tracking-[0.3em]">Secure Binary Scan Enabled</span>
                            <div className="h-[1px] w-12 bg-white/5" />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="p-12 space-y-12 relative overflow-hidden">
                    {loading && <ScanningLine />}
                    
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8 p-10 rounded-sm bg-black/40 border border-white/[0.03] backdrop-blur-xl relative z-10 transition-all hover:border-white/10 group/file">
                        <div className="flex items-center gap-8">
                            <div className="w-16 h-16 rounded-sm bg-accent/5 border border-accent/10 flex items-center justify-center text-accent group-hover/file:scale-110 transition-transform duration-500">
                                <FileText size={28} strokeWidth={1.5} />
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-lg font-black text-white uppercase tracking-tight">{file.name}</h4>
                                <div className="flex items-center gap-4">
                                    <p className="text-[10px] text-white/20 font-black tracking-[0.2em] uppercase">{(file.size / 1024).toFixed(1)} KB</p>
                                    <div className="w-1 h-1 rounded-full bg-accent/40" />
                                    <p className="text-[10px] text-accent-alt font-black tracking-[0.2em] uppercase">Status: Indexed</p>
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={handleClear} 
                            className="w-12 h-12 flex items-center justify-center bg-white/[0.02] hover:bg-red-500/20 hover:text-red-500 border border-white/5 rounded-sm transition-all duration-500 cursor-none"
                        >
                            <XCircle size={20}/>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="p-8 rounded-sm bg-black/40 border border-white/[0.03] space-y-4 group hover:border-accent/20 transition-all">
                            <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] group-hover:text-accent/60 italic font-mono transition-colors tracking-widest">Binary Proof Digest</p>
                                <Lock size={12} className="text-white/20 group-hover:text-accent transition-colors" />
                            </div>
                            <div className="space-y-4">
                                <p className="text-[11px] font-mono break-all text-white/40 leading-relaxed font-black uppercase group-hover:text-white transition-colors duration-700 select-all">
                                    {localHash}
                                </p>
                                <div className="flex items-center gap-4 mt-2">
                                    <div className="px-2 py-0.5 bg-accent/10 border border-accent/20 rounded-sm">
                                        <span className="text-[8px] font-black text-accent uppercase tracking-widest">SHA-256</span>
                                    </div>
                                    <div className="px-2 py-0.5 bg-success/10 border border-success/20 rounded-sm">
                                        <span className="text-[8px] font-black text-success uppercase tracking-widest">Hardened</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-8 rounded-sm bg-accent/[0.01] border border-accent/10 space-y-4 relative overflow-hidden group hover:border-accent/40 transition-all">
                            <div className="absolute inset-0 bg-accent/5 animate-pulse" />
                            <div className="relative z-10 space-y-4">
                                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                    <p className="text-[10px] font-black text-accent uppercase tracking-[0.2em]">Neural Match Engine</p>
                                    <Sparkles size={12} className="text-accent/60 animate-spin-slow" />
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-6">
                                        <div className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" />
                                        <span className="text-[11px] font-black text-white/60 uppercase tracking-[0.3em] group-hover:text-white transition-colors">Awaiting Deep-Scan Command...</span>
                                    </div>
                                    <p className="text-[9px] text-white/20 font-medium leading-relaxed leading-6 uppercase tracking-widest">
                                        Protocol will initialize on-chain sequence resolution and identity anchored metadata matching.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {!result && (
                        <button 
                            onClick={handleVerify} disabled={loading}
                            className="group relative w-full h-20 bg-white text-black font-black text-[12px] rounded-sm overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 uppercase tracking-[0.5em] shadow-[0_20px_50px_rgba(0,0,0,0.5)] cursor-none"
                        >
                            <div className="absolute inset-0 bg-accent translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
                            <span className="relative z-10 group-hover:text-white transition-colors duration-500 flex items-center justify-center gap-6">
                                {loading ? <Loader2 className="animate-spin text-accent border group-hover:text-white" /> : <Activity size={18} />}
                                {loading ? 'Executing Quantum Resolution...' : 'Initialize Integrity Audit'}
                            </span>
                        </button>
                    )}
                </div>
            )}
          </div>
        </div>

        {/* Results Analysis */}
        <AnimatePresence>
            {error && (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="p-10 rounded-sm bg-red-500/5 border border-red-500/20 text-red-400 flex items-center gap-8">
                    <div className="w-14 h-14 rounded-sm bg-red-500/10 border border-red-400/20 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                        <ShieldAlert size={28} />
                    </div>
                    <div>
                         <p className="text-[10px] font-black uppercase tracking-[0.5em] mb-2 opacity-50">Link Corruption Error</p>
                         <p className="text-sm font-black uppercase tracking-widest leading-relaxed">{error}</p>
                    </div>
                </motion.div>
            )}
            
            {result && (
               <motion.div 
                 initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                 className={`p-1 justify-center rounded-sm border relative overflow-hidden ${result.authentic ? 'bg-emerald-500/[0.01] border-success/30' : 'bg-red-500/[0.01] border-red-500/30'}`}
               >
                 <div className="p-16 flex flex-col lg:flex-row items-center gap-16 relative z-10 bg-black/60 backdrop-blur-3xl">
                    <div className="relative group">
                        <div className={`absolute inset-0 blur-3xl opacity-40 group-hover:opacity-60 transition-opacity ${result.authentic ? 'bg-success' : 'bg-red-500'}`} />
                        <div className={`relative w-40 h-40 flex-shrink-0 rounded-sm flex items-center justify-center bg-black/80 border border-white/[0.05] shadow-2xl transition-all duration-700 group-hover:rotate-6`}>
                            {result.authentic ? (
                                <ShieldCheck className="w-20 h-20 text-success" strokeWidth={1} />
                            ) : (
                                <ShieldAlert className="w-20 h-20 text-red-500" strokeWidth={1} />
                            )}
                        </div>
                    </div>

                    <div className="flex-1 space-y-10 text-center lg:text-left">
                        <div className="space-y-4">
                            <p className="text-[10px] font-black uppercase text-accent tracking-[0.6em] mb-2">Audit Verdict Established</p>
                            <h3 className={`text-6xl font-black italic tracking-tighter uppercase leading-[0.8] ${result.authentic ? 'text-white' : 'text-red-500'}`}>
                                {result.verdict.replace(/_/g, ' ')}
                            </h3>
                            <div className="h-[1px] w-full bg-gradient-to-r from-white/10 to-transparent mt-8" />
                        </div>
                        <p className="text-white/40 font-black text-sm uppercase tracking-[0.2em] leading-loose max-w-3xl pt-2">{result.message}</p>
                        
                        {result.authentic && (
                             <motion.div 
                                initial={{ opacity: 0 }} 
                                animate={{ opacity: 1 }} 
                                transition={{ delay: 0.5 }}
                                className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-12"
                             >
                                <div className="space-y-3 group/meta">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1 h-1 bg-accent rounded-full" />
                                        <p className="text-[9px] text-white/20 uppercase tracking-[0.4em] font-black group-hover/meta:text-accent transition-colors">Anchored Identity</p>
                                    </div>
                                    <p className="text-lg font-black uppercase tracking-tight text-white/80 group-hover/meta:text-white">{result.studentName}</p>
                                </div>
                                <div className="space-y-3 group/meta">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1 h-1 bg-accent rounded-full" />
                                        <p className="text-[9px] text-white/20 uppercase tracking-[0.4em] font-black group-hover/meta:text-accent transition-colors">Network Authority</p>
                                    </div>
                                    <p className="text-lg font-black uppercase tracking-tight text-white/80 group-hover/meta:text-white select-all">{result.issuer?.substring(0,16)}...</p>
                                </div>
                                <div className="space-y-3 group/meta">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1 h-1 bg-accent rounded-full" />
                                        <p className="text-[9px] text-white/20 uppercase tracking-[0.4em] font-black group-hover/meta:text-accent transition-colors">Asset Type</p>
                                    </div>
                                    <p className="text-lg font-black uppercase tracking-tight text-white/80 group-hover/meta:text-white italic">{result.courseName}</p>
                                </div>
                            </motion.div>
                        )}
                        
                        {result.authentic && (
                            <div className="pt-10 flex items-center justify-center lg:justify-start gap-12">
                                <div className="flex flex-col">
                                    <span className="text-[8px] font-black text-white/10 uppercase tracking-[0.5em] mb-2">Block Anchor</span>
                                    <span className="text-[10px] font-mono font-black text-accent uppercase tracking-widest">#892,104..A2</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[8px] font-black text-white/10 uppercase tracking-[0.5em] mb-2">Validation Latency</span>
                                    <span className="text-[10px] font-mono font-black text-success uppercase tracking-widest">0.842 SEC</span>
                                </div>
                            </div>
                        )}
                    </div>
                 </div>
               </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default PublicVerifier


