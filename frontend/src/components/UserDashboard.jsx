import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Award, Clock, ChevronRight, Share2, Download, Filter, MapPin, ShieldCheck, Activity, Sparkles, Zap, Loader2, Search, XCircle, Lock, User, Globe, BarChart3 } from 'lucide-react'
import axios from 'axios'
import { QRCodeSVG } from 'qrcode.react'

const UserDashboard = () => {
  const [data, setData] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const fetchData = async (addr) => {
      if (!addr) return
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`http://localhost:5000/api/certificates/${addr}`)
        setData(res.data)
      } catch (e) {
        setError(e.response?.data?.error || 'Failed to sync with trust network.')
        setData(null)
      }
      setLoading(false)
  }

  if (!data && !loading && !error) {
     return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center pt-20 px-8">
            <div className="text-center space-y-4 mb-12">
                <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase">Audit <span className="opacity-20">Identity</span></h1>
                <p className="text-white/40 font-medium text-lg">Resolve wallet indices to verify cryptographic trust profiles.</p>
            </div>
            <div className="glass-card p-2 rounded-xl flex items-center w-full max-w-2xl border-white/10 bg-white/[0.01] hover:border-white/20 transition-all focus-within:border-white shadow-2xl">
                <Search className="text-white/20 w-5 h-5 mx-6" />
                <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ENTER WALLET ADDRESS (0x...)"
                    className="bg-transparent border-none outline-none flex-1 py-5 text-sm font-mono text-white/80 placeholder:text-white/10 uppercase tracking-widest"
                    onKeyDown={(e) => e.key === 'Enter' && fetchData(searchQuery)}
                />
                <button 
                    onClick={() => fetchData(searchQuery)}
                    className="bg-white text-black font-black px-10 py-4 rounded-lg uppercase tracking-widest text-[10px] hover:bg-neutral-200 transition-all m-1"
                >Execute Scan</button>
            </div>
        </div>
     )
  }

  return (
    <div className="space-y-12 pb-24 font-['Inter'] text-white">
      
      {/* Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-white/5 pb-12">
        <div className="space-y-1">
            <h2 className="text-[10px] font-bold text-white/20 uppercase tracking-[0.4em]">Intelligence Report</h2>
            <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                    <ShieldCheck size={16} />
                </div>
                <h3 className="text-2xl font-black tracking-tight uppercase italic">{data?.wallet ? `${data.wallet.substring(0,8)}...${data.wallet.substring(data.wallet.length-6)}` : 'IDENTITY_UNRESOLVED'}</h3>
            </div>
        </div>
        <div className="glass-card p-1 rounded-lg flex items-center border-white/5 bg-white/[0.02] w-full max-w-md">
             <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Audit identity..."
                className="bg-transparent border-none outline-none flex-1 px-5 text-[10px] font-bold uppercase tracking-widest text-white/40 placeholder:text-white/10"
                onKeyDown={(e) => e.key === 'Enter' && fetchData(searchQuery)}
             />
             <button onClick={() => fetchData(searchQuery)} className="p-3 bg-white/5 hover:bg-white text-white/20 hover:text-black rounded-md transition-all"><Search size={14}/></button>
        </div>
      </div>

      {loading && (
        <div className="py-40 flex flex-col items-center gap-6">
            <Loader2 className="w-12 h-12 text-white/20 animate-spin" />
            <span className="text-white/20 font-bold uppercase tracking-[0.4em] text-[10px]">Syncing Trust Database...</span>
        </div>
      )}

      {error && (
         <div className="py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500">
                <XCircle size={32} />
            </div>
            <p className="text-red-500 font-bold text-xs uppercase tracking-widest">{error}</p>
         </div>
      )}

      {!loading && data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Identity Profile */}
            <div className="lg:col-span-4 space-y-8">
                <div className="glass-card p-10 rounded-xl border-white/5 bg-white/[0.01] space-y-10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.02] blur-3xl -z-10" />
                    <div className="flex flex-col items-center text-center space-y-6">
                        <div className="w-32 h-32 rounded-xl border border-white/10 p-1 bg-black shadow-2xl">
                            <img src={`https://api.dicebear.com/7.x/shapes/svg?seed=${data.wallet}`} alt="Avatar" className="w-full h-full object-cover rounded-lg bg-white/[0.05]" />
                        </div>
                        <div className="space-y-2">
                            <h4 className="text-xl font-bold tracking-tight uppercase">Network Node</h4>
                            <p className="text-[10px] font-mono text-white/20 break-all">{data.wallet}</p>
                        </div>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-white/5">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Trust Integrity</span>
                            <span className="text-sm font-bold text-emerald-500">{(data.analysis?.score || 0).toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${data.analysis?.score || 0}%` }} className="h-full bg-emerald-500" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg bg-white/[0.02] border border-white/5">
                                <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest mb-1">Status</p>
                                <p className="text-[10px] font-bold text-white uppercase">{data.analysis?.verdict?.replace(/_/g, ' ') || 'UNVERIFIED'}</p>
                            </div>
                            <div className="p-4 rounded-lg bg-white/[0.02] border border-white/5">
                                <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest mb-1">Assets</p>
                                <p className="text-[10px] font-bold text-white uppercase">{data.certificates?.length || 0} Records</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-10 rounded-xl border-white/5 bg-white/[0.01] space-y-6">
                    <h4 className="text-[10px] font-bold text-white/20 uppercase tracking-widest flex items-center gap-3">
                        <Zap size={14} className="text-emerald-500" /> Analysis Signals
                    </h4>
                    <div className="space-y-4">
                        {data.analysis?.flags?.length > 0 ? (
                           data.analysis.flags.map((flag, i) => (
                               <div key={i} className="flex gap-4 p-4 rounded-lg bg-white/[0.02] border border-white/5 group">
                                   <div className="w-1.5 h-1.5 rounded-full bg-white/20 mt-1.5 group-hover:bg-emerald-500 transition-colors" />
                                   <p className="text-[10px] font-bold text-white/40 leading-tight uppercase tracking-wider">{flag}</p>
                               </div>
                           ))
                        ) : (
                           <p className="text-[10px] text-white/10 font-bold uppercase tracking-widest text-center py-4">No risk flags detected</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Content Lattice */}
            <div className="lg:col-span-8 space-y-8">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold text-white/20 uppercase tracking-[0.4em] flex items-center gap-4">
                        <BarChart3 size={14} /> Cryptographic Proofs
                    </h3>
                    <span className="text-[10px] font-bold text-white/20 uppercase">Syncing Local Node...</span>
                </div>

                <div className="space-y-6">
                    {data.certificates?.length > 0 ? (
                    data.certificates.map((cred, i) => (
                        <motion.div 
                        key={cred.tokenId || i}
                        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                        className="glass-card p-8 rounded-xl border-white/5 bg-white/[0.01] flex flex-col md:flex-row gap-8 items-center"
                        >
                            <div className="w-32 h-32 shrink-0 bg-black rounded-lg border border-white/5 flex items-center justify-center p-2">
                                {cred.ipfsCID ? (
                                    <QRCodeSVG value={`https://ipfs.io/ipfs/${cred.ipfsCID}`} size={100} bgColor="transparent" fgColor="#FFFFFF" level="H" />
                                ) : (   
                                    <Lock className="text-white/10" size={32} />
                                )}
                            </div>
                            
                            <div className="flex-1 space-y-6">
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                    <div className="space-y-1">
                                        <h4 className="text-xl font-bold tracking-tight uppercase italic">{cred.courseName}</h4>
                                        <div className="flex items-center gap-4">
                                            <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest">Authority: {cred.issuer?.substring(0,16)}...</span>
                                            <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">#{cred.tokenId?.toString()?.padStart(4, '0')}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button className="p-3 bg-white/5 hover:bg-white text-white/20 hover:text-black rounded-lg transition-all" title="View Proof">
                                            <Globe size={14} />
                                        </button>
                                        <button className="p-3 bg-white/5 hover:bg-white text-white/20 hover:text-black rounded-lg transition-all" title="Share Artifact">
                                            <Share2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 pt-6 border-t border-white/5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                        <span className="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em]">Verified Secure</span>
                                    </div>
                                    <span className="text-[9px] font-medium text-white/20 uppercase tracking-widest">Timestamp: {new Date(cred.issuedAt * 1000).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))
                    ) : (
                    <div className="p-32 rounded-xl border border-dashed border-white/5 bg-white/[0.01] flex flex-col items-center justify-center text-center">
                        <Activity className="text-white/10 mb-6" size={48} />
                        <h4 className="text-xs font-bold text-white/20 uppercase tracking-widest">No matching proofs found</h4>
                    </div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  )
}

export default UserDashboard
