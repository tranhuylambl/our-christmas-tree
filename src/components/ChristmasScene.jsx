import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import AuroraBorealis from './AuroraBorealis.jsx';
import ChristmasTree from './ChristmasTree.jsx';
import ChristmasCharacters from './ChristmasCharacters.jsx';
import DrapedStringLights from './DrapedStringLights.jsx';
import MagicalLightParticles from './MagicalLightParticles.jsx';
import SantaSleighFlyby from './SantaSleighFlyby.jsx';
import SnowParticles from './SnowParticles.jsx';
import ShootingStars from './ShootingStars.jsx';

function getDeviceProfile() {
  const smallScreen = window.matchMedia('(max-width: 700px)').matches;
  const cores = navigator.hardwareConcurrency || 8;
  const memory = navigator.deviceMemory || 8;

  return {
    smallScreen,
    lowEnd: smallScreen || cores <= 4 || memory <= 4,
  };
}

function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);

    if (preference.addEventListener) {
      preference.addEventListener('change', updatePreference);
      return () => preference.removeEventListener('change', updatePreference);
    }

    preference.addListener(updatePreference);
    return () => preference.removeListener(updatePreference);
  }, []);

  return reducedMotion;
}

export default function ChristmasScene({
  memories,
  onPhotoSelect,
  onGiftOpen,
  onSantaClick,
  isInteracting,
  setIsInteracting,
}) {
  const [deviceProfile, setDeviceProfile] = useState(getDeviceProfile);
  const timedEffectsRef = useRef({ shootingStars: false, santa: false });
  const reducedMotion = usePrefersReducedMotion();
  const snowCount = reducedMotion
    ? deviceProfile.lowEnd
      ? 90
      : 150
    : deviceProfile.smallScreen
      ? 320
      : deviceProfile.lowEnd
        ? 440
        : 700;
  const magicalParticleCount = reducedMotion
    ? 28
    : deviceProfile.smallScreen
      ? 90
      : deviceProfile.lowEnd
        ? 140
        : 220;

  useEffect(() => {
    function updateDeviceProfile() {
      setDeviceProfile(getDeviceProfile());
    }

    window.addEventListener('resize', updateDeviceProfile);
    return () => window.removeEventListener('resize', updateDeviceProfile);
  }, []);

  return (
    <Canvas
      dpr={deviceProfile.lowEnd ? [1, 1.15] : [1, 1.65]}
      camera={{ position: [0, 2.7, 9.2], fov: 36 }}
      shadows={!deviceProfile.lowEnd}
      gl={{
        antialias: !deviceProfile.lowEnd,
        alpha: true,
        powerPreference: 'high-performance',
      }}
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
        <AuroraBorealis
          lowEnd={deviceProfile.lowEnd}
          reducedMotion={reducedMotion}
        />
        <ShootingStars
          maxActive={deviceProfile.lowEnd ? 2 : 3}
          reducedMotion={reducedMotion}
          activityRef={timedEffectsRef}
        />
        <MagicalLightParticles
          key={magicalParticleCount}
          count={magicalParticleCount}
          reducedMotion={reducedMotion}
        />
        <DrapedStringLights
          smallScreen={deviceProfile.smallScreen}
          reducedMotion={reducedMotion}
        />
        <SantaSleighFlyby
          onClick={onSantaClick}
          reducedMotion={reducedMotion}
          smallScreen={deviceProfile.smallScreen}
          lowEnd={deviceProfile.lowEnd}
          activityRef={timedEffectsRef}
        />
        <ChristmasTree
          memories={memories}
          onPhotoSelect={onPhotoSelect}
          onGiftOpen={onGiftOpen}
          isInteracting={isInteracting}
          reducedMotion={reducedMotion}
        />
        <ChristmasCharacters reducedMotion={reducedMotion} />
        <SnowParticles
          key={snowCount}
          count={snowCount}
          reducedMotion={reducedMotion}
        />
        <ContactShadows
          position={[0, -0.03, 0]}
          opacity={0.48}
          scale={5}
          blur={2.7}
          far={2.2}
          resolution={deviceProfile.lowEnd ? 128 : 256}
        />
        <EffectComposer multisampling={0}>
          <Bloom
            luminanceThreshold={1.12}
            intensity={deviceProfile.lowEnd ? 0.48 : 0.65}
            mipmapBlur
          />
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
