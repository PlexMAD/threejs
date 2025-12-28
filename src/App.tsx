import { useCallback, useMemo, useRef, useState } from "react";
import SceneView, {
  SceneObjectInfo,
  SceneParams,
  SceneTransform,
  SceneViewHandle,
  TransformMode
} from "./SceneView";
import Sidebar from "./components/Sidebar";

export default function App() {
  const sceneRef = useRef<SceneViewHandle | null>(null);

  const [lightIntensity, setLightIntensity] = useState<number>(1.2);
  const [lightColor, setLightColor] = useState<string>("#ffffff");
  const [objectColor, setObjectColor] = useState<string>("#ff6a00");

  const params = useMemo<SceneParams>(
    () => ({ lightIntensity, lightColor, objectColor }),
    [lightIntensity, lightColor, objectColor]
  );

  const [objects, setObjects] = useState<SceneObjectInfo[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [mode, setMode] = useState<TransformMode>("translate");

  const [transform, setTransform] = useState<SceneTransform>({
    position: { x: 0, y: 0, z: 0 },
    rotationDeg: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 }
  });

  const onFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;
    sceneRef.current?.addFiles(Array.from(files));
  }, []);

  const onSelect = useCallback((id: string) => {
    setSelectedId(id);
    sceneRef.current?.select(id || null);
  }, []);

  const onMode = useCallback((m: TransformMode) => {
    setMode(m);
    sceneRef.current?.setMode(m);
  }, []);

  const onTransformInput = useCallback((t: Partial<SceneTransform>) => {
    sceneRef.current?.applyTransform(t);
  }, []);

  const onObjectsChange = useCallback((list: SceneObjectInfo[]) => {
    setObjects(list);
  }, []);

  const onSelectionChange = useCallback((id: string | null, t: SceneTransform | null) => {
    setSelectedId(id ?? "");
    if (t) setTransform(t);
  }, []);

  const onTransformChange = useCallback((t: SceneTransform) => {
    setTransform(t);
  }, []);

  return (
    <div style={{ height: "100vh", display: "grid", gridTemplateColumns: "640px 1fr" }}>
      <Sidebar
        lightIntensity={lightIntensity}
        lightColor={lightColor}
        objectColor={objectColor}
        setLightIntensity={setLightIntensity}
        setLightColor={setLightColor}
        setObjectColor={setObjectColor}
        onFiles={onFiles}
        objects={objects}
        selectedId={selectedId}
        onSelect={onSelect}
        mode={mode}
        onMode={onMode}
        transform={transform}
        onTransformInput={onTransformInput}
      />

      <div style={{ position: "relative", minHeight: 0 }}>
        <SceneView
          ref={sceneRef}
          params={params}
          onObjectsChange={onObjectsChange}
          onSelectionChange={onSelectionChange}
          onTransformChange={onTransformChange}
        />
      </div>
    </div>
  );
}
