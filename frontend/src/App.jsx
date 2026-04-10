import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, LayoutDashboard, Search, PlusCircle, Activity, Globe, Zap, Bell, ChevronLeft } from 'lucide-react'
import PublicVerifier from './components/PublicVerifier'
import AdminPanel from './components/AdminPanel'
import UserDashboard from './components/UserDashboard'
import LandingHero from './components/LandingHero'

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
    <div className="min-h-screen bg-elite-mesh relative overflow-hidden font-['Inter'] text-white">
      {/* Subtle Background Gradients */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-1/2 h-1/2 bg-blue-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-1/2 h-1/2 bg-emerald-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-[100] px-8 pt-8 pointer-events-none">
        <div className="max-w-screen-2xl mx-auto glass-card rounded-xl border-white/5 px-10 py-5 flex items-center justify-between pointer-events-auto backdrop-blur-md bg-black/40 shadow-sm relative">
          <div 
            className="flex items-center gap-4 group cursor-pointer" 
            onClick={() => setActiveTab('home')}
          >
            <div className="bg-white p-2 rounded flex items-center justify-center transition-all duration-300">
              <Shield className="w-5 h-5 text-black" />
            </div>
            <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-white">
                TRUSTCHAIN<span className="text-white/40">X</span>
                </span>
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/20">Enterprise Grade Protocol</span>
            </div>
          </div>
          
          <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] p-1 rounded-lg border border-white/5">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-8 py-2.5 rounded-md transition-all duration-300 relative group/nav ${
                    activeTab === item.id 
                    ? 'text-black font-bold' 
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                  }`}
                >
                   {activeTab === item.id && (
                    <motion.div 
                        layoutId="active-nav"
                        className="absolute inset-0 bg-white rounded-md -z-10"
                        transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                    />
                  )}
                  <Icon size={14} className={activeTab === item.id ? 'opacity-90' : 'opacity-40 group-hover/nav:opacity-100'} />
                  <span className="text-[10px] uppercase font-bold tracking-widest">{item.name}</span>
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-8">
            <div className="hidden xl:flex items-center gap-6">
               <div className="flex flex-col items-end">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-bold text-white uppercase tracking-[0.2em]">Operational</span>
                  </div>
                  <span className="text-[8px] font-medium text-white/20 uppercase tracking-widest">Mainnet Sync: 100%</span>
               </div>
               <div className="h-8 w-[1px] bg-white/5" />
               <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-white/80 tabular-nums">#{blockHeight.toLocaleString()}</span>
                  <span className="text-[8px] font-medium text-white/10 uppercase tracking-widest">Global Sequence</span>
               </div>
            </div>
            
            <button className="bg-white text-black hover:bg-neutral-200 px-6 py-2.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all">
                Access Node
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
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
            >
                <LandingHero onEnter={() => setActiveTab('verifier')} />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="max-w-screen-2xl mx-auto px-8 py-44"
            >
              <div className="mb-16 flex items-center justify-between border-b border-white/5 pb-8">
                  <div className="flex items-center gap-6">
                      <button 
                        onClick={() => setActiveTab('home')}
                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 hover:bg-white hover:text-black transition-all group"
                      >
                          <ChevronLeft size={16} />
                      </button>
                      <div className="h-6 w-[1px] bg-white/10" />
                      <div>
                          <h2 className="text-xs font-bold tracking-[0.3em] uppercase opacity-20 mb-1">Operational Cluster</h2>
                          <p className="text-xl font-bold tracking-tight text-white uppercase">{activeTab}</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-3">
                      <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Secure Connection</span>
                      </div>
                  </div>
              </div>

              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                {activeTab === 'verifier' && <PublicVerifier />}
                {activeTab === 'admin' && <AdminPanel />}
                {activeTab === 'dashboard' && <UserDashboard />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-8 left-0 right-0 z-[100] px-8 lg:hidden">
         <div className="glass-card rounded-xl p-1.5 flex justify-around border-white/10 backdrop-blur-3xl bg-black/80 shadow-2xl overflow-hidden">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`p-4 rounded-lg transition-all duration-300 relative ${
                    activeTab === item.id ? 'text-black' : 'text-white/40'
                  }`}
                >
                   {activeTab === item.id && (
                      <motion.div 
                        layoutId="mobile-nav" 
                        className="absolute inset-0 bg-white rounded-lg -z-10" 
                      />
                   )}
                  <Icon size={20} />
                </button>
              )
            })}
         </div>
      </footer>
    </div>
  )
}

export default App
