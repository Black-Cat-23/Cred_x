import React, { useMemo } from 'react'
import { motion } from 'framer-motion'

const EvidenceLattice = ({ credentials }) => {
    // Generate nodes and edges for the lattice based on credentials
    const { nodes, edges } = useMemo(() => {
        const nodes = []
        const edges = []
        const center = { x: 200, y: 200 }
        
        // Central Identity Node
        nodes.push({ id: 'core', x: center.x, y: center.y, type: 'core', label: 'IDENTITY_ROOT' })

        if (!credentials) return { nodes, edges }

        credentials.forEach((cert, i) => {
            const angle = (i / credentials.length) * Math.PI * 2
            const radius = 120
            const x = center.x + Math.cos(angle) * radius
            const y = center.y + Math.sin(angle) * radius
            
            const certId = `cert-${i}`
            nodes.push({ 
                id: certId, 
                x, y, 
                type: 'cert', 
                label: cert.courseName?.substring(0, 10) + '...' 
            })
            
            // Connect to core
            edges.push({ from: 'core', to: certId })

            // Random cross-links to simulate "Neural Interlocking"
            if (i > 0) {
                edges.push({ from: `cert-${i-1}`, to: certId, type: 'neural' })
            }
        })

        return { nodes, edges }
    }, [credentials])

    return (
        <div className="relative w-full aspect-square max-w-[400px] mx-auto overflow-visible group/lattice">
            <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-[0_0_20px_rgba(168,85,247,0.1)]">
                {/* Defs for gradients */}
                <defs>
                    <linearGradient id="linkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="var(--accent-alt)" stopOpacity="0.2" />
                    </linearGradient>
                </defs>

                {/* Edges */}
                {edges.map((edge, i) => {
                    const fromNode = nodes.find(n => n.id === edge.from)
                    const toNode = nodes.find(n => n.id === edge.to)
                    return (
                        <motion.line
                            key={i}
                            x1={fromNode.x}
                            y1={fromNode.y}
                            x2={toNode.x}
                            y2={toNode.y}
                            stroke={edge.type === 'neural' ? 'rgba(6, 182, 212, 0.1)' : 'url(#linkGradient)'}
                            strokeWidth={edge.type === 'neural' ? 1 : 1.5}
                            strokeDasharray={edge.type === 'neural' ? '4 2' : 'none'}
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 1.5, delay: i * 0.1 }}
                        />
                    )
                })}

                {/* Nodes */}
                {nodes.map((node, i) => (
                    <motion.g
                        key={node.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5, delay: i * 0.1, type: 'spring' }}
                    >
                        <circle 
                            cx={node.x} 
                            cy={node.y} 
                            r={node.type === 'core' ? 12 : 6} 
                            className={`${node.type === 'core' ? 'fill-accent' : 'fill-white/10'} transition-all duration-500`}
                        />
                        {node.type === 'core' && (
                            <motion.circle 
                                cx={node.x} 
                                cy={node.y} 
                                r={20} 
                                className="fill-accent/10"
                                animate={{ scale: [1, 1.5, 1] }}
                                transition={{ repeat: Infinity, duration: 4 }}
                            />
                        )}
                        <text 
                            x={node.x} 
                            y={node.y + (node.type === 'core' ? 30 : 20)} 
                            className="text-[8px] font-black uppercase tracking-widest fill-white/20 text-center"
                            textAnchor="middle"
                        >
                            {node.label}
                        </text>
                    </motion.g>
                ))}
            </svg>
        </div>
    )
}

export default EvidenceLattice
