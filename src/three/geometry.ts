import * as THREE from "three";

export function makeCheckerDataUrl(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const s = 32;
  for (let y = 0; y < canvas.height; y += s) {
    for (let x = 0; x < canvas.width; x += s) {
      const on = ((x / s + y / s) % 2) === 0;
      ctx.fillStyle = on ? "#2a2a2a" : "#e6e6e6";
      ctx.fillRect(x, y, s, s);
    }
  }
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
  return canvas.toDataURL("image/png");
}

export function createPlaneBufferGeometry(size = 18): THREE.BufferGeometry {
  const half = size / 2;
  const positions = new Float32Array([
    -half, 0, -half,
     half, 0, -half,
     half, 0,  half,
    -half, 0,  half
  ]);
  const normals = new Float32Array([
    0, 1, 0,
    0, 1, 0,
    0, 1, 0,
    0, 1, 0
  ]);
  const uvs = new Float32Array([
    0, 0,
    2, 0,
    2, 2,
    0, 2
  ]);
  const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  g.setIndex(new THREE.BufferAttribute(indices, 1));
  g.computeBoundingSphere();
  return g;
}

export function createTriangularPyramidGeometry(height = 1.8, radius = 1.2): THREE.BufferGeometry {
  const a = new THREE.Vector3(0, 0, radius);
  const b = new THREE.Vector3(-radius * Math.sin(Math.PI / 3), 0, -radius * Math.cos(Math.PI / 3));
  const c = new THREE.Vector3(radius * Math.sin(Math.PI / 3), 0, -radius * Math.cos(Math.PI / 3));
  const top = new THREE.Vector3(0, height, 0);

  const verts = [
    a, b, top,
    b, c, top,
    c, a, top,
    a, c, b
  ];

  const positions = new Float32Array(verts.length * 3);
  for (let i = 0; i < verts.length; i++) {
    positions[i * 3 + 0] = verts[i].x;
    positions[i * 3 + 1] = verts[i].y;
    positions[i * 3 + 2] = verts[i].z;
  }

  const uvs = new Float32Array([
    0, 0, 1, 0, 0.5, 1,
    0, 0, 1, 0, 0.5, 1,
    0, 0, 1, 0, 0.5, 1,
    0, 0, 1, 0, 0.5, 1
  ]);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
