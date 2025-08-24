// RobotModel.jsx
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

/* === Visual pieces === */
function Joint({ radius = 0.15, length = 0.6, color = "silver" }) {
  return (
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[radius, radius, length, 32]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
    </mesh>
  );
}

function LinkWithPlates({ length, width = 0.2, thickness = 0.1, color = "lightgray" }) {
  return (
    <group>
      <mesh position={[-width / 2, length / 2, 0]}>
        <boxGeometry args={[thickness, length, 0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[width / 2, length / 2, 0]}>
        <boxGeometry args={[thickness, length, 0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

/* === Robotic arm hierarchy with refs === */
function RoboticArm({ angles }) {
  const shoulderRef = useRef();
  const elbowRef = useRef();
  const wristRef = useRef();

  // Animate joints every frame
  useFrame(() => {
    if (shoulderRef.current) shoulderRef.current.rotation.y = angles[0] * Math.PI / 180;
    if (elbowRef.current) elbowRef.current.rotation.x = angles[1] * Math.PI / 180;
    if (wristRef.current) wristRef.current.rotation.x = angles[2] * Math.PI / 180;
  });

  return (
    <group>
      {/* Base */}
      <mesh>
        <boxGeometry args={[1, 0.4, 1]} />
        <meshStandardMaterial color="gray" />
      </mesh>

      {/* Shoulder */}
      <group ref={shoulderRef}>
        <LinkWithPlates length={1.2} />
        <Joint position={[0, 1.2, 0]} />

        {/* Elbow */}
        <group ref={elbowRef} position={[0, 1.2, 0]}>
          <LinkWithPlates length={1.0} />
          <Joint position={[0, 1.0, 0]} />

          {/* Wrist */}
          <group ref={wristRef} position={[0, 1.0, 0]}>
            <LinkWithPlates length={0.8} />
            <Joint position={[0, 0.8, 0]} />
          </group>
        </group>
      </group>
    </group>
  );
}

/* === Canvas + scene === */
export default function RobotModel({ angles = [40, 10, 30] }) {
  return (
    <Canvas camera={{ position: [5, 5, 5], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} />
      <OrbitControls />
      <group position={[0, -1, 0]}>
        <RoboticArm angles={angles} />
      </group>
    </Canvas>
  );
}
