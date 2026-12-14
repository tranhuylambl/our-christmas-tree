import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

function Reindeer({ reducedMotion }) {
  const bodyRef = useRef();
  const headRef = useRef();
  const frontLeftLegRef = useRef();
  const frontRightLegRef = useRef();
  const backLeftLegRef = useRef();
  const backRightLegRef = useRef();

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const time = clock.elapsedTime;
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.abs(Math.sin(time * 3.2)) * 0.045;
    }
    if (headRef.current) {
      headRef.current.rotation.x = Math.sin(time * 1.8) * 0.08;
      headRef.current.rotation.y = Math.sin(time * 1.15) * 0.13;
    }
    const step = Math.sin(time * 3.2) * 0.2;
    if (frontLeftLegRef.current) frontLeftLegRef.current.rotation.x = step;
    if (frontRightLegRef.current) frontRightLegRef.current.rotation.x = -step;
    if (backLeftLegRef.current) backLeftLegRef.current.rotation.x = -step;
    if (backRightLegRef.current) backRightLegRef.current.rotation.x = step;
  });

  return (
    <group position={[-1.3, 0, 0.85]} rotation={[0, 0.45, 0]} scale={0.55}>
      <group ref={bodyRef}>
        <mesh
          position={[-0.04, 0.62, 0]}
          scale={[0.48, 0.3, 0.28]}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#8c5135" roughness={0.88} />
        </mesh>
        <mesh position={[0.2, 0.7, 0.04]} castShadow>
          <sphereGeometry args={[0.3, 14, 12]} />
          <meshStandardMaterial color="#a96843" roughness={0.85} />
        </mesh>
        <mesh position={[-0.08, 0.59, 0.215]} scale={[0.32, 0.2, 0.08]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#d9b693" roughness={0.95} />
        </mesh>

        <group ref={headRef} position={[0.35, 0.97, 0.02]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <sphereGeometry args={[0.24, 16, 12]} />
            <meshStandardMaterial color="#9b5b39" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.06, 0.2]} scale={[0.16, 0.12, 0.18]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color="#e1c3a2" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.07, 0.35]}>
            <sphereGeometry args={[0.065, 12, 10]} />
            <meshStandardMaterial
              color="#c83f43"
              emissive="#761b1e"
              emissiveIntensity={0.18}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[-0.105, 0.23, 0.19]}>
            <sphereGeometry args={[0.027, 10, 8]} />
            <meshStandardMaterial color="#211b1a" roughness={0.5} />
          </mesh>
          <mesh position={[0.105, 0.23, 0.19]}>
            <sphereGeometry args={[0.027, 10, 8]} />
            <meshStandardMaterial color="#211b1a" roughness={0.5} />
          </mesh>
          <mesh position={[-0.22, 0.2, 0.01]} rotation={[0, 0, -0.55]}>
            <coneGeometry args={[0.075, 0.25, 8]} />
            <meshStandardMaterial color="#9b5b39" roughness={0.85} />
          </mesh>
          <mesh position={[0.22, 0.2, 0.01]} rotation={[0, 0, 0.55]}>
            <coneGeometry args={[0.075, 0.25, 8]} />
            <meshStandardMaterial color="#9b5b39" roughness={0.85} />
          </mesh>

          <group position={[-0.12, 0.34, 0]}>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.025, 0.035, 0.28, 8]} />
              <meshStandardMaterial color="#d4b16f" metalness={0.2} roughness={0.72} />
            </mesh>
            <mesh position={[-0.075, 0.2, 0]}>
              <cylinderGeometry args={[0.022, 0.028, 0.16, 8]} />
              <meshStandardMaterial color="#d4b16f" metalness={0.2} roughness={0.72} />
            </mesh>
            <mesh position={[0.075, 0.2, 0]}>
              <cylinderGeometry args={[0.022, 0.028, 0.16, 8]} />
              <meshStandardMaterial color="#d4b16f" metalness={0.2} roughness={0.72} />
            </mesh>
          </group>
          <group position={[0.12, 0.34, 0]}>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.025, 0.035, 0.28, 8]} />
              <meshStandardMaterial color="#d4b16f" metalness={0.2} roughness={0.72} />
            </mesh>
            <mesh position={[-0.075, 0.2, 0]}>
              <cylinderGeometry args={[0.022, 0.028, 0.16, 8]} />
              <meshStandardMaterial color="#d4b16f" metalness={0.2} roughness={0.72} />
            </mesh>
            <mesh position={[0.075, 0.2, 0]}>
              <cylinderGeometry args={[0.022, 0.028, 0.16, 8]} />
              <meshStandardMaterial color="#d4b16f" metalness={0.2} roughness={0.72} />
            </mesh>
          </group>
          <mesh position={[0, -0.1, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.19, 0.045, 8, 20]} />
            <meshStandardMaterial color="#a93643" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.24, 0.19]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <meshStandardMaterial color="#e5c783" metalness={0.58} roughness={0.35} />
          </mesh>
        </group>

        {[
          [frontLeftLegRef, 0.27, 0.53, 0.14],
          [frontRightLegRef, 0.27, 0.53, -0.14],
          [backLeftLegRef, -0.34, 0.52, 0.14],
          [backRightLegRef, -0.34, 0.52, -0.14],
        ].map(([ref, x, y, z], index) => (
          <group key={index} ref={ref} position={[x, y, z]}>
            <mesh position={[0, -0.16, 0]} castShadow>
              <cylinderGeometry args={[0.055, 0.045, 0.32, 8]} />
              <meshStandardMaterial color="#71432f" roughness={0.9} />
            </mesh>
            <mesh position={[0.015, -0.32, 0.035]} scale={[1, 0.55, 1.25]}>
              <sphereGeometry args={[0.075, 10, 8]} />
              <meshStandardMaterial color="#4d342a" roughness={0.88} />
            </mesh>
          </group>
        ))}
        <mesh position={[-0.56, 0.7, 0]} rotation={[0, 0, -0.6]}>
          <coneGeometry args={[0.09, 0.2, 8]} />
          <meshStandardMaterial color="#a96843" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

function Snowman({ reducedMotion }) {
  const bodyRef = useRef();
  const wavingArmRef = useRef();
  const isSmallScreen = useThree((state) => state.size.width <= 700);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const time = clock.elapsedTime;
    if (bodyRef.current) bodyRef.current.rotation.y = Math.sin(time * 0.8) * 0.08;
    if (wavingArmRef.current) {
      wavingArmRef.current.rotation.z = -1.05 + Math.sin(time * 3.4) * 0.2;
    }
  });

  return (
    <group
      position={isSmallScreen ? [0.65, 0, 1.65] : [1.35, 0, 0.25]}
      rotation={[0, -0.15, 0]}
      scale={isSmallScreen ? 0.48 : 0.55}
    >
      <group ref={bodyRef}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.38, 16, 12]} />
          <meshStandardMaterial color="#e8e7e1" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.29, 16, 12]} />
          <meshStandardMaterial color="#f0eee7" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.13, 0]} castShadow>
          <sphereGeometry args={[0.225, 16, 12]} />
          <meshStandardMaterial color="#f3f0e9" roughness={0.88} />
        </mesh>
        <mesh position={[-0.075, 1.18, 0.19]}>
          <sphereGeometry args={[0.025, 10, 8]} />
          <meshStandardMaterial color="#282729" roughness={0.45} />
        </mesh>
        <mesh position={[0.075, 1.18, 0.19]}>
          <sphereGeometry args={[0.025, 10, 8]} />
          <meshStandardMaterial color="#282729" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.11, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.055, 0.22, 9]} />
          <meshStandardMaterial color="#db783d" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.39, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.08, 14]} />
          <meshStandardMaterial color="#273744" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.53, 0]} castShadow>
          <cylinderGeometry args={[0.125, 0.15, 0.25, 14]} />
          <meshStandardMaterial color="#273744" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.41, 0.01]}>
          <cylinderGeometry args={[0.183, 0.183, 0.045, 14]} />
          <meshStandardMaterial color="#9e3a46" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.98, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.055, 8, 24]} />
          <meshStandardMaterial color="#a83c49" roughness={0.76} />
        </mesh>
        <mesh position={[0.16, 0.77, 0.2]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.11, 0.3, 0.06]} />
          <meshStandardMaterial color="#a83c49" roughness={0.76} />
        </mesh>
        {[
          [0, 0.77, 0.28],
          [0, 0.48, 0.36],
          [0, 0.25, 0.36],
        ].map(([x, y, z], index) => (
          <mesh key={index} position={[x, y, z]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshStandardMaterial color="#59494a" roughness={0.65} />
          </mesh>
        ))}
        <group position={[-0.25, 0.82, 0]} rotation={[0, 0, 1.05]}>
          <mesh position={[0, 0.19, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 0.4, 7]} />
            <meshStandardMaterial color="#684a39" roughness={0.9} />
          </mesh>
          <mesh position={[-0.08, 0.31, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.17, 7]} />
            <meshStandardMaterial color="#684a39" roughness={0.9} />
          </mesh>
        </group>
        <group ref={wavingArmRef} position={[0.25, 0.82, 0]}>
          <mesh position={[0, 0.19, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 0.4, 7]} />
            <meshStandardMaterial color="#684a39" roughness={0.9} />
          </mesh>
          <mesh position={[0.08, 0.31, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.17, 7]} />
            <meshStandardMaterial color="#684a39" roughness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function ChristmasCharacters({ reducedMotion = false }) {
  return (
    <>
      <Reindeer reducedMotion={reducedMotion} />
      <Snowman reducedMotion={reducedMotion} />
    </>
  );
}
