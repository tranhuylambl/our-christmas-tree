import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const palette = ['#ffd990', '#fff0cb', '#ffc77d', '#ffe8b0'];

function getCordPoint(progress, span) {
  const x = (progress - 0.5) * span * 2;
  const y = 5.25 - 0.42 * (1 - (progress * 2 - 1) ** 2);
  const z = -1.72 + Math.sin(progress * Math.PI * 2) * 0.08;
  return new THREE.Vector3(x, y, z);
}

export default function DrapedStringLights({
  smallScreen = false,
  reducedMotion = false,
}) {
  const bulbsRef = useRef();
  const span = smallScreen ? 2.65 : 4.55;
  const count = smallScreen ? 14 : 22;
  const { bulbs, cordGeometry, dropperGeometry } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      Array.from({ length: 81 }, (_, index) =>
        getCordPoint(index / 80, span),
      ),
    );
    const cordGeometry = new THREE.TubeGeometry(curve, 120, 0.009, 5, false);
    const dropperPositions = [];
    const bulbs = Array.from({ length: count }, (_, index) => {
      const progress = (index + 0.5) / count;
      const anchor = getCordPoint(progress, span);
      const drop = 0.09 + (index % 3) * 0.018;
      const position = [anchor.x, anchor.y - drop, anchor.z];
      dropperPositions.push(
        anchor.x,
        anchor.y,
        anchor.z,
        anchor.x,
        position[1] + 0.045,
        anchor.z,
      );

      return {
        position,
        color: new THREE.Color(palette[index % palette.length]),
        phase: index * 2.399963,
        frequency: 0.3 + (index % 5) * 0.055,
        brightness: 0.86 + (index % 4) * 0.025,
        amplitude: 0.045 + (index % 3) * 0.012,
        scale: 0.84 + (index % 4) * 0.045,
      };
    });
    const dropperGeometry = new THREE.BufferGeometry();
    dropperGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(dropperPositions, 3),
    );
    return { bulbs, cordGeometry, dropperGeometry };
  }, [count, span]);
  const colorScratch = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const mesh = bulbsRef.current;
    if (!mesh) return;

    const transform = new THREE.Object3D();
    bulbs.forEach((bulb, index) => {
      transform.position.set(...bulb.position);
      transform.scale.set(0.055, 0.068, 0.055).multiplyScalar(bulb.scale);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
      mesh.setColorAt(index, bulb.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [bulbs]);

  useFrame(({ clock }) => {
    const mesh = bulbsRef.current;
    if (reducedMotion || !mesh?.instanceColor) return;

    const time = clock.elapsedTime;
    bulbs.forEach((bulb, index) => {
      const shimmer =
        bulb.brightness +
        Math.sin(time * bulb.frequency + bulb.phase) * bulb.amplitude +
        Math.sin(time * bulb.frequency * 0.37 + bulb.phase * 1.4) *
          bulb.amplitude *
          0.22;
      colorScratch.copy(bulb.color).multiplyScalar(shimmer);
      mesh.setColorAt(index, colorScratch);
    });
    mesh.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <mesh geometry={cordGeometry}>
        <meshStandardMaterial
          color="#7e6541"
          emissive="#302216"
          emissiveIntensity={0.22}
          metalness={0.28}
          roughness={0.82}
        />
      </mesh>
      <lineSegments geometry={dropperGeometry}>
        <lineBasicMaterial color="#88704a" transparent opacity={0.72} />
      </lineSegments>
      <instancedMesh
        ref={bulbsRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#d99b4f"
          emissiveIntensity={0.72}
          roughness={0.28}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
