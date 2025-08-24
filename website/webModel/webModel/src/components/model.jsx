import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader";
import { useLoader } from "@react-three/fiber";

function ArmMesh() {
  const obj = useLoader(OBJLoader, "/models/base.obj");
  return <primitive object={obj} scale={5} />;
}

export default function RobotModel({ angles }) {
  return (
    <Canvas camera={{ position: [5, 5, 5], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} />
      <OrbitControls />
      <ArmMesh />
    </Canvas>
  );
}
