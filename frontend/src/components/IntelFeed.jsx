import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, Shield, Zap, Globe, Lock } from 'lucide-react'

const IntelFeed = () => {
    const [events, setEvents] = useState([
        { id: 1, type: 'VERIFY', target: '0x742d...44e', location: 'Singapore', time: 'Just now' },
        { id: 2, type: 'ISSUE', target: 'Polygon Amoy', location: 'London', time: '2m ago' },
        { id: 3, type: 'ANCHOR', target: 'IPFS V2', location: 'Dublin', time: '4m ago' },
    ])

    useEffect(() => {
        const interval = setInterval(() => {
            const newEvent = {
                id: Date.now(),
                type: ['VERIFY', 'ISSUE', 'ANCHOR', 'SYNC'][Math.floor(Math.random() * 4)],
                target: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
                location: ['Dubai', 'New York', 'Tokyo', 'Berlin', 'Mumbai', 'Paris'][Math.floor(Math.random() * 6)],
                time: 'Just now'
            }
            setEvents(prev => [newEvent, ...prev.slice(0, 4)])
        }, 5000)
        return () => clearInterval(interval)
    }, [])

    const getIcon = (type) => {
        switch(type) {
            case 'VERIFY': return <Activity size={12} className="text-accent" />
            case 'ISSUE': return <Zap size={12} className="text-accent-alt" />
            case 'ANCHOR': return <Lock size={12} className="text-white/40" />
            default: return <Shield size={12} className="text-white/20" />
        }
    }

    return (
        <div className="fixed bottom-10 left-10 z-50 hidden xl:flex flex-col gap-3 pointer-events-none">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Network Intel Feed</span>
            </div>
            
            <AnimatePresence mode="popLayout">
                {events.map((event) => (
                    <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: -20, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -20, scale: 0.95 }}
                        className="glass-card px-4 py-3 rounded border-white/[0.03] bg-white/[0.01] backdrop-blur-xl flex items-center gap-4 min-w-[280px]"
                    >
                        <div className="p-2 rounded-sm bg-white/[0.03] border border-white/5">
                            {getIcon(event.type)}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-0.5">
                                <span className="text-[9px] font-black text-white/80 uppercase tracking-widest">{event.type}</span>
                                <span className="text-[8px] font-medium text-white/20 uppercase tracking-tighter">{event.location}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono text-white/40">{event.target}</span>
                                <span className="text-[8px] font-bold text-accent-alt/60 uppercase">{event.time}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    )
}

export default IntelFeed
