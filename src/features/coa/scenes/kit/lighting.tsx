import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import type { SceneTheme } from './tokens'

export interface HardwareLightingProps {
  theme: SceneTheme
  shadowScale?: number
  shadowY?: number
}

/**
 * Offline procedural studio lighting rig tailored for PCB soldermask,
 * brushed aluminum, gold contacts, copper traces, and matte black epoxy.
 * Uses procedural Lightformers so zero remote HDRI assets are downloaded.
 */
export function HardwareLighting({
  theme,
  shadowScale = 16,
  shadowY = -0.02,
}: HardwareLightingProps) {
  const bg = theme.isLight ? theme.mask : theme.maskSunken

  return (
    <>
      <color attach="background" args={[bg]} />

      <ambientLight intensity={theme.isLight ? 0.55 : 0.34} />
      <directionalLight
        position={[8, 12, 7]}
        intensity={theme.isLight ? 1.4 : 1.25}
        color={theme.silk}
      />
      <directionalLight
        position={[-9, 6, -6]}
        intensity={0.5}
        color={theme.copperBright}
      />
      <directionalLight
        position={[0, 5, -10]}
        intensity={0.42}
        color={theme.silkDim}
      />

      <Environment resolution={256} frames={1}>
        {/* Broad overhead bench softbox */}
        <Lightformer
          form="rect"
          intensity={theme.isLight ? 2.1 : 1.7}
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 10, 1]}
          color={theme.silk}
        />
        {/* Warm copper-tinted side strip for metal edge glints */}
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[10, 4, 4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[8, 4, 1]}
          color={theme.copperBright}
        />
        {/* Cool fill strip on opposite bench side */}
        <Lightformer
          form="rect"
          intensity={1.1}
          position={[-10, 5, -4]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[10, 4, 1]}
          color={theme.silkDim}
        />
        {/* Low rim ring for silicon and chamfer reflections */}
        <Lightformer
          form="ring"
          intensity={0.9}
          position={[0, 3, -9]}
          scale={[6, 6, 1]}
          color={theme.tin}
        />
      </Environment>

      <ContactShadows
        position={[0, shadowY, 0]}
        opacity={theme.isLight ? 0.32 : 0.52}
        scale={shadowScale}
        blur={2.1}
        far={4.5}
        resolution={256}
        frames={1}
      />
    </>
  )
}
