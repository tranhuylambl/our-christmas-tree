import { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';

function PhotoCard({ memory, position, angle, scale, onSelect }) {
  const texture = useLoader(THREE.TextureLoader, memory.src);
  texture.colorSpace = THREE.SRGBColorSpace;
  const imageAspect = texture.image.width / texture.image.height;
  const imageWidth = imageAspect >= 1 ? 0.68 : 0.67 * imageAspect;
  const imageHeight = imageAspect >= 1 ? 0.68 / imageAspect : 0.67;

  return (
    <group
      position={position}
      rotation={[0, angle, 0]}
      scale={scale}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(memory);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = 'pointer';
        event.object.parent.scale.setScalar(scale * 1.08);
      }}
      onPointerOut={(event) => {
        document.body.style.cursor = 'auto';
        event.object.parent.scale.setScalar(scale);
      }}
    >
      <mesh position={[0, 0, 0.008]}>
        <boxGeometry args={[0.77, 0.94, 0.045]} />
        <meshStandardMaterial
          color="#f3e8d2"
          roughness={0.72}
          metalness={0.03}
        />
      </mesh>
      <mesh position={[0, 0.045, 0.035]}>
        <planeGeometry args={[imageWidth, imageHeight]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.42, 0.035]}>
        <planeGeometry args={[0.48, 0.018]} />
        <meshBasicMaterial color="#c9b99b" />
      </mesh>
      <mesh position={[0, 0.51, 0]}>
        <sphereGeometry args={[0.045, 10, 10]} />
        <meshStandardMaterial
          color="#e6c982"
          emissive="#c9a052"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[0, 0.67, -0.11]} rotation={[-Math.PI / 4, 0, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.3, 6]} />
        <meshStandardMaterial color="#c9aa72" metalness={0.45} roughness={0.48} />
      </mesh>
      <pointLight
        position={[0, 0, 0.2]}
        color="#ffe7bc"
        intensity={0.18}
        distance={1.35}
      />
    </group>
  );
}

export default function PhotoOrnaments({ memories, onSelect }) {
  const placements = useMemo(() => {
    const total = memories.length;
    const scale = Math.min(1, Math.sqrt(8 / Math.max(total, 1)));

    return memories.map((memory, index) => {
      const angle = (index / Math.max(total, 1)) * Math.PI * 2 - 0.48;
      const height = 1.4 + ((index * 1.19) % 2.15);
      const canopyRadius = 1.48 * Math.pow(1 - Math.min(height / 4.05, 0.99), 0.82);
      const radius = Math.max(0.86, canopyRadius + 0.34);
      return {
        memory,
        angle,
        scale,
        position: [
          Math.sin(angle) * radius,
          height,
          Math.cos(angle) * radius,
        ],
      };
    });
  }, [memories]);

  return placements.map((placement) => (
    <PhotoCard
      key={placement.memory.id}
      {...placement}
      onSelect={onSelect}
    />
  ));
}
