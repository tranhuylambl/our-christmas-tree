import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import ChristmasTree from './ChristmasTree.jsx';
import ChristmasCharacters from './ChristmasCharacters.jsx';
import SnowParticles from './SnowParticles.jsx';

export default function ChristmasScene({
  memories,
  onPhotoSelect,
  onGiftOpen,
  isInteracting,
  setIsInteracting,
}) {
  return (
    <Canvas
      dpr={[1, 1.65]}
      camera={{ position: [0, 2.7, 9.2], fov: 36 }}
      shadows
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor('#07101b', 0);
        camera.lookAt(0, 2, 0);
      }}
    >
      <color attach="background" args={['#07101b']} />
      <fog attach="fog" args={['#07101b', 8, 18]} />
      <ambientLight intensity={0.72} color="#c9d5ea" />
      <directionalLight
        position={[-4, 7, 5]}
        intensity={2.1}
        color="#ffe4bb"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[3, 2.2, 2.8]} intensity={1} color="#e2a56d" />
      <pointLight
        position={[-0.4, 2.6, 2.4]}
        intensity={1.15}
        color="#ffd49a"
        distance={6}
      />
      <Suspense fallback={null}>
        <ChristmasTree
          memories={memories}
          onPhotoSelect={onPhotoSelect}
          onGiftOpen={onGiftOpen}
          isInteracting={isInteracting}
        />
        <ChristmasCharacters />
        <SnowParticles count={700} />
        <ContactShadows
          position={[0, -0.03, 0]}
          opacity={0.48}
          scale={5}
          blur={2.7}
          far={2.2}
        />
        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={1.12} intensity={0.65} mipmapBlur />
        </EffectComposer>
      </Suspense>
      <OrbitControls
        target={[0, 2, 0]}
        enablePan={false}
        enableZoom
        minDistance={5}
        maxDistance={16}
        minPolarAngle={0.08}
        maxPolarAngle={Math.PI - 0.08}
        zoomSpeed={0.8}
        enableDamping
        dampingFactor={0.08}
        onStart={() => setIsInteracting(true)}
        onEnd={() => setIsInteracting(false)}
      />
    </Canvas>
  );
}
