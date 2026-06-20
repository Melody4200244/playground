import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Float } from '@react-three/drei'
import { useRef, useMemo, useEffect } from 'react'
import * as THREE from 'three'

/* ── Floating particles ─────────────────────────────────── */
function Particles({ count = 200, color, size = 0.08, spread = [60, 40, 30] }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * spread[0]
      arr[i * 3 + 1] = (Math.random() - 0.5) * spread[1]
      arr[i * 3 + 2] = (Math.random() - 0.5) * spread[2]
    }
    return arr
  }, [count, spread])

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.04
    ref.current.rotation.x = state.clock.elapsedTime * 0.015
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={size} color={color} transparent opacity={0.65} sizeAttenuation />
    </points>
  )
}

/* ── Moon ───────────────────────────────────────────────── */
function Moon() {
  const ref = useRef()
  useFrame((s) => { if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.08 })
  return (
    <Float speed={0.6} floatIntensity={0.3}>
      <mesh ref={ref} position={[9, 7, -12]}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshStandardMaterial color="#d8d8c0" roughness={0.9} metalness={0.05} />
        <pointLight intensity={0.8} color="#fffbe0" distance={40} />
      </mesh>
    </Float>
  )
}

/* ── Sun ─────────────────────────────────────────────────── */
function Sun() {
  const ref = useRef()
  useFrame((s) => { if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.06 })
  return (
    <Float speed={0.5} floatIntensity={0.2}>
      <mesh ref={ref} position={[-10, 8, -15]}>
        <sphereGeometry args={[2.4, 32, 32]} />
        <meshStandardMaterial color="#ffe566" emissive="#ff9900" emissiveIntensity={0.9} roughness={0.1} />
        <pointLight intensity={3} color="#fff3a0" distance={80} decay={1.2} />
      </mesh>
    </Float>
  )
}

/* ── Wireframe shape ─────────────────────────────────────── */
function FloatingShape({ position, color, speed, type = 'oct' }) {
  const ref = useRef()
  useFrame((s) => {
    if (!ref.current) return
    ref.current.rotation.x = s.clock.elapsedTime * speed[0]
    ref.current.rotation.y = s.clock.elapsedTime * speed[1]
    ref.current.rotation.z = s.clock.elapsedTime * speed[2]
  })
  return (
    <Float speed={1} floatIntensity={0.6} rotationIntensity={0.3}>
      <mesh ref={ref} position={position}>
        {type === 'oct'   ? <octahedronGeometry args={[1.4, 0]} /> : null}
        {type === 'torus' ? <torusGeometry args={[1.1, 0.35, 8, 16]} /> : null}
        {type === 'ico'   ? <icosahedronGeometry args={[1.2, 0]} /> : null}
        <meshBasicMaterial color={color} wireframe />
      </mesh>
    </Float>
  )
}

/* ── Grid floor ──────────────────────────────────────────── */
function Grid({ color1, color2 }) {
  return <gridHelper args={[80, 24, color1, color2]} position={[0, -18, 0]} />
}

/* ── Parallax camera ─────────────────────────────────────── */
function ParallaxCamera({ scrollY, mouseXY }) {
  const { camera } = useThree()
  useFrame(() => {
    const ty = -scrollY.current * 0.004
    const tx =  mouseXY.current[0] * 2
    const tty = mouseXY.current[1] * -1.5
    camera.position.x += (tx - camera.position.x) * 0.03
    camera.position.y += (ty + tty - camera.position.y) * 0.03
  })
  return null
}

/* ── Night scene ─────────────────────────────────────────── */
function NightScene() {
  return (
    <>
      <Stars radius={90} depth={60} count={5000} factor={4} saturation={0.4} fade speed={0.8} />
      <Particles count={180} color="#9370db" size={0.09} />
      <Particles count={80}  color="#00e5ff" size={0.06} spread={[50, 35, 20]} />
      <Moon />
      <Grid color1="#2a0a4a" color2="#1a0a3a" />
      <ambientLight intensity={0.3} color="#301060" />
    </>
  )
}

/* ── Day scene ───────────────────────────────────────────── */
function DayScene() {
  return (
    <>
      <Particles count={160} color="#ff9933" size={0.1}  spread={[55, 38, 25]} />
      <Particles count={100} color="#ffe566" size={0.07} spread={[40, 30, 20]} />
      <Sun />
      <FloatingShape position={[ 8,  3, -10]} color="#ff6b35" speed={[0.01,0.02,0.005]} type="oct" />
      <FloatingShape position={[-7,  4, -14]} color="#9370db" speed={[0.015,0.01,0.02]} type="torus" />
      <FloatingShape position={[ 5, -4, -8 ]} color="#00e5ff" speed={[0.02,0.015,0.01]} type="ico" />
      <FloatingShape position={[-5,  6, -18]} color="#ffd700" speed={[0.008,0.02,0.015]} type="oct" />
      <FloatingShape position={[12, -2, -16]} color="#ff4b8d" speed={[0.018,0.012,0.009]} type="torus" />
      <Grid color1="#b8e4f4" color2="#87ceeb" />
      <ambientLight intensity={1.2} color="#fff8e0" />
      <directionalLight intensity={0.6} position={[-8, 10, 5]} color="#fff3a0" />
    </>
  )
}

/* ── Main exported component ─────────────────────────────── */
export default function Scene3D({ isDay }) {
  const scrollY = useRef(0)
  const mouseXY = useRef([0, 0])

  useEffect(() => {
    const onScroll = () => { scrollY.current = window.scrollY }
    const onMouse  = (e) => {
      mouseXY.current = [
        (e.clientX / window.innerWidth  - 0.5),
        (e.clientY / window.innerHeight - 0.5),
      ]
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('mousemove', onMouse, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMouse)
    }
  }, [])

  return (
    <Canvas
      className="scene-canvas"
      camera={{ position: [0, 0, 18], fov: 60 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ParallaxCamera scrollY={scrollY} mouseXY={mouseXY} />
      {isDay ? <DayScene /> : <NightScene />}
    </Canvas>
  )
}
