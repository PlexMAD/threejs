import * as THREE from "three";

export type SceneTransform = {
  position: { x: number; y: number; z: number };
  rotationDeg: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
};

export function toDeg(r: number) {
  return (r * 180) / Math.PI;
}

export function toRad(d: number) {
  return (d * Math.PI) / 180;
}

export function readTransform(o: THREE.Object3D): SceneTransform {
  return {
    position: { x: o.position.x, y: o.position.y, z: o.position.z },
    rotationDeg: { x: toDeg(o.rotation.x), y: toDeg(o.rotation.y), z: toDeg(o.rotation.z) },
    scale: { x: o.scale.x, y: o.scale.y, z: o.scale.z }
  };
}

export function applyTransform(o: THREE.Object3D, t: Partial<SceneTransform>) {
  if (t.position) o.position.set(t.position.x, t.position.y, t.position.z);
  if (t.rotationDeg) o.rotation.set(toRad(t.rotationDeg.x), toRad(t.rotationDeg.y), toRad(t.rotationDeg.z));
  if (t.scale) o.scale.set(t.scale.x, t.scale.y, t.scale.z);
}
