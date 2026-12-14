import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function makeRunnerGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, -0.22, 0),
    new THREE.Vector3(-0.86, -0.39, 0),
    new THREE.Vector3(-0.58, -0.48, 0),
    new THREE.Vector3(0.53, -0.48, 0),
    new THREE.Vector3(0.84, -0.31, 0),
    new THREE.Vector3(0.72, -0.12, 0),
  ]);
  return new THREE.TubeGeometry(curve, 24, 0.025, 6, false);
}

function SleighRunners() {
  const runners = useMemo(
    () => [makeRunnerGeometry(), makeRunnerGeometry()],
    [],
  );

  return runners.map((geometry, index) => (
    <mesh
      key={index}
      geometry={geometry}
      position={[0, 0.06, index === 0 ? -0.29 : 0.29]}
    >
      <meshStandardMaterial
        color="#d7a94f"
        metalness={0.72}
        roughness={0.28}
      />
    </mesh>
  ));
}

function Present({ position, color, size = 0.3 }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[size, size * 0.82, size * 0.82]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, size * 0.42]}>
        <boxGeometry args={[size * 0.1, size * 0.82, size * 0.03]} />
        <meshStandardMaterial color="#f0d48d" metalness={0.25} roughness={0.45} />
      </mesh>
      <mesh position={[0, size * 0.43, 0]}>
        <boxGeometry args={[size * 0.1, size * 0.04, size * 0.82]} />
        <meshStandardMaterial color="#f0d48d" metalness={0.25} roughness={0.45} />
      </mesh>
    </group>
  );
}

function Sleigh() {
  return (
    <group position={[-0.08, 0.08, 0]}>
      <SleighRunners />
      <mesh position={[-0.05, 0.28, 0]}>
        <boxGeometry args={[1.25, 0.17, 0.62]} />
        <meshStandardMaterial
          color="#b33240"
          emissive="#4b0d17"
          emissiveIntensity={0.22}
          roughness={0.4}
          metalness={0.12}
        />
      </mesh>
      <mesh position={[-0.52, 0.48, 0]}>
        <boxGeometry args={[0.16, 0.48, 0.62]} />
        <meshStandardMaterial
          color="#a82a39"
          emissive="#3f0b14"
          emissiveIntensity={0.2}
          roughness={0.42}
        />
      </mesh>
      <mesh position={[0.52, 0.38, 0]}>
        <boxGeometry args={[0.12, 0.31, 0.62]} />
        <meshStandardMaterial
          color="#b83543"
          emissive="#3f0b14"
          emissiveIntensity={0.2}
          roughness={0.42}
        />
      </mesh>
      <mesh position={[0.67, 0.3, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.18, 0.1, 0.62]} />
        <meshStandardMaterial color="#d7a94f" metalness={0.58} roughness={0.32} />
      </mesh>
      <mesh position={[0.52, 0.66, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.8, 6]} />
        <meshStandardMaterial color="#d7a94f" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.52, 0.66, 0.24]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.8, 6]} />
        <meshStandardMaterial color="#d7a94f" metalness={0.6} roughness={0.3} />
      </mesh>
      <Present position={[-0.31, 0.58, -0.1]} color="#285d4a" size={0.28} />
      <Present position={[-0.01, 0.58, 0.12]} color="#d7a94f" size={0.32} />
      <Present position={[0.25, 0.53, -0.14]} color="#a3323b" size={0.23} />
    </group>
  );
}

function Antler({ side }) {
  return (
    <group position={[0.04, 0.15, side * 0.105]}>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.012, 0.031, 0.32, 5]} />
        <meshStandardMaterial color="#a27e4d" roughness={0.82} />
      </mesh>
      <mesh position={[0.08, 0.24, 0]} rotation={[0, 0, -0.62]}>
        <cylinderGeometry args={[0.009, 0.018, 0.22, 5]} />
        <meshStandardMaterial color="#a27e4d" roughness={0.82} />
      </mesh>
      <mesh position={[-0.06, 0.26, 0]} rotation={[0, 0, 0.6]}>
        <cylinderGeometry args={[0.009, 0.018, 0.19, 5]} />
        <meshStandardMaterial color="#a27e4d" roughness={0.82} />
      </mesh>
    </group>
  );
}

function FlyingReindeer({ index, flightRef, reducedMotion }) {
  const bodyRef = useRef();
  const headRef = useRef();
  const legsRef = useRef([]);

  useFrame(({ clock }) => {
    if (reducedMotion || !flightRef.current.active) return;
    const time = clock.elapsedTime;
    const phase = time * 10 + index * 0.9;
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.sin(phase) * 0.035;
    }
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(phase * 0.5) * 0.045;
    }
    legsRef.current.forEach((leg, legIndex) => {
      if (leg) {
        leg.rotation.z = Math.sin(phase + legIndex * Math.PI) * 0.42;
      }
    });
  });

  return (
    <group position={[1.8 + index * 0.98, 0.52 + (index % 2) * 0.02, (index % 2) * 0.08]}>
      <group ref={bodyRef}>
        <mesh scale={[0.47, 0.24, 0.22]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color="#a16b47" roughness={0.76} />
        </mesh>
        <mesh position={[0.31, 0.1, 0]} rotation={[0, 0, -0.55]} scale={[0.17, 0.3, 0.16]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#aa7652" roughness={0.72} />
        </mesh>
        <group ref={headRef} position={[0.49, 0.31, 0]}>
          <mesh scale={[0.17, 0.19, 0.15]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial color="#a56e4d" roughness={0.72} />
          </mesh>
          <mesh position={[0.13, -0.055, 0]} scale={[0.15, 0.09, 0.105]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#b9845f" roughness={0.7} />
          </mesh>
          <mesh position={[0.24, -0.035, 0.018]} scale={0.045}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial
              color={index === 2 ? '#e35056' : '#8d5f43'}
              emissive={index === 2 ? '#872329' : '#000000'}
              emissiveIntensity={index === 2 ? 0.58 : 0}
            />
          </mesh>
          <mesh position={[0.025, 0.035, 0.13]} scale={0.018}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color="#17120f" />
          </mesh>
          <Antler side={-1} />
          <Antler side={1} />
        </group>
        {[[-0.26, -0.1, -0.13], [-0.26, -0.1, 0.13], [0.27, -0.1, -0.13], [0.27, -0.1, 0.13]].map(
          ([x, y, z], legIndex) => (
            <group
              key={legIndex}
              ref={(element) => {
                legsRef.current[legIndex] = element;
              }}
              position={[x, y, z]}
            >
              <mesh position={[0, -0.15, 0]} scale={[0.045, 0.2, 0.045]}>
                <cylinderGeometry args={[1, 0.8, 1, 6]} />
                <meshStandardMaterial color="#66452f" roughness={0.82} />
              </mesh>
              <mesh position={[0.035, -0.28, 0]} scale={[0.08, 0.045, 0.06]}>
                <sphereGeometry args={[1, 8, 6]} />
                <meshStandardMaterial color="#483326" roughness={0.86} />
              </mesh>
            </group>
          ),
        )}
        <mesh position={[-0.47, 0.04, 0]} rotation={[0, 0, -0.55]} scale={[0.17, 0.05, 0.07]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#765039" roughness={0.8} />
        </mesh>
        <mesh position={[0.35, 0.44, 0]} scale={[0.1, 0.035, 0.25]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#d7a94f" metalness={0.45} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

function Santa() {
  return (
    <group position={[-0.08, 0.42, 0.02]} rotation={[0, 0.2, 0]}>
      <mesh position={[0, 0.24, 0]} scale={[0.3, 0.42, 0.25]}>
        <sphereGeometry args={[1, 14, 12]} />
      <meshStandardMaterial
        color="#bd3946"
        emissive="#4f1118"
        emissiveIntensity={0.28}
        roughness={0.64}
      />
      </mesh>
      <mesh position={[0, 0.19, 0.23]}>
        <boxGeometry args={[0.48, 0.075, 0.05]} />
        <meshStandardMaterial color="#272524" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.19, 0.264]}>
        <boxGeometry args={[0.09, 0.09, 0.025]} />
        <meshStandardMaterial color="#e1bd70" metalness={0.58} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.74, 0.02]} scale={[0.21, 0.23, 0.19]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#edc5a5" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.61, 0.16]} scale={[0.22, 0.2, 0.13]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#f3eee5" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.49, 0.18]} rotation={[0, 0, Math.PI]} scale={[0.15, 0.22, 0.12]}>
        <coneGeometry args={[1, 1, 9]} />
        <meshStandardMaterial color="#f3eee5" roughness={0.95} />
      </mesh>
      <mesh position={[-0.072, 0.78, 0.19]} scale={0.025}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#302521" />
      </mesh>
      <mesh position={[0.072, 0.78, 0.19]} scale={0.025}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#302521" />
      </mesh>
      <mesh position={[0, 0.72, 0.25]} scale={0.04}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#cc7259" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.98, 0.02]} rotation={[0, 0, -0.12]}>
        <coneGeometry args={[0.19, 0.42, 10]} />
        <meshStandardMaterial
          color="#c23a47"
          emissive="#56121a"
          emissiveIntensity={0.22}
          roughness={0.63}
        />
      </mesh>
      <mesh position={[0, 0.82, 0.02]}>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 12]} />
        <meshStandardMaterial color="#f4eee4" roughness={0.95} />
      </mesh>
      <mesh position={[-0.035, 1.2, 0.02]} scale={0.065}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#f4eee4" roughness={0.95} />
      </mesh>
      <mesh position={[-0.3, 0.32, 0]} rotation={[0, 0, -0.72]} scale={[0.095, 0.31, 0.095]}>
        <cylinderGeometry args={[1, 0.9, 1, 8]} />
        <meshStandardMaterial
          color="#bd3946"
          emissive="#4f1118"
          emissiveIntensity={0.28}
          roughness={0.65}
        />
      </mesh>
      <mesh position={[-0.48, 0.12, 0.02]} scale={0.1}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#f3eee5" roughness={0.95} />
      </mesh>
      <mesh position={[0.3, 0.32, 0]} rotation={[0, 0, 0.72]} scale={[0.095, 0.31, 0.095]}>
        <cylinderGeometry args={[1, 0.9, 1, 8]} />
        <meshStandardMaterial
          color="#bd3946"
          emissive="#4f1118"
          emissiveIntensity={0.28}
          roughness={0.65}
        />
      </mesh>
      <mesh position={[0.48, 0.12, 0.02]} scale={0.1}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#f3eee5" roughness={0.95} />
      </mesh>
      <mesh position={[-0.14, -0.08, 0]}>
        <boxGeometry args={[0.17, 0.2, 0.2]} />
        <meshStandardMaterial color="#282523" roughness={0.78} />
      </mesh>
      <mesh position={[0.14, -0.08, 0]}>
        <boxGeometry args={[0.17, 0.2, 0.2]} />
        <meshStandardMaterial color="#282523" roughness={0.78} />
      </mesh>
    </group>
  );
}

function SantaSparkleTrail({ groupRef, flightRef, reducedMotion }) {
  const meshRef = useRef();
  const lastSampleRef = useRef(0);
  const cursorRef = useRef(0);
  const samples = useMemo(
    () =>
      Array.from({ length: 22 }, () => ({
        position: new THREE.Vector3(),
        time: -100,
      })),
    [],
  );
  const transform = useMemo(() => new THREE.Object3D(), []);
  const colorScratch = useMemo(() => new THREE.Color('#f0d39a'), []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = clock.elapsedTime;
    const group = groupRef.current;
    const flight = flightRef.current;

    if (!reducedMotion && flight.active && group && time - lastSampleRef.current > 0.065) {
      const sample = samples[cursorRef.current];
      sample.position.set(group.position.x, group.position.y + 0.3, group.position.z);
      sample.time = time;
      cursorRef.current = (cursorRef.current + 1) % samples.length;
      lastSampleRef.current = time;
    }

    samples.forEach((sample, index) => {
      const life = reducedMotion ? 0 : THREE.MathUtils.clamp(1 - (time - sample.time) / 1.2, 0, 1);
      transform.position.copy(sample.position);
      transform.scale.setScalar(0.008 + life * 0.035);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
      colorScratch.setRGB(1, 0.76 + life * 0.18, 0.44 + life * 0.28);
      colorScratch.multiplyScalar(life);
      mesh.setColorAt(index, colorScratch);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, samples.length]}
      frustumCulled={false}
    >
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial
        color="#ffffff"
        toneMapped={false}
        transparent
        opacity={0.8}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

export default function SantaSleighFlyby({
  onClick,
  reducedMotion = false,
  smallScreen = false,
  lowEnd = false,
  activityRef,
}) {
  const groupRef = useRef();
  const flightRef = useRef({
    active: false,
    start: 0,
    duration: 9,
    direction: 1,
    fromX: -10,
    deltaX: 20,
    baseY: 4.55,
    z: -4.8,
    nextAt: 15 + Math.random() * 12,
  });
  const scale = smallScreen ? 0.48 : lowEnd ? 0.82 : 0.92;

  useFrame(({ clock }) => {
    const group = groupRef.current;
    const flight = flightRef.current;
    if (!group) return;

    if (reducedMotion) {
      flight.active = false;
      group.visible = false;
      activityRef.current.santa = false;
      return;
    }

    const time = clock.elapsedTime;
    if (!flight.active && time >= flight.nextAt) {
      if (activityRef.current.shootingStars) {
        flight.nextAt = time + 2 + Math.random() * 2;
        return;
      }
      flight.active = true;
      activityRef.current.santa = true;
      flight.start = time;
      flight.duration = 8.2 + Math.random() * 2.6;
      flight.direction = Math.random() < 0.5 ? 1 : -1;
      flight.fromX = flight.direction > 0 ? -10.2 : 10.2;
      flight.deltaX = flight.direction * 20.4;
      flight.baseY = 3.62 + Math.random() * 0.24;
      flight.z = -2 - Math.random() * 0.3;
    }

    if (!flight.active) {
      group.visible = false;
      return;
    }

    const progress = (time - flight.start) / flight.duration;
    if (progress >= 1) {
      flight.active = false;
      activityRef.current.santa = false;
      flight.nextAt = time + 40 + Math.random() * 26;
      group.visible = false;
      return;
    }

    const eased = progress;
    group.visible = true;
    group.position.set(
      flight.fromX + flight.deltaX * eased,
      flight.baseY + Math.sin(eased * Math.PI) * 0.36 - eased * 0.08,
      flight.z,
    );
    group.rotation.y = flight.direction < 0 ? Math.PI : 0;
    group.rotation.z = Math.sin(eased * Math.PI) * 0.018;
    group.scale.setScalar(scale);
  });

  return (
    <>
      <group
        ref={groupRef}
        visible={false}
        onClick={(event) => {
          event.stopPropagation();
          document.body.style.cursor = '';
          if (onClick) onClick();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          document.body.style.cursor = '';
        }}
      >
        <pointLight
          position={[2.5, 1.05, 1.05]}
          color="#ffe4bd"
          intensity={3}
          distance={7}
          decay={2}
        />
        <Sleigh />
        <Santa />
        {[0, 1, 2].map((index) => (
          <FlyingReindeer
            key={index}
            index={index}
            flightRef={flightRef}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>
      <SantaSparkleTrail
        groupRef={groupRef}
        flightRef={flightRef}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
