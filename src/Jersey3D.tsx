import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas } from "@react-three/fiber";
import { Center, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import ModelInfo from "./ModelInfo";


type Favorite = {
  name: string;
  color: string;
};

type HSV = {
  h: number;
  s: number;
  v: number;
};

function readSaved<T,>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) as T : fallback;
  } catch {
    return fallback;
  }
}

function hsvToHex(h: number, s: number, v: number) {
  const c = v * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;

  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const hex = (n: number) =>
    Math.round((n + m) * 255).toString(16).padStart(2, "0");

  return `#${hex(r)}${hex(g)}${hex(b)}`.toUpperCase();
}

function hexToHsv(hex: string): HSV {
  const value = hex.replace("#", "");
  const r = parseInt(value.substring(0, 2), 16) / 255;
  const g = parseInt(value.substring(2, 4), 16) / 255;
  const b = parseInt(value.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;

  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }

  return {
    h: (h + 360) % 360,
    s: max === 0 ? 0 : d / max,
    v: max,
  };
}

function colorInfo(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  const l = (max + min) / 2;
  let s = 0;

  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }

  return {
    rgb: `RGB(${r}, ${g}, ${b})`,
    hsl: `HSL(${Math.round((h + 360) % 360)}°, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
  };
}

function RealShirt({ color, modelPath }: { color: string; modelPath: string }) {
  const { scene } = useGLTF(modelPath);

  const model = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.material = Array.isArray(object.material)
          ? object.material.map(() =>
              new THREE.MeshStandardMaterial({
                color: color,
                roughness: 0.85,
                metalness: 0,
              })
            )
          : new THREE.MeshStandardMaterial({
              color: color,
              roughness: 0.85,
              metalness: 0,
            });

        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    return clone;
  }, [scene]);

  useEffect(() => {
    model.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach((material) => {
          material.color.set(color);
          material.needsUpdate = true;
        });
      }
    });
  }, [model, color]);

  return (
    <Center>
      <primitive object={model} />
    </Center>
  );
}

export default function Jersey3D({ modelPath = "/camiseta_paneles.glb", color: externalColor }: { modelPath?: string; color?: string }) {
  const [internalColor, setColor] = useState("#EEEEEE");
const color = externalColor ?? internalColor;
  const [hsv, setHsv] = useState<HSV>({
    h: 0,
    s: 0,
    v: 0.93,
  });

  const [hexText, setHexText] = useState("#EEEEEE");
  const [colorName, setColorName] = useState("");
  const [tab, setTab] = useState("Personalizado");

  const [favorites, setFavorites] = useState<Favorite[]>(
    () => readSaved("mvp-favorites", [])
  );

  const [history, setHistory] = useState<string[]>(
    () => readSaved("mvp-color-history", [])
  );

  const [kitColors, setKitColors] = useState<string[]>(
    () => readSaved("mvp-kit-colors", [])
  );

  // Cuentagotas de imágenes
  const [sampleImage, setSampleImage] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const [sampledColor, setSampledColor] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const presets = [
    "#EEEEEE",
    "#171717",
    "#D62828",
    "#1769AA",
    "#16865B",
  ];

  useEffect(() => {
    localStorage.setItem("mvp-favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("mvp-color-history", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem("mvp-kit-colors", JSON.stringify(kitColors));
  }, [kitColors]);

  useEffect(() => {
    setHexText(color);
  }, [color]);

  // Prepara la imagen para poder leer sus píxeles
  useEffect(() => {
    if (!sampleImage) return;

    const image = new Image();

    image.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;

      const context = canvas.getContext("2d", {
        willReadFrequently: true,
      });

      if (!context) {
        setImageError("No se pudo preparar la imagen.");
        return;
      }

      context.drawImage(image, 0, 0);
      setImageError("");
    };

    image.onerror = () => {
      setImageError("No se pudo abrir esta imagen.");
    };

    image.src = sampleImage;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [sampleImage]);

  function applyColor(newColor: string) {
    const normalized = newColor.toUpperCase();

    if (!/^#[0-9A-F]{6}$/.test(normalized)) return;

    setColor(normalized);
    setHsv(hexToHsv(normalized));

    setHistory((previous) => [
      normalized,
      ...previous.filter((c) => c !== normalized),
    ].slice(0, 15));

    setKitColors((previous) =>
      previous.includes(normalized)
        ? previous
        : [...previous, normalized]
    );
  }

  function changeHue(newHue: number) {
    const next = { ...hsv, h: newHue };
    setHsv(next);
    applyColor(hsvToHex(next.h, next.s, next.v));
  }

  function changeSquare(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    const s = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width)
    );

    const v = 1 - Math.max(
      0,
      Math.min(1, (event.clientY - rect.top) / rect.height)
    );

    const next = { ...hsv, s, v };
    setHsv(next);
    applyColor(hsvToHex(next.h, next.s, next.v));
  }

  function saveFavorite() {
    const name = colorName.trim() || "Mi color";

    setFavorites((previous) => [
      { name, color },
      ...previous.filter((item) => item.color !== color),
    ]);
  }

  async function useEyedropper() {
    try {
      const EyeDropperClass = (window as any).EyeDropper;

      if (!EyeDropperClass) {
        setImageError(
          "El cuentagotas de pantalla no está disponible. Podés cargar una imagen abajo."
        );
        return;
      }

      const picker = new EyeDropperClass();
      const result = await picker.open();

      applyColor(result.sRGBHex);
      setSampledColor(result.sRGBHex.toUpperCase());
      setImageError("");
    } catch {
      setImageError("No se pudo abrir el cuentagotas de pantalla.");
    }
  }

  function loadSampleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Elegí un archivo de imagen.");
      return;
    }

    const url = URL.createObjectURL(file);
    setSampleImage((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return url;
    });

    setSampledColor(null);
    setImageError("");
    event.target.value = "";
  }

  function pickImageColor(event: React.PointerEvent<HTMLImageElement>) {
    const image = imageRef.current;
    const canvas = canvasRef.current;

    if (!image || !canvas || !canvas.width || !canvas.height) {
      setImageError("La imagen todavía se está preparando.");
      return;
    }

    const rect = image.getBoundingClientRect();

    const x = Math.floor(
      ((event.clientX - rect.left) / rect.width) * canvas.width
    );

    const y = Math.floor(
      ((event.clientY - rect.top) / rect.height) * canvas.height
    );

    const safeX = Math.max(0, Math.min(canvas.width - 1, x));
    const safeY = Math.max(0, Math.min(canvas.height - 1, y));

    const context = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!context) return;

    try {
      const pixel = context.getImageData(safeX, safeY, 1, 1).data;

      const hex = "#" + [pixel[0], pixel[1], pixel[2]]
        .map((n) => n.toString(16).padStart(2, "0"))
        .join("");

      const normalized = hex.toUpperCase();

      applyColor(normalized);
      setSampledColor(normalized);
      setImageError("");
    } catch {
      setImageError("No se pudo extraer el color de esta imagen.");
    }
  }

  const info = colorInfo(color);

  const copyValue = (value: string) => {
    navigator.clipboard?.writeText(value);
  };

  const rainbow =
    "linear-gradient(to top, red, orange, yellow, #00cc55, cyan, blue, #9900cc, #ff55aa, red)";

  const smallButton: React.CSSProperties = {
    border: "1px solid #77777755",
    borderRadius: 8,
    padding: "9px 12px",
    background: "#88888818",
    color: "inherit",
    cursor: "pointer",
  };

  return (
    <div style={{
      width: "100%",
      minHeight: 480,
      color: "inherit",
      fontFamily: "inherit",
    }}>
      <div style={{ height: 400 }}>
        <Canvas camera={{ position: [0, 0, 4], fov: 40 }} shadows>
          <color attach="background" args={["#e8e8e8"]} />
          <ambientLight intensity={1.5} />
          <directionalLight position={[3, 5, 5]} intensity={2} castShadow />
          <directionalLight position={[-3, 2, -4]} intensity={0.8} />
          <Suspense fallback={null}>
          <RealShirt color={color} modelPath={modelPath} />
          </Suspense>
          <OrbitControls
            enablePan={false}
            enableDamping
            minDistance={1.5}
            maxDistance={7}
          />
        </Canvas>
      </div>

      <div style={{ padding: 12 }}>
        <h3 style={{ margin: "8px 0 14px" }}>Selector de colores</h3>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 7,
          marginBottom: 18,
        }}>
          {["Personalizado", "Favoritos", "Colores del kit", "Historial"].map((name) => (
            <button
              key={name}
              onClick={() => setTab(name)}
              style={{
                ...smallButton,
                background: tab === name ? "#2878ff" : "#88888818",
                color: tab === name ? "white" : "inherit",
              }}
            >
              {name}
            </button>
          ))}
        </div>

        {tab === "Personalizado" && (
          <div>
            <div style={{
              display: "flex",
              gap: 12,
              height: 190,
              marginBottom: 16,
            }}>
              <div
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  changeSquare(event);
                }}
                onPointerMove={(event) => {
                  if (event.buttons === 1) changeSquare(event);
                }}
                style={{
                  flex: 1,
                  borderRadius: 10,
                  position: "relative",
                  touchAction: "none",
                  background: `
                    linear-gradient(to top, black, transparent),
                    linear-gradient(to right, white, hsl(${hsv.h}, 100%, 50%))
                  `,
                  border: "1px solid #88888855",
                }}
              >
                <div style={{
                  position: "absolute",
                  left: `${hsv.s * 100}%`,
                  top: `${(1 - hsv.v) * 100}%`,
                  width: 15,
                  height: 15,
                  borderRadius: "50%",
                  border: "2px solid white",
                  boxShadow: "0 0 0 1px black",
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "none",
                }} />
              </div>

              <div
                onPointerDown={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const ratio = 1 - (event.clientY - rect.top) / rect.height;
                  changeHue(Math.max(0, Math.min(359, ratio * 360)));
                }}
                onPointerMove={(event) => {
                  if (event.buttons === 1) {
                    const rect = event.currentTarget.getBoundingClientRect();
                    const ratio = 1 - (event.clientY - rect.top) / rect.height;
                    changeHue(Math.max(0, Math.min(359, ratio * 360)));
                  }
                }}
                style={{
                  width: 28,
                  borderRadius: 8,
                  background: rainbow,
                  touchAction: "none",
                  position: "relative",
                }}
              >
                <div style={{
                  position: "absolute",
                  top: `${100 - (hsv.h / 360) * 100}%`,
                  left: -3,
                  right: -3,
                  height: 5,
                  background: "white",
                  border: "1px solid #222",
                  borderRadius: 5,
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                }} />
              </div>
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 14,
            }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 9,
                background: color,
                border: "1px solid #88888866",
                flexShrink: 0,
              }} />
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 13 }}>Código HEX</label>
                <input
                  value={hexText}
                  onChange={(event) => {
                    const value = event.target.value.toUpperCase();
                    setHexText(value);
                    if (/^#[0-9A-F]{6}$/.test(value)) applyColor(value);
                  }}
                  placeholder="#111010"
                  style={{
                    width: "100%",
                    padding: 10,
                    boxSizing: "border-box",
                    borderRadius: 7,
                    border: "1px solid #88888866",
                    background: "transparent",
                    color: "inherit",
                  }}
                />
              </div>
            </div>

            <button onClick={useEyedropper} style={smallButton}>
              ◉ Cuentagotas de pantalla
            </button>

            <div style={{
              marginTop: 16,
              padding: 12,
              border: "1px solid #88888844",
              borderRadius: 10,
            }}>
              <strong>Extraer color de una imagen</strong>

              <p style={{ fontSize: 13, opacity: 0.75 }}>
                Cargá una imagen y tocá el lugar del que quieras extraer el color.
              </p>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={loadSampleImage}
                style={{ display: "none" }}
              />

              <button
                onClick={() => imageInputRef.current?.click()}
                style={{
                  ...smallButton,
                  background: "#2878ff",
                  color: "white",
                }}
              >
                + Cargar imagen
              </button>

              {imageError && (
                <p style={{ color: "#dc5555", fontSize: 13 }}>
                  {imageError}
                </p>
              )}

              {sampleImage && (
                <div style={{ marginTop: 12 }}>
                  <p style={{ fontSize: 13 }}>
                    Tocá cualquier punto de la imagen:
                  </p>

                  <img
                    ref={imageRef}
                    src={sampleImage}
                    alt="Imagen para extraer colores"
                    onPointerDown={pickImageColor}
                    style={{
                      display: "block",
                      width: "100%",
                      maxHeight: 320,
                      objectFit: "contain",
                      borderRadius: 8,
                      cursor: "crosshair",
                      touchAction: "pan-y",
                      background: "#88888815",
                    }}
                  />

                  {sampledColor && (
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginTop: 12,
                    }}>
                      <div style={{
                        width: 35,
                        height: 35,
                        borderRadius: 7,
                        background: sampledColor,
                        border: "1px solid #888",
                      }} />
                      <strong>{sampledColor}</strong>
                      <button
                        onClick={() => applyColor(sampledColor)}
                        style={smallButton}
                      >
                        Aplicar color
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      if (sampleImage) URL.revokeObjectURL(sampleImage);
                      setSampleImage(null);
                      setSampledColor(null);
                    }}
                    style={{ ...smallButton, marginTop: 10 }}
                  >
                    Cerrar imagen
                  </button>
                </div>
              )}

              <canvas
                ref={canvasRef}
                style={{ display: "none" }}
              />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={{ fontSize: 13 }}>Nombre del color o favorito</label>
              <input
                value={colorName}
                onChange={(event) => setColorName(event.target.value)}
                placeholder="Ej: Azul principal"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 10,
                  marginTop: 5,
                  borderRadius: 7,
                  border: "1px solid #88888866",
                  background: "transparent",
                  color: "inherit",
                }}
              />

              <button
                onClick={saveFavorite}
                style={{
                  ...smallButton,
                  marginTop: 9,
                  background: "#2878ff",
                  color: "white",
                }}
              >
                ☆ Guardar en favoritos
              </button>
            </div>

            <div style={{ marginTop: 18 }}>
              <strong>Colores preestablecidos</strong>
              <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                {presets.map((c) => (
                  <button
                    key={c}
                    onClick={() => applyColor(c)}
                    title={c}
                    style={{
                      width: 35,
                      height: 35,
                      borderRadius: "50%",
                      background: c,
                      border: color === c ? "3px solid #2878ff" : "1px solid #888",
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <strong>Información del color</strong>
              {[
                ["HEX", color],
                ["RGB", info.rgb],
                ["HSL", info.hsl],
              ].map(([label, value]) => (
                <div key={label} style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  padding: "9px 0",
                  borderBottom: "1px solid #88888833",
                }}>
                  <span>{label}: {value}</span>
                  <button onClick={() => copyValue(value)} style={smallButton}>
                    Copiar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "Favoritos" && (
          <div>
            {favorites.length === 0 && <p>Aún no guardaste favoritos.</p>}

            {favorites.map((item, index) => (
              <div key={item.color} style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 10,
              }}>
                <button
                  onClick={() => applyColor(item.color)}
                  style={{
                    width: 36,
                    height: 36,
                    flexShrink: 0,
                    background: item.color,
                    borderRadius: 7,
                    border: "1px solid #888",
                  }}
                />

                <input
                  value={item.name}
                  onChange={(event) => {
                    setFavorites((previous) =>
                      previous.map((f, i) =>
                        i === index ? { ...f, name: event.target.value } : f
                      )
                    );
                  }}
                  style={{
                    minWidth: 0,
                    flex: 1,
                    padding: 8,
                    borderRadius: 6,
                    background: "transparent",
                    color: "inherit",
                    border: "1px solid #88888866",
                  }}
                />

                <span style={{ fontSize: 11 }}>{item.color}</span>

                <button
                  onClick={() => setFavorites((previous) =>
                    previous.filter((_, i) => i !== index)
                  )}
                  style={smallButton}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "Colores del kit" && (
          <div>
            <p style={{ fontSize: 13, opacity: 0.7 }}>
              Colores que has aplicado al kit actual.
            </p>

            {kitColors.length === 0 && <p>Todavía no hay colores registrados.</p>}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {kitColors.map((c) => (
                <button
                  key={c}
                  onClick={() => applyColor(c)}
                  title={c}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 8,
                    background: c,
                    border: "1px solid #888",
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {tab === "Historial" && (
          <div>
            <p style={{ fontSize: 13, opacity: 0.7 }}>
              Tus últimos 15 colores utilizados.
            </p>

            {history.length === 0 && <p>El historial está vacío.</p>}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {history.map((c, index) => (
                <button
                  key={`${c}-${index}`}
                  onClick={() => applyColor(c)}
                  title={c}
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 8,
                    background: c,
                    border: "1px solid #888",
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
                }
                useGLTF.preload("/camiseta_paneles.glb")
