import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, LayoutDashboard, Search, PlusCircle, Menu, X } from 'lucide-react'
import PublicVerifier from './components/PublicVerifier'
import AdminPanel from './components/AdminPanel'
import UserDashboard from './components/UserDashboard'
import LandingHero from './components/LandingHero'
import IntelFeed from './components/IntelFeed'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
import LuxuryBackground from './components/LuxuryBackground'

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [backendOnline, setBackendOnline] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Real backend health check
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch(`${API_URL}/`)
        if (res.ok) {
          setBackendOnline(true)
        } else {
          setBackendOnline(false)
        }
      } catch {
        setBackendOnline(false)
      }
    }
    checkBackend()
    const interval = setInterval(checkBackend, 15000)
    return () => clearInterval(interval)
  }, [])

  const navItems = [
    { id: 'verifier', name: 'Verify', icon: Search },
    { id: 'admin', name: 'Issue', icon: PlusCircle },
    { id: 'dashboard', name: 'Profile', icon: LayoutDashboard },
  ]

  return (
    <div className="min-h-screen relative text-white overflow-x-hidden">
      <LuxuryBackground />
      
      {/* ── Header ── */}
      <header className="fixed top-0 left-0 right-0 z-[100]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="card px-6 py-3 flex items-center justify-between backdrop-blur-xl bg-black/70">
            
            {/* Logo */}
            <button 
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-3 group"
              id="logo-btn"
            >
              <div className="relative">
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
                  <Shield className="w-4 h-4 text-black" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight">
                  Cred<span className="text-teal-400">X</span>
                </span>
                <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/25 hidden sm:block">
                  Protocol
                </span>
              </div>
            </button>
            
            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    id={`nav-${item.id}`}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 px-5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 relative ${
                      activeTab === item.id 
                      ? 'text-white' 
                      : 'text-white/50 hover:text-white/80'
                    }`}
                  >
                    {activeTab === item.id && (
                      <motion.div 
                        layoutId="nav-pill"
                        className="absolute inset-0 bg-white/[0.08] rounded-lg"
                        transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                      />
                    )}
                    <Icon size={14} className="relative z-10" />
                    <span className="relative z-10 uppercase">{item.name}</span>
                  </button>
                )
              })}
            </nav>

            {/* Status + Mobile Toggle */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.05]">
                <div className={`w-1.5 h-1.5 rounded-full ${
                  backendOnline === null ? 'bg-yellow-500 animate-pulse' :
                  backendOnline ? 'bg-emerald-500' : 'bg-red-500'
                }`} />
                <span className="text-[10px] font-semibold text-white/60 uppercase tracking-wider">
                  {backendOnline === null ? 'Checking' : backendOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              
              {/* Mobile menu button */}
              <button 
                className="md:hidden p-2 rounded-lg bg-white/[0.05] text-white/50"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                id="mobile-menu-btn"
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {/* Mobile dropdown */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="md:hidden mt-2 card p-2 backdrop-blur-xl bg-black/80"
              >
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false) }}
                      className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        activeTab === item.id ? 'bg-white/[0.08] text-white' : 'text-white/40'
                      }`}
                    >
                      <Icon size={16} />
                      {item.name}
                    </button>
                  )
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="pt-24 pb-32">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
              >
                <LandingHero onNavigate={setActiveTab} />
              </motion.div>
            )}
            {activeTab === 'verifier' && (
              <motion.div
                key="verifier"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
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
                transition={{ duration: 0.4 }}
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
                transition={{ duration: 0.4 }}
              >
                <UserDashboard />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* IntelFeed removed */}
    </div>
  )
}

export default App
