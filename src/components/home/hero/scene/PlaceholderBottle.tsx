import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import * as THREE from 'three'

type PlaceholderBottleProps = {
  open: boolean
  onToggle: () => void
}

// Each pair is [distance from the centre, height]. Three.js spins this
// outline around the vertical axis to make a solid round shape (a "lathe").
const bodyOutline: [number, number][] = [
  [0, 0],
  [0.85, 0],
  [0.95, 0.08],
  [0.95, 1.9],
  [0.85, 2.0],
  [0.3, 2.1],
  [0.28, 2.4],
  [0, 2.4],
]

const liquidOutline: [number, number][] = [
  [0, 0.12],
  [0.8, 0.12],
  [0.88, 0.2],
  [0.88, 1.6],
  [0, 1.6],
]

const CAP_CLOSED_Y = 2.75
const CAP_LIFT = 0.6 // how far the cap rises when open
const CAP_TILT = 0.35 // how far it tilts (in radians)

function toVectors(points: [number, number][]) {
  return points.map(([x, y]) => new THREE.Vector2(x, y))
}

function PlaceholderBottle({ open, onToggle }: PlaceholderBottleProps) {
  const group = useRef<THREE.Group>(null)
  const cap = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)

  // Shows the pointing-hand cursor while the mouse is over the bottle.
  useCursor(hovered)

  const bodyPoints = useMemo(() => toVectors(bodyOutline), [])
  const liquidPoints = useMemo(() => toVectors(liquidOutline), [])

  // Respect visitors who ask their device for less motion.
  const reduceMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useFrame((_, delta) => {
    if (group.current && !reduceMotion.current) {
      group.current.rotation.y += delta * 0.4
    }

    if (cap.current) {
      // damp() moves a number toward its target a little each frame,
      // starting fast and slowing down: a smooth, luxurious ease.
      // The 4 is the speed; the larger number snaps instantly for reduced motion.
      const speed = reduceMotion.current ? 100 : 4
      const targetY = open ? CAP_CLOSED_Y + CAP_LIFT : CAP_CLOSED_Y
      const targetTilt = open ? CAP_TILT : 0

      cap.current.position.y = THREE.MathUtils.damp(
        cap.current.position.y,
        targetY,
        speed,
        delta,
      )
      cap.current.rotation.z = THREE.MathUtils.damp(
        cap.current.rotation.z,
        targetTilt,
        speed,
        delta,
      )
    }
  })

  return (
    <group
      ref={group}
      position={[0, -1.55, 0]}
      onClick={(event) => {
        event.stopPropagation()
        onToggle()
      }}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Glass body */}
      <mesh>
        <latheGeometry args={[bodyPoints, 64]} />
        <meshPhysicalMaterial
          transmission={1}
          thickness={1.2}
          roughness={0.05}
          ior={1.5}
          color="#ffffff"
          attenuationColor="#e0a04a"
          attenuationDistance={4}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Perfume inside */}
      <mesh>
        <latheGeometry args={[liquidPoints, 64]} />
        <meshStandardMaterial color="#e0a04a" roughness={0.25} />
      </mesh>

      {/* Gold cap: a group, so the whole cap moves and tilts together */}
      <group ref={cap} position={[0, CAP_CLOSED_Y, 0]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.42, 0.7, 48]} />
          <meshStandardMaterial color="#c9a24a" metalness={1} roughness={0.25} />
        </mesh>
      </group>
    </group>
  )
}

export default PlaceholderBottle