import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, LayoutDashboard, Search, PlusCircle, Activity, Globe, Zap, Bell, ChevronLeft } from 'lucide-react'
import PublicVerifier from './components/PublicVerifier'
import AdminPanel from './components/AdminPanel'
import UserDashboard from './components/UserDashboard'
import LandingHero from './components/LandingHero'

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e) => setPosition({ x: e.clientX, y: e.clientY })
    const handleMouseOver = (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.closest('button') || e.target.tagName === 'A') {
        setIsHovering(true)
      } else {
        setIsHovering(false)
      }
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseover', handleMouseOver)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseover', handleMouseOver)
    }
  }, [])

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-accent pointer-events-none z-[9999] opacity-50"
        animate={{
          x: position.x - 16,
          y: position.y - 16,
          scale: isHovering ? 2 : 1,
          backgroundColor: isHovering ? 'var(--accent)' : 'transparent',
        }}
        transition={{ type: 'spring', damping: 20, stiffness: 250, mass: 0.5 }}
      />
      <motion.div
        className="fixed top-0 left-0 w-1 h-1 bg-white rounded-full pointer-events-none z-[9999]"
        animate={{ x: position.x - 2, y: position.y - 2 }}
        transition={{ type: 'spring', damping: 30, stiffness: 1000, mass: 0.1 }}
      />
    </>
  )
}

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
               <div className="h-8 w-[1px] bg-white/[0.05]" />
               <div className="flex flex-col items-end">
                  <span className="text-[11px] font-black text-white tabular-nums tracking-tighter">#{blockHeight.toLocaleString()}</span>
                  <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest">Sequence Index</span>
               </div>
            </div>
            
            <button className="relative group overflow-hidden bg-white text-black px-8 py-3 rounded-sm text-[10px] font-black uppercase tracking-[0.3em] transition-all hover:scale-105 active:scale-95 cursor-none">
                <span className="relative z-10">Access Node</span>
                <div className="absolute inset-0 bg-accent translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'home' ? (
            <motion.div
                key="landing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, filter: 'blur(20px)', scale: 1.1 }}
                transition={{ duration: 0.8 }}
            >
                <LandingHero onEnter={() => setActiveTab('verifier')} />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-screen-2xl mx-auto px-10 pt-44 pb-20"
            >
              <div className="mb-20 flex items-center justify-between border-b border-white/[0.03] pb-10">
                  <div className="flex items-center gap-8">
                      <button 
                        onClick={() => setActiveTab('home')}
                        className="w-12 h-12 flex items-center justify-center rounded-sm bg-white/[0.02] border border-white/[0.05] hover:bg-white hover:text-black transition-all group cursor-none"
                      >
                          <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                      </button>
                      <div className="h-10 w-[1px] bg-white/[0.05]" />
                      <div>
                          <h2 className="text-[10px] font-black tracking-[0.5em] uppercase text-accent mb-2 opacity-50">Operation Protocol</h2>
                          <p className="text-3xl font-black tracking-tighter text-white uppercase italic">{activeTab}</p>
                      </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                       <div className="flex items-center gap-3">
                          <div className="px-4 py-1.5 bg-accent/10 border border-accent/20 rounded-full">
                              <span className="text-[9px] font-black text-accent uppercase tracking-[0.2em]">Quantum Enclave Active</span>
                          </div>
                      </div>
                      <span className="text-[8px] font-bold text-white/10 uppercase tracking-[0.3em]">Latency: 1.2ms • SHA-256 Hardened</span>
                  </div>
              </div>

              <div className="relative">
                {activeTab === 'verifier' && <PublicVerifier />}
                {activeTab === 'admin' && <AdminPanel />}
                {activeTab === 'dashboard' && <UserDashboard />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-10 left-0 right-0 z-[100] px-8 lg:hidden">
         <div className="glass-card rounded-sm p-2 flex justify-around border-white/[0.05] backdrop-blur-3xl bg-black/90 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-20" />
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
    </div>
  )
}

export default App
