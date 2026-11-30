import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { markSceneReady } from '../../../../utils/sceneReady'
import PerfumeBottle from './PerfumeBottle'

type BottleStageProps = {
  open: boolean
  onToggle: () => void
}

function ReadySignal() {
  const frames = useRef(0)

  useFrame(() => {
    frames.current += 1
    if (frames.current === 4) markSceneReady()
  })

  return null
}

function BottleStage({ open, onToggle }: BottleStageProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 35 }}
      dpr={[1, 2]}
      gl={{ alpha: true }}
    >
      <ambientLight intensity={0.35} />

      {/* Soft, neutral lighting */}
      <spotLight
        position={[5, 6, 4]}
        angle={0.4}
        penumbra={1}
        intensity={35}
        color="#fff3e0"
      />

      {/* Subtle warm reflection */}
      <pointLight position={[-4, 2, -3]} intensity={8} color="#e0a04a" />

      <Suspense fallback={null}>
        <Environment resolution={256}>
          {/* Subtle glass reflections */}
          <Lightformer
            form="rect"
            intensity={2}
            position={[-5, 1, 3]}
            scale={[1.5, 8, 1]}
          />

          <Lightformer
            form="rect"
            intensity={1.5}
            color="#ffd9a0"
            position={[5, 1, 3]}
            scale={[1.5, 8, 1]}
          />

          <Lightformer
            form="rect"
            intensity={1.5}
            position={[0, 6, 2]}
            rotation-x={Math.PI / 2}
            scale={[6, 3, 1]}
          />
        </Environment>

        <PerfumeBottle open={open} onToggle={onToggle} />

        {/* Natural shadow beneath the bottle */}
        <ContactShadows
          position={[0, -1.7, 0]}
          opacity={0.35}
          scale={8}
          blur={2.5}
          far={3}
        />

        <ReadySignal />
      </Suspense>
    </Canvas>
  )
}

export default BottleStage