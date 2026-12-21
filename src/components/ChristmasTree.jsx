import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import ChristmasLights from './ChristmasLights.jsx';
import GiftBox from './GiftBox.jsx';
import PhotoOrnaments from './PhotoOrnaments.jsx';
import StarTopper from './StarTopper.jsx';

const TREE_HEIGHT = 4.05;
const TREE_RADIUS = 1.48;
const TREE_UP = new THREE.Vector3(0, 1, 0);

function getTreeRadius(height) {
  const progress = THREE.MathUtils.clamp(height / TREE_HEIGHT, 0, 0.99);
  return TREE_RADIUS * Math.pow(1 - progress, 0.82);
}

function createCanopyGeometry() {
  const geometry = new THREE.BufferGeometry();
  const radialSegments = 56;
  const heightSegments = 48;
  const positions = [];
  const colors = [];
  const indices = [];
  const deepGreen = new THREE.Color('#174934');
  const freshGreen = new THREE.Color('#367b50');
  const color = new THREE.Color();

  for (let row = 0; row <= heightSegments; row += 1) {
    const progress = row / heightSegments;
    const tierProgress = (1 - progress) * 6;
    const tierFraction = tierProgress - Math.floor(tierProgress);
    const branchFlare =
      Math.exp(-Math.pow((tierFraction - 0.18) / 0.2, 2)) * 0.045;
    const baseRadius =
      getTreeRadius(progress * TREE_HEIGHT) * (0.91 + branchFlare);
    const y = progress * TREE_HEIGHT;

    for (let column = 0; column <= radialSegments; column += 1) {
      const angle = (column / radialSegments) * Math.PI * 2;
      const irregularity =
        1 +
        Math.sin(angle * 7 + progress * 47) * 0.018 +
        Math.sin(angle * 13 - progress * 31) * 0.009;
      const radius = baseRadius * irregularity;
      positions.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius);

      const heightTint =
        progress * 0.48 +
        (Math.sin(angle * 5 + progress * 19) + 1) * 0.035 +
        branchFlare * 0.24;
      color.lerpColors(deepGreen, freshGreen, heightTint);
      colors.push(color.r, color.g, color.b);
    }
  }

  for (let row = 0; row < heightSegments; row += 1) {
    for (let column = 0; column < radialSegments; column += 1) {
      const current = row * (radialSegments + 1) + column;
      const next = current + radialSegments + 1;
      indices.push(current, next, current + 1, current + 1, next, next + 1);
    }
  }

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createSprigGeometry() {
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const indices = [];
  const rings = 5;
  const needlesPerRing = 6;

  function addNeedle(base, sideA, tip, sideB) {
    const start = positions.length / 3;
    positions.push(...base, ...sideA, ...tip, ...sideB);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }

  for (let ring = 0; ring < rings; ring += 1) {
    const y = 0.035 + ring * 0.073;
    const length = 0.23 - ring * 0.018;
    const width = length * 0.25;

    for (let needle = 0; needle < needlesPerRing; needle += 1) {
      const angle =
        (needle / needlesPerRing) * Math.PI * 2 + (ring % 2) * 0.3;
      const radialX = Math.cos(angle);
      const radialZ = Math.sin(angle);
      const tangentX = -radialZ;
      const tangentZ = radialX;
      const centerX = radialX * length * 0.62;
      const centerZ = radialZ * length * 0.62;
      const centerY = y + length * 0.18;

      addNeedle(
        [0, y, 0],
        [
          centerX + tangentX * width,
          centerY,
          centerZ + tangentZ * width,
        ],
        [radialX * length, y + length * 0.34, radialZ * length],
        [
          centerX - tangentX * width,
          centerY,
          centerZ - tangentZ * width,
        ],
      );
    }
  }

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function Foliage() {
  const meshRef = useRef();
  const count = 440;
  const geometry = useMemo(createSprigGeometry, []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.8,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const object = new THREE.Object3D();
    const direction = new THREE.Vector3();
    const twist = new THREE.Quaternion();
    for (let index = 0; index < count; index += 1) {
      const height = 0.08 + Math.random() * 3.78;
      const progress = height / TREE_HEIGHT;
      const angle = Math.random() * Math.PI * 2;
      const canopyRadius = getTreeRadius(height);
      const radius = canopyRadius * (0.74 + Math.random() * 0.1);
      const size = 0.92 + (1 - progress) * 0.18 + Math.random() * 0.16;

      object.position.set(
        Math.cos(angle) * radius,
        height,
        Math.sin(angle) * radius,
      );
      direction
        .set(Math.cos(angle) * 0.88, -0.46, Math.sin(angle) * 0.88)
        .normalize();
      object.quaternion.setFromUnitVectors(TREE_UP, direction);
      twist.setFromAxisAngle(TREE_UP, Math.random() * Math.PI * 2);
      object.quaternion.multiply(twist);
      object.scale.setScalar(size);
      object.updateMatrix();
      mesh.setMatrixAt(index, object.matrix);
      mesh.setColorAt(
        index,
        new THREE.Color().setHSL(
          0.36 + Math.random() * 0.055,
          0.43,
          0.2 + Math.random() * 0.12,
        ),
      );
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      castShadow
      receiveShadow
    />
  );
}

function TreeBaubles() {
  const meshRef = useRef();
  const count = 27;
  const ornaments = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const height = 0.35 + (index / count) * 3.35;
        const angle = index * 2.399963;
        const radius = getTreeRadius(height) * 1.035;
        const colors = ['#a93645', '#e3c47e', '#e9e5d9'];

        return {
          position: [
            Math.sin(angle) * radius,
            height,
            Math.cos(angle) * radius,
          ],
          color: new THREE.Color(colors[index % colors.length]),
          scale: 0.82 + (index % 3) * 0.12,
        };
      }),
    [],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const object = new THREE.Object3D();
    ornaments.forEach((ornament, index) => {
      object.position.set(...ornament.position);
      object.scale.setScalar(ornament.scale);
      object.updateMatrix();
      mesh.setMatrixAt(index, object.matrix);
      mesh.setColorAt(index, ornament.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [ornaments]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      castShadow
    >
      <sphereGeometry args={[0.083, 16, 12]} />
      <meshStandardMaterial
        color="#ffffff"
        emissive="#2b170e"
        emissiveIntensity={0.28}
        metalness={0.72}
        roughness={0.22}
      />
    </instancedMesh>
  );
}

export default function ChristmasTree({
  memories,
  onPhotoSelect,
  onGiftOpen,
  isInteracting,
  reducedMotion = false,
}) {
  const treeRef = useRef();
  const canopyGeometry = useMemo(createCanopyGeometry, []);
  const canopyMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.94,
        metalness: 0.02,
      }),
    [],
  );

  useEffect(() => {
    if (memories.length && treeRef.current) treeRef.current.rotation.y = 0;
  }, [memories.length]);

  useFrame((_, delta) => {
    if (!treeRef.current) return;
    if (!isInteracting && !reducedMotion) treeRef.current.rotation.y += delta * 0.045;
  });

  return (
    <>
      <group ref={treeRef}>
        <mesh position={[0, 1.9, 0]}>
          <sphereGeometry args={[2.25, 16, 12]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
            colorWrite={false}
          />
        </mesh>
        <mesh position={[0, TREE_HEIGHT / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.1, 0.19, TREE_HEIGHT, 12]} />
          <meshStandardMaterial
            color="#68412d"
            roughness={0.92}
            bumpScale={0.12}
          />
        </mesh>
        <mesh
          geometry={canopyGeometry}
          material={canopyMaterial}
          castShadow
          receiveShadow
        />
        <Foliage />
        <ChristmasLights reducedMotion={reducedMotion} />
        <TreeBaubles />
        <PhotoOrnaments memories={memories} onSelect={onPhotoSelect} />
      </group>
      <StarTopper reducedMotion={reducedMotion} />
      <GiftBox onOpen={onGiftOpen} />
    </>
  );
}
