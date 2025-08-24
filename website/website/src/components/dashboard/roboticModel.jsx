// src/components/model/RoboticModel.jsx
import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader";
import { Suspense } from "react";
import "./RoboticModel.css";

function Model() {
  const obj = useLoader(OBJLoader, "/base.obj"); // 👈 load OBJ

  return (
    <primitive
      object={obj}
      scale={0.5}       // tweak if too big/small
      position={[0, 0, 0]}
      rotation={[0, 0, 0]}
    />
  );
}

function RoboticModel() {
  return (
    <div className="robotic-model-container">
      <Canvas camera={{ position: [2, 2, 2], fov: 50 }}>
        
        <color attach="background" args={["#111"]} />
        <gridHelper args={[10, 10, "white", "gray"]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#222" />
        </mesh>

        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1} />

        <Suspense fallback={null}>
          <Model />
        </Suspense>

        <OrbitControls enableZoom={true} minDistance={1} maxDistance={4} />
      </Canvas>
    </div>
  );
}

export default RoboticModel;
