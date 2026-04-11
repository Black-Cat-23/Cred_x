import React, { useMemo } from 'react'
import { motion } from 'framer-motion'

const EvidenceLattice = ({ credentials }) => {
  const { nodes, edges } = useMemo(() => {
    const nodes = []
    const edges = []
    const center = { x: 150, y: 150 }
    nodes.push({ id: 'core', x: center.x, y: center.y, type: 'core', label: 'IDENTITY' })
    if (!credentials || credentials.length === 0) return { nodes, edges }

    credentials.forEach((cert, i) => {
      const angle = (i / credentials.length) * Math.PI * 2 - Math.PI / 2
      const radius = 80
      const x = center.x + Math.cos(angle) * radius
      const y = center.y + Math.sin(angle) * radius
      const certId = `cert-${i}`
      nodes.push({ 
        id: certId, x, y, type: 'cert', 
        label: cert.courseName?.substring(0, 8)?.toUpperCase() || `CERT-${i}`
      })
      edges.push({ from: 'core', to: certId })
    })
    return { nodes, edges }
  }, [credentials])

  return (
    <div className="relative w-full aspect-square max-w-[260px] mx-auto">
      <svg viewBox="0 0 300 300" className="w-full h-full">
        <defs>
          <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(99,102,241,0.2)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.03)" />
          </linearGradient>
        </defs>

        {edges.map((edge, i) => {
          const fromNode = nodes.find(n => n.id === edge.from)
          const toNode = nodes.find(n => n.id === edge.to)
          return (
            <motion.line
              key={i}
              x1={fromNode.x} y1={fromNode.y} x2={toNode.x} y2={toNode.y}
              stroke="url(#edgeGrad)" strokeWidth={1}
              initial={{ pathLength: 0, opacity: 0 }} 
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1, delay: i * 0.1 }}
            />
          )
        })}

        {nodes.map((node, i) => (
          <motion.g 
            key={node.id} 
            initial={{ opacity: 0, scale: 0 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ delay: i * 0.08, type: 'spring', stiffness: 120 }}
          >
            <circle 
              cx={node.x} cy={node.y} 
              r={node.type === 'core' ? 6 : 4} 
              className={node.type === 'core' ? 'fill-indigo-500' : 'fill-white/20'}
              style={node.type === 'core' ? { filter: 'drop-shadow(0 0 6px rgba(99,102,241,0.4))' } : {}}
            />
            <text 
              x={node.x} y={node.y + 18} 
              className="fill-white/20"
              textAnchor="middle"
              style={{ fontSize: '7px', fontWeight: 600, fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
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
