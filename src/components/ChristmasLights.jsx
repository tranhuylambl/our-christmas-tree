import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const palette = ['#ffe7a0', '#fff2d1', '#ffbc83', '#f4d0a1'];

export default function ChristmasLights() {
  const lightsRef = useRef();
  const count = 128;
  const { lights, wireGeometry } = useMemo(() => {
    const points = [];
    const lights = Array.from({ length: count }, (_, index) => {
      const progress = index / (count - 1);
      const angle = progress * Math.PI * 2 * 7.8;
      const y = 0.12 + progress * 3.48;
      const radius = Math.pow(1 - progress, 0.82) * 1.56 + 0.055;
      const position = [
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius,
      ];

      points.push(new THREE.Vector3(...position));
      return {
        position,
        phase: index * 0.61,
        color: new THREE.Color(palette[index % palette.length]),
      };
    });

    const curve = new THREE.CatmullRomCurve3(points);
    const wireGeometry = new THREE.TubeGeometry(curve, 260, 0.008, 5, false);
    return { lights, wireGeometry };
  }, []);
  const colorScratch = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const mesh = lightsRef.current;
    if (!mesh) return;

    const object = new THREE.Object3D();
    lights.forEach((light, index) => {
      object.position.set(...light.position);
      object.updateMatrix();
      mesh.setMatrixAt(index, object.matrix);
      mesh.setColorAt(index, light.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [lights]);

  useFrame(({ clock }) => {
    const mesh = lightsRef.current;
    if (!mesh?.instanceColor) return;

    const time = clock.elapsedTime;
    lights.forEach((light, index) => {
      const shimmer = 0.58 + (Math.sin(time * 2.2 + light.phase) + 1) * 0.35;
      colorScratch.copy(light.color).multiplyScalar(shimmer);
      mesh.setColorAt(index, colorScratch);
    });
    mesh.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <mesh geometry={wireGeometry}>
        <meshStandardMaterial
          color="#a47c45"
          emissive="#6f4820"
          emissiveIntensity={0.45}
          metalness={0.5}
          roughness={0.5}
          transparent
          opacity={0.72}
        />
      </mesh>
      <instancedMesh
        ref={lightsRef}
        args={[undefined, undefined, count]}
      >
        <sphereGeometry args={[0.043, 10, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffca70"
          emissiveIntensity={1.7}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
