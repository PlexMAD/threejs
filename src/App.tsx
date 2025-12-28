import React, { useMemo, useState } from "react";
import SceneView, { SceneParams } from "./SceneView";

export default function App() {
  const [lightIntensity, setLightIntensity] = useState<number>(1.2);
  const [lightColor, setLightColor] = useState<string>("#ffffff");
  const [objectColor, setObjectColor] = useState<string>("#ff6a00");

  const params = useMemo<SceneParams>(
    () => ({ lightIntensity, lightColor, objectColor }),
    [lightIntensity, lightColor, objectColor]
  );

  return (
    <div style={{ height: "100vh", display: "grid", gridTemplateColumns: "340px 1fr" }}>
      <div style={{ padding: 16, borderRight: "1px solid #e6e6e6", display: "grid", gap: 14, alignContent: "start" }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>Three.js — Часть 1</div>

        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 13, opacity: 0.85 }}>Интенсивность SpotLight</div>
          <input
            type="range"
            min={0}
            max={3}
            step={0.01}
            value={lightIntensity}
            onChange={(e) => setLightIntensity(Number(e.target.value))}
          />
          <div style={{ fontSize: 12, opacity: 0.7 }}>{lightIntensity.toFixed(2)}</div>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 13, opacity: 0.85 }}>Цвет DirectionalLight</div>
          <input
            type="color"
            value={lightColor}
            onChange={(e) => setLightColor(e.target.value)}
            style={{ width: 64, height: 36, padding: 0, border: "none", background: "transparent" }}
          />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 13, opacity: 0.85 }}>Цвет куба</div>
          <input
            type="color"
            value={objectColor}
            onChange={(e) => setObjectColor(e.target.value)}
            style={{ width: 64, height: 36, padding: 0, border: "none", background: "transparent" }}
          />
        </div>

        <div style={{ fontSize: 12, opacity: 0.75, lineHeight: 1.35 }}>
          OrbitControls: ЛКМ — вращение, колесо — зум, ПКМ — панорамирование.
        </div>
      </div>

      <div style={{ position: "relative", minHeight: 0 }}>
        <SceneView params={params} />
      </div>
    </div>
  );
}
