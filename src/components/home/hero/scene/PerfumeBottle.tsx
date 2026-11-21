import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, useCursor } from '@react-three/drei'
import * as THREE from 'three'

type PerfumeBottleProps = {
  open: boolean
  onToggle: () => void
}

const CAP_CLOSED_Y = 1.85
const CAP_LIFT = 0.6 // how far the cap rises when open
const CAP_TILT = 0.35 // how far it tilts (in radians)

// Draws "LADY K" on a hidden canvas, then uses it as a texture for the label.
// No image file or internet is needed.
function useLabelTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 256

    const context = canvas.getContext('2d')
    if (context) {
      context.clearRect(0, 0, 512, 256)
      context.fillStyle = '#e8c27a'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.font = '600 80px Georgia, "Times New Roman", serif'
      context.fillText('L A D Y   K', 256, 105)
      context.fillRect(176, 150, 160, 2)
      context.font = '28px Georgia, "Times New Roman", serif'
      context.fillText('P E R F U M E', 256, 195)
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }, [])
}

function PerfumeBottle({ open, onToggle }: PerfumeBottleProps) {
  const turning = useRef<THREE.Group>(null)
  const cap = useRef<THREE.Group>(null)
  const spinSpeed = useRef(0.4)
  const [hovered, setHovered] = useState(false)

  // Shows the pointing-hand cursor while the mouse is over the bottle.
  useCursor(hovered)

  const labelTexture = useLabelTexture()

  // Respect visitors who ask their device for less motion.
  const reduceMotion = useRef(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useFrame((_, delta) => {
    // Turn slowly; slow down further while the bottle is open.
    if (turning.current && !reduceMotion.current) {
      spinSpeed.current = THREE.MathUtils.damp(
        spinSpeed.current,
        open ? 0.12 : 0.4,
        2,
        delta,
      )
      turning.current.rotation.y += delta * spinSpeed.current
    }

    // Glide the cap toward where "open" says it should be.
    if (cap.current) {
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
    // The bottle is about 3.4 units tall; moving it down 0.6 centres it.
    <group position={[0, -0.6, 0]}>
      <group
        ref={turning}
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
        {/* Thick glass body */}
        <RoundedBox args={[1.7, 2.2, 1.1]} radius={0.12} smoothness={6}>
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={1}
            thickness={1.4}
            roughness={0.03}
            ior={1.5}
            envMapIntensity={1.6}
            clearcoat={1}
            clearcoatRoughness={0}
            attenuationColor="#f0c98a"
            attenuationDistance={6}
          />
        </RoundedBox>

        {/* The perfume inside: smaller than the glass, so the glass looks thick */}
        <RoundedBox
          args={[1.36, 1.6, 0.76]}
          radius={0.08}
          smoothness={4}
          position={[0, 0, 0]}
        >
          <meshStandardMaterial
            color="#d98f2b"
            roughness={0.15}
            emissive="#8a4b0a"
            emissiveIntensity={0.35}
          />
        </RoundedBox>

        {/* Label on the front and on the back */}
        <mesh position={[0, 0.05, 0.56]}>
          <planeGeometry args={[1.2, 0.6]} />
          <meshBasicMaterial map={labelTexture} transparent toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.05, -0.56]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.2, 0.6]} />
          <meshBasicMaterial map={labelTexture} transparent toneMapped={false} />
        </mesh>

        {/* Gold collar at the neck */}
        <mesh position={[0, 1.25, 0]}>
          <cylinderGeometry args={[0.34, 0.38, 0.3, 48]} />
          <meshStandardMaterial
            color="#c9a24a"
            metalness={1}
            roughness={0.2}
            envMapIntensity={1.4}
          />
        </mesh>

        {/* Gold cap: a group, so the whole cap moves and tilts together */}
        <group ref={cap} position={[0, CAP_CLOSED_Y, 0]}>
          <mesh>
            <cylinderGeometry args={[0.44, 0.44, 0.9, 48]} />
            <meshStandardMaterial
              color="#c9a24a"
              metalness={1}
              roughness={0.18}
              envMapIntensity={1.5}
            />
          </mesh>
          {/* A thin darker ring near the bottom of the cap */}
          <mesh position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.452, 0.452, 0.05, 48]} />
            <meshStandardMaterial
              color="#8a6a22"
              metalness={1}
              roughness={0.35}
            />
          </mesh>
        </group>
      </group>
    </group>
  )
}

export default PerfumeBottle