import { useRef } from 'react';
import { Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function makeStarShape() {
  const shape = new THREE.Shape();
  const points = 10;

  for (let index = 0; index < points; index += 1) {
    const radius = index % 2 === 0 ? 0.34 : 0.15;
    const angle = (index / points) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  shape.closePath();
  return shape;
}

const starGeometry = new THREE.ExtrudeGeometry(makeStarShape(), {
  depth: 0.09,
  bevelEnabled: true,
  bevelSegments: 2,
  bevelSize: 0.025,
  bevelThickness: 0.025,
});

export default function StarTopper({ reducedMotion = false }) {
  const lightRef = useRef();
  const materialRef = useRef();
  const starRef = useRef();

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const time = clock.elapsedTime;
    const pulse = (Math.sin(time * 0.72) + 1) * 0.5;
    if (lightRef.current) lightRef.current.intensity = 2 + pulse * 0.46;
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = 2.35 + pulse * 0.42;
    }
    if (starRef.current) {
      starRef.current.rotation.y = Math.sin(time * 0.2) * 0.11;
      starRef.current.rotation.z = Math.sin(time * 0.15) * 0.035;
    }
  });

  return (
    <group position={[0, 4.22, 0]}>
      <pointLight
        ref={lightRef}
        color="#ffd987"
        intensity={2.2}
        distance={3.5}
      />
      <Float
        speed={reducedMotion ? 0 : 1.4}
        rotationIntensity={0}
        floatIntensity={reducedMotion ? 0 : 0.1}
      >
        <mesh ref={starRef} geometry={starGeometry} castShadow>
          <meshStandardMaterial
            ref={materialRef}
            color="#ffdf91"
            emissive="#ffc85c"
            emissiveIntensity={2.55}
            metalness={0.55}
            roughness={0.24}
          />
        </mesh>
      </Float>
    </group>
  );
}
