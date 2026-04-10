import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sphere, MeshDistortMaterial, Float, Stars } from '@react-three/drei'
import * as THREE from 'three'

const GlobeCore = () => {
  const meshRef = useRef()
  const pulseRef = useRef()

  useFrame((state) => {
    const time = state.clock.getElapsedTime()
    meshRef.current.rotation.y = time * 0.1
    meshRef.current.rotation.x = time * 0.05
    
    // Subtle pulse effect
    const pulse = 1 + Math.sin(time * 2) * 0.05
    pulseRef.current.scale.set(pulse, pulse, pulse)
  })

  return (
    <group>
      {/* Outer Glow Wireframe */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[2.2, 32, 32]} />
        <meshBasicMaterial color="#A855F7" wireframe transparent opacity={0.05} />
      </mesh>

      {/* Main Distorted Core */}
      <Sphere args={[2, 100, 100]} ref={meshRef}>
        <MeshDistortMaterial
          color="#A855F7"
          speed={3}
          distort={0.4}
          radius={1}
          emissive="#A855F7"
          emissiveIntensity={0.5}
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.8}
        />
      </Sphere>

      {/* Floating Rings */}
      {[1.2, 1.5, 1.8].map((radius, i) => (
        <group key={i} rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}>
             <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[radius * 2, 0.005, 16, 100]} />
                <meshBasicMaterial color="#06B6D4" transparent opacity={0.2} />
             </mesh>
        </group>
      ))}
    </group>
  )
}

const TrustGlobe = () => {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-60">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#A855F7" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#06B6D4" />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <GlobeCore />
        </Float>
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-t from-[#020202] via-transparent to-[#020202] pointer-events-none" />
    </div>
  )
}

export default TrustGlobe
