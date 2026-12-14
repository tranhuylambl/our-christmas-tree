import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const meteorVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const meteorFragmentShader = `
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float edge = 1.0 - smoothstep(0.06, 0.5, abs(vUv.y - 0.5));
    float tailFade = pow(vUv.x, 1.45);
    float alpha = edge * tailFade * uOpacity;
    vec3 color = mix(vec3(0.88, 0.61, 0.3), vec3(1.0, 0.96, 0.8), vUv.x);
    gl_FragColor = vec4(color, alpha);
  }
`;

function createTailGeometry() {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [-1, 0.045, 0, -1, -0.045, 0, 0, -0.003, 0, 0, 0.003, 0],
      3,
    ),
  );
  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 1, 1], 2),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  return geometry;
}

function createMeteorState() {
  return {
    active: false,
    start: 0,
    duration: 1,
    fromX: 0,
    fromY: 0,
    deltaX: 0,
    deltaY: 0,
    z: -5,
    angle: 0,
    scale: 1,
  };
}

export default function ShootingStars({
  maxActive = 3,
  reducedMotion = false,
  activityRef,
}) {
  const groupsRef = useRef([]);
  const headsRef = useRef([]);
  const glowsRef = useRef([]);
  const statesRef = useRef(Array.from({ length: 3 }, createMeteorState));
  const schedulerRef = useRef({ nextBatchAt: 13 + Math.random() * 14 });
  const trailGeometry = useMemo(createTailGeometry, []);
  const trailMaterials = useMemo(
    () =>
      Array.from(
        { length: 3 },
        () =>
          new THREE.ShaderMaterial({
            uniforms: { uOpacity: { value: 0 } },
            vertexShader: meteorVertexShader,
            fragmentShader: meteorFragmentShader,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            toneMapped: false,
          }),
      ),
    [],
  );
  const headMaterials = useMemo(
    () =>
      Array.from(
        { length: 3 },
        () =>
          new THREE.MeshBasicMaterial({
            color: '#fff4d7',
            transparent: true,
            opacity: 0,
            toneMapped: false,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
      ),
    [],
  );

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const states = statesRef.current;
    const anyActive = states.some((state) => state.active);

    if (
      !reducedMotion &&
      !anyActive &&
      time >= schedulerRef.current.nextBatchAt &&
      !activityRef.current.santa
    ) {
      const amount = 1 + Math.floor(Math.random() * maxActive);
      for (let index = 0; index < amount; index += 1) {
        const direction = Math.random() < 0.5 ? 1 : -1;
        const deltaX = direction * (10.5 + Math.random() * 3.5);
        const deltaY = -(0.8 + Math.random() * 1.15);
        states[index] = {
          active: true,
          start: time + index * 0.14,
          duration: 1.65 + Math.random() * 1.1,
          fromX: direction > 0 ? -8.5 - Math.random() * 1.5 : 8.5 + Math.random() * 1.5,
          fromY: 5.45 + Math.random() * 0.65,
          deltaX,
          deltaY,
          z: -4.8 - Math.random() * 1.1,
          angle: Math.atan2(deltaY, deltaX),
          scale: 0.72 + Math.random() * 0.7,
        };
      }
      schedulerRef.current.nextBatchAt = Infinity;
    }

    let activeCount = 0;
    states.forEach((state, index) => {
      const group = groupsRef.current[index];
      if (!group) return;
      if (reducedMotion || !state.active || time < state.start) {
        group.visible = false;
        if (headMaterials[index]) headMaterials[index].opacity = 0;
        if (trailMaterials[index]) {
          trailMaterials[index].uniforms.uOpacity.value = 0;
        }
        return;
      }

      const progress = (time - state.start) / state.duration;
      if (progress >= 1) {
        state.active = false;
        group.visible = false;
        return;
      }

      activeCount += 1;
      const fade = Math.sin(progress * Math.PI) ** 0.52;
      group.visible = true;
      group.position.set(
        state.fromX + state.deltaX * progress,
        state.fromY + state.deltaY * progress + Math.sin(progress * Math.PI) * 0.24,
        state.z,
      );
      group.rotation.z = state.angle;
      group.scale.setScalar(state.scale);
      if (headMaterials[index]) headMaterials[index].opacity = fade;
      if (trailMaterials[index]) {
        trailMaterials[index].uniforms.uOpacity.value = fade * 0.82;
      }
      if (glowsRef.current[index]) {
        glowsRef.current[index].intensity = fade * 0.72;
      }
    });

    if (!reducedMotion && activeCount === 0 && schedulerRef.current.nextBatchAt === Infinity) {
      schedulerRef.current.nextBatchAt = time + 17 + Math.random() * 23;
    }
    activityRef.current.shootingStars = activeCount > 0;
  });

  return (
    <>
      {statesRef.current.map((_, index) => (
        <group
          key={index}
          ref={(element) => {
            groupsRef.current[index] = element;
          }}
          visible={false}
        >
          <mesh geometry={trailGeometry} material={trailMaterials[index]} />
          <mesh
            ref={(element) => {
              headsRef.current[index] = element;
            }}
            material={headMaterials[index]}
          >
            <sphereGeometry args={[0.035, 10, 8]} />
          </mesh>
          <pointLight
            ref={(element) => {
              glowsRef.current[index] = element;
            }}
            color="#ffe7ad"
            intensity={0}
            distance={1.8}
          />
        </group>
      ))}
    </>
  );
}
