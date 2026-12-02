
import Jersey3D from "./Jersey3D";
import { useState } from "react";

type Garment = "CAMISETA" | "PANTALON" | "MEDIAS" | "FULL BODY";

export default function MVP() {
  const [viewMode, setViewMode] = useState<"3D" | "2D" | "DUAL">("3D");
  const [garment, setGarment] = useState<Garment>("CAMISETA");
  const [sleeve, setSleeve] = useState<"CORTA" | "LARGA">("CORTA");
  const [dark, setDark] = useState(true);
  const [color, setColor] = useState("#eeeeee");
  const [texture, setTexture] = useState("Liso");

  const colors = [
    "#eeeeee", "#171717", "#d62828",
    "#1769aa", "#e9c46a", "#16865b"
  ];

  const bg = dark ? "#101216" : "#f1f3f5";
  const panel = dark ? "#20242b" : "#ffffff";
  const text = dark ? "white" : "#171717";

  const button = (active: boolean): React.CSSProperties => ({
    padding: "10px 13px",
    borderRadius: 10,
    border: active ? "2px solid #22d3ee" : "1px solid #777",
    background: active ? "#164e63" : panel,
    color: text,
    fontWeight: active ? "bold" : "normal",
    cursor: "pointer"
  });

  return (
    <main style={{
      height: "100dvh",
      width: "100%",
      overflow: "hidden",
      background: bg,
      color: text,
      fontFamily: "Arial, sans-serif",
      display: "flex",
      flexDirection: "column",
      boxSizing: "border-box",
      padding: 12
    }}>

      <header style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        flexShrink: 0,
        marginBottom: 10
      }}>
        <h1 style={{ letterSpacing: 4, margin: 0 }}>
          MVP<span style={{ color: "#22d3ee" }}>.</span>
        </h1>

        <button onClick={() => setDark(!dark)} style={button(false)}>
          {dark ? "☀️" : "🌙"}
        </button>
      </header>

      <nav style={{
        display: "flex",
        gap: 7,
        overflowX: "auto",
        flexShrink: 0,
        paddingBottom: 10
      }}>
        {([
          ["CAMISETA", "👕 Camiseta"],
          ["PANTALON", "🩳 Pantalón"],
          ["MEDIAS", "🧦 Medias"],
          ["FULL BODY", "🧍 Full Body"]
        ] as [Garment, string][]).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setGarment(id)}
            style={{ ...button(garment === id), whiteSpace: "nowrap" }}
          >
            {label}
          </button>
        ))}
      </nav>

      <section style={{
        display: "flex",
        flex: 1,
        minHeight: 0,
        gap: 10
      }}>

        {/* VISOR FIJO */}
        <div style={{
          flex: "1 1 55%",
          minWidth: 0,
          minHeight: 0,
          background: panel,
          borderRadius: 16,
          padding: 10,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden"
        }}>

          <div style={{
            display: "flex",
            justifyContent: "center",
            gap: 7,
            flexShrink: 0,
            marginBottom: 8
          }}>
            {(["3D", "2D", "DUAL"] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                style={button(viewMode === mode)}
              >
                {mode}
              </button>
            ))}
          </div>

          <div style={{
            flex: 1,
            minHeight: 0,
            overflow: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>

            {garment === "CAMISETA" && sleeve === "CORTA" && (
              <>
                {viewMode === "3D" && <Jersey3D />}

                {viewMode === "2D" && (
                  <p>Editor 2D en preparación</p>
                )}

                {viewMode === "DUAL" && (
                  <div style={{
                    display: "flex",
                    gap: 8,
                    width: "100%",
                    height: "100%"
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                    <Jersey3D
  modelPath={sleeve === "LARGA" ? "/Larga.glb" : "/camiseta_paneles.glb"}
  color={color}
/>
                    </div>
                    <div style={{
                      flex: 1,
                      display: "grid",
                      placeItems: "center"
                    }}>
                      Editor 2D
                    </div>
                  </div>
                )}
              </>
            )}

{garment === "CAMISETA" && sleeve === "LARGA" && (
  <Jersey3D modelPath="/Larga.glb" color={color} />
)}

            {garment === "PANTALON" && (
              <p>Modelo 3D del pantalón en preparación.</p>
            )}

            {garment === "MEDIAS" && (
              <p>Modelo 3D de las medias en preparación.</p>
            )}

            {garment === "FULL BODY" && (
              <p>Visualización del kit completo en preparación.</p>
            )}

          </div>
        </div>

        {/* PERSONALIZACIÓN DESPLAZABLE */}
        <div style={{
          flex: "1 1 45%",
          minWidth: 0,
          minHeight: 0,
          overflowY: "auto",
          overflowX: "hidden",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: 3
        }}>

          {garment === "CAMISETA" && (
            <>
              <section style={{
                background: panel,
                padding: 13,
                borderRadius: 14
              }}>
                <h3 style={{ marginTop: 0 }}>Tipo de camiseta</h3>

                <div style={{ display: "flex", gap: 7 }}>
                  <button
                    style={{ ...button(sleeve === "CORTA"), flex: 1 }}
                    onClick={() => setSleeve("CORTA")}
                  >
                    Manga corta
                  </button>

                  <button
                    style={{ ...button(sleeve === "LARGA"), flex: 1 }}
                    onClick={() => setSleeve("LARGA")}
                  >
                    Manga larga
                  </button>
                </div>
              </section>

              <section style={{
                background: panel,
                padding: 13,
                borderRadius: 14
              }}>
                <h3 style={{ marginTop: 0 }}>🎨 Colores</h3>

                <div style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap"
                }}>
                  {colors.map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      style={{
                        background: c,
                        width: 38,
                        height: 38,
                        borderRadius: 9,
                        border: color === c
                          ? "3px solid #22d3ee"
                          : "1px solid #888"
                      }}
                    />
                  ))}
                </div>
              </section>

              <section style={{
                background: panel,
                padding: 13,
                borderRadius: 14
              }}>
                <h3 style={{ marginTop: 0 }}>🧵 Texturas</h3>

                {["Liso", "Microperforado", "Mesh", "Geométrico"].map(t => (
                  <button
                    key={t}
                    onClick={() => setTexture(t)}
                    style={{
                      ...button(texture === t),
                      margin: 3
                    }}
                  >
                    {t}
                  </button>
                ))}
              </section>

              <section style={{
                background: panel,
                padding: 13,
                borderRadius: 14
              }}>
                <h3 style={{ marginTop: 0 }}>🛠️ Herramientas</h3>

                {[
                  "Constructor de piezas",
                  "Logos y escudos",
                  "Tipografías",
                  "Patrones",
                  "Biblioteca personal"
                ].map(t => (
                  <div key={t} style={{
                    padding: 10,
                    borderBottom: "1px solid #7775"
                  }}>
                    {t} →
                  </div>
                ))}
              </section>
            </>
          )}

          {garment === "PANTALON" && (
            <section style={{ background: panel, padding: 13, borderRadius: 14 }}>
              <h3>🩳 Personalización del pantalón</h3>
              <p>Colores por pieza</p>
              <p>Paneles y franjas</p>
              <p>Cintura y terminaciones</p>
              <p>Patrones, logos y detalles</p>
            </section>
          )}

          {garment === "MEDIAS" && (
            <section style={{ background: panel, padding: 13, borderRadius: 14 }}>
              <h3>🧦 Personalización de las medias</h3>
              <p>Colores por pieza</p>
              <p>Franjas y terminaciones</p>
              <p>Texturas y patrones</p>
              <p>Logos y detalles</p>
            </section>
          )}

          {garment === "FULL BODY" && (
            <section style={{ background: panel, padding: 13, borderRadius: 14 }}>
              <h3>🧍 Kit completo</h3>
              <p>Visualización conjunta de camiseta, pantalón y medias.</p>
              <p>Los diseños de cada prenda se administrarán por separado.</p>
            </section>
          )}

        </div>
      </section>
    </main>
  );
}
