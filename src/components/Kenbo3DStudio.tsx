'use client';

import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { Product, useStore, fmtVnd } from '@/context/StoreContext';

const GLB_CDN_PREFIX = 'https://dochoikenbo.com/wp-content/uploads/kenbo-3d/';

function toProxyModelUrl(rawUrl?: string | null): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith(GLB_CDN_PREFIX)) {
    return `/api/v1/model3d?url=${encodeURIComponent(rawUrl)}`;
  }
  return rawUrl;
}

// Cache Three.js r160 ESM + GLTFLoader & parsed GLTF scenes across tabs/mounts
let threeR160Promise: Promise<{ THREE: any; GLTFLoader: any }> | null = null;
const gltfSceneCache = new Map<string, any>();

function loadThreeR160(): Promise<{ THREE: any; GLTFLoader: any }> {
  if (!threeR160Promise) {
    const dynImport = new Function('u', 'return import(u)') as (u: string) => Promise<any>;
    threeR160Promise = Promise.all([
      dynImport('https://cdn.jsdelivr.net/npm/three@0.160.0/+esm'),
      dynImport('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm')
    ]).then(([THREE, loaderMod]) => ({
      THREE,
      GLTFLoader: loaderMod.GLTFLoader
    }));
  }
  return threeR160Promise;
}

async function loadFittedGlbMesh(
  THREE: any,
  GLTFLoader: any,
  proxyUrl: string,
  targetL: number,
  targetW: number,
  targetH: number
): Promise<any> {
  let baseScene = gltfSceneCache.get(proxyUrl);
  if (!baseScene) {
    const loader = new GLTFLoader();
    baseScene = await new Promise<any>((resolve, reject) => {
      loader.load(
        proxyUrl,
        (gltf: any) => resolve(gltf.scene),
        undefined,
        (err: any) => reject(err)
      );
    });
    gltfSceneCache.set(proxyUrl, baseScene);
  }

  const clone = baseScene.clone(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  box.getSize(size);

  // Align longer horizontal axis with targetL
  if ((size.z > size.x) !== (targetW > targetL)) {
    clone.rotation.y = Math.PI / 2;
    box.setFromObject(clone);
    box.getSize(size);
  }

  // Uniform scale preserving original 3D proportions while matching real-world size
  const maxOrig = Math.max(size.x, size.y, size.z, 0.001);
  const maxTarget = Math.max(targetL, targetH, targetW);
  const scale = maxTarget / maxOrig;
  clone.scale.multiplyScalar(scale);

  // Center X/Z and place bottom flush at y = 0
  const scaledBox = new THREE.Box3().setFromObject(clone);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);

  const wrapper = new THREE.Group();
  clone.position.x -= center.x;
  clone.position.z -= center.z;
  clone.position.y -= scaledBox.min.y;
  wrapper.add(clone);
  return wrapper;
}

function estimateAgeFromHeight(cm: number): string {
  if (cm < 72) return 'dưới 1 tuổi';
  if (cm < 84) return '1–2 tuổi';
  if (cm < 98) return '2–3 tuổi';
  if (cm < 110) return '3–4 tuổi';
  if (cm < 120) return '5–6 tuổi';
  if (cm < 132) return '7–8 tuổi';
  return '8–10 tuổi';
}

function buildProduct3DMesh(THREE: any, prod: Product | undefined, pL: number, pW: number, H: number) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0xc08a5a, roughness: 0.7 });
  const woodD = new THREE.MeshStandardMaterial({ color: 0x8f6537, roughness: 0.78 });
  const woodL = new THREE.MeshStandardMaterial({ color: 0xf7dfb9, roughness: 0.65 });
  const sage = new THREE.MeshStandardMaterial({ color: 0x7d8c5c, roughness: 0.75 });
  const clay = new THREE.MeshStandardMaterial({ color: 0xc96a44, roughness: 0.7 });

  const id = prod?.id || '';
  const cat = prod?.categoryId || 'xadu';

  if (id.includes('pikler-arch')) {
    const ribs = 7;
    for (let i = 0; i < ribs; i++) {
      const ang = (i / (ribs - 1)) * Math.PI;
      const rx = Math.cos(ang) * (pL * 0.48);
      const ry = Math.sin(ang) * (H * 0.92);
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, pW * 0.9, 12), woodL);
      rung.rotation.x = Math.PI / 2;
      rung.position.set(rx, Math.max(0.06, ry), 0);
      g.add(rung);
    }
    const archCurve = new THREE.TorusGeometry(pL * 0.48, 0.032, 10, 28, Math.PI);
    [-pW / 2 + 0.03, pW / 2 - 0.03].forEach((zPos) => {
      const arch = new THREE.Mesh(archCurve, wood);
      arch.position.set(0, 0.03, zPos);
      g.add(arch);
    });
    return g;
  }

  if (cat === 'pikler') {
    const legLen = Math.hypot(pL / 2, H);
    const tilt = Math.atan2(pL / 2, H);
    [-pW / 2 + 0.04, pW / 2 - 0.04].forEach((zPos) => {
      [-1, 1].forEach((side) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, legLen, 0.045), wood);
        leg.position.set((side * pL) / 4, H / 2, zPos);
        leg.rotation.z = side * tilt;
        g.add(leg);
      });
    });
    const rungs = 6;
    for (let i = 1; i <= rungs; i++) {
      const t = i / (rungs + 1);
      const y = t * H;
      const xOff = (1 - t) * (pL / 2);
      [-1, 1].forEach((side) => {
        const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, pW - 0.06, 10), woodL);
        rMesh.rotation.x = Math.PI / 2;
        rMesh.position.set(side * xOff, y, 0);
        g.add(rMesh);
      });
    }
    return g;
  }

  if (cat === 'ngua') {
    [-pW / 2 + 0.04, pW / 2 - 0.04].forEach((zPos) => {
      const rocker = new THREE.Mesh(new THREE.BoxGeometry(pL, 0.04, 0.04), woodD);
      rocker.position.set(0, 0.04, zPos);
      g.add(rocker);
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(pL * 0.65, 0.14, pW * 0.6), wood);
    body.position.set(0, H * 0.48, 0);
    g.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.14, H * 0.45, 0.12), wood);
    neck.position.set(pL * 0.25, H * 0.72, 0);
    neck.rotation.z = -0.25;
    g.add(neck);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, pW * 0.65), clay);
    seat.position.set(-0.04, H * 0.57, 0);
    g.add(seat);
    return g;
  }

  if (cat === 'xe') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(pL * 0.8, 0.1, pW * 0.55), wood);
    body.position.set(0, H * 0.45, 0);
    g.add(body);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, H * 0.65, 10), woodD);
    stem.position.set(pL * 0.28, H * 0.65, 0);
    g.add(stem);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, pW * 0.9, 10), clay);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(pL * 0.28, H * 0.95, 0);
    g.add(bar);
    [
      [-pL * 0.28, -pW * 0.35],
      [-pL * 0.28, pW * 0.35],
      [pL * 0.28, -pW * 0.35],
      [pL * 0.28, pW * 0.35]
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14), woodD);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.08, wz);
      g.add(wheel);
    });
    return g;
  }

  if (id.includes('slide')) {
    const rampLen = Math.hypot(pL * 0.85, H);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.04, pW * 0.85), woodL);
    ramp.position.set(0.05, H * 0.48, 0);
    ramp.rotation.z = -Math.atan2(H, pL * 0.85);
    g.add(ramp);
    [-pW * 0.42, pW * 0.42].forEach((zPos) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, H, 0.05), woodD);
      post.position.set(-pL * 0.38, H / 2, zPos);
      g.add(post);
    });
    return g;
  }

  // Fallback khung hộp chuẩn
  const t = 0.055;
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1]
  ].forEach((s) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(t, H, t), wood);
    post.position.set(s[0] * (pL / 2 - t / 2), H / 2, s[1] * (pW / 2 - t / 2));
    g.add(post);
  });
  [
    [0, -1],
    [0, 1]
  ].forEach((s) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(pL, t, t), woodD);
    b.position.set(0, H - t / 2, s[1] * (pW / 2 - t / 2));
    g.add(b);
  });
  [
    [-1, 0],
    [1, 0]
  ].forEach((s) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(t, t, pW), woodD);
    b.position.set(s[0] * (pL / 2 - t / 2), H - t / 2, 0);
    g.add(b);
  });

  if (id.includes('bed-house') || id.includes('crib-house')) {
    const roofLen = Math.hypot(pW / 2, 0.42);
    const roofAng = Math.atan2(0.42, pW / 2);
    [-pL / 2 + t / 2, pL / 2 - t / 2].forEach((xPos) => {
      [-1, 1].forEach((side) => {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, roofLen), woodD);
        rafter.position.set(xPos, H + 0.19, (side * pW) / 4);
        rafter.rotation.x = side * roofAng;
        g.add(rafter);
      });
    });
  } else {
    const rungs = Math.max(3, Math.floor(H / 0.32));
    for (let i = 1; i <= rungs; i++) {
      const rMesh = new THREE.Mesh(new THREE.BoxGeometry(pL - 0.1, 0.036, 0.036), woodL);
      rMesh.position.set(0, i * (H / (rungs + 1)), -pW / 2 + t);
      g.add(rMesh);
    }
    if (id.includes('xadu')) {
      const swing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.22), sage);
      swing.position.set(0.18, 0.45, 0);
      g.add(swing);
    }
  }
  return g;
}

function buildKenboBearMesh(THREE: any, kidM: number) {
  const bear = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.78 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf7dfb9, roughness: 0.8 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xc96a44, roughness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.5 });

  const legH = kidM * 0.22;
  const torsoH = kidM * 0.4;
  const headR = kidM * 0.17;

  [-0.08, 0.08].forEach((xOff) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, legH, 12), fur);
    leg.position.set(xOff * (kidM / 1.05), legH / 2, 0);
    bear.add(leg);
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(kidM * 0.14, kidM * 0.17, torsoH, 16), fur);
  torso.position.y = legH + torsoH / 2;
  bear.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(kidM * 0.125, 14, 14), bellyMat);
  belly.position.set(0, legH + torsoH * 0.46, kidM * 0.09);
  bear.add(belly);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(kidM * 0.135, kidM * 0.03, 10, 20), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = legH + torsoH + 0.01;
  bear.add(scarf);

  const headY = legH + torsoH + headR * 0.92;
  const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 18, 18), fur);
  head.position.y = headY;
  bear.add(head);

  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.36, 12, 12), fur);
    ear.position.set(s * headR * 0.72, headY + headR * 0.72, 0);
    bear.add(ear);
  });

  const snout = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.42, 12, 12), bellyMat);
  snout.position.set(0, headY - headR * 0.15, headR * 0.8);
  bear.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.14, 10, 10), dark);
  nose.position.set(0, headY - headR * 0.05, headR * 1.15);
  bear.add(nose);

  return bear;
}

export default function Kenbo3DStudio({
  mode = 'page',
  initialProductId = 'xadu-full',
  initialTab = 'room',
  onClose
}: {
  mode?: 'modal' | 'page';
  initialProductId?: string;
  initialTab?: '3d' | 'room';
  onClose?: () => void;
}) {
  const {
    products,
    childHeightCm,
    setChildHeightCm,
    addCart,
    openChatWithContext,
    setActiveVrContext,
    toast
  } = useStore();

  const [activeTab, setActiveTab] = useState<'3d' | 'room'>(initialTab);
  const [vrPid, setVrPid] = useState(initialProductId);
  const [roomL, setRoomL] = useState(4.0);
  const [roomW, setRoomW] = useState(3.2);
  const [kidH, setKidH] = useState(childHeightCm || 105);
  const [vrRot, setVrRot] = useState(false);
  const [vrPos, setVrPos] = useState({ px: 0.5, py: 0.5 });
  const [camPreset, setCamPreset] = useState<'room' | 'close' | 'top'>('room');
  const [autoSpin3D, setAutoSpin3D] = useState(true);
  const [loading3D, setLoading3D] = useState(false);

  const [threeReady, setThreeReady] = useState(false);
  const [mvReady, setMvReady] = useState(false);

  // Camera AR Overlay state
  const [arCamActive, setArCamActive] = useState(false);
  const [arScale, setArScale] = useState(1.0);
  const [arRotY, setArRotY] = useState(0.45);
  const arVideoRef = useRef<HTMLVideoElement | null>(null);
  const arCanvasRef = useRef<HTMLDivElement | null>(null);
  const arGlRef = useRef<any>(null);
  const arStreamRef = useRef<MediaStream | null>(null);

  // Refs for Tab 1 Turntable, Tab 2 Room 3D & 2D Floorplan
  const turntableRef = useRef<HTMLDivElement | null>(null);
  const modelViewerRef = useRef<any>(null);
  const gl3dRef = useRef<HTMLDivElement | null>(null);
  const g3StateRef = useRef<any>(null);
  const roomCanvas2DRef = useRef<HTMLCanvasElement | null>(null);
  const [originUrl, setOriginUrl] = useState('https://dochoikenbo.com');

  useEffect(() => {
    setOriginUrl(window.location.origin);
    if ((window as any).THREE) setThreeReady(true);
    if (customElements.get('model-viewer')) setMvReady(true);
    return () => {
      arStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    setVrPid(initialProductId);
    setVrRot(false);
  }, [initialProductId]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setKidH(childHeightCm);
  }, [childHeightCm]);

  const activeProduct = products.find((p) => p.id === vrPid) || products[0];
  const dimL = activeProduct?.dimL || 200;
  const dimW = activeProduct?.dimW || 160;
  const dimH = activeProduct?.dimH || 160;
  const pL = (vrRot ? dimW : dimL) / 100;
  const pW = (vrRot ? dimL : dimW) / 100;
  const glbProxyUrl = toProxyModelUrl(activeProduct?.modelGlbUrl);
  const usdzUrl = activeProduct?.modelUsdzUrl || '';

  useEffect(() => {
    setActiveVrContext({ activeProductId: vrPid, roomL, roomW, kidH });
  }, [vrPid, roomL, roomW, kidH]);

  // Fit calculations (60cm safety buffer per spec)
  const roomArea = roomL * roomW;
  const prodArea = pL * pW;
  const areaPct = Math.min(100, Math.round((prodArea / roomArea) * 100));
  const fitsPhysically = pL <= roomL && pW <= roomW;
  const marginXCm = Math.round(((roomL - pL) / 2) * 100);
  const marginYCm = Math.round(((roomW - pW) / 2) * 100);
  const minMarginCm = Math.min(marginXCm, marginYCm);
  const safeFits = pL + 1.2 <= roomL && pW + 1.2 <= roomW;

  const statusInfo = !fitsPhysically
    ? { cls: 'bad', badge: '✕ Không vừa phòng', desc: `Sản phẩm (${pL.toFixed(2)}×${pW.toFixed(2)}m) lớn hơn phòng (${roomL.toFixed(1)}×${roomW.toFixed(1)}m). Hãy xoay 90° hoặc chọn mẫu nhỏ hơn.` }
    : !safeFits
    ? { cls: 'warn', badge: `⚠ Hơi sát tường — còn ${Math.max(0, minMarginCm)}cm`, desc: `Đặt vừa phòng nhưng khoảng trống quanh khung còn ~${Math.max(0, minMarginCm)} cm (khuyến nghị 60 cm). Nên kê sát một mặt tường.` }
    : { cls: 'ok', badge: `✓ Vừa đẹp — còn dư ${minMarginCm}cm an toàn`, desc: `Chiếm ${areaPct}% sàn nhà (${prodArea.toFixed(1)} m²), dư đủ vùng đệm an toàn ≥ 60 cm xung quanh cho bé chạy nhảy.` };

  const smallerSuggestions = !safeFits
    ? products
        .filter((p) => p.id !== vrPid && (p.dimL * p.dimW) / 10000 < prodArea && (p.dimL / 100 + 1.2 <= roomL || p.dimW / 100 + 1.2 <= roomL))
        .slice(0, 2)
    : [];

  // TAB 1: Webcam AR 3D overlay (nạp thật file .glb nếu có) & Fallback Turntable nếu thiếu GLB
  useEffect(() => {
    if (activeTab !== '3d') return;
    let cancelled = false;

    async function setupTab1() {
      if (arCamActive && arCanvasRef.current) {
        const el = arCanvasRef.current;
        const w = el.clientWidth || 640;
        const h = el.clientHeight || 420;

        let THREE: any = (window as any).THREE;
        let GLTFLoader: any = null;
        try {
          const r160 = await loadThreeR160();
          THREE = r160.THREE;
          GLTFLoader = r160.GLTFLoader;
        } catch {}

        if (cancelled || !THREE) return;

        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
        cam.position.set(0, 1.35, 3.6);
        cam.lookAt(0, 0.55, 0);

        const ren = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
        ren.setClearColor(0x000000, 0);
        ren.setSize(w, h);
        el.innerHTML = '';
        el.appendChild(ren.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 1.15));
        const dl = new THREE.DirectionalLight(0xfff5e4, 0.9);
        dl.position.set(3, 6, 4);
        scene.add(dl);

        let mesh: any = null;
        if (glbProxyUrl && GLTFLoader) {
          try {
            setLoading3D(true);
            mesh = await loadFittedGlbMesh(THREE, GLTFLoader, glbProxyUrl, dimL / 100, dimW / 100, dimH / 100);
          } catch {
            mesh = null;
          } finally {
            if (!cancelled) setLoading3D(false);
          }
        }
        if (cancelled) {
          ren.dispose();
          return;
        }
        if (!mesh) {
          mesh = buildProduct3DMesh(THREE, activeProduct, pL, pW, dimH / 100);
        }
        mesh.scale.setScalar(arScale);
        mesh.rotation.y = arRotY;
        scene.add(mesh);
        ren.render(scene, cam);
        arGlRef.current = { ren, scene, cam, mesh };
        return;
      }

      // Fallback Turntable nếu sản phẩm không có modelGlbUrl hoặc <model-viewer> chưa sẵn sàng
      if ((!glbProxyUrl || !mvReady) && turntableRef.current && threeReady) {
        const THREE = (window as any).THREE;
        if (!THREE) return;
        const el = turntableRef.current;
        const w = el.clientWidth || 640;
        const h = el.clientHeight || 420;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xfff8e7);
        const cam = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
        const ren = new THREE.WebGLRenderer({ antialias: true });
        ren.setSize(w, h);
        ren.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
        el.innerHTML = '';
        el.appendChild(ren.domElement);

        scene.add(new THREE.AmbientLight(0xfff5e4, 0.9));
        const dl = new THREE.DirectionalLight(0xffffff, 0.65);
        dl.position.set(4, 7, 5);
        scene.add(dl);

        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(Math.max(pL, pW) * 0.72, Math.max(pL, pW) * 0.75, 0.05, 36),
          new THREE.MeshStandardMaterial({ color: 0xf7dfb9, roughness: 0.85 })
        );
        disc.position.y = -0.025;
        scene.add(disc);

        const mesh = buildProduct3DMesh(THREE, activeProduct, pL, pW, dimH / 100);
        scene.add(mesh);

        const state = { theta: 0.65, phi: 1.08, dist: Math.max(2.6, Math.max(pL, pW, dimH / 100) * 1.95), drag: null as any };
        const onDown = (e: PointerEvent) => {
          state.drag = { x: e.clientX, y: e.clientY };
          el.setPointerCapture(e.pointerId);
        };
        const onMove = (e: PointerEvent) => {
          if (!state.drag) return;
          state.theta -= (e.clientX - state.drag.x) * 0.01;
          state.phi = Math.max(0.3, Math.min(1.42, state.phi - (e.clientY - state.drag.y) * 0.008));
          state.drag = { x: e.clientX, y: e.clientY };
        };
        const onUp = () => {
          state.drag = null;
        };
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);

        let raf = 0;
        const tick = () => {
          if (cancelled) return;
          if (autoSpin3D && !state.drag) state.theta += 0.006;
          cam.position.set(
            state.dist * Math.sin(state.phi) * Math.sin(state.theta),
            state.dist * Math.cos(state.phi),
            state.dist * Math.sin(state.phi) * Math.cos(state.theta)
          );
          cam.lookAt(0, (dimH / 100) * 0.45, 0);
          ren.render(scene, cam);
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        return () => {
          cancelAnimationFrame(raf);
          el.removeEventListener('pointerdown', onDown);
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
          ren.dispose();
        };
      }
    }

    let cleanupFn: (() => void) | undefined;
    setupTab1().then((fn) => {
      cleanupFn = fn;
    });

    return () => {
      cancelled = true;
      cleanupFn?.();
      if (arGlRef.current?.ren) {
        arGlRef.current.ren.dispose();
        arGlRef.current = null;
      }
    };
  }, [activeTab, threeReady, mvReady, glbProxyUrl, activeProduct, pL, pW, dimL, dimW, dimH, autoSpin3D, arCamActive, arScale, arRotY]);

  // TAB 2: 3D Room Stage (dùng Three r160 + GLTFLoader nạp .glb thật) + 2D Floorplan
  useEffect(() => {
    if (activeTab !== 'room') return;
    let cancelled = false;

    // 2D Floorplan inside <details>
    const canvas = roomCanvas2DRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const W = canvas.clientWidth || 560;
        if (canvas.width !== W * 2) {
          canvas.width = W * 2;
          canvas.height = 680;
        }
        const scale = Math.min((canvas.width - 70) / roomL, (canvas.height - 70) / roomW);
        const ox = (canvas.width - roomL * scale) / 2;
        const oy = (canvas.height - roomW * scale) / 2;
        const x = ox + vrPos.px * Math.max(0, roomL - pL) * scale;
        const y = oy + vrPos.py * Math.max(0, roomW - pW) * scale;
        const w = pL * scale;
        const h = pW * scale;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#FFF6E6';
        ctx.fillRect(ox, oy, roomL * scale, roomW * scale);
        ctx.strokeStyle = '#7A5230';
        ctx.lineWidth = 4;
        ctx.strokeRect(ox, oy, roomL * scale, roomW * scale);

        ctx.strokeStyle = '#E7D9BE';
        ctx.lineWidth = 1;
        for (let i = 1; i < roomL; i++) {
          ctx.beginPath();
          ctx.moveTo(ox + i * scale, oy);
          ctx.lineTo(ox + i * scale, oy + roomW * scale);
          ctx.stroke();
        }
        for (let j = 1; j < roomW; j++) {
          ctx.beginPath();
          ctx.moveTo(ox, oy + j * scale);
          ctx.lineTo(ox + roomL * scale, oy + j * scale);
          ctx.stroke();
        }

        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = '#647646';
        ctx.lineWidth = 3;
        const sx = Math.max(ox, x - 0.6 * scale);
        const sy = Math.max(oy, y - 0.6 * scale);
        ctx.strokeRect(sx, sy, Math.min((pL + 1.2) * scale, ox + roomL * scale - sx), Math.min((pW + 1.2) * scale, oy + roomW * scale - sy));
        ctx.setLineDash([]);

        ctx.fillStyle = '#B07D4F';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#FFF3DF';
        ctx.font = '700 20px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${pL.toFixed(2)} × ${pW.toFixed(2)} m`, x + w / 2, y + h / 2 + 6);
      }
    }

    async function renderRoom3D() {
      const el = gl3dRef.current;
      if (!el) return;

      let THREE: any = null;
      let GLTFLoader: any = null;
      try {
        const r160 = await loadThreeR160();
        THREE = r160.THREE;
        GLTFLoader = r160.GLTFLoader;
      } catch {
        THREE = (window as any).THREE;
      }
      if (cancelled || !THREE) return;

      if (!g3StateRef.current || g3StateRef.current.THREE !== THREE) {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xfff8e7);
        const cam = new THREE.PerspectiveCamera(45, (el.clientWidth || 680) / (el.clientHeight || 430), 0.1, 100);
        const ren = new THREE.WebGLRenderer({ antialias: true });
        ren.setSize(el.clientWidth || 680, el.clientHeight || 430);
        ren.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
        el.innerHTML = '';
        el.appendChild(ren.domElement);
        scene.add(new THREE.AmbientLight(0xfff4e2, 1.05));
        const dl = new THREE.DirectionalLight(0xffffff, 0.85);
        dl.position.set(4, 8, 5);
        scene.add(dl);
        const fillDl = new THREE.DirectionalLight(0xfff0d6, 0.35);
        fillDl.position.set(-4, 5, -3);
        scene.add(fillDl);

        g3StateRef.current = { THREE, scene, cam, ren, theta: 0.72, phi: 1.02, dist: 5.8, group: null };

        let drag3: { x: number; y: number } | null = null;
        el.onpointerdown = (e) => {
          drag3 = { x: e.clientX, y: e.clientY };
          el.setPointerCapture(e.pointerId);
        };
        el.onpointermove = (e) => {
          if (!drag3 || !g3StateRef.current) return;
          const G3 = g3StateRef.current;
          G3.theta -= (e.clientX - drag3.x) * 0.008;
          G3.phi = Math.max(0.18, Math.min(1.45, G3.phi - (e.clientY - drag3.y) * 0.006));
          drag3 = { x: e.clientX, y: e.clientY };
          G3.cam.position.set(
            G3.dist * Math.sin(G3.phi) * Math.sin(G3.theta),
            G3.dist * Math.cos(G3.phi),
            G3.dist * Math.sin(G3.phi) * Math.cos(G3.theta)
          );
          G3.cam.lookAt(0, 0.65, 0);
          G3.ren.render(G3.scene, G3.cam);
        };
        el.onpointerup = () => {
          drag3 = null;
        };
        el.onwheel = (e) => {
          e.preventDefault();
          const G3 = g3StateRef.current;
          if (!G3) return;
          G3.dist = Math.max(1.8, Math.min(12, G3.dist + e.deltaY * 0.003));
          G3.cam.position.set(
            G3.dist * Math.sin(G3.phi) * Math.sin(G3.theta),
            G3.dist * Math.cos(G3.phi),
            G3.dist * Math.sin(G3.phi) * Math.cos(G3.theta)
          );
          G3.cam.lookAt(0, 0.65, 0);
          G3.ren.render(G3.scene, G3.cam);
        };
      }

      const G3 = g3StateRef.current;
      const H = dimH / 100;
      const kidM = kidH / 100;
      if (G3.group) G3.scene.remove(G3.group);
      const g = new THREE.Group();
      G3.group = g;
      G3.scene.add(g);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(roomL, roomW),
        new THREE.MeshStandardMaterial({ color: 0xfff1d1, roughness: 0.95 })
      );
      floor.rotation.x = -Math.PI / 2;
      g.add(floor);
      g.add(new THREE.GridHelper(Math.max(roomL, roomW), Math.round(Math.max(roomL, roomW)), 0xc9a877, 0xe7d6b5));

      function addWallWithRuler(w2: number, h2: number, x2: number, y2: number, z2: number, ry: number) {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w2, h2),
          new THREE.MeshStandardMaterial({ color: 0xfffdf6, side: THREE.DoubleSide })
        );
        m.position.set(x2, y2, z2);
        m.rotation.y = ry;
        g.add(m);
        [1.0, 2.0].forEach((rh) => {
          const line = new THREE.Mesh(
            new THREE.BoxGeometry(w2, 0.015, 0.015),
            new THREE.MeshBasicMaterial({ color: 0xd9c49a })
          );
          line.position.set(x2, rh, z2 + (ry === 0 ? 0.01 : 0));
          line.rotation.y = ry;
          g.add(line);
        });
      }
      addWallWithRuler(roomL, 2.6, 0, 1.3, -roomW / 2, 0);
      addWallWithRuler(roomW, 2.6, -roomL / 2, 1.3, 0, Math.PI / 2);

      const px = -roomL / 2 + vrPos.px * Math.max(0, roomL - pL) + pL / 2;
      const pz = -roomW / 2 + vrPos.py * Math.max(0, roomW - pW) + pW / 2;

      // Placeholder mesh rendered immediately
      let prodMesh = buildProduct3DMesh(THREE, activeProduct, pL, pW, H);
      prodMesh.position.set(px, 0, pz);
      if (vrRot) prodMesh.rotation.y = Math.PI / 2;
      g.add(prodMesh);

      // 60cm Green Safety Zone
      const safe = new THREE.Mesh(
        new THREE.PlaneGeometry(pL + 1.2, pW + 1.2),
        new THREE.MeshBasicMaterial({
          color: safeFits ? 0x647646 : fitsPhysically ? 0xd98e0b : 0xc96a44,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide
        })
      );
      safe.rotation.x = -Math.PI / 2;
      safe.position.set(px, 0.01, pz);
      g.add(safe);

      // 3D Kenbo Bear standing next to the product matching kidH cm
      const bear = buildKenboBearMesh(THREE, kidM);
      const bx = Math.min(roomL / 2 - 0.25, px + pL / 2 + 0.45);
      bear.position.set(bx, 0, pz);
      g.add(bear);

      if (camPreset === 'close') {
        G3.theta = 0.55;
        G3.phi = 1.15;
        G3.dist = Math.max(2.4, Math.max(pL, pW) * 1.6);
      } else if (camPreset === 'top') {
        G3.theta = 0.01;
        G3.phi = 0.22;
        G3.dist = Math.max(roomL, roomW) * 1.45 + 1.5;
      } else {
        G3.dist = Math.max(roomL, roomW) * 1.35 + 1.8;
      }

      const updateCam = () => {
        G3.cam.position.set(
          G3.dist * Math.sin(G3.phi) * Math.sin(G3.theta),
          G3.dist * Math.cos(G3.phi),
          G3.dist * Math.sin(G3.phi) * Math.cos(G3.theta)
        );
        G3.cam.lookAt(0, 0.65, 0);
        G3.ren.render(G3.scene, G3.cam);
      };
      updateCam();

      // Upgrade placeholder mesh to real GLB model asynchronously!
      if (glbProxyUrl && GLTFLoader) {
        try {
          if (!gltfSceneCache.has(glbProxyUrl)) setLoading3D(true);
          const realMesh = await loadFittedGlbMesh(THREE, GLTFLoader, glbProxyUrl, dimL / 100, dimW / 100, H);
          if (!cancelled) {
            g.remove(prodMesh);
            realMesh.position.set(px, 0, pz);
            if (vrRot) realMesh.rotation.y = Math.PI / 2;
            g.add(realMesh);
            prodMesh = realMesh;
            updateCam();
          }
        } catch {
          // Keep procedural fallback if GLB fails
        } finally {
          if (!cancelled) setLoading3D(false);
        }
      }
    }

    renderRoom3D();
    return () => {
      cancelled = true;
    };
  }, [activeTab, threeReady, glbProxyUrl, activeProduct, roomL, roomW, kidH, dimL, dimW, dimH, pL, pW, vrRot, vrPos, camPreset, safeFits, fitsPhysically]);

  async function startWebcamAR() {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast('Trình duyệt không hỗ trợ Webcam AR — hãy quét QR bằng điện thoại để đặt AR 1:1!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      arStreamRef.current = stream;
      setArCamActive(true);
      setTimeout(() => {
        if (arVideoRef.current) arVideoRef.current.srcObject = stream;
      }, 100);
    } catch {
      toast('Chưa cấp quyền Camera — bạn vẫn có thể xoay mô hình 3D hoặc quét QR bằng điện thoại');
    }
  }

  function captureARPhoto() {
    const vid = arVideoRef.current;
    const ren = arGlRef.current?.ren;
    if (!vid || !ren) return;
    const out = document.createElement('canvas');
    out.width = vid.videoWidth || 960;
    out.height = vid.videoHeight || 640;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0, out.width, out.height);
    ctx.drawImage(ren.domElement, 0, 0, out.width, out.height);
    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = `kenbo-ar-${vrPid}.png`;
    a.click();
    toast('📸 Đã chụp và lưu ảnh ướm thử 3D về máy!');
  }

  const maxH = 260;
  const svgScale = 200 / maxH;
  const phSvg = dimH * svgScale;
  const khSvg = kidH * svgScale;
  const arShareUrl = `${originUrl}/vr-studio?product=${vrPid}&tab=3d`;

  return (
    <div className="kb3d-wrap">
      <Script src="/vendor/three.min.js" strategy="afterInteractive" onLoad={() => setThreeReady(true)} />
      <Script
        src="https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js"
        type="module"
        strategy="afterInteractive"
        onLoad={() => setMvReady(true)}
      />

      {/* HEADER SANG TRỌNG */}
      <div className="kb3d-head">
        <div className="kb3d-head-left">
          <div>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{activeProduct?.name || 'Đồ chơi gỗ Kenbo'}</h2>
            <span style={{ color: 'var(--clay)', fontWeight: 900, fontSize: '1.05rem' }}>
              {activeProduct ? fmtVnd(activeProduct.price) : ''}
            </span>
          </div>
          <select
            aria-label="Đổi nhanh mẫu sản phẩm"
            value={vrPid}
            onChange={(e) => {
              setVrPid(e.target.value);
              setVrRot(false);
            }}
            className="kb3d-select"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                Đổi nhanh: {p.name} ({fmtVnd(p.price)})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {activeProduct && (
            <button className="btn btn-wood" style={{ minHeight: '2.45rem', padding: '6px 16px' }} onClick={() => addCart(activeProduct.id)}>
              🛒 Thêm vào giỏ
            </button>
          )}
          {mode === 'modal' && onClose && (
            <button className="xbtn" onClick={onClose} aria-label="Đóng pop-up 3D">
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 2 TABS CHÍNH */}
      <div className="kb3d-tabs">
        <button className={`kb3d-tab ${activeTab === '3d' ? 'on' : ''}`} onClick={() => setActiveTab('3d')}>
          🔄 Mô hình 3D &amp; Thực tế ảo (AR)
        </button>
        <button className={`kb3d-tab ${activeTab === 'room' ? 'on' : ''}`} onClick={() => setActiveTab('room')}>
          🏠 Ướm thử vào phòng &amp; So chiều cao bé
        </button>
      </div>

      {/* TAB 1: MÔ HÌNH 3D & AR */}
      {activeTab === '3d' && (
        <div className="kb3d-tab1">
          <div className="kb3d-viewer-box">
            {arCamActive ? (
              <div className="arstage" style={{ minHeight: 420 }}>
                <video ref={arVideoRef} autoPlay playsInline muted style={{ height: 420 }} />
                <div
                  ref={arCanvasRef}
                  style={{ position: 'absolute', inset: 0, cursor: 'grab' }}
                  onPointerMove={(e) => {
                    if (e.buttons === 1) setArRotY((r) => r + e.movementX * 0.015);
                  }}
                />
                <div className="kb3d-cam-bar">
                  <label style={{ color: '#fff', fontSize: '.82rem', fontWeight: 800 }}>
                    Cỡ: <input type="range" min="0.5" max="1.6" step="0.05" value={arScale} onChange={(e) => setArScale(Number(e.target.value))} />
                  </label>
                  <button className="btn btn-sun" style={{ minHeight: '2.1rem', padding: '5px 12px', fontSize: '.82rem' }} onClick={captureARPhoto}>
                    📸 Chụp ảnh lưu về máy
                  </button>
                  <button
                    className="btn btn-ghost"
                    style={{ minHeight: '2.1rem', padding: '5px 12px', fontSize: '.82rem' }}
                    onClick={() => {
                      arStreamRef.current?.getTracks().forEach((t) => t.stop());
                      setArCamActive(false);
                    }}
                  >
                    Tắt Camera
                  </button>
                </div>
              </div>
            ) : glbProxyUrl && mvReady ? (
              React.createElement('model-viewer', {
                ref: modelViewerRef,
                src: glbProxyUrl,
                'ios-src': usdzUrl || undefined,
                alt: activeProduct?.name || 'Mô hình 3D Kenbo',
                ar: true,
                'ar-modes': 'scene-viewer webxr quick-look',
                'ar-scale': 'fixed',
                'camera-controls': true,
                'touch-action': 'pan-y',
                'camera-orbit': '-35deg 70deg auto',
                'auto-rotate': autoSpin3D ? true : undefined,
                'shadow-intensity': '1',
                exposure: '1.05',
                'environment-image': 'neutral',
                'interaction-prompt': 'auto',
                style: { width: '100%', height: '420px', background: '#F3F6FA', borderRadius: '18px' }
              })
            ) : (
              <div ref={turntableRef} style={{ width: '100%', height: 420, borderRadius: 18, overflow: 'hidden', cursor: 'grab', background: '#FFF8E7' }} />
            )}

            {/* Top-left info chip */}
            <div className="kb3d-chip-tl">
              🔄 Xoay 360° · {dimL}×{dimW}×{dimH} cm {loading3D ? '· ⏳ Đang tải 3D…' : ''}
            </div>

            {/* Desktop QR Code Box bottom-right */}
            {!arCamActive && (
              <div className="kb3d-qr-box">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(arShareUrl)}`}
                  alt="QR mở AR 1:1 trên điện thoại"
                  width={92}
                  height={92}
                  style={{ borderRadius: 10, background: '#fff' }}
                />
                <div style={{ fontSize: '.74rem', fontWeight: 800, color: 'var(--ink)', lineHeight: 1.35 }}>
                  Quét QR bằng điện thoại để đặt thử bộ này lên sàn nhà bạn qua Camera AR 1:1
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14, alignItems: 'center' }}>
            <button
              className="btn btn-sage"
              style={{ flex: '1 1 220px' }}
              onClick={() => {
                if (glbProxyUrl && modelViewerRef.current?.activateAR) {
                  modelViewerRef.current.activateAR();
                } else {
                  startWebcamAR();
                }
              }}
            >
              📱 Đặt vào phòng thật (AR 1:1)
            </button>
            {!arCamActive && (
              <button className="btn btn-sun" style={{ flex: '1 1 220px' }} onClick={startWebcamAR}>
                📷 Ướm thử bằng Webcam / Camera 3D
              </button>
            )}
            <button className="btn btn-ghost" onClick={() => setAutoSpin3D(!autoSpin3D)}>
              {autoSpin3D ? '⏸ Dừng xoay 360°' : '▶ Tự xoay 360°'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: ƯỚM THỬ VÀO PHÒNG & SO CHIỀU CAO BÉ (70 / 30 SPLIT) */}
      {activeTab === 'room' && (
        <>
          <div className="kb3d-room-grid">
            {/* LEFT 70%: 3D STAGE */}
            <div className="kb3d-stage-wrap">
              <div className="kb3d-chip-tl">
                📐 Dài {Math.round(pL * 100)} × Rộng {Math.round(pW * 100)} × Cao {dimH} cm · Chiếm {areaPct}% sàn {loading3D ? '· ⏳ Đang tải 3D…' : ''}
              </div>
              <div className={`kb3d-status-tr ${statusInfo.cls}`}>
                {statusInfo.badge}
              </div>

              <div
                ref={gl3dRef}
                style={{ width: '100%', height: 440, borderRadius: 20, overflow: 'hidden', cursor: 'grab', background: '#FFF8E7', border: '1.5px solid var(--line)' }}
              />

              <div className="kb3d-toolbar-bot">
                <button className={`kb3d-toolbtn ${camPreset === 'close' ? 'on' : ''}`} onClick={() => setCamPreset('close')}>
                  🔍 Cận cảnh
                </button>
                <button className={`kb3d-toolbtn ${camPreset === 'room' ? 'on' : ''}`} onClick={() => setCamPreset('room')}>
                  🏠 Toàn phòng
                </button>
                <button className={`kb3d-toolbtn ${camPreset === 'top' ? 'on' : ''}`} onClick={() => setCamPreset('top')}>
                  📐 Từ trên
                </button>
                <button className="kb3d-toolbtn" onClick={() => setVrRot(!vrRot)}>
                  ↻ Xoay 90°
                </button>
                <button className="kb3d-toolbtn" onClick={() => setVrPos({ px: 0.5, py: 0.5 })}>
                  ⊕ Đặt giữa phòng
                </button>
              </div>
            </div>

            {/* RIGHT 30%: 3 COMPACT CARDS */}
            <div className="kb3d-controls">
              <div className="kb3d-card">
                <h4>🏠 Căn phòng của bạn</h4>
                <div className="kb3d-presets">
                  <button
                    className={`kb3d-preset ${roomL === 3 && roomW === 2.5 ? 'on' : ''}`}
                    onClick={() => { setRoomL(3); setRoomW(2.5); }}
                  >
                    Phòng nhỏ<small>3×2.5m</small>
                  </button>
                  <button
                    className={`kb3d-preset ${roomL === 4 && roomW === 3.2 ? 'on' : ''}`}
                    onClick={() => { setRoomL(4); setRoomW(3.2); }}
                  >
                    Phòng vừa<small>4×3.2m</small>
                  </button>
                  <button
                    className={`kb3d-preset ${roomL === 5.5 && roomW === 4 ? 'on' : ''}`}
                    onClick={() => { setRoomL(5.5); setRoomW(4); }}
                  >
                    Phòng lớn<small>5.5×4m</small>
                  </button>
                </div>
                <label>
                  Chiều dài phòng: <span className="val">{roomL.toFixed(1)} m</span>
                  <input type="range" min="2.2" max="8" step="0.1" value={roomL} onChange={(e) => setRoomL(Number(e.target.value))} />
                </label>
                <label>
                  Chiều rộng phòng: <span className="val">{roomW.toFixed(1)} m</span>
                  <input type="range" min="2" max="7" step="0.1" value={roomW} onChange={(e) => setRoomW(Number(e.target.value))} />
                </label>
              </div>

              <div className="kb3d-card">
                <h4>🧸 Bé nhà bạn</h4>
                <label>
                  Chiều cao của bé: <span className="val">{kidH} cm</span>
                  <input
                    type="range"
                    min="45"
                    max="150"
                    step="1"
                    value={kidH}
                    onChange={(e) => {
                      const h = Number(e.target.value);
                      setKidH(h);
                      setChildHeightCm(h);
                    }}
                  />
                </label>
                <div style={{ fontSize: '.82rem', fontWeight: 800, color: 'var(--sage-d)', marginTop: 4 }}>
                  {kidH} cm ≈ {estimateAgeFromHeight(kidH)} · Gấu Kenbo 3D cao đúng bằng bé
                </div>
              </div>

              <div className="kb3d-card">
                <h4>Đánh giá &amp; Gợi ý thông minh</h4>
                <div className={`verdict ${statusInfo.cls}`} style={{ marginTop: 6, padding: '10px 12px', fontSize: '.85rem' }}>
                  {statusInfo.desc}
                </div>
                {smallerSuggestions.length > 0 && (
                  <div style={{ marginTop: 8, display: 'grid', gap: 5 }}>
                    <small style={{ fontWeight: 800, color: 'var(--ink2)' }}>Mẫu gọn hơn vừa phòng:</small>
                    {smallerSuggestions.map((sp) => (
                      <button
                        key={sp.id}
                        className="cpchip"
                        style={{ textAlign: 'left', whiteSpace: 'normal', padding: '6px 10px' }}
                        onClick={() => setVrPid(sp.id)}
                      >
                        ↳ Thử {sp.name} ({sp.dimL}×{sp.dimW}cm)
                      </button>
                    ))}
                  </div>
                )}
                <button
                  className="btn btn-sun"
                  style={{ width: '100%', marginTop: 10, minHeight: '2.35rem', fontSize: '.85rem' }}
                  onClick={() => openChatWithContext({ activeProductId: vrPid, roomL, roomW, kidH })}
                >
                  🐻 Hỏi Gấu Ca Cao tư vấn phòng này
                </button>
              </div>
            </div>
          </div>

          {/* COLLAPSIBLE 2D FLOORPLAN & SVG HEIGHT CHART */}
          <details className="kb3d-details">
            <summary>📐 Xem thêm sơ đồ mặt bằng 2D &amp; biểu đồ so chiều cao với trần nhà 2.6m</summary>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginTop: 14 }}>
              <div>
                <strong style={{ fontSize: '.9rem' }}>Sơ đồ mặt bằng 2D (Chạm vào sàn để di chuyển vị trí)</strong>
                <canvas
                  ref={roomCanvas2DRef}
                  height={340}
                  style={{ width: '100%', height: 'auto', borderRadius: 14, border: '1px solid var(--line)', marginTop: 8, cursor: 'grab', background: '#FFFDF7' }}
                  onPointerDown={(e) => {
                    const cv = roomCanvas2DRef.current;
                    if (!cv) return;
                    const rect = cv.getBoundingClientRect();
                    setVrPos({
                      px: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
                      py: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
                    });
                  }}
                />
              </div>
              <div>
                <strong style={{ fontSize: '.9rem' }}>Biểu đồ so chiều cao: Sản phẩm ↔ Bé ↔ Trần 2.6m</strong>
                <svg viewBox="0 0 640 240" style={{ width: '100%', height: 'auto', display: 'block', marginTop: 8, background: '#FFFDF7', borderRadius: 14, border: '1px solid var(--line)' }}>
                  <line x1="20" y1="205" x2="620" y2="205" stroke="#3B2C1E" strokeWidth="2.5" />
                  <rect x="90" y={205 - phSvg} width="200" height={phSvg} rx="8" fill="#B07D4F" opacity="0.92" />
                  <text x="190" y={205 - phSvg - 10} textAnchor="middle" fontSize="14" fontWeight="800" fill="#3B2C1E">
                    Món đồ: {dimH} cm
                  </text>
                  <circle cx="430" cy={205 - khSvg + 16} r="15" fill="#E9A23B" />
                  <rect x="418" y={205 - khSvg + 31} width="24" height={Math.max(20, khSvg - 46)} rx="10" fill="#7D8C5C" />
                  <text x="430" y={205 - khSvg - 8} textAnchor="middle" fontSize="14" fontWeight="800" fill="#3B2C1E">
                    Bé: {kidH} cm
                  </text>
                  <line x1="540" y1={205 - 260 * svgScale} x2="540" y2="205" stroke="#3B2C1E" strokeDasharray="5 5" />
                  <text x="552" y="120" fontSize="13" fontWeight="700" fill="#3B2C1E">
                    Trần 2,6 m
                  </text>
                </svg>
              </div>
            </div>
          </details>
        </>
      )}
    </div>
  );
}
