import React from 'react'
import { motion } from 'framer-motion'
import { Shield, Zap, Lock, Globe, Sparkles, ChevronRight, Activity, ArrowRight } from 'lucide-react'
import TrustGlobe from './TrustGlobe'

const LandingHero = ({ onEnter }) => {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center pt-20 overflow-hidden font-['Inter'] bg-[#020202]">
      {/* 3D Centerpiece */}
      <TrustGlobe />

      {/* Grid Overlay */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

      <div className="max-w-7xl mx-auto px-10 relative z-10 text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-3xl mb-4 group cursor-pointer hover:border-accent/40 transition-all duration-500"
        >
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_15px_var(--accent)]" />
          <span className="text-[10px] uppercase font-black tracking-[0.3em] text-white/50 group-hover:text-white transition-colors">Protocol v4.0.2 • Mainnet Active</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="space-y-4"
        >
          <h1 className="text-7xl md:text-[9rem] font-black tracking-tighter leading-[0.8] text-white uppercase italic">
            ELITE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-accent-alt to-accent bg-[length:200%_auto] animate-gradient-x">CREDENTIAL</span> <br />
            <span className="text-white/10">INTELLIGENCE</span>
          </h1>
          <p className="text-lg md:text-xl text-white/40 max-w-3xl mx-auto font-medium leading-relaxed tracking-wide mt-8">
            The global standard for decentralized integrity. 
            TrustChainX synthesizes binary proofs into immutable ledger evidence, 
            eliminating forgery with zero-latency resolution.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="flex flex-col md:flex-row items-center justify-center gap-8 pt-8"
        >
          <button
            onClick={onEnter}
            className="group relative px-12 py-5 bg-white text-black font-black uppercase tracking-[0.4em] text-[12px] rounded-sm overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.1)]"
          >
            <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="relative z-10 group-hover:text-white transition-colors flex items-center gap-4">
              Initialize Audit <ArrowRight size={16} />
            </span>
          </button>
          
          <button
            className="group px-10 py-5 rounded-sm border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] text-[12px] font-black uppercase tracking-[0.4em] transition-all flex items-center gap-4"
          >
            Access Core Docs <ChevronRight size={16} className="text-accent group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Global Network Pulse */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-24 max-w-5xl mx-auto"
        >
          {[
            { label: 'Network Latency', value: '42ms', trend: 'OPTIMAL' },
            { label: 'Nodes Active', value: '1,402', trend: '+12% H' },
            { label: 'Evidence Vault', value: '8.4PB', trend: 'SECURED' },
            { label: 'Security Tier', value: 'Level 5', trend: 'SHA-256' }
          ].map((stat, i) => (
            <div key={i} className="glass-card p-6 rounded-lg text-left border-white/[0.03] bg-white/[0.01] group hover:bg-white/[0.03] transition-all duration-700">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] group-hover:text-white/40">{stat.label}</p>
                    <div className="w-1 h-1 rounded-full bg-accent group-hover:scale-[3] transition-transform duration-500" />
                </div>
                <div className="flex items-baseline gap-3">
                    <span className="text-xl font-bold tracking-tight text-white/80 group-hover:text-white">{stat.value}</span>
                    <span className="text-[8px] font-black text-accent-alt uppercase tracking-widest">{stat.trend}</span>
                </div>
            </div>
          ))}
        </motion.div>
      </div>
      
      {/* Scroll Indicator */}
      <motion.div 
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-20"
      >
        <span className="text-[8px] font-black uppercase tracking-[0.5em]">System Scroll</span>
        <div className="w-[1px] h-12 bg-gradient-to-b from-accent to-transparent" />
      </motion.div>
    </div>
  )
}

export default LandingHero

