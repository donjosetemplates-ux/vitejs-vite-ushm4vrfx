
import { useEffect, useState } from "react";
import { useGLTF } from "@react-three/drei";

export default function ModelInfo() {
  const { scene } = useGLTF("/camiseta_paneles.glb");
  const [parts, setParts] = useState<string[]>([]);

  useEffect(() => {
    const found: string[] = [];

    scene.traverse((obj: any) => {
      if (obj.isMesh) {
        const materials = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];

        found.push(
          `${obj.name || "Sin nombre"} — ${
            materials.map((m: any) => m?.name || "Sin material").join(", ")
          }`
        );
      }
    });

    setParts(found);
  }, [scene]);

  return (
    <div style={{
      background: "#202020",
      color: "white",
      padding: 16,
      borderRadius: 10,
      margin: 12,
      fontSize: 13
    }}>
      <h3>Información del modelo 3D</h3>
      {parts.map((part, i) => (
        <p key={i}>{i + 1}. {part}</p>
      ))}
    </div>
  );
}
