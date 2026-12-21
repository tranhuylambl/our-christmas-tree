import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
  attribute float aSize;
  attribute float aOpacity;
  varying float vOpacity;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    float depth = max(2.5, -viewPosition.z);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = min(9.0, aSize * (8.0 / depth));
    vOpacity = aOpacity * (1.0 - 0.42 * smoothstep(8.0, 15.0, depth));
  }
`;

const fragmentShader = `
  varying float vOpacity;

  void main() {
    float radius = length(gl_PointCoord - vec2(0.5));
    float softEdge = 1.0 - smoothstep(0.16, 0.5, radius);
    float centerGlow = 1.0 - smoothstep(0.0, 0.23, radius);
    vec3 color = mix(vec3(0.69, 0.79, 0.94), vec3(1.0), centerGlow * 0.72);
    gl_FragColor = vec4(color, softEdge * vOpacity);
  }
`;

export default function SnowParticles({
  count = 850,
  reducedMotion = false,
}) {
  const pointsRef = useRef();
  const { positions, speeds, drift, sway, sizes, opacities } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const drift = new Float32Array(count);
    const sway = new Float32Array(count);
    const sizes = new Float32Array(count);
    const opacities = new Float32Array(count);

    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 13;
      positions[index * 3 + 1] = Math.random() * 9 - 1;
      positions[index * 3 + 2] = (Math.random() - 0.5) * 10;
      const depth = (positions[index * 3 + 2] + 5) / 10;
      speeds[index] = 0.2 + depth * 0.42 + Math.random() * 0.1;
      drift[index] = Math.random() * Math.PI * 2;
      sway[index] = 0.025 + Math.random() * 0.055;
      sizes[index] = 3 + Math.random() * 4.5;
      opacities[index] = 0.34 + Math.random() * 0.36;
    }

    return { positions, speeds, drift, sway, sizes, opacities };
  }, [count]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const geometry = pointsRef.current?.geometry;
    const attribute = geometry?.attributes.position;
    if (!attribute) return;

    const time = clock.elapsedTime;
    const breeze = Math.sin(time * 0.14) * 0.035;
    for (let index = 0; index < count; index += 1) {
      const yIndex = index * 3 + 1;
      const xIndex = index * 3;
      const zIndex = index * 3 + 2;
      const flutter = Math.sin(time * 0.3 + drift[index]);
      positions[yIndex] -=
        speeds[index] * (0.94 + Math.sin(time * 0.18 + drift[index]) * 0.06) * delta;
      positions[xIndex] += (breeze + flutter * sway[index]) * delta;
      positions[zIndex] += Math.cos(time * 0.17 + drift[index] * 1.4) * 0.018 * delta;

      if (positions[yIndex] < -1.3) {
        positions[yIndex] = 7.8;
        positions[xIndex] = (Math.random() - 0.5) * 13;
        positions[zIndex] = (Math.random() - 0.5) * 10;
      }
      if (positions[xIndex] < -6.6) positions[xIndex] = 6.6;
      if (positions[xIndex] > 6.6) positions[xIndex] = -6.6;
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
        <bufferAttribute
          attach="attributes-aSize"
          count={count}
          array={sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aOpacity"
          count={count}
          array={opacities}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
