import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, Wifi, WifiOff, Server, Clock } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const IntelFeed = ({ backendOnline }) => {
  const [events, setEvents] = useState([])
  const [lastPing, setLastPing] = useState(null)

  // Ping backend and log real events
  const pingBackend = useCallback(async () => {
    try {
      const start = Date.now()
      const res = await fetch(`${API_URL}/`)
      const latency = Date.now() - start
      
      if (res.ok) {
        const data = await res.json()
        setLastPing(latency)
        const newEvent = {
          id: Date.now(),
          type: 'HEALTH_CHECK',
          detail: `${data.status} · v${data.version || '?'}`,
          latency: `${latency}ms`,
          network: data.network || 'Unknown',
          time: new Date().toLocaleTimeString()
        }
        setEvents(prev => [newEvent, ...prev.slice(0, 4)])
      }
    } catch {
      const newEvent = {
        id: Date.now(),
        type: 'CONNECTION_LOST',
        detail: 'Backend unreachable',
        latency: '—',
        network: '—',
        time: new Date().toLocaleTimeString()
      }
      setEvents(prev => [newEvent, ...prev.slice(0, 4)])
      setLastPing(null)
    }
  }, [])

  useEffect(() => {
    pingBackend()
    const interval = setInterval(pingBackend, 20000)
    return () => clearInterval(interval)
  }, [pingBackend])

  return (
    <div className="fixed bottom-6 left-6 z-50 hidden xl:block pointer-events-none">
      <div className="flex items-center gap-2 mb-3 ml-1">
        <Activity size={10} className="text-teal-400" />
        <span className="text-[10px] font-semibold uppercase tracking-widest text-white/20">
          Network Activity
        </span>
      </div>
      
      <AnimatePresence mode="popLayout">
        {events.slice(0, 3).map((event) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, x: 0, height: 'auto', marginBottom: 8 }}
            exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
            className="card p-3 flex items-center gap-3 min-w-[240px] bg-black/80 backdrop-blur-lg pointer-events-auto"
          >
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              event.type === 'CONNECTION_LOST' ? 'bg-red-500/10 text-red-400' : 'bg-white/[0.04] text-teal-400/50'
            }`}>
              {event.type === 'CONNECTION_LOST' ? <WifiOff size={12} /> : <Server size={12} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold text-white/25 uppercase tracking-wider">{event.type.replace(/_/g, ' ')}</span>
                <span className="text-[9px] font-mono text-white/15">{event.latency}</span>
              </div>
              <div className="flex items-center justify-between mt-0.5">
                <span className="text-[10px] text-white/35">{event.detail}</span>
                <span className="text-[9px] text-white/10">{event.time}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default IntelFeed
