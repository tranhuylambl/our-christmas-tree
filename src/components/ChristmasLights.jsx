import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const palette = ['#ffe7a0', '#fff2d1', '#ffbc83', '#f4d0a1'];

export default function ChristmasLights({ reducedMotion = false }) {
  const lightsRef = useRef();
  const glowRef = useRef();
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
        frequency: 0.72 + (index % 7) * 0.075,
        amplitude: 0.075 + (index % 4) * 0.018,
        baseIntensity: 0.82 + (index % 3) * 0.035,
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
    if (!mesh?.instanceColor || reducedMotion) return;

    const time = clock.elapsedTime;
    lights.forEach((light, index) => {
      const shimmer =
        light.baseIntensity +
        Math.sin(time * light.frequency + light.phase) * light.amplitude +
        Math.sin(time * light.frequency * 0.43 + light.phase * 1.6) *
          light.amplitude *
          0.24;
      colorScratch.copy(light.color).multiplyScalar(shimmer);
      mesh.setColorAt(index, colorScratch);
    });
    mesh.instanceColor.needsUpdate = true;
    if (glowRef.current) {
      glowRef.current.intensity = 0.28 + (Math.sin(time * 0.52) + 1) * 0.055;
    }
  });

  return (
    <group>
      <pointLight
        ref={glowRef}
        position={[0, 0.24, 1.3]}
        color="#ffd89a"
        intensity={0.33}
        distance={3.8}
        decay={2}
      />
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
