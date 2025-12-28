import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type SceneParams = {
  lightIntensity: number;
  lightColor: string;
  objectColor: string;
};

function makeCheckerDataUrl(): string {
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

function createPlaneBufferGeometry(size = 18): THREE.BufferGeometry {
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

function createTriangularPyramidGeometry(height = 1.8, radius = 1.2): THREE.BufferGeometry {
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

export default function SceneView({ params }: { params: SceneParams }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  const dataUrl = useMemo(() => makeCheckerDataUrl(), []);
  const latestParams = useRef<SceneParams>(params);
  latestParams.current = params;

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

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1, 0);
    controls.update();

    const ambient = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambient);

    const directional = new THREE.DirectionalLight(new THREE.Color(latestParams.current.lightColor), 0.9);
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

    const spot = new THREE.SpotLight(0xffffff, latestParams.current.lightIntensity, 0, Math.PI / 6, 0.25, 1);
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

    const planeMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0.0 });
    const plane = new THREE.Mesh(createPlaneBufferGeometry(18), planeMat);
    plane.receiveShadow = true;
    scene.add(plane);

    const cubeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(latestParams.current.objectColor), roughness: 0.35, metalness: 0.1 });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), cubeMat);
    cube.position.set(-2.2, 0.85, 0.2);
    cube.castShadow = true;
    cube.receiveShadow = true;
    scene.add(cube);

    const sphereMat = new THREE.MeshStandardMaterial({ color: 0x3a86ff, roughness: 0.2, metalness: 0.4 });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 24), sphereMat);
    sphere.position.set(2.4, 1.0, -0.8);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    scene.add(sphere);

    const pyramidMat = new THREE.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.55, metalness: 0.05 });
    const pyramid = new THREE.Mesh(createTriangularPyramidGeometry(2.1, 1.25), pyramidMat);
    pyramid.position.set(0, 1.05, 2.6);
    pyramid.castShadow = true;
    pyramid.receiveShadow = true;
    scene.add(pyramid);

    const grid = new THREE.GridHelper(18, 18, 0xcccccc, 0xe0e0e0);
    grid.position.y = 0.001;
    scene.add(grid);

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

    let raf = 0;
    const tick = () => {
      const p = latestParams.current;
      spot.intensity = p.lightIntensity;
      directional.color.set(p.lightColor);
      cubeMat.color.set(p.objectColor);

      cube.rotation.y += 0.008;
      sphere.rotation.y -= 0.006;
      pyramid.rotation.y += 0.01;

      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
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
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
    };
  }, [dataUrl]);

  return <div ref={hostRef} style={{ position: "absolute", inset: 0 }} />;
}
