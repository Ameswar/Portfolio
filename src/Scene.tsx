import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, PerformanceMonitor, Sparkles } from '@react-three/drei'
import { vertex, fragment } from './shaders'
import { content } from './content'

const STEP = 14
const CAMERA = { fov: 50, position: [0, 0, 18] as [number, number, number] }
const uMode = { value: 2 }
const make = (color: string, glow = 0) => new THREE.ShaderMaterial({
  vertexShader: vertex, fragmentShader: fragment,
  uniforms: { uMode, uColor: { value: new THREE.Color(color) }, uGlow: { value: glow } },
})
const mats = { gold: make('#ffc857', 1.2), cyan: make('#6ee7f9'), rose: make('#ff6b8b'), path: make('#6a57b8') }
const unfinished = new THREE.MeshBasicMaterial({ color: '#6ee7f9', wireframe: true })

function Spin({ still, children }: { still: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (!still && ref.current) ref.current.rotation.y += dt * 0.4 })
  return <group ref={ref}>{children}</group>
}

function Glyph({ ch, lit, position }: { ch: string; lit: boolean; position: [number, number, number] }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!
    g.font = '92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    if (lit) { g.shadowColor = g.fillStyle = '#ffc857'; g.shadowBlur = 20; g.fillText(ch, 64, 68) }
    else { g.strokeStyle = '#6ee7f9'; g.lineWidth = 2; g.strokeText(ch, 64, 68) }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [ch, lit])
  return <sprite position={position}><spriteMaterial map={map} transparent depthWrite={false} /></sprite>
}

type Props = { mode: number; pos: RefObject<number>; started: boolean; still: boolean; lite: boolean }

function World({ pos, started, still, lite }: Omit<Props, 'mode'>) {
  const size = useThree((s) => s.size)
  const aspect = size.width / size.height
  const wide = aspect > 1
  useFrame(({ camera, pointer }, dt) => {
    const k = still ? 1 : 1 - Math.exp(-dt * 3)
    const z = started ? 8 - pos.current * STEP : 18
    camera.position.z += (z - camera.position.z) * k
    camera.position.x += ((still ? 0 : pointer.x * 0.8) - camera.position.x) * k
    camera.position.y += ((still ? 0 : pointer.y * 0.4) - camera.position.y) * k
  })
  const seg = lite ? 64 : 160
  // one entry per section, in page order
  const areas: ReactNode[] = [
    <mesh material={mats.rose}><torusKnotGeometry args={[1.1, 0.35, seg, lite ? 10 : 24]} /></mesh>,
    <>{[0, 1, 2].map((i) => <mesh key={i} material={i === 2 ? mats.gold : mats.cyan} position-y={i - 1}><coneGeometry args={[1.5 - i * 0.4, 0.9, 6]} /></mesh>)}</>,
    <mesh material={mats.cyan}><icosahedronGeometry args={[1.6, 0]} /></mesh>,
    <>{[-1, 0, 1].map((i) => <mesh key={i} material={[mats.rose, mats.gold, mats.cyan][i + 1]} position={[i * 1.3, i * 0.5, 0]} rotation={[0.4, i, 0.2]}><boxGeometry args={[0.9, 1.2, 0.2]} /></mesh>)}</>,
    <>{[...content.learned, ...content.learning].map((ch, i, all) => {
      const a = (i / all.length) * Math.PI * 2
      return <Glyph key={ch} ch={ch} lit={i < content.learned.length} position={[Math.cos(a) * 2, Math.sin(a) * 2, Math.sin(a * 3)]} />
    })}</>,
    <mesh material={mats.rose}><dodecahedronGeometry args={[1.5]} /></mesh>,
    <mesh material={mats.gold}><torusGeometry args={[1.6, 0.22, 16, seg]} /></mesh>,
  ]
  return <>
    <group scale={Math.min(1, aspect * 1.1)}>
      {[-2.6, 0, 2.6].map((x, i) => (
        <Float key={x} speed={still ? 0 : 2} position={[x, i === 0 ? 0.3 : 0, 0]}>
          <Spin still={still}>
            <mesh scale={[0.7, 1.3, 0.7]} material={i === 0 ? mats.gold : unfinished}><octahedronGeometry /></mesh>
          </Spin>
        </Float>
      ))}
    </group>
    {areas.map((a, i) => (
      <group key={i} position={[wide ? 3 : 0, wide ? 0 : 1.5, -(i + 1) * STEP]} scale={wide ? 1 : 0.7}>
        <Float speed={still ? 0 : 2}><Spin still={still}>{a}</Spin></Float>
      </group>
    ))}
    {Array.from({ length: lite ? 45 : 90 }, (_, i, ) => (
      <mesh key={i} material={mats.path} position={[Math.sin(i * 0.45) * 1.5, -3.2, 6 - i * (lite ? 2.4 : 1.2)]} rotation-y={i * 0.3}>
        <boxGeometry args={[0.8, 0.12, 0.8]} />
      </mesh>
    ))}
    <Sparkles count={lite ? 80 : 300} scale={[14, 8, 110]} position={[0, 0, -45]} size={3} speed={still ? 0 : 0.3} color="#f3f0ff" />
  </>
}

export default function Scene({ mode, ...rest }: Props) {
  const [cap, setCap] = useState(rest.lite ? 1.25 : 1.75)
  useEffect(() => {
    uMode.value = mode
    Object.values(mats).forEach((m) => { m.wireframe = mode === 0 })
  }, [mode])
  return (
    <Canvas dpr={[1, cap]} camera={CAMERA} eventSource={document.getElementById('root')!} eventPrefix="client">
      <PerformanceMonitor onDecline={() => setCap(1)} />
      <World {...rest} />
    </Canvas>
  )
}
