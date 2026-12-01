import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState } from "react";

function Shirt({ color }: { color: string }) {
  return (
    <group>
      {/* Torso */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.62, 0.72, 1.65, 64, 1, false]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>

      {/* Hombros */}
      <mesh position={[0, 0.78, 0]} scale={[1.2, 0.35, 0.45]}>
        <sphereGeometry args={[0.62, 48, 32]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>

      {/* Manga izquierda */}
      <mesh position={[-0.78, 0.62, 0]} rotation={[0, 0, 0.45]}>
        <cylinderGeometry args={[0.27, 0.32, 0.8, 48]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>

      {/* Manga derecha */}
      <mesh position={[0.78, 0.62, 0]} rotation={[0, 0, -0.45]}>
        <cylinderGeometry args={[0.27, 0.32, 0.8, 48]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>

      {/* Cuello */}
      <mesh position={[0, 0.91, 0]}>
        <torusGeometry args={[0.19, 0.045, 16, 64]} />
        <meshStandardMaterial color="#222222" roughness={0.8} />
      </mesh>
    </group>
  );
}

export default function Jersey3D() {
  const [color, setColor] = useState("#eeeeee");

  return (
    <div style={{ width: "100%", height: 480 }}>
      <Canvas camera={{ position: [0, 0, 4], fov: 40 }}>
        <color attach="background" args={["#e8e8e8"]} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 5, 5]} intensity={2} />
        <Shirt color={color} />
        <OrbitControls enablePan={false} minDistance={2.5} maxDistance={7} />
      </Canvas>

      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: 12,
        padding: 10
      }}>
        {["#eeeeee", "#171717", "#d62828", "#1769aa", "#16865b"].map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            style={{
              background: c,
              width: 35,
              height: 35,
              borderRadius: "50%",
              border: color === c ? "3px solid #22d3ee" : "1px solid #888"
            }}
          />
        ))}
      </div>
    </div>
  );
}