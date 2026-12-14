import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const palette = ['#e6ca91', '#fff0d2', '#dce8f8'];
const TREE_HEIGHT = 4.05;

function getTreeRadius(height) {
  return 1.48 * Math.pow(1 - Math.min(height / TREE_HEIGHT, 0.99), 0.82);
}

export default function MagicalLightParticles({
  count = 220,
  reducedMotion = false,
}) {
  const meshRef = useRef();
  const initializedRef = useRef(false);
  const lastCountRef = useRef(count);
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const kind = index % 3;
        const height = 0.2 + Math.random() * 4.7;
        const canopyRadius = getTreeRadius(height);
        const radius =
          kind === 0
            ? 1.8 + Math.random() * 0.45
            : canopyRadius + 0.34 + Math.random() * 0.62;

        return {
          kind,
          angle: Math.random() * Math.PI * 2,
          height,
          radius,
          speed: 0.08 + Math.random() * 0.2,
          phase: Math.random() * Math.PI * 2,
          size: 0.009 + Math.random() * 0.019,
          color: new THREE.Color(palette[index % palette.length]),
        };
      }),
    [count],
  );
  const transform = useMemo(() => new THREE.Object3D(), []);
  const colorScratch = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (
      reducedMotion &&
      initializedRef.current &&
      lastCountRef.current === count
    ) {
      return;
    }

    lastCountRef.current = count;
    const time = reducedMotion ? 0 : clock.elapsedTime;

    particles.forEach((particle, index) => {
      let angle = particle.angle;
      let height = particle.height;
      let fade = 1;

      if (particle.kind === 0) {
        const cycle = (time * particle.speed / 4.8 + particle.phase / 9) % 1;
        height = 0.12 + cycle * 4.55;
        angle += time * 0.13;
        fade = Math.sin(cycle * Math.PI);
      } else if (particle.kind === 1) {
        angle += time * particle.speed;
        height += Math.sin(time * 0.48 + particle.phase) * 0.18;
        fade = 0.62 + Math.sin(time * 0.7 + particle.phase) * 0.25;
      } else {
        angle += Math.sin(time * 0.22 + particle.phase) * 0.13;
        height += Math.sin(time * 0.36 + particle.phase) * 0.3;
        fade = 0.58 + Math.sin(time * 0.58 + particle.phase) * 0.3;
      }

      const x = Math.cos(angle) * particle.radius;
      const z = Math.sin(angle) * particle.radius;
      const canopyRadius = getTreeRadius(height);
      const closeness = THREE.MathUtils.clamp(
        1 - Math.abs(particle.radius - canopyRadius - 0.42) / 1.1,
        0,
        1,
      );
      const pulse = THREE.MathUtils.clamp(fade, 0.08, 1);
      const size = particle.size * (0.76 + pulse * 0.55);

      transform.position.set(x, height, z);
      transform.scale.setScalar(size);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
      colorScratch
        .copy(particle.color)
        .multiplyScalar(0.48 + pulse * 0.4 + closeness * 0.2);
      mesh.setColorAt(index, colorScratch);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    initializedRef.current = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial
        color="#ffffff"
        toneMapped={false}
        transparent
        opacity={0.88}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}
