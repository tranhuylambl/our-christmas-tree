import { useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';

export default function GiftBox({ onOpen }) {
  const [opened, setOpened] = useState(false);
  const lidRef = useRef();

  useFrame(() => {
    if (lidRef.current) {
      lidRef.current.rotation.z +=
        ((opened ? -0.75 : 0) - lidRef.current.rotation.z) * 0.08;
    }
  });

  function openGift(event) {
    event.stopPropagation();
    setOpened(true);
    onOpen();
  }

  return (
    <group
      position={[1.23, 0.25, 1.12]}
      rotation={[0, -0.18, 0]}
      onClick={openGift}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {!opened && (
        <Html
          position={[0, 0.9, 0]}
          center
          distanceFactor={6}
          style={{ pointerEvents: 'none' }}
        >
          <span className="gift-prompt">Open this box for a surprise</span>
        </Html>
      )}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.54, 0.64]} />
        <meshStandardMaterial color="#9b3544" roughness={0.36} />
      </mesh>
      <mesh position={[0, 0, 0.326]}>
        <boxGeometry args={[0.12, 0.54, 0.015]} />
        <meshStandardMaterial color="#e8c67d" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.005, 0]}>
        <boxGeometry args={[0.7, 0.12, 0.66]} />
        <meshStandardMaterial color="#e8c67d" metalness={0.55} roughness={0.35} />
      </mesh>
      <group ref={lidRef} position={[0, 0.31, -0.31]}>
        <mesh position={[0, 0, 0.31]} castShadow>
          <boxGeometry args={[0.82, 0.16, 0.76]} />
          <meshStandardMaterial color="#a8424f" roughness={0.36} />
        </mesh>
        <mesh position={[0, 0.09, 0.31]}>
          <torusGeometry args={[0.13, 0.025, 8, 20, Math.PI]} />
          <meshStandardMaterial
            color="#f0d494"
            metalness={0.5}
            roughness={0.32}
          />
        </mesh>
      </group>
      <pointLight
        position={[0, 0.72, 0]}
        color="#ffd994"
        intensity={opened ? 1.3 : 0.25}
        distance={1.8}
      />
    </group>
  );
}
