import Jersey3D from "./Jersey3D";
import { useState } from "react";

export default function MVP() {
  const [dark, setDark] = useState(true);
  const [color, setColor] = useState("#eeeeee");
  const [texture, setTexture] = useState("Liso");

  const colors = ["#eeeeee", "#171717", "#d62828", "#1769aa", "#e9c46a", "#16865b"];

  return (
    <main style={{
      minHeight: "100vh",
      background: dark ? "#101216" : "#f1f3f5",
      color: dark ? "white" : "#171717",
      fontFamily: "Arial, sans-serif",
      padding: 20
    }}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <h1 style={{letterSpacing:5}}>MVP<span style={{color:"#22d3ee"}}>.</span></h1>
        <button onClick={() => setDark(!dark)} style={{padding:12,borderRadius:10}}>
          {dark ? "☀️ Claro" : "🌙 Oscuro"}
        </button>
      </header>

      <h2>Kit Creator Professional</h2>
      <p style={{opacity:.6}}>Estudio de diseño de equipaciones</p>

      <section style={{display:"flex",flexWrap:"wrap",gap:20,marginTop:25}}>
        <div style={{flex:"1 1 300px",background:dark?"#20242b":"white",borderRadius:18,padding:15}}>
          <h3>Vista de camiseta</h3>
          <Jersey3D />
          <p style={{textAlign:"center",opacity:.5}}>Vista previa conceptual</p>
        </div>

        <div style={{flex:"1 1 260px",display:"flex",flexDirection:"column",gap:15}}>
          <section style={{background:dark?"#20242b":"white",padding:18,borderRadius:16}}>
            <h3>🎨 Colores</h3>
            <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
              {colors.map(c=><button key={c} onClick={()=>setColor(c)}
                style={{background:c,width:42,height:42,borderRadius:50,border:color===c?"3px solid #22d3ee":"1px solid #888"}}/>)}
            </div>
          </section>

          <section style={{background:dark?"#20242b":"white",padding:18,borderRadius:16}}>
            <h3>🧵 Texturas</h3>
            {["Liso","Microperforado","Mesh","Geométrico"].map(t=>(
              <button key={t} onClick={()=>setTexture(t)}
                style={{padding:10,margin:4,borderRadius:8,border:texture===t?"2px solid #22d3ee":"1px solid #888"}}>
                {t}
              </button>
            ))}
          </section>

          <section style={{background:dark?"#20242b":"white",padding:18,borderRadius:16}}>
            <h3>🛠️ Herramientas</h3>
            {["Constructor de piezas","Logos y escudos","Tipografías","Patrones","Biblioteca personal"].map(t=>(
              <p key={t} style={{padding:10,borderBottom:"1px solid #7775"}}>{t} →</p>
            ))}
          </section>
        </div>
      </section>
    </main>
  );
}
