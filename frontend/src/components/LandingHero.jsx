import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, ChevronRight, Database, Globe, Cpu, ArrowRight, Search, PlusCircle, LayoutDashboard, Play } from 'lucide-react'

const LandingHero = ({ onNavigate }) => {

  const [showArch, setShowArch] = useState(false)

  const features = [
    {
      icon: Search,
      title: 'Verify Credentials',
      desc: 'Upload any document to instantly verify its authenticity against the blockchain ledger.',
      action: 'verifier',
      cta: 'Start Audit'
    },
    {
      icon: PlusCircle,
      title: 'Issue Credentials',
      desc: 'Anchor new credentials on-chain with SHA-256 hashing and IPFS pinning.',
      action: 'admin',
      cta: 'Issue Now'
    },
    {
      icon: LayoutDashboard,
      title: 'Trust Profiles',
      desc: 'Search any wallet to view their credential portfolio and AI trust analysis.',
      action: 'dashboard',
      cta: 'View Profiles'
    },
  ]

  const archSteps = [
    { icon: Database, title: 'Evidence Ingestion', desc: 'SHA-256 hash computed. File pinned to IPFS via Pinata. Metadata embedded into PDF.' },
    { icon: Cpu, title: 'AI Trust Analysis', desc: 'Multi-dimensional scoring: issuer reputation, hash integrity, temporal consistency, Sybil resistance.' },
    { icon: Globe, title: 'On-Chain Finality', desc: 'Soulbound Token (ERC-721) minted on Polygon. Immutable, non-transferable proof of credential.' },
  ]

  return (
    <div className="relative pt-28 pb-20">
      {/* Hero */}
      <div className="text-center max-w-4xl mx-auto relative z-10 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-full bg-white/[0.04] border border-white/[0.06] mb-12">
            <div className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-widest text-teal-300">
              Decentralized Credential Intelligence
            </span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            <span className="text-white">
              The world's first autonomous
            </span>
            <br />
            <span className="text-teal-400">smarter trust network</span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto leading-relaxed font-medium">
            CredX combines cryptographic proof with AI-driven intelligence to eliminate credential fraud — establishing a global standard for institutional integrity.
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-4 pt-6"
        >
          <button 
            onClick={() => onNavigate('verifier')}
            className="btn btn-primary px-8 py-3.5 text-sm group rounded-full font-bold"
            id="hero-cta-verify"
          >
            Start Verification <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
          <button 
            onClick={() => setShowArch(!showArch)}
            className="btn btn-outline px-8 py-3.5 text-sm rounded-full flex items-center gap-2 border-white/20 hover:border-white/40 bg-white/[0.02]"
            id="hero-cta-arch"
          >
            <Play size={14} className="fill-white" />
            {showArch ? 'Hide Architecture' : 'Play Video'}
          </button>
        </motion.div>
      </div>

      {/* Architecture Expandable */}
      <AnimatePresence>
        {showArch && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-w-5xl mx-auto mt-20 overflow-hidden"
          >
            <div className="card p-10 relative z-10">
              <div className="text-center mb-12">
                <span className="section-label">How It Works</span>
                <h3 className="text-2xl font-bold tracking-tight mt-2">The Trust Pipeline</h3>
                <p className="text-white/50 mt-2 max-w-lg mx-auto">
                  A three-stage cryptographic validation engine.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {archSteps.map((step, i) => {
                  const Icon = step.icon
                  return (
                    <div key={i} className="text-center space-y-4 p-6 rounded-xl hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center justify-center gap-3 mb-2">
                        <span className="text-xs font-mono text-white/30 font-bold">{String(i + 1).padStart(2, '0')}</span>
                        <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/15 flex items-center justify-center text-teal-400">
                          <Icon size={22} />
                        </div>
                      </div>
                      <h4 className="font-semibold text-lg">{step.title}</h4>
                      <p className="text-sm text-white/50 leading-relaxed">{step.desc}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feature Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-28 relative z-10"
      >
        {features.map((feat, i) => {
          const Icon = feat.icon
          return (
            <button
              key={i}
              id={`feature-card-${feat.action}`}
              onClick={() => onNavigate(feat.action)}
              className="card p-8 text-left group cursor-pointer hover:border-teal-500/20 rounded-2xl"
            >
              <div className="w-12 h-12 rounded-full bg-teal-500/10 border border-teal-500/15 flex items-center justify-center text-teal-400 mb-6 group-hover:bg-teal-500/15 transition-colors">
                <Icon size={20} />
              </div>
              <h3 className="text-xl font-bold mb-3 group-hover:text-teal-400 transition-colors">{feat.title}</h3>
              <p className="text-sm text-white/50 leading-relaxed mb-8">{feat.desc}</p>
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity">
                {feat.cta} <ArrowRight size={14} />
              </div>
            </button>
          )
        })}
      </motion.div>

      {/* ── National Impact Section ── */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="mt-32 max-w-5xl mx-auto border-t border-white/[0.06] pt-20 pb-10"
      >
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 mb-6">
            <Globe size={14} className="text-teal-400" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-teal-300">National Scale Infrastructure</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Securing the Global Economy.</h2>
          <p className="text-white/50 max-w-2xl mx-auto text-sm leading-relaxed">
            CredX is designed to handle national-level credential issuance, eliminating billions in CV fraud while providing instant, cryptographically secure verification for employers, governments, and institutions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-8 text-center hover:bg-white/[0.03] transition-colors">
            <h4 className="text-4xl font-extrabold text-white mb-2">$1B+</h4>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">Fraud Mitigated</p>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-8 text-center hover:bg-white/[0.03] transition-colors relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-teal-500/50 blur-[4px]" />
            <h4 className="text-4xl font-extrabold text-white mb-2">0-Trust</h4>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">Mathematical Proof</p>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-8 text-center hover:bg-white/[0.03] transition-colors">
            <h4 className="text-4xl font-extrabold text-white mb-2">&lt;1s</h4>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">Audit Resolution</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default LandingHero
