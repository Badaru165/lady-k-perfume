import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { markSceneReady } from '../../../../utils/sceneReady'
import PerfumeBottle from './PerfumeBottle'

type BottleStageProps = {
  open: boolean
  onToggle: () => void
}

// Counts the first few drawn frames, then announces that the scene is ready.
// It sits inside <Suspense>, so it only starts counting after the lighting and
// the bottle have finished preparing.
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
      <ambientLight intensity={0.15} />

      {/* Main light from the front-right */}
      <spotLight
        position={[5, 6, 4]}
        angle={0.4}
        penumbra={1}
        intensity={200}
        color="#fff3e0"
      />

      {/* Warm gold rim light from behind-left */}
      <pointLight position={[-4, 2, -3]} intensity={80} color="#e0a04a" />

      <Suspense fallback={null}>
        {/* Invisible light panels for the glass and gold to reflect.
            Tall thin panels create the bright edge lines you see on real glass. */}
        <Environment resolution={256}>
          {/* Tall strip on the left */}
          <Lightformer
            form="rect"
            intensity={6}
            position={[-5, 1, 3]}
            scale={[1.5, 8, 1]}
          />
          {/* Tall warm strip on the right */}
          <Lightformer
            form="rect"
            intensity={4}
            color="#ffd9a0"
            position={[5, 1, 3]}
            scale={[1.5, 8, 1]}
          />
          {/* Overhead softbox */}
          <Lightformer
            form="rect"
            intensity={3}
            position={[0, 6, 2]}
            rotation-x={Math.PI / 2}
            scale={[6, 3, 1]}
          />
          {/* Amber glow from behind */}
          <Lightformer
            form="rect"
            intensity={3}
            color="#e0a04a"
            position={[0, 1, -5]}
            scale={[6, 5, 1]}
          />
        </Environment>

        <PerfumeBottle open={open} onToggle={onToggle} />

        {/* Soft shadow on the surface under the bottle */}
        <ContactShadows
          position={[0, -1.7, 0]}
          opacity={0.6}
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