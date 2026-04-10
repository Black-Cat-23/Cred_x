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

  const handleVerify = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    setResult(null)
    
    try {
      const data = new FormData()
      data.append('file', file)
      
      const res = await axios.post('http://localhost:5000/api/verify-document', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      setResult(res.data)
      if(res.data.authentic) {
          confetti({
             particleCount: 50, spread: 60, origin: { y: 0.7 },
             colors: ['#FFFFFF', '#10B981', '#3B82F6']
          })
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Verification node timeout.')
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
    <div className="max-w-7xl mx-auto space-y-12 font-['Inter'] text-white">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
        <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight uppercase italic">Audit <span className="opacity-20">Terminal</span></h1>
            <p className="text-white/40 font-medium text-sm">Perform high-fidelity cryptographic integrity checks.</p>
        </div>
        <div className="flex items-center gap-4">
            <div className="text-right">
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Protocol Status</p>
                <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Node Synchronized</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                <ShieldCheck size={18} className="text-emerald-500" />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-12">
          <div className="glass-card p-10 rounded-xl border-white/5 bg-white/[0.01] relative overflow-hidden">
            {!file ? (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-80 border border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-white/[0.03] hover:border-white/20 group/uploader"
                >
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-white transition-all">
                        <UploadCloud size={32} />
                    </div>
                    <div className="text-center mt-6">
                        <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Upload Digital Evidence</h3>
                        <p className="text-[10px] text-white/20 uppercase tracking-widest">Binary Scanning Protocol v4.0.2</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-10">
                    <div className="flex items-center justify-between p-8 rounded-lg bg-black border border-white/5">
                        <div className="flex items-center gap-6">
                            <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40">
                                <FileText size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white uppercase tracking-widest">{file.name}</h4>
                                <p className="text-[10px] text-white/20 font-mono tracking-widest mt-1">{(file.size / 1024).toFixed(1)} KB • Indexed for Audit</p>
                            </div>
                        </div>
                        <button onClick={handleClear} className="p-3 bg-white/5 hover:bg-white/10 rounded-lg transition-all"><XCircle size={18}/></button>
                    </div>

                    {localHash && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-lg bg-black border border-white/5 space-y-2">
                                <div className="flex items-center justify-between">
                                    <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest text-emerald-500/60 font-mono italic">Calculated SHA-256 Proof</p>
                                    <Lock size={12} className="text-emerald-500/40" />
                                </div>
                                <p className="text-[10px] font-mono break-all text-white/60 leading-relaxed uppercase">{localHash.substring(0,32)}...</p>
                            </div>
                            <div className="p-6 rounded-lg bg-emerald-500/[0.02] border border-emerald-500/10 space-y-2">
                                <div className="flex items-center justify-between">
                                    <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Metadata Resolution</p>
                                    <Sparkles size={12} className="text-emerald-500/40" />
                                </div>
                                <p className="text-[10px] font-bold text-white uppercase tracking-widest">Awaiting local decryption...</p>
                            </div>
                        </div>
                    )}

                    {!result && (
                        <button 
                            onClick={handleVerify} disabled={loading}
                            className="w-full bg-white text-black font-black text-xs py-5 rounded-md hover:bg-neutral-200 transition-all flex items-center justify-center gap-4 disabled:opacity-50 uppercase tracking-[0.2em] shadow-xl"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <Activity size={16} />}
                            {loading ? 'Resolving On-Chain Identity...' : 'Execute Integrity Scan'}
                        </button>
                    )}
                </div>
            )}
          </div>
        </div>

        {/* Results Analysis */}
        <AnimatePresence>
            {error && (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="lg:col-span-12 p-8 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-6">
                    <ShieldAlert size={28} className="flex-shrink-0" />
                    <div>
                         <p className="text-xs font-bold uppercase tracking-widest mb-1">Protocol Rejection</p>
                         <p className="text-sm font-medium opacity-70">{error}</p>
                    </div>
                </motion.div>
            )}
            
            {result && (
               <motion.div 
                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                 className={`lg:col-span-12 p-12 rounded-xl border relative overflow-hidden ${result.authentic ? 'bg-emerald-500/[0.02] border-emerald-500/30' : 'bg-red-500/[0.02] border-red-500/30'}`}
               >
                 <div className="flex flex-col lg:flex-row items-center gap-12 relative z-10">
                    <div className={`w-32 h-32 flex-shrink-0 rounded-xl flex items-center justify-center bg-black border border-white/5 shadow-2xl`}>
                        {result.authentic ? (
                            <ShieldCheck className="w-16 h-16 text-emerald-500" />
                        ) : (
                            <ShieldAlert className="w-16 h-16 text-red-500" />
                        )}
                    </div>

                    <div className="flex-1 space-y-6 text-center lg:text-left">
                        <div className="space-y-1">
                            <p className="text-[10px] font-bold uppercase text-white/20 tracking-[0.4em]">Audit Verdict</p>
                            <h3 className={`text-4xl font-black italic tracking-tight uppercase leading-none ${result.authentic ? 'text-white' : 'text-red-500'}`}>
                                {result.verdict.replace(/_/g, ' ')}
                            </h3>
                        </div>
                        <p className="text-white/40 font-medium text-sm leading-relaxed max-w-2xl">{result.message}</p>
                        
                        {result.authentic && (
                            <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-white/5">
                                <div className="space-y-1">
                                    <p className="text-[9px] text-white/20 uppercase tracking-[0.2em] font-bold">Anchored Identity</p>
                                    <p className="text-sm font-bold uppercase tracking-tight">{result.studentName}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] text-white/20 uppercase tracking-[0.2em] font-bold">Network Issuer</p>
                                    <p className="text-sm font-bold uppercase tracking-tight">{result.issuer?.substring(0,16)}...</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] text-white/20 uppercase tracking-[0.2em] font-bold">Course Ref</p>
                                    <p className="text-sm font-bold uppercase tracking-tight text-white">{result.courseName}</p>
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
