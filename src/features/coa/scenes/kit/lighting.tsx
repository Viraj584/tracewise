import { ContactShadows, Environment, Grid, Lightformer } from '@react-three/drei'
import type { SceneTheme } from './tokens'

export interface HardwareLightingProps {
  theme: SceneTheme
  shadowScale?: number
  shadowY?: number
}

/**
 * Studio-grade offline procedural lighting & reflection rig tailored for PCB soldermask,
 * brushed nickel IHS heatspreaders, gold contacts, copper buses, and matte epoxy ICs.
 * Uses procedural Lightformers + subtle engineering bench grid with zero external HDR downloads.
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
      <fog attach="fog" args={[bg, 16, 44]} />

      {/* Natural bench bounce + crisp studio 3-point lighting */}
      <hemisphereLight
        args={[theme.silk, theme.maskSunken, theme.isLight ? 0.65 : 0.48]}
      />
      <ambientLight intensity={theme.isLight ? 0.42 : 0.28} />
      <directionalLight
        position={[7, 13, 8]}
        intensity={theme.isLight ? 1.45 : 1.35}
        color="#fff6ea"
      />
      <directionalLight
        position={[-9, 7, -5]}
        intensity={theme.isLight ? 0.65 : 0.72}
        color={theme.copperBright}
      />
      <directionalLight
        position={[0, 6, -11]}
        intensity={theme.isLight ? 0.55 : 0.68}
        color="#9ec5ff"
      />

      {/* Balanced studio IBL reflections so metals gleam without blowing out matte PCB mask */}
      <Environment resolution={256} frames={1} environmentIntensity={theme.isLight ? 0.85 : 0.9}>
        {/* Broad overhead bench softbox */}
        <Lightformer
          form="rect"
          intensity={theme.isLight ? 1.35 : 1.15}
          position={[0, 12, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 12, 1]}
          color="#f2f6ff"
        />
        {/* Crisp warm copper specular bar on right side */}
        <Lightformer
          form="rect"
          intensity={1.65}
          position={[11, 4.5, 4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[10, 3.5, 1]}
          color={theme.copperBright}
        />
        {/* Cool precision rim strip on left side */}
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[-11, 5.5, -3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[12, 3.5, 1]}
          color="#a8ccff"
        />
        {/* Overhead chamfer halo ring for silicon dies & pins */}
        <Lightformer
          form="ring"
          intensity={1.15}
          position={[0, 5.5, -8]}
          scale={[7, 7, 1]}
          color={theme.silk}
        />
        {/* Warm bounce strip near bench horizon */}
        <Lightformer
          form="rect"
          intensity={0.8}
          position={[0, 1.2, 10]}
          rotation={[0, Math.PI, 0]}
          scale={[14, 2, 1]}
          color={theme.copper}
        />
      </Environment>

      {/* Subtle ESD engineering workbench grid beneath the hardware */}
      <Grid
        position={[0, shadowY - 0.14, 0]}
        args={[36, 36]}
        cellSize={0.6}
        cellThickness={0.5}
        cellColor={theme.isLight ? '#b4c2d4' : '#183254'}
        sectionSize={3}
        sectionThickness={0.85}
        sectionColor={theme.isLight ? '#95a8c2' : '#254a78'}
        fadeDistance={24}
        fadeStrength={1.6}
        infiniteGrid
      />

      <ContactShadows
        position={[0, shadowY, 0]}
        opacity={theme.isLight ? 0.34 : 0.6}
        scale={shadowScale}
        blur={2.2}
        far={5}
        resolution={256}
        frames={1}
      />
    </>
  )
}
