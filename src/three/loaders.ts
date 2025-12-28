import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { setShadows } from "./shadows";

export async function loadModelFromFile(file: File): Promise<THREE.Object3D | null> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const url = URL.createObjectURL(file);

  try {
    if (ext === "glb" || ext === "gltf") {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(url);
      setShadows(gltf.scene);
      return gltf.scene;
    }
    if (ext === "obj") {
      const loader = new OBJLoader();
      const obj = await loader.loadAsync(url);
      setShadows(obj);
      return obj;
    }
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
