import { Float } from '@react-three/drei';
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

export default function StarTopper() {
  return (
    <group position={[0, 4.22, 0]}>
      <pointLight color="#ffd987" intensity={2.2} distance={3.5} />
      <Float speed={1.4} rotationIntensity={0} floatIntensity={0.1}>
        <mesh geometry={starGeometry} castShadow>
          <meshStandardMaterial
            color="#ffdf91"
            emissive="#ffc85c"
            emissiveIntensity={2.8}
            metalness={0.55}
            roughness={0.24}
          />
        </mesh>
      </Float>
    </group>
  );
}
