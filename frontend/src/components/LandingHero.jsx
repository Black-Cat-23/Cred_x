import React from 'react'
import { motion } from 'framer-motion'
import { Shield, Zap, Lock, Globe, Sparkles, ChevronRight, Activity } from 'lucide-react'

const LandingHero = ({ onEnter }) => {
  return (
    <div className="relative min-h-[90vh] flex flex-col items-center justify-center pt-20 overflow-hidden font-['Inter']">
      {/* Subtle Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="max-w-7xl mx-auto px-10 relative z-10 text-center space-y-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-3 px-6 py-2 rounded-lg bg-white/[0.03] border border-white/5 backdrop-blur-xl mb-6"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/40">Protocol v4.0.2 Stable Release</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="space-y-6"
        >
          <h1 className="text-6xl md:text-[8rem] font-black tracking-tight leading-[0.9] text-white uppercase italic">
            DECENTRALIZED <br />
            <span className="text-white/20">INTEGRITY</span> <br />
            INFRASTRUCTURE
          </h1>
          <p className="text-lg md:text-xl text-white/40 max-w-2xl mx-auto font-medium leading-relaxed">
            Eliminate document forgery with enterprise-grade cryptographic watermarking. 
            TrustChainX anchors binary evidence to the immutable ledger for instant, one-click validation.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex flex-col md:flex-row items-center justify-center gap-6 pt-8"
        >
          <button
            onClick={onEnter}
            className="group relative bg-white text-black font-bold px-14 py-5 rounded-md overflow-hidden transition-all hover:bg-neutral-200 active:scale-95 shadow-2xl"
          >
            <span className="relative z-10 flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] font-black">
              Start Audit Session
            </span>
          </button>
          
          <button
            className="px-10 py-5 rounded-md border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] text-[11px] font-black uppercase tracking-[0.3em] transition-all"
          >
            Docs / Whitepaper
          </button>
        </motion.div>

        {/* Tactical Intel Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-24 max-w-6xl mx-auto"
        >
          {[
            { label: 'Latency', value: '42ms', unit: 'avg' },
            { label: 'Anchor Nodes', value: '1,402+', unit: 'global' },
            { label: 'Throughput', value: 'Unlimited', unit: 'ipfs' },
            { label: 'Security', value: 'SHA-256', unit: 'hardened' }
          ].map((stat, i) => (
            <div key={i} className="glass-card p-8 rounded-xl text-left space-y-2 border-white/5 bg-white/[0.01]">
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold tracking-tight">{stat.value}</span>
                    <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">{stat.unit}</span>
                </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

export default LandingHero
