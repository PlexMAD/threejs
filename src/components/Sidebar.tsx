import React from "react";
import { SceneObjectInfo, SceneTransform, TransformMode } from "../SceneView";

function clampNumber(v: number) {
  return Number.isFinite(v) ? v : 0;
}

function NumInput({
  value,
  step,
  onChange
}: {
  value: number;
  step: string;
  onChange: (v: number) => void;
}) {
  return (
    <input
      type="number"
      step={step}
      value={value}
      onChange={(e) => onChange(clampNumber(Number(e.target.value)))}
      style={{ height: 34, padding: "0 10px", borderRadius: 10, border: "1px solid #ddd" }}
    />
  );
}

function TripleRow({
  a,
  b,
  c,
  step,
  onA,
  onB,
  onC
}: {
  a: number;
  b: number;
  c: number;
  step: string;
  onA: (v: number) => void;
  onB: (v: number) => void;
  onC: (v: number) => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
      <NumInput value={a} step={step} onChange={onA} />
      <NumInput value={b} step={step} onChange={onB} />
      <NumInput value={c} step={step} onChange={onC} />
    </div>
  );
}

export default function Sidebar(props: {
  lightIntensity: number;
  lightColor: string;
  objectColor: string;
  setLightIntensity: (v: number) => void;
  setLightColor: (v: string) => void;
  setObjectColor: (v: string) => void;
  onFiles: (files: FileList | null) => void;
  objects: SceneObjectInfo[];
  selectedId: string;
  onSelect: (id: string) => void;
  mode: TransformMode;
  onMode: (m: TransformMode) => void;
  transform: SceneTransform;
  onTransformInput: (t: Partial<SceneTransform>) => void;
}) {
  const t = props.transform;

  return (
    <div style={{ padding: 16, borderRight: "1px solid #e6e6e6", display: "grid", gap: 14, alignContent: "start" }}>
      <div style={{ fontSize: 18, fontWeight: 700 }}>Three.js — Часть 1–2</div>

      <div style={{ display: "grid", gap: 6 }}>
        <div style={{ fontSize: 13, opacity: 0.85 }}>Интенсивность SpotLight</div>
        <input
          type="range"
          min={0}
          max={3}
          step={0.01}
          value={props.lightIntensity}
          onChange={(e) => props.setLightIntensity(Number(e.target.value))}
        />
        <div style={{ fontSize: 12, opacity: 0.7 }}>{props.lightIntensity.toFixed(2)}</div>
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <div style={{ fontSize: 13, opacity: 0.85 }}>Цвет DirectionalLight</div>
        <input
          type="color"
          value={props.lightColor}
          onChange={(e) => props.setLightColor(e.target.value)}
          style={{ width: 64, height: 36, padding: 0, border: "none", background: "transparent" }}
        />
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <div style={{ fontSize: 13, opacity: 0.85 }}>Цвет куба</div>
        <input
          type="color"
          value={props.objectColor}
          onChange={(e) => props.setObjectColor(e.target.value)}
          style={{ width: 64, height: 36, padding: 0, border: "none", background: "transparent" }}
        />
      </div>

      <div style={{ height: 1, background: "#eee", margin: "6px 0" }} />

      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 650 }}>Добавить модель</div>
        <input type="file" multiple accept=".glb,.gltf,.obj" onChange={(e) => props.onFiles(e.target.files)} />
        <div style={{ fontSize: 12, opacity: 0.7, lineHeight: 1.35 }}>
          Поддержка: GLB/GLTF/OBJ. Можно перетащить файл в сцену (drag-n-drop).
        </div>
      </div>

      <div style={{ height: 1, background: "#eee", margin: "6px 0" }} />

      <div style={{ display: "grid", gap: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 650 }}>Выбор объекта</div>
        <select
          value={props.selectedId}
          onChange={(e) => props.onSelect(e.target.value)}
          style={{ height: 34, padding: "0 10px" }}
        >
          <option value="">—</option>
          {props.objects.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          <button
            type="button"
            onClick={() => props.onMode("translate")}
            style={{
              height: 34,
              borderRadius: 10,
              border: "1px solid #ddd",
              background: props.mode === "translate" ? "#f1f1f1" : "#fff"
            }}
          >
            Move
          </button>
          <button
            type="button"
            onClick={() => props.onMode("rotate")}
            style={{
              height: 34,
              borderRadius: 10,
              border: "1px solid #ddd",
              background: props.mode === "rotate" ? "#f1f1f1" : "#fff"
            }}
          >
            Rotate
          </button>
          <button
            type="button"
            onClick={() => props.onMode("scale")}
            style={{
              height: 34,
              borderRadius: 10,
              border: "1px solid #ddd",
              background: props.mode === "scale" ? "#f1f1f1" : "#fff"
            }}
          >
            Scale
          </button>
        </div>
      </div>

      <div style={{ height: 1, background: "#eee", margin: "6px 0" }} />

      <div style={{ display: "grid", gap: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 650 }}>Параметры трансформации</div>

        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>Position</div>
          <TripleRow
            a={t.position.x}
            b={t.position.y}
            c={t.position.z}
            step="0.01"
            onA={(v) => props.onTransformInput({ position: { ...t.position, x: v } })}
            onB={(v) => props.onTransformInput({ position: { ...t.position, y: v } })}
            onC={(v) => props.onTransformInput({ position: { ...t.position, z: v } })}
          />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>Rotation (deg)</div>
          <TripleRow
            a={t.rotationDeg.x}
            b={t.rotationDeg.y}
            c={t.rotationDeg.z}
            step="0.1"
            onA={(v) => props.onTransformInput({ rotationDeg: { ...t.rotationDeg, x: v } })}
            onB={(v) => props.onTransformInput({ rotationDeg: { ...t.rotationDeg, y: v } })}
            onC={(v) => props.onTransformInput({ rotationDeg: { ...t.rotationDeg, z: v } })}
          />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>Scale</div>
          <TripleRow
            a={t.scale.x}
            b={t.scale.y}
            c={t.scale.z}
            step="0.01"
            onA={(v) => props.onTransformInput({ scale: { ...t.scale, x: v } })}
            onB={(v) => props.onTransformInput({ scale: { ...t.scale, y: v } })}
            onC={(v) => props.onTransformInput({ scale: { ...t.scale, z: v } })}
          />
        </div>
      </div>

      <div style={{ fontSize: 12, opacity: 0.75, lineHeight: 1.35 }}>
        Выбор: клик по объекту или список. TransformControls отключают OrbitControls во время трансформации.
      </div>
    </div>
  );
}
