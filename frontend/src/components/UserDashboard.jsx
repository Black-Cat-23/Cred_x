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
        <div className="min-h-[80vh] flex flex-col items-center justify-center pt-20 px-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-accent/5 blur-[150px] rounded-full opacity-20" />
            
            <div className="text-center space-y-6 mb-16 relative z-10">
                <p className="text-[10px] font-black text-accent uppercase tracking-[1em] mb-4">Identity Resolution</p>
                <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-none">
                    TRUST <span className="text-white/10">VAULT</span>
                </h1>
                <p className="text-white/30 font-black text-[11px] uppercase tracking-[0.4em] max-w-lg mx-auto leading-relaxed">
                    Access high-fidelity cryptographic proofs and neural trust signatures.
                </p>
            </div>

            <div className="glass-card p-2 rounded-sm flex flex-col md:flex-row items-center w-full max-w-3xl border-white/[0.03] bg-white/[0.01] hover:border-accent/40 transition-all duration-700 focus-within:border-accent/60 relative z-10 shadow-[0_50px_100px_rgba(0,0,0,0.5)] group">
                <div className="flex items-center flex-1 w-full">
                    <Search className="text-white/10 w-6 h-6 mx-8 group-focus-within:text-accent transition-colors" />
                    <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="RESOLVE WALLET ADDRESS (0x...)"
                        className="bg-transparent border-none outline-none flex-1 py-7 text-[12px] font-mono font-black text-white/80 placeholder:text-white/5 uppercase tracking-[0.3em]"
                        onKeyDown={(e) => e.key === 'Enter' && fetchData(searchQuery)}
                    />
                </div>
                <button 
                    onClick={() => fetchData(searchQuery)}
                    className="group relative w-full md:w-auto h-16 md:h-20 px-12 bg-white text-black font-black uppercase tracking-[0.4em] text-[10px] items-center justify-center overflow-hidden transition-all active:scale-[0.98] m-1 cursor-none"
                >
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                    <span className="relative z-10">Initialize Resolve</span>
                </button>
            </div>

            <div className="mt-20 flex items-center gap-12 opacity-20">
                <p className="text-[9px] font-black uppercase tracking-[0.5em]">Mainnet Link Established</p>
                <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                <p className="text-[9px] font-black uppercase tracking-[0.5em]">Node Synchronized</p>
            </div>
        </div>
     )
  }

  return (
    <div className="space-y-16 pb-32 font-['Inter'] text-white">
      
      {/* Search Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-white/[0.03] pb-16">
        <div className="space-y-4">
            <p className="text-[10px] font-black text-accent uppercase tracking-[0.6em]">Identity Summary Report</p>
            <div className="flex items-center gap-8">
                <div className="w-16 h-16 rounded-sm bg-accent/5 border border-accent/20 flex items-center justify-center text-accent shadow-[0_0_30px_rgba(168,85,247,0.1)] transition-transform hover:rotate-12">
                    <ShieldCheck size={32} strokeWidth={1} />
                </div>
                <div className="space-y-1">
                    <h3 className="text-4xl font-black tracking-tight uppercase italic leading-none">
                        {data?.wallet ? `${data.wallet.substring(0,8)}...${data.wallet.substring(data.wallet.length-8)}` : 'IDENTITY_UNRESOLVED'}
                    </h3>
                    <div className="flex items-center gap-4">
                        <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Protocol Tier-1 Level Identity</span>
                    </div>
                </div>
            </div>
        </div>
        <div className="glass-card p-1 rounded-sm flex items-center border-white/[0.05] bg-white/[0.01] w-full max-w-lg group/sh">
             <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Audit another identity..."
                className="bg-transparent border-none outline-none flex-1 px-8 text-[11px] font-black uppercase tracking-[0.2em] text-white/40 placeholder:text-white/5 py-4"
                onKeyDown={(e) => e.key === 'Enter' && fetchData(searchQuery)}
             />
             <button onClick={() => fetchData(searchQuery)} className="w-12 h-12 flex items-center justify-center bg-white/[0.02] hover:bg-white hover:text-black rounded-sm transition-all duration-500"><Search size={16}/></button>
        </div>
      </div>

      {loading && (
        <div className="py-60 flex flex-col items-center gap-8 relative overflow-hidden">
            <div className="absolute inset-x-0 h-[1px] bg-accent/20 animate-pulse top-1/2 -translate-y-1/2" />
            <Loader2 className="w-16 h-16 text-accent animate-spin" strokeWidth={1} />
            <span className="text-white/20 font-black uppercase tracking-[1em] text-[10px] animate-pulse">Syncing Trust Lattice...</span>
        </div>
      )}

      {error && (
         <div className="py-40 flex flex-col items-center gap-8">
            <div className="w-20 h-20 bg-red-500/5 border border-red-500/20 rounded-sm flex items-center justify-center text-red-500 shadow-[0_0_40px_rgba(239,68,68,0.1)]">
                <XCircle size={40} strokeWidth={1} />
            </div>
            <div className="text-center space-y-2">
                <p className="text-red-500 font-black text-[12px] uppercase tracking-[0.5em]">Network Fault Detected</p>
                <p className="text-white/30 font-bold uppercase text-[10px] tracking-[0.2em]">{error}</p>
            </div>
         </div>
      )}

      {!loading && data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            
            {/* Identity Profile */}
            <div className="lg:col-span-4 space-y-12">
                <div className="glass-card p-12 rounded-sm border-white/[0.03] bg-white/[0.01] space-y-12 relative overflow-hidden group/profile">
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-accent/5 blur-[100px] rounded-full group-hover/profile:bg-accent/10 transition-colors" />
                    
                    <div className="flex flex-col items-center text-center space-y-10 relative z-10">
                        <div className="relative">
                            <motion.div 
                                animate={{ rotate: 360 }}
                                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                className="absolute -inset-4 border border-dashed border-accent/20 rounded-full"
                            />
                            <div className="w-48 h-48 rounded-sm overflow-hidden border border-white/[0.05] p-2 bg-black/40 backdrop-blur-2xl transition-transform duration-700 group-hover/profile:scale-105">
                                <img src={`https://api.dicebear.com/7.x/shapes/svg?seed=${data.wallet}`} alt="Avatar" className="w-full h-full object-cover rounded-sm bg-white/[0.02]" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-2xl font-black tracking-tight uppercase italic text-white/80">CORE NODE</h4>
                            <div className="px-4 py-1.5 bg-accent/5 border border-accent/20 rounded-sm">
                                <span className="text-[10px] font-black text-accent uppercase tracking-[0.4em] select-all cursor-none">Tier-1 Access</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-10 pt-10 border-t border-white/[0.03] relative z-10">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.5em]">Trust Integrity Score</span>
                                <span className="text-[14px] font-black text-accent italic">{(data.analysis?.score || 0).toFixed(1)}%</span>
                            </div>
                            <div className="w-full h-[3px] bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }} animate={{ width: `${data.analysis?.score || 0}%` }} 
                                    className="h-full bg-gradient-to-r from-accent to-accent-alt shadow-[0_0_15px_var(--accent)]" 
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="p-6 rounded-sm bg-black/40 border border-white/[0.03] group/stat hover:border-accent/20 transition-all">
                                <p className="text-[8px] font-black text-white/20 uppercase tracking-[0.4em] mb-2 group-hover/stat:text-accent transition-colors">Audit Verdict</p>
                                <p className="text-[11px] font-black text-white uppercase tracking-widest">{data.analysis?.verdict?.replace(/_/g, ' ') || 'UNVERIFIED'}</p>
                            </div>
                            <div className="p-6 rounded-sm bg-black/40 border border-white/[0.03] group/stat hover:border-accent-alt/20 transition-all">
                                <p className="text-[8px] font-black text-white/20 uppercase tracking-[0.4em] mb-2 group-hover/stat:text-accent-alt transition-colors">Assets Held</p>
                                <p className="text-[11px] font-black text-white uppercase tracking-widest tabular-nums">{data.certificates?.length || 0} Records</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-12 rounded-sm border-white/[0.03] bg-white/[0.01] space-y-8 group/signals">
                    <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.6em] flex items-center gap-4">
                        <Zap size={16} className="text-accent group-hover/signals:animate-pulse" strokeWidth={1} /> Analysis Pulse
                    </h4>
                    <div className="space-y-4">
                        {data.analysis?.flags?.length > 0 ? (
                           data.analysis.flags.map((flag, i) => (
                               <div key={i} className="flex gap-6 p-6 rounded-sm bg-black/40 border border-white/[0.03] items-center hover:border-accent/10 transition-all duration-500">
                                   <div className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                                   <p className="text-[10px] font-black text-white/40 leading-relaxed uppercase tracking-[0.2em]">{flag}</p>
                               </div>
                           ))
                        ) : (
                           <p className="text-[9px] text-white/10 font-black uppercase tracking-[0.4em] text-center py-8 border border-dashed border-white/5 rounded-sm">Binary Purity Confirmed</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Content Lattice */}
            <div className="lg:col-span-8 space-y-12">
                <div className="flex items-center justify-between">
                    <h3 className="text-[11px] font-black text-white/30 uppercase tracking-[0.6em] flex items-center gap-6">
                        <BarChart3 size={18} strokeWidth={1} /> Cryptographic Proof Lattice
                    </h3>
                    <div className="flex items-center gap-4">
                        <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                        <span className="text-[9px] font-black text-white/10 uppercase tracking-[0.4em]">Node Consensus Active</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-12">
                    {data.certificates?.length > 0 ? (
                    data.certificates.map((cred, i) => (
                        <motion.div 
                        key={cred.tokenId || i}
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                        className="glass-card p-1 items-center bg-white/[0.01] rounded-sm border border-white/[0.03] hover:border-accent/40 transition-all duration-700 relative overflow-hidden group/cred"
                        >
                            <div className="flex flex-col md:flex-row gap-0">
                                <div className="w-full md:w-56 shrink-0 bg-black/60 p-10 flex items-center justify-center border-b md:border-b-0 md:border-r border-white/[0.03] relative overflow-hidden">
                                    <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover/cred:opacity-100 transition-opacity blur-2xl" />
                                    <div className="relative z-10 transition-transform duration-700 group-hover/cred:scale-110">
                                        {cred.ipfsCID ? (
                                            <QRCodeSVG value={`https://ipfs.io/ipfs/${cred.ipfsCID}`} size={120} bgColor="transparent" fgColor="#FFFFFF" level="H" includeMargin={false} />
                                        ) : (   
                                            <Lock className="text-white/10" size={48} strokeWidth={1} />
                                        )}
                                    </div>
                                    <div className="absolute bottom-4 left-4 flex gap-2">
                                        <div className="w-1.5 h-1.5 bg-accent/20 rounded-full" />
                                        <div className="w-1.5 h-1.5 bg-accent/20 rounded-full" />
                                    </div>
                                </div>
                                
                                <div className="flex-1 p-12 space-y-10 bg-black/40">
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-4">
                                                <div className="px-3 py-1 bg-accent/10 border border-accent/20 rounded-sm">
                                                    <span className="text-[9px] font-black text-accent uppercase tracking-[0.4em]">Proof #{cred.tokenId?.toString()?.padStart(4, '0')}</span>
                                                </div>
                                                <span className="text-[9px] font-black text-white/10 uppercase tracking-[0.4em] italic leading-none">Established on Lattice</span>
                                            </div>
                                            <h4 className="text-3xl font-black tracking-tighter uppercase italic text-white group-hover/cred:text-accent transition-colors duration-500">{cred.courseName}</h4>
                                            <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Authority: {cred.issuer?.substring(0,24)}...</p>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <a href={cred.ipfsGatewayURL} target="_blank" rel="noreferrer" className="w-14 h-14 flex items-center justify-center bg-white/[0.02] hover:bg-white hover:text-black border border-white/[0.05] rounded-sm transition-all duration-500 cursor-none" title="Explore Metadata">
                                                <Globe size={20} strokeWidth={1} />
                                            </a>
                                            <button className="w-14 h-14 flex items-center justify-center bg-white/[0.02] hover:bg-accent hover:border-accent hover:text-white border border-white/[0.05] rounded-sm transition-all duration-500 cursor-none" title="Export Evidence">
                                                <Share2 size={20} strokeWidth={1} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-12 pt-10 border-t border-white/[0.03]">
                                        <div className="flex items-center gap-4">
                                            <div className="w-2 h-2 rounded-full bg-success shadow-[0_0_10px_var(--success)]" />
                                            <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Binary Validated</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Clock size={12} className="text-white/20" />
                                            <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Anchored: {new Date(cred.issuedAt * 1000).toLocaleDateString()}</span>
                                        </div>
                                        <div className="ml-auto">
                                            <div className="flex items-center gap-2">
                                                <div className="h-1 w-8 bg-accent/20 rounded-full" />
                                                <div className="h-1 w-2 bg-accent/10 rounded-full" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))
                    ) : (
                    <div className="p-40 rounded-sm border border-dashed border-white/[0.03] bg-white/[0.01] flex flex-col items-center justify-center text-center group/empty relative overflow-hidden">
                        <div className="absolute inset-0 bg-accent/2 blur-[80px] rounded-full opacity-20" />
                        <Activity className="text-white/5 mb-10 group-hover/empty:text-accent/20 transition-colors duration-1000" size={64} strokeWidth={1} />
                        <h4 className="text-[11px] font-black text-white/20 uppercase tracking-[1em] relative z-10">No Lattice Records</h4>
                        <p className="text-[9px] font-black text-white/5 uppercase tracking-[0.5em] mt-4 relative z-10">Searching decentralized indexing nodes...</p>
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


