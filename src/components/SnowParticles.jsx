import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function SnowParticles({ count = 850 }) {
  const pointsRef = useRef();
  const { positions, speeds, drift } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const drift = new Float32Array(count);

    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 13;
      positions[index * 3 + 1] = Math.random() * 9 - 1;
      positions[index * 3 + 2] = (Math.random() - 0.5) * 10;
      speeds[index] = 0.3 + Math.random() * 0.75;
      drift[index] = Math.random() * Math.PI * 2;
    }

    return { positions, speeds, drift };
  }, [count]);

  useFrame(({ clock }) => {
    const geometry = pointsRef.current?.geometry;
    const attribute = geometry?.attributes.position;
    if (!attribute) return;

    const time = clock.elapsedTime;
    for (let index = 0; index < count; index += 1) {
      const yIndex = index * 3 + 1;
      const xIndex = index * 3;
      positions[yIndex] -= speeds[index] * 0.012;
      positions[xIndex] += Math.sin(time * 0.5 + drift[index]) * 0.0015;

      if (positions[yIndex] < -1.3) {
        positions[yIndex] = 7.8;
        positions[xIndex] = (Math.random() - 0.5) * 13;
      }
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#e8f0ff"
        size={0.035}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}
