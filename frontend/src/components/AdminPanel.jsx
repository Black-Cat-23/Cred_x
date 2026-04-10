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
      setStatus({ type: 'error', message: 'Primary identification parameters required.' });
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
        setStatus({ type: 'success', message: 'Credential permanently anchored to mainnet.' });
        setFormData({ name: '', wallet: '', course: '', grade: '' })
        setFile(null)
        setLocalHash('')
        if (fileInputRef.current) fileInputRef.current.value = ''
        confetti({
          particleCount: 50, spread: 60, origin: { y: 0.8 },
          colors: ['#FFFFFF', '#10B981', '#3B82F6']
        });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Network connection failure.' });
    }
    setLoading(false);
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 font-['Inter'] text-white">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
        <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight uppercase italic">Issuance <span className="opacity-20">Terminal</span></h1>
            <p className="text-white/40 font-medium text-sm">Securely anchor and distribute decentralized credentials.</p>
        </div>
        <div className="flex items-center gap-4">
            <div className="text-right">
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Operator Status</p>
                <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Active Connection</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                <Activity size={18} className="text-emerald-500 animate-pulse" />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Form Section */}
        <div className="lg:col-span-12">
          <div className="glass-card p-10 rounded-xl border-white/5 bg-white/[0.01]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              
              <div className="space-y-8">
                <div className="space-y-6">
                    <h3 className="text-[10px] font-bold text-white/20 uppercase tracking-[0.3em] mb-4">Credential Parameters</h3>
                    
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Recipient Identity</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
                                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Legal Full Name" className="w-full bg-black/40 border border-white/5 rounded-lg py-4 pl-12 pr-4 text-sm focus:border-white/20 transition-all font-medium" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Wallet Index (0x...)</label>
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={16} />
                                <input type="text" name="wallet" value={formData.wallet} onChange={handleChange} placeholder="0x..." className="w-full bg-black/40 border border-white/5 rounded-lg py-4 pl-12 pr-4 text-sm focus:border-white/20 transition-all font-mono" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Course Identification</label>
                                <input type="text" name="course" value={formData.course} onChange={handleChange} placeholder="e.g. SOL-301" className="w-full bg-black/40 border border-white/5 rounded-lg py-4 px-4 text-sm focus:border-white/20 transition-all font-medium" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Grade / Level</label>
                                <input type="text" name="grade" value={formData.grade} onChange={handleChange} placeholder="Distinction" className="w-full bg-black/40 border border-white/5 rounded-lg py-4 px-4 text-sm focus:border-white/20 transition-all font-medium" />
                            </div>
                        </div>
                    </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="space-y-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[10px] font-bold text-white/20 uppercase tracking-[0.3em]">Payload Verification</h3>
                        <button onClick={handleVoiceInput} className={`p-2 rounded-lg transition-colors ${isListening ? 'bg-red-500 text-white' : 'bg-white/5 text-white/20 hover:text-white'}`}>
                            <Mic size={14} className={isListening ? 'animate-pulse' : ''} />
                        </button>
                    </div>

                    {/* File Dropzone */}
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-72 border border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-white/[0.03] hover:border-white/20 group/upload"
                    >
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        
                        {file ? (
                          <div className="flex flex-col items-center gap-4 text-center px-6">
                            <div className="w-16 h-16 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-emerald-500">
                                <FileText size={32} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-white truncate max-w-[200px]">{file.name}</h4>
                                <p className="text-[10px] text-white/40 uppercase font-mono mt-1">{(file.size / 1024).toFixed(1)} KB indexed</p>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); setFile(null); setLocalHash(''); }} className="text-[10px] font-black text-white/20 hover:text-red-500 uppercase tracking-widest">Discard Payload</button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-4 text-center">
                            <div className="w-16 h-16 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/20 group-hover/upload:text-white transition-all">
                                <UploadCloud size={32} />
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest">Attach Digital Asset</h4>
                                <p className="text-[10px] text-white/20 uppercase tracking-widest mt-1">PDF / Image Binary (.bin, .pdf)</p>
                            </div>
                          </div>
                        )}
                    </div>

                    {localHash && (
                        <div className="p-6 rounded-lg bg-black border border-white/5 space-y-2">
                            <div className="flex items-center justify-between">
                                <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest">SHA-256 Proof</p>
                                <Lock size={12} className="text-emerald-500/40" />
                            </div>
                            <p className="text-[10px] font-mono break-all text-emerald-500/60 leading-relaxed uppercase">{localHash}</p>
                        </div>
                    )}
                </div>
              </div>

            </div>

            <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                    <div className="flex -space-x-2">
                        {[1,2,3].map(i => (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-surface bg-white/5" />
                        ))}
                    </div>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">724 nodes currently validating</p>
                </div>
                
                <button 
                  onClick={handleMint} disabled={loading}
                  className="bg-white text-black font-black text-xs px-12 py-5 rounded-md hover:bg-neutral-200 transition-all flex items-center gap-4 disabled:opacity-50 uppercase tracking-[0.2em] shadow-xl"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <PlusCircle size={16} />}
                  Authorize & Anchor Credential
                </button>
            </div>
          </div>
        </div>

        {/* Status Feed */}
        <AnimatePresence>
            {status && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                className={`lg:col-span-12 p-8 rounded-xl border flex flex-col md:flex-row items-center gap-8 justify-between ${
                    status.type === 'success' ? 'border-emerald-500/20 bg-emerald-500/[0.02]' : 'border-red-500/20 bg-red-500/[0.02]'
                }`}
              >
                <div className="flex items-center gap-6">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${status.type === 'success' ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'}`}>
                        {status.type === 'success' ? <ShieldCheck size={28} /> : <AlertCircle size={28} />}
                    </div>
                    <div>
                    <h4 className="text-sm font-bold text-white uppercase tracking-widest">{status.type === 'success' ? 'Sequence Confirmed' : 'Network Failure'}</h4>
                    <p className="text-xs text-white/40 font-medium">{status.message}</p>
                    {result && <p className="text-[10px] text-white/20 font-mono mt-1">ID: #{result.tokenId} • Tx: {result.txHash?.substring(0,24)}...</p>}
                    </div>
                </div>
                {result && (
                    <div className="flex items-center gap-4">
                        <a href={result.ipfsGatewayURL} target="_blank" rel="noreferrer" className="px-6 py-3 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all">View Metadata</a>
                        {result.fileCID && <a href={`https://gateway.pinata.cloud/ipfs/${result.fileCID}`} target="_blank" rel="noreferrer" className="px-6 py-3 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all">View Proof</a>}
                    </div>
                )}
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
