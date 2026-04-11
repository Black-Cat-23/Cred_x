import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'

/* ── Wireframe Icosahedron with orbital rings ── */
const WireframeCore = () => {
  const groupRef = useRef()
  const ring1Ref = useRef()
  const ring2Ref = useRef()
  const ring3Ref = useRef()

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    groupRef.current.rotation.y = t * 0.08
    groupRef.current.rotation.x = Math.sin(t * 0.05) * 0.15
    
    ring1Ref.current.rotation.z = t * 0.15
    ring2Ref.current.rotation.z = -t * 0.12
    ring3Ref.current.rotation.x = t * 0.1
  })

  return (
    <group ref={groupRef} position={[3, 0, -8]}>
      {/* Main wireframe icosahedron */}
      <mesh>
        <icosahedronGeometry args={[5, 1]} />
        <meshBasicMaterial
          color="#6366f1"
          wireframe
          transparent
          opacity={0.08}
        />
      </mesh>

      {/* Inner solid core with subtle glow */}
      <mesh>
        <icosahedronGeometry args={[4.8, 1]} />
        <meshBasicMaterial
          color="#6366f1"
          transparent
          opacity={0.015}
        />
      </mesh>

      {/* Orbital ring 1 */}
      <group ref={ring1Ref} rotation={[Math.PI / 3, 0, 0]}>
        <mesh>
          <torusGeometry args={[6.5, 0.008, 16, 128]} />
          <meshBasicMaterial color="#6366f1" transparent opacity={0.12} />
        </mesh>
      </group>

      {/* Orbital ring 2 */}
      <group ref={ring2Ref} rotation={[Math.PI / 1.5, Math.PI / 4, 0]}>
        <mesh>
          <torusGeometry args={[7.2, 0.006, 16, 128]} />
          <meshBasicMaterial color="#818cf8" transparent opacity={0.06} />
        </mesh>
      </group>

      {/* Orbital ring 3 */}
      <group ref={ring3Ref} rotation={[0, Math.PI / 2.5, Math.PI / 6]}>
        <mesh>
          <torusGeometry args={[7.8, 0.005, 16, 128]} />
          <meshBasicMaterial color="#a5b4fc" transparent opacity={0.04} />
        </mesh>
      </group>
    </group>
  )
}

/* ── Floating particles ── */
const Particles = () => {
  const pointsRef = useRef()
  
  const [positions] = useMemo(() => {
    const count = 200
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 40
      pos[i * 3 + 1] = (Math.random() - 0.5) * 40
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40
    }
    return [pos]
  }, [])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    pointsRef.current.rotation.y = t * 0.02
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#6366f1"
        size={0.04}
        transparent
        opacity={0.3}
        sizeAttenuation
      />
    </points>
  )
}

const LuxuryBackground = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 18]} fov={50} />
        <ambientLight intensity={0.3} />
        <pointLight position={[15, 10, 10]} intensity={0.8} color="#6366f1" />
        <pointLight position={[-10, -10, -10]} intensity={0.4} color="#818cf8" />
        
        <Float speed={0.8} rotationIntensity={0.2} floatIntensity={0.3}>
          <WireframeCore />
        </Float>
        
        <Particles />
        
        <fog attach="fog" args={['#000000', 15, 45]} />
      </Canvas>
      
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/10 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50 pointer-events-none" />
    </div>
  )
}

export default LuxuryBackground
