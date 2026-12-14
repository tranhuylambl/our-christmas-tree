import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float angle = uv.x * 6.28318530718;
    float curtain = sin(uv.y * 3.14159265359);
    float slowFold =
      sin(angle * 2.0 - uTime * 0.055 + uPhase) * 0.52 +
      sin(angle * 5.0 + uTime * 0.035 + uPhase * 1.7) * 0.2;
    float fineFold =
      sin(angle * 13.0 - uTime * 0.08 + uPhase * 2.3) * 0.1;
    float radialWave = slowFold + fineFold;
    float verticalWave =
      sin(angle * 2.0 + uTime * 0.045 + uPhase * 0.7) * 0.38 +
      sin(angle * 3.0 - uTime * 0.07 + uPhase) * 0.55 +
      sin(angle * 7.0 + uTime * 0.05 + uPhase * 1.4) * 0.24;
    vec3 displaced = position;
    displaced.x += cos(angle) * radialWave * curtain;
    displaced.z += sin(angle) * radialWave * curtain;
    displaced.y += verticalWave * curtain +
      sin(angle * 4.0 + uv.y * 4.0 - uTime * 0.09 + uPhase) * 0.12 * curtain;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uPhase;
  uniform float uOpacity;
  uniform float uOctaves;
  uniform vec3 uColor;
  varying vec2 vUv;

  float hash21(vec2 point) {
    point = fract(point * vec2(123.34, 456.21));
    point += dot(point, point + 45.32);
    return fract(point.x * point.y);
  }

  float valueNoise(vec2 point) {
    vec2 cell = floor(point);
    vec2 local = fract(point);
    vec2 blend = local * local * local *
      (local * (local * 6.0 - 15.0) + 10.0);
    float a = hash21(cell);
    float b = hash21(cell + vec2(1.0, 0.0));
    float c = hash21(cell + vec2(0.0, 1.0));
    float d = hash21(cell + vec2(1.0, 1.0));
    return mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
  }

  float fbm(vec2 point) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rotation = mat2(0.8, -0.6, 0.6, 0.8);

    for (int octave = 0; octave < 4; octave++) {
      if (float(octave) >= uOctaves) break;
      value += amplitude * valueNoise(point);
      point = rotation * point * 2.03 + vec2(37.2, 19.8);
      amplitude *= 0.5;
    }

    return value;
  }

  void main() {
    float tau = 6.28318530718;
    float angle = vUv.x * tau;
    vec2 circle = vec2(cos(angle), sin(angle));
    vec2 domain = vec2(circle.x * 2.2, circle.y * 2.2 + vUv.y * 1.35);
    float time = uTime * 0.035;

    float broadFlow = fbm(domain + vec2(uPhase + time, -time * 0.45));
    float warpFlow = fbm(
      domain * 1.55 + vec2(broadFlow * 1.8 + uPhase, time * 0.7)
    );
    float cloudFlow = fbm(
      domain * 2.35 + vec2(warpFlow * 1.25, -time + uPhase * 0.4)
    );

    float edgeFlow = fbm(
      vec2(circle.x * 1.8 + uPhase, circle.y * 1.8 - time)
    );
    float lowerEdge = 0.045 + edgeFlow * 0.19 +
      sin(angle * 3.0 + uTime * 0.035 + uPhase) * 0.025;
    float lowerFade = smoothstep(lowerEdge - 0.025, lowerEdge + 0.11, vUv.y);
    float upperFade = 1.0 - smoothstep(0.76, 0.98, vUv.y);
    float curtain = lowerFade * upperFade;

    float rayNoise = fbm(
      domain * 2.7 + vec2(warpFlow * 2.1, vUv.y * 0.45 + time)
    );
    float rayCoordinate = angle * 28.0 + warpFlow * 5.5 +
      sin(vUv.y * 5.5 - uTime * 0.12 + uPhase) * 1.4;
    float rayShape = sin(rayCoordinate) * 0.5 + 0.5;
    float verticalRays = pow(rayShape, 11.0) *
      smoothstep(0.28, 0.78, rayNoise);
    float broadCurtain = smoothstep(0.22, 0.76, cloudFlow);
    float density = curtain * (0.2 + broadCurtain * 0.8);

    float height = clamp((vUv.y - lowerEdge) / max(0.1, 1.0 - lowerEdge), 0.0, 1.0);
    vec3 highColor = mix(uColor, vec3(0.25, 0.58, 0.7), 0.38);
    vec3 color = mix(uColor, highColor, smoothstep(0.2, 0.95, height));
    color = mix(color, vec3(0.68, 0.92, 0.86), verticalRays * 0.32);
    color *= 0.72 + broadCurtain * 0.38 + verticalRays * 0.45;

    float alpha = density *
      (0.025 + broadCurtain * 0.075 + verticalRays * 0.22) * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

function createCurtainGeometry({
  radius,
  baseHeight,
  topHeight,
  phase,
  angularSegments,
  verticalSegments,
}) {
  const geometry = new THREE.BufferGeometry();
  const columns = angularSegments + 1;
  const rows = verticalSegments + 1;
  const positions = new Float32Array(columns * rows * 3);
  const uvs = new Float32Array(columns * rows * 2);
  const indices = [];

  for (let row = 0; row < rows; row += 1) {
    const heightProgress = row / verticalSegments;

    for (let column = 0; column < columns; column += 1) {
      const angle = (column / angularSegments) * Math.PI * 2;
      const angularProgress = column / angularSegments;
      const lowerEdge =
        baseHeight +
        Math.sin(angle * 2 + phase) * 0.72 +
        Math.sin(angle * 5 - phase) * 0.28;
      const upperEdge =
        topHeight +
        Math.sin(angle * 3 + phase) * 1.05 +
        Math.sin(angle * 7 - phase * 0.7) * 0.36;
      const radialWave =
        Math.sin(angle * 4 + phase) * 0.82 +
        Math.sin(angle * 9 - phase) * 0.32;
      const currentRadius = radius + radialWave;
      const vertexIndex = row * columns + column;
      const positionOffset = vertexIndex * 3;
      const uvOffset = vertexIndex * 2;

      positions[positionOffset] = Math.cos(angle) * currentRadius;
      positions[positionOffset + 1] =
        lowerEdge + (upperEdge - lowerEdge) * heightProgress;
      positions[positionOffset + 2] = Math.sin(angle) * currentRadius;
      uvs[uvOffset] = angularProgress;
      uvs[uvOffset + 1] = heightProgress;
    }
  }

  for (let row = 0; row < verticalSegments; row += 1) {
    for (let column = 0; column < angularSegments; column += 1) {
      const lowerLeft = row * columns + column;
      const lowerRight = lowerLeft + 1;
      const upperLeft = lowerLeft + columns;
      const upperRight = upperLeft + 1;
      indices.push(
        lowerLeft,
        upperLeft,
        lowerRight,
        lowerRight,
        upperLeft,
        upperRight,
      );
    }
  }

  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, 3),
  );
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function AuroraRibbon({
  radius,
  baseHeight,
  topHeight,
  color,
  phase,
  opacity,
  segments,
  lowEnd,
  reducedMotion,
}) {
  const materialRef = useRef();
  const geometry = useMemo(
    () =>
      createCurtainGeometry({
        radius,
        baseHeight,
        topHeight,
        phase,
        angularSegments: segments,
        verticalSegments: Math.round(segments / 5),
      }),
    [baseHeight, phase, radius, segments, topHeight],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPhase: { value: phase },
      uOpacity: { value: opacity },
      uOctaves: { value: lowEnd ? 2 : 4 },
      uColor: { value: new THREE.Color(color) },
    }),
    [color, lowEnd, opacity, phase],
  );

  useFrame(({ clock }) => {
    if (!reducedMotion && materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function AuroraBorealis({ lowEnd, reducedMotion }) {
  const ribbons = [
    {
      radius: 29,
      baseHeight: 8.55,
      topHeight: 13.8,
      color: '#42b991',
      phase: 0.3,
      opacity: 0.8,
    },
    {
      radius: 32,
      baseHeight: 9.35,
      topHeight: 15.1,
      color: '#438fae',
      phase: 2.1,
      opacity: 0.48,
    },
    {
      radius: 35,
      baseHeight: 8.05,
      topHeight: 12.6,
      color: '#75c98e',
      phase: 4.25,
      opacity: 0.34,
    },
  ];
  const segments = lowEnd ? 96 : 160;

  return ribbons.slice(0, lowEnd ? 2 : 3).map((ribbon) => (
    <AuroraRibbon
      key={ribbon.phase}
      {...ribbon}
      segments={segments}
      lowEnd={lowEnd}
      reducedMotion={reducedMotion}
    />
  ));
}
