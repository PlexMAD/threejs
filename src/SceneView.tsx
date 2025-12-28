import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";
import {
  createPlaneBufferGeometry,
  createTriangularPyramidGeometry,
  makeCheckerDataUrl,
} from "./three/geometry";
import { loadModelFromFile } from "./three/loaders";
import {
  applyTransform,
  readTransform,
  SceneTransform,
} from "./three/transform";

export type SceneParams = {
  lightIntensity: number;
  lightColor: string;
  objectColor: string;
};

export type TransformMode = "translate" | "rotate" | "scale";

export type SceneObjectInfo = {
  id: string;
  name: string;
};

export type SceneViewHandle = {
  addFiles: (files: File[]) => void;
  select: (id: string | null) => void;
  setMode: (mode: TransformMode) => void;
  applyTransform: (t: Partial<SceneTransform>) => void;
};

type Props = {
  params: SceneParams;
  onObjectsChange: (objs: SceneObjectInfo[]) => void;
  onSelectionChange: (id: string | null, t: SceneTransform | null) => void;
  onTransformChange: (t: SceneTransform) => void;
};

type Internal = {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  orbit: OrbitControls | null;
  transform: TransformControls | null;
  selectable: THREE.Object3D[];
  idToObj: Map<string, THREE.Object3D>;
  selectedId: string | null;
  mode: TransformMode;
  raycaster: THREE.Raycaster;
  pointer: THREE.Vector2;
  lights: {
    directional: THREE.DirectionalLight | null;
    spot: THREE.SpotLight | null;
    cubeMat: THREE.MeshStandardMaterial | null;
  };
  modelIndex: number;
};

function pickSelectableId(
  obj: THREE.Object3D | null,
  map: Map<string, THREE.Object3D>
) {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    const sid = cur.userData?.selectableId as string | undefined;
    if (sid && map.has(sid)) return sid;
    cur = cur.parent;
  }
  return null;
}

const SceneView = forwardRef<SceneViewHandle, Props>(function SceneView(
  { params, onObjectsChange, onSelectionChange, onTransformChange },
  ref
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const dataUrl = useMemo(() => makeCheckerDataUrl(), []);
  const latestParams = useRef<SceneParams>(params);
  latestParams.current = params;

  const cbRef = useRef({
    onObjectsChange,
    onSelectionChange,
    onTransformChange,
  });
  cbRef.current.onObjectsChange = onObjectsChange;
  cbRef.current.onSelectionChange = onSelectionChange;
  cbRef.current.onTransformChange = onTransformChange;

  const [isDragging, setIsDragging] = useState(false);

  const stateRef = useRef<Internal>({
    scene: null,
    camera: null,
    renderer: null,
    orbit: null,
    transform: null,
    selectable: [],
    idToObj: new Map(),
    selectedId: null,
    mode: "translate",
    raycaster: new THREE.Raycaster(),
    pointer: new THREE.Vector2(),
    lights: { directional: null, spot: null, cubeMat: null },
    modelIndex: 1,
  });

  const publishObjects = () => {
    const s = stateRef.current;
    const list: SceneObjectInfo[] = [];
    for (const [id, obj] of s.idToObj.entries()) {
      const name = (obj.userData?.name as string | undefined) ?? id;
      list.push({ id, name });
    }
    list.sort((a, b) => a.name.localeCompare(b.name));
    cbRef.current.onObjectsChange(list);
  };

  const attachSelection = (id: string | null) => {
    const s = stateRef.current;
    s.selectedId = id;
    const obj = id ? s.idToObj.get(id) ?? null : null;

    if (s.transform) {
      if (obj) s.transform.attach(obj);
      else s.transform.detach();
      s.transform.setMode(s.mode);
      //@ts-ignore
      s.transform.visible = !!obj;
    }

    if (obj) cbRef.current.onSelectionChange(id, readTransform(obj));
    else cbRef.current.onSelectionChange(null, null);
  };

  const addSelectable = (id: string, name: string, obj: THREE.Object3D) => {
    const s = stateRef.current;
    obj.userData.selectableId = id;
    obj.userData.name = name;
    s.idToObj.set(id, obj);
    s.selectable.push(obj);
    publishObjects();
  };

  const addFiles = async (files: File[]) => {
    const s = stateRef.current;
    if (!s.scene) return;

    for (const file of files) {
      const root = await loadModelFromFile(file);
      if (!root) continue;

      const baseName = file.name.replace(/\.[^.]+$/, "");
      const id = `model-${s.modelIndex++}`;
      root.userData.selectableId = id;
      root.userData.name = baseName;
      root.position.set(0, 0, 0);
      root.scale.set(1, 1, 1);

      s.scene.add(root);
      addSelectable(id, baseName, root);
      attachSelection(id);
    }
  };

  const select = (id: string | null) => {
    attachSelection(id);
  };

  const setMode = (mode: TransformMode) => {
    const s = stateRef.current;
    s.mode = mode;
    if (s.transform) s.transform.setMode(mode);
  };

  const applyTransformToSelected = (t: Partial<SceneTransform>) => {
    const s = stateRef.current;
    if (!s.selectedId) return;
    const obj = s.idToObj.get(s.selectedId);
    if (!obj) return;
    applyTransform(obj, t);
    cbRef.current.onTransformChange(readTransform(obj));
  };

  useImperativeHandle(
    ref,
    () => ({
      addFiles,
      select,
      setMode,
      applyTransform: applyTransformToSelected,
    }),
    []
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7f7f7);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    camera.position.set(8, 6, 10);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enableDamping = true;
    orbit.target.set(0, 1, 0);
    orbit.update();

    const transform = new TransformControls(camera, renderer.domElement);
    //@ts-ignore
    transform.visible = false;
    transform.setMode(stateRef.current.mode);
    transform.addEventListener("dragging-changed", (e) => {
      orbit.enabled = !(e.value as boolean);
    });
    transform.addEventListener("objectChange", () => {
      const s = stateRef.current;
      if (!s.selectedId) return;
      const obj = s.idToObj.get(s.selectedId);
      if (!obj) return;
      cbRef.current.onTransformChange(readTransform(obj));
    });
    //@ts-ignore
    scene.add(transform);

    const ambient = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambient);

    const directional = new THREE.DirectionalLight(
      new THREE.Color(latestParams.current.lightColor),
      0.9
    );
    directional.position.set(6, 10, 4);
    directional.castShadow = true;
    directional.shadow.mapSize.set(1024, 1024);
    directional.shadow.camera.near = 0.5;
    directional.shadow.camera.far = 40;
    directional.shadow.camera.left = -12;
    directional.shadow.camera.right = 12;
    directional.shadow.camera.top = 12;
    directional.shadow.camera.bottom = -12;
    scene.add(directional);

    const spot = new THREE.SpotLight(
      0xffffff,
      latestParams.current.lightIntensity,
      0,
      Math.PI / 6,
      0.25,
      1
    );
    spot.position.set(-6, 11, 6);
    spot.target.position.set(0, 0.5, 0);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    scene.add(spot);
    scene.add(spot.target);

    const tex = new THREE.TextureLoader().load(dataUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);

    const planeMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.95,
      metalness: 0.0,
    });
    const plane = new THREE.Mesh(createPlaneBufferGeometry(18), planeMat);
    plane.receiveShadow = true;
    scene.add(plane);

    const cubeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(latestParams.current.objectColor),
      roughness: 0.35,
      metalness: 0.1,
    });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), cubeMat);
    cube.position.set(-2.2, 0.85, 0.2);
    cube.castShadow = true;
    cube.receiveShadow = true;
    scene.add(cube);

    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0x3a86ff,
      roughness: 0.2,
      metalness: 0.4,
    });
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.0, 32, 24),
      sphereMat
    );
    sphere.position.set(2.4, 1.0, -0.8);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    scene.add(sphere);

    const pyramidMat = new THREE.MeshStandardMaterial({
      color: 0x2ec4b6,
      roughness: 0.55,
      metalness: 0.05,
    });
    const pyramid = new THREE.Mesh(
      createTriangularPyramidGeometry(2.1, 1.25),
      pyramidMat
    );
    pyramid.position.set(0, 1.05, 2.6);
    pyramid.castShadow = true;
    pyramid.receiveShadow = true;
    scene.add(pyramid);

    const grid = new THREE.GridHelper(18, 18, 0xcccccc, 0xe0e0e0);
    grid.position.y = 0.001;
    scene.add(grid);

    stateRef.current.scene = scene;
    stateRef.current.camera = camera;
    stateRef.current.renderer = renderer;
    stateRef.current.orbit = orbit;
    stateRef.current.transform = transform;
    stateRef.current.selectable = [];
    stateRef.current.idToObj = new Map();
    stateRef.current.lights = { directional, spot, cubeMat };

    addSelectable("plane", "Plane", plane);
    addSelectable("cube", "Cube", cube);
    addSelectable("sphere", "Sphere", sphere);
    addSelectable("pyramid", "Pyramid", pyramid);

    attachSelection(null);

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (w <= 0 || h <= 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const onPointerDown = (ev: PointerEvent) => {
      if (ev.button !== 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((ev.clientY - rect.top) / rect.height) * 2 - 1);

      stateRef.current.pointer.set(x, y);
      stateRef.current.raycaster.setFromCamera(
        stateRef.current.pointer,
        camera
      );

      const hits = stateRef.current.raycaster.intersectObjects(
        stateRef.current.selectable,
        true
      );
      if (hits.length === 0) {
        attachSelection(null);
        return;
      }

      const sid = pickSelectableId(hits[0].object, stateRef.current.idToObj);
      attachSelection(sid);
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const onDragEnter = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    };
    const onDragLeave = (e: DragEvent) => {
      e.preventDefault();
      const rt = e.relatedTarget as Node | null;
      if (!rt || !host.contains(rt)) setIsDragging(false);
    };
    const onDrop = async (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dt = e.dataTransfer;
      if (!dt) return;
      const files = Array.from(dt.files ?? []).filter((f) => {
        const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
        return ext === "glb" || ext === "gltf" || ext === "obj";
      });
      if (files.length > 0) await addFiles(files);
    };

    host.addEventListener("dragenter", onDragEnter);
    host.addEventListener("dragover", onDragOver);
    host.addEventListener("dragleave", onDragLeave);
    host.addEventListener("drop", onDrop);

    let raf = 0;
    const tick = () => {
      const p = latestParams.current;
      const lights = stateRef.current.lights;

      if (lights.spot) lights.spot.intensity = p.lightIntensity;
      if (lights.directional) lights.directional.color.set(p.lightColor);
      if (lights.cubeMat) lights.cubeMat.color.set(p.objectColor);

      orbit.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();

      host.removeEventListener("dragenter", onDragEnter);
      host.removeEventListener("dragover", onDragOver);
      host.removeEventListener("dragleave", onDragLeave);
      host.removeEventListener("drop", onDrop);

      renderer.domElement.removeEventListener("pointerdown", onPointerDown);

      orbit.dispose();
      transform.dispose();

      plane.geometry.dispose();
      planeMat.dispose();
      cube.geometry.dispose();
      cubeMat.dispose();
      sphere.geometry.dispose();
      sphereMat.dispose();
      pyramid.geometry.dispose();
      pyramidMat.dispose();
      tex.dispose();

      renderer.dispose();
      if (renderer.domElement.parentElement === host)
        host.removeChild(renderer.domElement);

      stateRef.current.scene = null;
      stateRef.current.camera = null;
      stateRef.current.renderer = null;
      stateRef.current.orbit = null;
      stateRef.current.transform = null;
      stateRef.current.selectable = [];
      stateRef.current.idToObj.clear();
      cbRef.current.onObjectsChange([]);
      cbRef.current.onSelectionChange(null, null);
    };
  }, [dataUrl]);

  return (
    <div ref={hostRef} style={{ position: "absolute", inset: 0 }}>
      {isDragging && (
        <div
          style={{
            position: "absolute",
            inset: 10,
            borderRadius: 16,
            border: "2px dashed rgba(0,0,0,0.25)",
            background: "rgba(255,255,255,0.7)",
            display: "grid",
            placeItems: "center",
            pointerEvents: "none",
            fontSize: 14,
            fontWeight: 650,
          }}
        >
          Drop model files here (GLB/GLTF/OBJ)
        </div>
      )}
    </div>
  );
});

export default SceneView;
export type { SceneTransform };
