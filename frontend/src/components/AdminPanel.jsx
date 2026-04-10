import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, PlusCircle, CheckCircle, AlertCircle, Loader2, Sparkles, ShieldCheck, Activity, UploadCloud, FileText, User, Search, ChevronRight } from 'lucide-react'
import axios from 'axios'
import confetti from 'canvas-confetti'

async function calculateLocalHash(file) {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

const AdminPanel = () => {
  const [formData, setFormData] = useState({
    name: '',
    wallet: '',
    course: '',
    grade: ''
  })
  const [file, setFile] = useState(null)
  const [localHash, setLocalHash] = useState('')
  const fileInputRef = useRef(null)

  const [isListening, setIsListening] = useState(false)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)
  const [result, setResult] = useState(null)

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      if (transcript.includes('issue to')) {
        const parts = transcript.split('issue to ')[1].split(' for ');
        if (parts.length >= 2) {
          setFormData(prev => ({
            ...prev,
            name: parts[0].trim(),
            course: parts[1].trim()
          }));
        }
      }
    };
    recognition.start();
  }

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      setFile(selectedFile)
      const hash = await calculateLocalHash(selectedFile)
      setLocalHash(hash)
    }
  }

  const handleMint = async (e) => {
    if (e) e.preventDefault();
    if (!formData.name || !formData.wallet || !formData.course) {
      setStatus({ type: 'error', message: 'Identity parameters required for anchor.' });
      return;
    }

    setLoading(true);
    setStatus(null);
    setResult(null);
    
    try {
      const data = new FormData()
      data.append('name', formData.name)
      data.append('wallet', formData.wallet)
      data.append('course', formData.course)
      data.append('grade', formData.grade || 'N/A')
      data.append('date', new Date().toISOString())
      if (file) {
        data.append('certificateFile', file)
      }

      const res = await axios.post('http://localhost:5000/api/issue-certificate', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (res.data.success) {
        setResult(res.data)
        setStatus({ type: 'success', message: 'Credential permanently anchored.' });
        setFormData({ name: '', wallet: '', course: '', grade: '' })
        setFile(null)
        setLocalHash('')
        if (fileInputRef.current) fileInputRef.current.value = ''
        confetti({
          particleCount: 100, spread: 80, origin: { y: 0.6 },
          colors: ['#A855F7', '#06B6D4', '#FFFFFF']
        });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Authorization protocol failure.' });
    }
    setLoading(false);
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  return (
    <div className="max-w-7xl mx-auto space-y-16 font-['Inter'] text-white">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/[0.03] pb-12">
        <div className="space-y-4">
            <h1 className="text-5xl font-black tracking-tighter uppercase italic">
                AUTHORITY <span className="text-white/10">PORT</span>
            </h1>
            <div className="flex items-center gap-4">
                <div className="px-3 py-1 bg-accent/10 border border-accent/20 rounded-sm">
                    <span className="text-[10px] font-black text-accent uppercase tracking-[0.2em]">Authorized Terminal</span>
                </div>
                <p className="text-white/30 font-bold text-[10px] uppercase tracking-[0.3em]">Mainnet Anchoring Interface</p>
            </div>
        </div>
        <div className="flex items-center gap-6 group">
            <div className="text-right">
                <p className="text-[9px] font-black text-white/10 uppercase tracking-[0.3em]">Operator Access</p>
                <p className="text-[11px] font-black text-accent uppercase tracking-[0.2em]">Tier-1 Level Ready</p>
            </div>
            <div className="w-12 h-12 rounded-sm bg-white/[0.02] border border-white/[0.05] flex items-center justify-center group-hover:border-accent/40 transition-colors duration-500">
                <ShieldCheck size={20} className="text-accent" />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-12">
        <div className="w-full">
          <div className="glass-card p-1 rounded-sm border-white/[0.03] bg-white/[0.01] relative overflow-hidden group/port">
             {/* Decorative corners */}
             <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-accent/20" />
             <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-accent/20" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-white/[0.03]">
              
              <div className="p-16 space-y-12 bg-black/40">
                <div className="space-y-10">
                    <div className="flex items-center justify-between border-b border-white/5 pb-6">
                        <h3 className="text-[12px] font-black text-white/50 uppercase tracking-[0.5em]">Identity Parameters</h3>
                        <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    </div>
                    
                    <div className="space-y-8">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] ml-1">Recipient Full Name</label>
                            <div className="relative group/input">
                                <div className="absolute inset-0 bg-accent transition-all duration-500 opacity-0 group-focus-within/input:opacity-5 blur-xl" />
                                <User className="absolute left-6 top-1/2 -translate-y-1/2 text-white/10 group-focus-within/input:text-accent transition-colors" size={18} strokeWidth={1.5} />
                                <input 
                                    type="text" name="name" value={formData.name} onChange={handleChange} 
                                    placeholder="LEGAL IDENTITY" 
                                    className="w-full bg-black/60 border border-white/[0.05] rounded-sm py-5 pl-16 pr-6 text-sm focus:border-accent/40 transition-all font-black uppercase tracking-widest placeholder:text-white/5" 
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] ml-1">On-Chain Wallet Index</label>
                            <div className="relative group/input">
                                <div className="absolute inset-0 bg-accent-alt transition-all duration-500 opacity-0 group-focus-within/input:opacity-5 blur-xl" />
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/10 group-focus-within/input:text-accent-alt transition-colors" size={18} strokeWidth={1.5} />
                                <input 
                                    type="text" name="wallet" value={formData.wallet} onChange={handleChange} 
                                    placeholder="0x..." 
                                    className="w-full bg-black/60 border border-white/[0.05] rounded-sm py-5 pl-16 pr-6 text-sm focus:border-accent-alt/40 transition-all font-mono uppercase tracking-widest placeholder:text-white/5" 
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] ml-1">Asset ID</label>
                                <input 
                                    type="text" name="course" value={formData.course} onChange={handleChange} 
                                    placeholder="e.g. SOL-301" 
                                    className="w-full bg-black/60 border border-white/[0.05] rounded-sm py-5 px-6 text-sm focus:border-accent/40 transition-all font-black uppercase tracking-widest placeholder:text-white/5" 
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] ml-1">Grade Level</label>
                                <input 
                                    type="text" name="grade" value={formData.grade} onChange={handleChange} 
                                    placeholder="DISTINCTION" 
                                    className="w-full bg-black/60 border border-white/[0.05] rounded-sm py-5 px-6 text-sm focus:border-accent/40 transition-all font-black uppercase tracking-widest placeholder:text-white/5" 
                                />
                            </div>
                        </div>
                    </div>
                </div>
              </div>

              <div className="p-16 space-y-12 bg-black/20 backdrop-blur-3xl">
                <div className="space-y-10">
                    <div className="flex items-center justify-between border-b border-white/5 pb-6">
                        <h3 className="text-[12px] font-black text-white/50 uppercase tracking-[0.5em]">Evidence Payload</h3>
                        <button 
                            onClick={handleVoiceInput} 
                            className={`w-10 h-10 flex items-center justify-center rounded-sm transition-all duration-500 ${isListening ? 'bg-red-500 text-white shadow-[0_0_20px_var(--error)]' : 'bg-white/5 text-white/20 hover:text-white hover:bg-white/10'}`}
                        >
                            <Mic size={16} className={isListening ? 'animate-pulse' : ''} />
                        </button>
                    </div>

                    {/* File Dropzone */}
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-[320px] border border-dashed border-white/[0.05] rounded-sm flex flex-col items-center justify-center cursor-none transition-all hover:bg-white/[0.02] hover:border-accent/40 group/upload relative"
                    >
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        
                        {file ? (
                          <div className="flex flex-col items-center gap-6 text-center px-10 relative z-10 transition-all animate-in fade-in zoom-in duration-500">
                            <div className="w-20 h-20 rounded-sm bg-accent/5 border border-accent/20 flex items-center justify-center text-accent shadow-[0_0_30px_rgba(168,85,247,0.1)]">
                                <FileText size={36} strokeWidth={1} />
                            </div>
                            <div className="space-y-2">
                                <h4 className="text-sm font-black text-white uppercase tracking-widest truncate max-w-[240px]">{file.name}</h4>
                                <p className="text-[9px] text-accent-alt font-black uppercase tracking-[0.2em]">{(file.size / 1024).toFixed(1)} KB • Binary Indexed</p>
                            </div>
                            <button 
                                onClick={(e) => { e.stopPropagation(); setFile(null); setLocalHash(''); }} 
                                className="text-[9px] font-black text-white/20 hover:text-red-500 uppercase tracking-[0.4em] transition-colors duration-500 mt-4"
                            >
                                Discard Payload
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-6 text-center group-hover/upload:scale-110 transition-transform duration-700">
                             <div className="absolute inset-0 bg-accent/5 blur-[80px] rounded-full opacity-20 group-hover/upload:opacity-40 transition-opacity" />
                            <div className="w-20 h-20 rounded-sm bg-white/[0.02] border border-white/[0.05] flex items-center justify-center text-white/10 group-hover/upload:text-accent group-hover/upload:border-accent/40 transition-all duration-500 relative z-10">
                                <UploadCloud size={36} strokeWidth={1} />
                            </div>
                            <div className="space-y-4 relative z-10 px-10">
                                <h4 className="text-[11px] font-black text-white/30 uppercase tracking-[0.5em] group-hover/upload:text-white transition-colors">Attach Asset Proof</h4>
                                <div className="h-[1px] w-full bg-white/5 group-hover/upload:bg-accent/20 transition-colors" />
                                <p className="text-[8px] text-white/10 font-bold uppercase tracking-[0.4em]">Proprietary PDF Metadata Embedding (v4.0.2)</p>
                            </div>
                          </div>
                        )}
                    </div>

                    {localHash && (
                        <div className="p-8 rounded-sm bg-black/60 border border-white/[0.03] space-y-4 group/proof animate-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em] group-hover/proof:text-accent/60 transition-colors italic">Ledger Anchor Digest</p>
                                <Lock size={12} className="text-white/10" />
                            </div>
                            <p className="text-[10px] font-mono break-all text-white/40 leading-relaxed font-black uppercase group-hover/proof:text-white transition-colors duration-700 select-all">
                                {localHash}
                            </p>
                        </div>
                    )}
                </div>
              </div>

            </div>

            <div className="p-12 border-t border-white/[0.03] bg-white/[0.01] flex flex-col lg:flex-row lg:items-center justify-between gap-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-accent/2 blur-[100px] pointer-events-none" />
                <div className="flex items-center gap-10 relative z-10">
                    <div className="flex -space-x-4">
                        {[1,2,3,4].map(i => (
                            <div key={i} className="w-12 h-12 rounded-sm border-4 border-[#020202] bg-white/5 relative overflow-hidden group/v">
                                <div className="absolute inset-0 bg-accent/20 opacity-0 group-hover/v:opacity-100 transition-opacity" />
                                <div className="w-full h-full flex items-center justify-center">
                                    <ShieldCheck size={14} className="text-white/20" />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2">
                        <p className="text-[10px] font-black text-white uppercase tracking-[0.5em] italic">Network Grid Integrity</p>
                        <p className="text-[9px] font-bold text-white/20 uppercase tracking-[0.3em]">1,402 Automated Nodes Active • Latency 12ms</p>
                    </div>
                </div>
                
                <button 
                  onClick={handleMint} disabled={loading}
                  className="group relative h-20 px-16 bg-white text-black font-black text-[12px] rounded-sm overflow-hidden transition-all hover:scale-[1.05] active:scale-[0.95] disabled:opacity-50 uppercase tracking-[0.5em] shadow-[0_20px_60px_rgba(0,0,0,0.5)] cursor-none"
                >
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-700" />
                  <span className="relative z-10 group-hover:text-white transition-colors duration-500 flex items-center justify-center gap-6">
                    {loading ? <Loader2 className="animate-spin" /> : <PlusCircle size={18} />}
                    Authorize & Anchor Payload
                  </span>
                </button>
            </div>
          </div>
        </div>

        {/* Status Broadcast */}
        <AnimatePresence>
            {status && (
              <motion.div 
                initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, scale: 0.9 }}
                className={`p-1 justify-center rounded-sm border relative overflow-hidden ${
                    status.type === 'success' ? 'border-success/30 bg-success/[0.01]' : 'border-red-500/30 bg-red-500/[0.01]'
                }`}
              >
                <div className="p-12 flex flex-col lg:flex-row items-center gap-12 justify-between backdrop-blur-3xl bg-black/60">
                    <div className="flex items-center gap-10">
                        <div className={`relative group`}>
                            <div className={`absolute inset-0 blur-2xl opacity-40 ${status.type === 'success' ? 'bg-success' : 'bg-red-500'}`} />
                            <div className={`relative w-20 h-20 rounded-sm flex items-center justify-center border border-white/5 bg-black/80 transition-all duration-700 group-hover:rotate-[360deg]`}>
                                {status.type === 'success' ? <ShieldCheck size={40} className="text-success" /> : <AlertCircle size={40} className="text-red-500" />}
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-accent uppercase tracking-[0.5em] mb-2">{status.type === 'success' ? 'SEQUENCE ESTABLISHED' : 'PROTOCOL REJECTION'}</p>
                            <h4 className="text-3xl font-black text-white uppercase italic tracking-tighter leading-none">{status.message}</h4>
                            {result && (
                                <div className="flex items-center gap-6 mt-6">
                                    <div className="flex flex-col">
                                        <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.4em] mb-1">Index ID</span>
                                        <span className="text-[11px] font-black text-white tabular-nums tracking-widest italic">#{result.tokenId}</span>
                                    </div>
                                    <div className="w-[1px] h-6 bg-white/10" />
                                    <div className="flex flex-col">
                                        <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.4em] mb-1">TX Hash</span>
                                        <span className="text-[11px] font-mono text-white/40 select-all">{result.txHash?.substring(0,16)}...</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    {result && (
                        <div className="flex items-center gap-8">
                            <a href={result.ipfsGatewayURL} target="_blank" rel="noreferrer" className="group relative px-10 py-4 bg-white/[0.02] border border-white/[0.05] rounded-sm text-[10px] font-black uppercase tracking-[0.3em] overflow-hidden transition-all hover:bg-white hover:text-black cursor-none">
                                <span className="relative z-10 transition-colors duration-500">Metadata Orbit</span>
                            </a>
                            <a href={`https://gateway.pinata.cloud/ipfs/${result.fileCID}`} target="_blank" rel="noreferrer" className="group relative px-10 py-4 bg-accent/10 border border-accent/20 rounded-sm text-[10px] font-black uppercase tracking-[0.3em] overflow-hidden transition-all hover:bg-accent hover:text-white cursor-none text-accent">
                                <span className="relative z-10 transition-colors duration-500">View Proof</span>
                            </a>
                        </div>
                    )}
                </div>
              </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  )
}

const Lock = ({ size, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
);

export default AdminPanel

