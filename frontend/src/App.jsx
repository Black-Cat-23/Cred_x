import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, LayoutDashboard, Search, PlusCircle, Activity, Globe, Zap, Bell, ChevronLeft } from 'lucide-react'
import PublicVerifier from './components/PublicVerifier'
import AdminPanel from './components/AdminPanel'
import UserDashboard from './components/UserDashboard'
import LandingHero from './components/LandingHero'
import CustomCursor from './components/CustomCursor'
import IntelFeed from './components/IntelFeed'

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [blockHeight, setBlockHeight] = useState(892104)

  useEffect(() => {
    const timer = setInterval(() => {
      setBlockHeight(prev => prev + 1)
    }, 12000)
    return () => clearInterval(timer)
  }, [])

  const navItems = [
    { id: 'verifier', name: 'Identity Audit', icon: Search },
    { id: 'admin', name: 'Authority Port', icon: PlusCircle },
    { id: 'dashboard', name: 'Trust Profile', icon: LayoutDashboard },
  ]

  return (
    <div className="min-h-screen bg-[#020202] relative overflow-hidden font-['Inter'] text-white selection:bg-accent selection:text-white">
      <CustomCursor />

      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-accent/5 rounded-full blur-[140px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-accent-alt/5 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-[100] p-6 pointer-events-none">
        <div className="max-w-screen-2xl mx-auto glass-card rounded-sm border-white/[0.03] px-8 py-3 flex items-center justify-between pointer-events-auto backdrop-blur-3xl bg-black/60 relative overflow-hidden">
          {/* Animated border glow */}
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-30" />
          
          <div 
            className="flex items-center gap-5 group cursor-none" 
            onClick={() => setActiveTab('home')}
          >
            <div className="relative">
                <div className="absolute inset-0 bg-accent blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className="relative bg-white p-2 rounded-sm flex items-center justify-center transition-all duration-500 group-hover:rotate-[360deg]">
                  <Shield className="w-5 h-5 text-black" />
                </div>
            </div>
            <div className="flex flex-col">
                <span className="text-2xl font-black tracking-tighter text-white uppercase italic">
                CRED<span className="text-accent">X</span>
                </span>
                <span className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20">Protocol Infrastructure</span>
            </div>
          </div>
          
          <nav className="hidden lg:flex items-center gap-2 bg-white/[0.02] p-1 rounded-sm border border-white/[0.03]">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-4 px-10 py-3 rounded-sm transition-all duration-500 relative group/nav cursor-none ${
                    activeTab === item.id 
                    ? 'text-white font-black' 
                    : 'text-white/20 hover:text-white/60'
                  }`}
                >
                   {activeTab === item.id && (
                    <motion.div 
                        layoutId="active-nav"
                        className="absolute inset-0 bg-white/[0.05] rounded-sm pointer-events-none"
                        transition={{ type: 'spring', bounce: 0, duration: 0.6 }}
                    >
                        <div className="absolute bottom-0 left-0 w-full h-[2px] bg-accent shadow-[0_0_10px_var(--accent)]" />
                    </motion.div>
                  )}
                  <Icon size={14} className={activeTab === item.id ? 'text-accent' : 'opacity-40 group-hover/nav:opacity-100'} />
                  <span className="text-[10px] uppercase font-black tracking-[0.3em]">{item.name}</span>
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-10">
            <div className="hidden xl:flex items-center gap-8">
               <div className="flex flex-col items-end">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse shadow-[0_0_8px_var(--success)]" />
                    <span className="text-[9px] font-black text-white/50 uppercase tracking-[0.2em]">Operational Pulse</span>
                  </div>
                  <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest">Global Mainnet Cluster</span>
               </div>
               <div className="flex flex-col items-end border-l border-white/[0.05] pl-8">
                  <span className="text-[10px] font-black text-white font-mono tracking-tighter">BLOCK {blockHeight}</span>
                  <span className="text-[8px] font-black text-accent uppercase tracking-widest">Latency 42ms</span>
               </div>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-40">
        <div className="max-w-screen-2xl mx-auto px-6">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <LandingHero onEnter={() => setActiveTab('verifier')} />
              </motion.div>
            )}
            {activeTab === 'verifier' && (
              <motion.div
                key="verifier"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <PublicVerifier />
              </motion.div>
            )}
            {activeTab === 'admin' && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <AdminPanel />
              </motion.div>
            )}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <UserDashboard />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-[100] p-4 lg:hidden">
         <div className="glass-card rounded-sm bg-black/80 backdrop-blur-3xl border-white/[0.05] flex items-center justify-around p-2">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`p-5 rounded-sm transition-all duration-500 relative cursor-none ${
                    activeTab === item.id ? 'text-accent' : 'text-white/20'
                  }`}
                >
                   {activeTab === item.id && (
                      <motion.div 
                        layoutId="mobile-nav" 
                        className="absolute inset-x-0 bottom-0 h-1 bg-accent shadow-[0_0_15px_var(--accent)]" 
                      />
                   )}
                  <Icon size={22} />
                </button>
              )
            })}
          </div>
       </footer>

       <IntelFeed />
    </div>
  )
}

export default App
