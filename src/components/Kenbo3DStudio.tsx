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
  clone.traverse((child: any) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  box.getSize(size);

  // Align longer horizontal axis with targetL
  if ((size.z > size.x) !== (targetW > targetL)) {
    clone.rotation.y = Math.PI / 2;
    box.setFromObject(clone);
    box.getSize(size);
  }

  const maxOrig = Math.max(size.x, size.y, size.z, 0.001);
  const maxTarget = Math.max(targetL, targetH, targetW);
  const scale = maxTarget / maxOrig;
  clone.scale.multiplyScalar(scale);

  // Center X/Z and place bottom flush at y = 0 (grounded on floor)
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
  } else if (cat === 'pikler') {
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
  } else if (cat === 'ngua') {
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
  } else if (cat === 'xe') {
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
  } else if (id.includes('slide')) {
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
  } else {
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
  }

  g.traverse((child: any) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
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

// Draw <video> onto 2D canvas matching CSS object-fit: cover pixel-for-pixel
function drawVideoCover(ctx: CanvasRenderingContext2D, vid: HTMLVideoElement, outW: number, outH: number) {
  const vw = vid.videoWidth || outW;
  const vh = vid.videoHeight || outH;
  const videoRatio = vw / vh;
  const canvasRatio = outW / outH;
  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;
  if (videoRatio > canvasRatio) {
    sw = vh * canvasRatio;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / canvasRatio;
    sy = (vh - sh) / 2;
  }
  ctx.drawImage(vid, sx, sy, sw, sh, 0, 0, outW, outH);
}

function drawWatermark(ctx: CanvasRenderingContext2D, outW: number, outH: number, label: string) {
  const padX = Math.round(outW * 0.028);
  const padY = Math.round(outH * 0.025);
  const fontSize = Math.max(16, Math.round(outW * 0.022));
  ctx.save();
  ctx.font = `800 ${fontSize}px Nunito, system-ui, sans-serif`;
  const textW = ctx.measureText(label).width;
  const boxW = Math.min(outW - padX * 2, textW + fontSize * 1.6);
  const boxH = Math.round(fontSize * 1.9);
  const bx = padX;
  const by = outH - padY - boxH;
  ctx.fillStyle = 'rgba(67, 48, 29, 0.78)';
  ctx.beginPath();
  if ((ctx as any).roundRect) {
    (ctx as any).roundRect(bx, by, boxW, boxH, boxH / 2);
  } else {
    ctx.rect(bx, by, boxW, boxH);
  }
  ctx.fill();
  ctx.fillStyle = '#FFF8E7';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + fontSize * 0.8, by + boxH / 2, boxW - fontSize * 1.4);
  ctx.restore();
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

  // Camera AR Overlay state (60fps grounded floor placement)
  const [arCamActive, setArCamActive] = useState(false);
  const [arInteractMode, setArInteractMode] = useState<'place' | 'rotate'>('place');
  const [arScale, setArScale] = useState(0.95);
  const [arFloorTilt, setArFloorTilt] = useState(24);
  const [arShowGrid, setArShowGrid] = useState(true);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const arTransformRef = useRef({
    x: 0,
    z: -0.35,
    rotY: 0.45,
    scale: 0.95,
    tiltDeg: 24,
    showGrid: true
  });
  const arVideoRef = useRef<HTMLVideoElement | null>(null);
  const arCanvasRef = useRef<HTMLDivElement | null>(null);
  const arGlRef = useRef<any>(null);
  const arStreamRef = useRef<MediaStream | null>(null);

  // Captured photo preview & cross-platform save (iOS/Android/Desktop)
  const [capturedPhoto, setCapturedPhoto] = useState<{
    url: string;
    blob: Blob | null;
    filename: string;
  } | null>(null);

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

  // Lock background page scroll on mobile while modal is open
  useEffect(() => {
    if (mode !== 'modal') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mode, onClose]);

  useEffect(() => {
    return () => {
      if (capturedPhoto?.url?.startsWith('blob:')) {
        URL.revokeObjectURL(capturedPhoto.url);
      }
    };
  }, [capturedPhoto]);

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

  // Sync slider values into 60fps AR ref WITHOUT recreating WebGL
  useEffect(() => {
    arTransformRef.current.scale = arScale;
  }, [arScale]);

  useEffect(() => {
    arTransformRef.current.tiltDeg = arFloorTilt;
  }, [arFloorTilt]);

  useEffect(() => {
    arTransformRef.current.showGrid = arShowGrid;
  }, [arShowGrid]);

  // Optional DeviceOrientation gyro pitch for real-time floor angle locking on phones
  useEffect(() => {
    if (!arCamActive || !gyroEnabled) return;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (typeof e.beta !== 'number') return;
      const downTilt = Math.max(8, Math.min(58, Math.round(90 - e.beta)));
      arTransformRef.current.tiltDeg = downTilt;
      setArFloorTilt(downTilt);
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [arCamActive, gyroEnabled]);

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

  // Fit calculations (60cm safety buffer)
  const roomArea = roomL * roomW;
  const prodArea = pL * pW;
  const areaPct = Math.min(100, Math.round((prodArea / roomArea) * 100));
  const fitsPhysically = pL <= roomL && pW <= roomW;
  const marginXCm = Math.round(((roomL - pL) / 2) * 100);
  const marginYCm = Math.round(((roomW - pW) / 2) * 100);
  const minMarginCm = Math.min(marginXCm, marginYCm);
  const safeFits = pL + 1.2 <= roomL && pW + 1.2 <= roomW;

  const statusInfo = !fitsPhysically
    ? {
        cls: 'bad',
        short: '✕ Không vừa phòng',
        badge: '✕ Không vừa phòng',
        desc: `Sản phẩm (${pL.toFixed(2)}×${pW.toFixed(2)}m) lớn hơn phòng (${roomL.toFixed(1)}×${roomW.toFixed(1)}m). Hãy xoay 90° hoặc chọn mẫu nhỏ hơn.`
      }
    : !safeFits
    ? {
        cls: 'warn',
        short: `⚠ Còn ${Math.max(0, minMarginCm)}cm`,
        badge: `⚠ Hơi sát tường — còn ${Math.max(0, minMarginCm)}cm`,
        desc: `Đặt vừa phòng nhưng khoảng trống quanh khung còn ~${Math.max(0, minMarginCm)} cm (khuyến nghị 60 cm). Nên kê sát một mặt tường.`
      }
    : {
        cls: 'ok',
        short: `✓ Vừa đẹp (+${minMarginCm}cm)`,
        badge: `✓ Vừa đẹp — còn dư ${minMarginCm}cm an toàn`,
        desc: `Chiếm ${areaPct}% sàn nhà (${prodArea.toFixed(1)} m²), dư đủ vùng đệm an toàn ≥ 60 cm xung quanh cho bé chạy nhảy.`
      };

  const smallerSuggestions = !safeFits
    ? products
        .filter(
          (p) =>
            p.id !== vrPid &&
            (p.dimL * p.dimW) / 10000 < prodArea &&
            (p.dimL / 100 + 1.2 <= roomL || p.dimW / 100 + 1.2 <= roomL)
        )
        .slice(0, 2)
    : [];

  // TAB 1: Grounded 60fps Camera AR Overlay + Fallback Turntable
  useEffect(() => {
    if (activeTab !== '3d') return;
    let cancelled = false;

    async function setupTab1() {
      if (arCamActive && arCanvasRef.current) {
        const el = arCanvasRef.current;
        const w = el.clientWidth || 360;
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
        const cam = new THREE.PerspectiveCamera(50, w / h, 0.05, 80);

        const ren = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true
        });
        ren.setClearColor(0x000000, 0);
        ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        ren.setSize(w, h);
        ren.shadowMap.enabled = true;
        ren.shadowMap.type = THREE.PCFSoftShadowMap;
        el.innerHTML = '';
        el.appendChild(ren.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 1.05));
        const dl = new THREE.DirectionalLight(0xfff7ea, 1.05);
        dl.position.set(2.5, 6.5, 3.5);
        dl.castShadow = true;
        dl.shadow.mapSize.width = 1024;
        dl.shadow.mapSize.height = 1024;
        dl.shadow.camera.near = 0.5;
        dl.shadow.camera.far = 16;
        dl.shadow.camera.left = -3.5;
        dl.shadow.camera.right = 3.5;
        dl.shadow.camera.top = 3.5;
        dl.shadow.camera.bottom = -3.5;
        scene.add(dl);

        // Ground container moving together on mathematical floor y = 0
        const anchorGroup = new THREE.Group();
        scene.add(anchorGroup);

        // Contact shadow receiver at y = 0 so object visually grounds onto real floor
        const shadowFloor = new THREE.Mesh(
          new THREE.PlaneGeometry(14, 14),
          new THREE.ShadowMaterial({ opacity: 0.34 })
        );
        shadowFloor.rotation.x = -Math.PI / 2;
        shadowFloor.position.y = 0;
        shadowFloor.receiveShadow = true;
        scene.add(shadowFloor);

        // Subtle floor alignment reticle & perspective grid around base of product
        const floorGuide = new THREE.Group();
        const radius = Math.max(dimL, dimW) / 200 + 0.25;
        const ringGeo = new THREE.RingGeometry(radius * 0.92, radius, 48);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xf2b84b,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.005;
        floorGuide.add(ring);

        const padPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(dimL / 100 + 0.3, dimW / 100 + 0.3),
          new THREE.MeshBasicMaterial({
            color: 0x647646,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide
          })
        );
        padPlane.rotation.x = -Math.PI / 2;
        padPlane.position.y = 0.003;
        floorGuide.add(padPlane);

        const gridHelper = new THREE.GridHelper(6, 12, 0xf2b84b, 0xffffff);
        gridHelper.position.y = 0.002;
        const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
        gridMats.forEach((m: any) => {
          m.transparent = true;
          m.opacity = 0.25;
        });
        scene.add(gridHelper);
        anchorGroup.add(floorGuide);

        let mesh = buildProduct3DMesh(THREE, activeProduct, pL, pW, dimH / 100);
        anchorGroup.add(mesh);

        // Raycaster to project touch/click points directly onto y = 0 floor plane
        const raycaster = new THREE.Raycaster();
        const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const hitPt = new THREE.Vector3();

        const updateCameraFromTilt = () => {
          const tiltRad = (arTransformRef.current.tiltDeg * Math.PI) / 180;
          const camH = 1.42;
          const lookDist = camH / Math.tan(Math.max(0.14, tiltRad));
          cam.position.set(0, camH, 3.2);
          cam.lookAt(0, 0, 3.2 - lookDist);
        };

        const renderNow = () => {
          updateCameraFromTilt();
          const st = arTransformRef.current;
          anchorGroup.position.set(st.x, 0, st.z);
          anchorGroup.rotation.y = st.rotY;
          anchorGroup.scale.setScalar(st.scale);
          floorGuide.visible = st.showGrid;
          gridHelper.visible = st.showGrid;
          ren.render(scene, cam);
        };

        arGlRef.current = { ren, scene, cam, anchorGroup, floorGuide, gridHelper, renderNow };

        const activePointers = new Map<number, { x: number; y: number }>();
        let prevPinchDist = 0;
        let prevSingle: { x: number; y: number } | null = null;
        let dragOffset = { x: 0, z: 0 };

        const hitFloorAt = (clientX: number, clientY: number) => {
          const rect = el.getBoundingClientRect();
          const ndc = new THREE.Vector2(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -((clientY - rect.top) / rect.height) * 2 + 1
          );
          raycaster.setFromCamera(ndc, cam);
          if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
            return {
              x: Math.max(-2.6, Math.min(2.6, hitPt.x)),
              z: Math.max(-4.2, Math.min(1.8, hitPt.z))
            };
          }
          return null;
        };

        const onPointerDown = (e: PointerEvent) => {
          el.setPointerCapture(e.pointerId);
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (activePointers.size === 1) {
            prevSingle = { x: e.clientX, y: e.clientY };
            if (el.dataset.mode === 'place') {
              const hit = hitFloorAt(e.clientX, e.clientY);
              if (hit) {
                const distToObj = Math.hypot(hit.x - arTransformRef.current.x, hit.z - arTransformRef.current.z);
                if (distToObj > 0.65) {
                  arTransformRef.current.x = hit.x;
                  arTransformRef.current.z = hit.z;
                  dragOffset = { x: 0, z: 0 };
                } else {
                  dragOffset = {
                    x: arTransformRef.current.x - hit.x,
                    z: arTransformRef.current.z - hit.z
                  };
                }
              }
            }
          } else if (activePointers.size === 2) {
            const pts = Array.from(activePointers.values());
            prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          }
        };

        const onPointerMove = (e: PointerEvent) => {
          if (!activePointers.has(e.pointerId)) return;
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

          if (activePointers.size === 2) {
            const pts = Array.from(activePointers.values());
            const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            if (prevPinchDist > 0) {
              const factor = dist / prevPinchDist;
              const nextScale = Math.max(0.45, Math.min(1.65, arTransformRef.current.scale * factor));
              arTransformRef.current.scale = nextScale;
              setArScale(Number(nextScale.toFixed(2)));
            }
            prevPinchDist = dist;
            return;
          }

          if (activePointers.size === 1 && prevSingle) {
            if (el.dataset.mode === 'rotate') {
              arTransformRef.current.rotY += (e.clientX - prevSingle.x) * 0.014;
            } else {
              const hit = hitFloorAt(e.clientX, e.clientY);
              if (hit) {
                arTransformRef.current.x = Math.max(-2.6, Math.min(2.6, hit.x + dragOffset.x));
                arTransformRef.current.z = Math.max(-4.2, Math.min(1.8, hit.z + dragOffset.z));
              }
            }
            prevSingle = { x: e.clientX, y: e.clientY };
          }
        };

        const onPointerUp = (e: PointerEvent) => {
          activePointers.delete(e.pointerId);
          if (activePointers.size < 2) prevPinchDist = 0;
          if (activePointers.size === 0) prevSingle = null;
        };

        el.addEventListener('pointerdown', onPointerDown);
        el.addEventListener('pointermove', onPointerMove);
        el.addEventListener('pointerup', onPointerUp);
        el.addEventListener('pointercancel', onPointerUp);

        const onResize = () => {
          const nw = el.clientWidth || 360;
          const nh = el.clientHeight || 420;
          cam.aspect = nw / nh;
          cam.updateProjectionMatrix();
          ren.setSize(nw, nh);
        };
        window.addEventListener('resize', onResize);

        if (glbProxyUrl && GLTFLoader) {
          setLoading3D(true);
          loadFittedGlbMesh(THREE, GLTFLoader, glbProxyUrl, dimL / 100, dimW / 100, dimH / 100)
            .then((realMesh) => {
              if (!cancelled) {
                anchorGroup.remove(mesh);
                anchorGroup.add(realMesh);
                mesh = realMesh;
              }
            })
            .catch(() => {})
            .finally(() => {
              if (!cancelled) setLoading3D(false);
            });
        }

        let raf = 0;
        const loop = () => {
          if (cancelled) return;
          renderNow();
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);

        return () => {
          cancelAnimationFrame(raf);
          window.removeEventListener('resize', onResize);
          el.removeEventListener('pointerdown', onPointerDown);
          el.removeEventListener('pointermove', onPointerMove);
          el.removeEventListener('pointerup', onPointerUp);
          el.removeEventListener('pointercancel', onPointerUp);
          ren.dispose();
          arGlRef.current = null;
        };
      }

      // Fallback Turntable nếu sản phẩm không có modelGlbUrl hoặc <model-viewer> chưa sẵn sàng
      if ((!glbProxyUrl || !mvReady) && turntableRef.current && threeReady) {
        const THREE = (window as any).THREE;
        if (!THREE) return;
        const el = turntableRef.current;
        const w = el.clientWidth || 640;
        const h = el.clientHeight || 360;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xfff8e7);
        const cam = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
        const ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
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

        const state = {
          theta: 0.65,
          phi: 1.08,
          dist: Math.max(2.6, Math.max(pL, pW, dimH / 100) * 1.95),
          drag: null as any
        };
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
    };
  }, [activeTab, threeReady, mvReady, glbProxyUrl, activeProduct, pL, pW, dimL, dimW, dimH, autoSpin3D, arCamActive]);

  // TAB 2: 3D Room Stage (Three r160 + GLTFLoader + preserveDrawingBuffer) + 2D Floorplan
  useEffect(() => {
    if (activeTab !== 'room') return;
    let cancelled = false;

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
        ctx.strokeRect(
          sx,
          sy,
          Math.min((pL + 1.2) * scale, ox + roomL * scale - sx),
          Math.min((pW + 1.2) * scale, oy + roomW * scale - sy)
        );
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

      const stageW = el.clientWidth || 640;
      const stageH = el.clientHeight || 360;

      if (!g3StateRef.current || g3StateRef.current.THREE !== THREE || !el.contains(g3StateRef.current.ren?.domElement)) {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xfff8e7);
        const cam = new THREE.PerspectiveCamera(45, stageW / stageH, 0.1, 100);
        const ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        ren.setSize(stageW, stageH);
        ren.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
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
      } else {
        g3StateRef.current.cam.aspect = stageW / stageH;
        g3StateRef.current.cam.updateProjectionMatrix();
        g3StateRef.current.ren.setSize(stageW, stageH);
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

      let prodMesh = buildProduct3DMesh(THREE, activeProduct, pL, pW, H);
      prodMesh.position.set(px, 0, pz);
      if (vrRot) prodMesh.rotation.y = Math.PI / 2;
      g.add(prodMesh);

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
      toast('Trình duyệt không hỗ trợ Camera trực tiếp — hãy dùng nút Đặt AR 1:1 hoặc quét QR!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 960 }
        },
        audio: false
      });
      arStreamRef.current = stream;
      arTransformRef.current = { x: 0, z: -0.35, rotY: 0.45, scale: arScale, tiltDeg: arFloorTilt, showGrid: true };
      setArCamActive(true);
      setTimeout(() => {
        if (arVideoRef.current) {
          arVideoRef.current.srcObject = stream;
          arVideoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      toast('Chưa cấp quyền Camera — ba mẹ vẫn có thể xoay mô hình 3D hoặc ướm thử ở tab Phòng');
    }
  }

  function stopWebcamAR() {
    arStreamRef.current?.getTracks().forEach((t) => t.stop());
    arStreamRef.current = null;
    setGyroEnabled(false);
    setArCamActive(false);
  }

  async function toggleGyroFloor() {
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    const devOri = DeviceOrientationEvent as any;
    if (typeof devOri?.requestPermission === 'function') {
      try {
        const res = await devOri.requestPermission();
        if (res !== 'granted') {
          toast('Chưa cấp quyền cảm biến nghiêng — bạn kéo thanh Góc sàn bên dưới nhé');
          return;
        }
      } catch {
        toast('Không thể bật cảm biến — hãy kéo thanh Góc sàn bên dưới');
        return;
      }
    }
    setGyroEnabled(true);
    toast('🧭 Đã bật cảm biến nghiêng sàn — hướng điện thoại xuống sàn nhà!');
  }

  function finalizeCapturedCanvas(out: HTMLCanvasElement, prefix: string) {
    const filename = `${prefix}-${vrPid}.png`;
    const isTouchMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    const handleBlob = (blob: Blob | null) => {
      const url = blob ? URL.createObjectURL(blob) : out.toDataURL('image/png');
      setCapturedPhoto({ url, blob, filename });

      if (!isTouchMobile) {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast('📸 Đã chụp và tải ảnh về máy!');
      } else {
        toast('📸 Đã chụp xong! Bấm "Lưu ảnh về máy" bên dưới nhé.');
      }
    };

    if (out.toBlob) {
      out.toBlob((blob) => handleBlob(blob), 'image/png', 0.95);
    } else {
      handleBlob(null);
    }
  }

  function captureARPhoto() {
    const vid = arVideoRef.current;
    const arState = arGlRef.current;
    const stageEl = arCanvasRef.current;
    if (!vid || !arState?.ren || !stageEl) {
      toast('Camera chưa sẵn sàng, vui lòng thử lại sau 1 giây');
      return;
    }

    const prevGrid = arTransformRef.current.showGrid;
    arTransformRef.current.showGrid = false;
    arState.renderNow();

    const rect = stageEl.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1.5);
    const outW = Math.max(720, Math.round((rect.width || 480) * dpr));
    const outH = Math.max(720, Math.round((rect.height || 520) * dpr));

    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    drawVideoCover(ctx, vid, outW, outH);
    ctx.drawImage(arState.ren.domElement, 0, 0, outW, outH);
    drawWatermark(ctx, outW, outH, `Kenbo · ${activeProduct?.name || 'Đồ chơi gỗ'} (${dimL}×${dimW}×${dimH}cm)`);

    arTransformRef.current.showGrid = prevGrid;
    arState.renderNow();

    finalizeCapturedCanvas(out, 'kenbo-ar');
  }

  function captureRoom3DPhoto() {
    const G3 = g3StateRef.current;
    if (!G3?.ren || !G3?.scene || !G3?.cam) {
      toast('Khung 3D chưa sẵn sàng');
      return;
    }
    G3.ren.render(G3.scene, G3.cam);
    const srcCanvas = G3.ren.domElement as HTMLCanvasElement;
    const out = document.createElement('canvas');
    out.width = srcCanvas.width || 960;
    out.height = srcCanvas.height || 640;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(srcCanvas, 0, 0, out.width, out.height);
    drawWatermark(
      ctx,
      out.width,
      out.height,
      `Kenbo · Phòng ${roomL.toFixed(1)}×${roomW.toFixed(1)}m · Bé ${kidH}cm · ${statusInfo.short}`
    );
    finalizeCapturedCanvas(out, 'kenbo-room3d');
  }

  async function saveCapturedPhotoToDevice() {
    if (!capturedPhoto) return;
    const { url, blob, filename } = capturedPhoto;

    if (blob && typeof navigator !== 'undefined' && navigator.share) {
      try {
        const file = new File([blob], filename, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `Ướm thử ${activeProduct?.name || 'Kenbo'}`,
            text: `Ảnh ướm thử 3D ${activeProduct?.name || 'Kenbo'} (${dimL}×${dimW}×${dimH} cm)`
          });
          toast('✅ Đã mở bảng lưu / chia sẻ ảnh!');
          return;
        }
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast('💾 Đã tải ảnh về máy!');
  }

  const maxH = 260;
  const svgScale = 200 / maxH;
  const phSvg = dimH * svgScale;
  const khSvg = kidH * svgScale;
  const arShareUrl = `${originUrl}/vr-studio?product=${vrPid}&tab=3d`;

  return (
    <div className={`kb3d-wrap ${mode === 'modal' ? 'is-modal' : ''}`}>
      <Script src="/vendor/three.min.js" strategy="afterInteractive" onLoad={() => setThreeReady(true)} />
      <Script
        src="https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js"
        type="module"
        strategy="afterInteractive"
        onLoad={() => setMvReady(true)}
      />

      {/* STICKY HEADER — GỌN GÀNG, DẤU X NỔI BẬT Ở GÓC PHẢI TRÊN CÙNG */}
      <div className="kb3d-head">
        <div className="kb3d-head-top">
          <div className="kb3d-head-title">
            <h2>{activeProduct?.name || 'Đồ chơi gỗ Kenbo'}</h2>
            <div className="kb3d-head-sub">
              <span className="kb3d-price">{activeProduct ? fmtVnd(activeProduct.price) : ''}</span>
              <span className="kb3d-dim-pill">
                {dimL}×{dimW}×{dimH} cm
              </span>
            </div>
          </div>

          {mode === 'modal' && onClose && (
            <button
              type="button"
              className="kb3d-close-btn"
              onClick={onClose}
              aria-label="Đóng pop-up 3D"
              title="Đóng"
            >
              ✕
            </button>
          )}
        </div>

        <div className="kb3d-head-controls">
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

          <div className="kb3d-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === '3d'}
              className={`kb3d-tab ${activeTab === '3d' ? 'on' : ''}`}
              onClick={() => setActiveTab('3d')}
            >
              🔄 3D &amp; Camera AR
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'room'}
              className={`kb3d-tab ${activeTab === 'room' ? 'on' : ''}`}
              onClick={() => setActiveTab('room')}
            >
              🏠 Ướm phòng &amp; Bé
            </button>
          </div>
        </div>
      </div>

      {/* BODY CUỘN MƯỢT BÊN TRONG POP-UP */}
      <div className="kb3d-scroll">
        {/* TAB 1: MÔ HÌNH 3D & AR */}
        {activeTab === '3d' && (
          <div className="kb3d-tab1">
            <div className="kb3d-viewer-box">
              {arCamActive ? (
                <div className="arstage kb3d-arstage">
                  <video ref={arVideoRef} autoPlay playsInline muted className="kb3d-ar-video" />
                  <div ref={arCanvasRef} data-mode={arInteractMode} className="kb3d-ar-canvas" />
                  <div className="kb3d-ar-hint">
                    {arInteractMode === 'place'
                      ? '👆 Chạm sàn để đặt · 2 ngón phóng to/nhỏ'
                      : '↻ Vuốt ngang để xoay sản phẩm'}
                  </div>

                  <div className="kb3d-cam-dock">
                    <button
                      type="button"
                      className={`kb3d-dock-btn ${arInteractMode === 'place' ? 'on' : ''}`}
                      onClick={() => setArInteractMode('place')}
                    >
                      ✋ Đặt sàn
                    </button>
                    <button
                      type="button"
                      className={`kb3d-dock-btn ${arInteractMode === 'rotate' ? 'on' : ''}`}
                      onClick={() => setArInteractMode('rotate')}
                    >
                      ↻ Xoay
                    </button>
                    <button
                      type="button"
                      className="kb3d-shutter-btn"
                      onClick={captureARPhoto}
                      aria-label="Chụp ảnh lưu về máy"
                      title="Chụp ảnh"
                    >
                      📸 Chụp
                    </button>
                    <button
                      type="button"
                      className={`kb3d-dock-btn ${gyroEnabled ? 'on' : ''}`}
                      onClick={toggleGyroFloor}
                      title="Dùng cảm biến nghiêng để căn mặt sàn"
                    >
                      🧭 Sàn
                    </button>
                    <button type="button" className="kb3d-dock-btn danger" onClick={stopWebcamAR}>
                      Tắt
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
                  'ar-modes': 'webxr scene-viewer quick-look',
                  'ar-placement': 'floor',
                  'ar-scale': 'fixed',
                  bounds: 'tight',
                  'camera-controls': true,
                  'touch-action': 'pan-y',
                  'camera-orbit': '-35deg 72deg auto',
                  'auto-rotate': autoSpin3D ? true : undefined,
                  'shadow-intensity': '1.2',
                  'shadow-softness': '0.9',
                  exposure: '1.05',
                  'environment-image': 'neutral',
                  'interaction-prompt': 'auto',
                  className: 'kb3d-mv'
                })
              ) : (
                <div ref={turntableRef} className="kb3d-mv" style={{ cursor: 'grab', background: '#FFF8E7' }} />
              )}

              {!arCamActive && (
                <div className="kb3d-chip-tl">
                  🔄 360° · {dimL}×{dimW}×{dimH} cm {loading3D ? '· ⏳' : ''}
                </div>
              )}

              {!arCamActive && (
                <div className="kb3d-qr-box">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(arShareUrl)}`}
                    alt="QR mở AR 1:1 trên điện thoại"
                    width={84}
                    height={84}
                    style={{ borderRadius: 10, background: '#fff' }}
                  />
                  <div style={{ fontSize: '.74rem', fontWeight: 800, color: 'var(--ink)', lineHeight: 1.35 }}>
                    Quét QR bằng điện thoại để đặt thử sản phẩm lên sàn nhà qua AR 1:1
                  </div>
                </div>
              )}
            </div>

            {arCamActive && (
              <div className="kb3d-ar-sliders">
                <label>
                  <span>
                    Góc nghiêng mặt sàn: <strong>{arFloorTilt}°</strong>
                  </span>
                  <input
                    type="range"
                    min="8"
                    max="55"
                    step="1"
                    value={arFloorTilt}
                    onChange={(e) => {
                      setGyroEnabled(false);
                      setArFloorTilt(Number(e.target.value));
                    }}
                  />
                </label>
                <label>
                  <span>
                    Tỷ lệ hiển thị: <strong>{Math.round(arScale * 100)}%</strong>
                  </span>
                  <input
                    type="range"
                    min="0.45"
                    max="1.6"
                    step="0.05"
                    value={arScale}
                    onChange={(e) => setArScale(Number(e.target.value))}
                  />
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="kb3d-toolbtn"
                    onClick={() => {
                      arTransformRef.current.x = 0;
                      arTransformRef.current.z = -0.35;
                      arTransformRef.current.rotY = 0.45;
                      setArScale(0.95);
                      setArFloorTilt(24);
                    }}
                  >
                    ⊕ Căn giữa sàn
                  </button>
                  <button
                    type="button"
                    className={`kb3d-toolbtn ${arShowGrid ? 'on' : ''}`}
                    onClick={() => setArShowGrid((v) => !v)}
                  >
                    {arShowGrid ? '✓ Hiện lưới sàn' : 'Ẩn lưới sàn'}
                  </button>
                </div>
              </div>
            )}

            <div className="kb3d-tab1-acts">
              <button
                type="button"
                className="btn btn-sage"
                onClick={() => {
                  if (arCamActive) stopWebcamAR();
                  if (glbProxyUrl && modelViewerRef.current?.activateAR) {
                    modelViewerRef.current.activateAR();
                  } else {
                    startWebcamAR();
                  }
                }}
              >
                📱 Đặt vào sàn thật (AR 1:1)
              </button>
              {!arCamActive && (
                <button type="button" className="btn btn-sun" onClick={startWebcamAR}>
                  📷 Ướm thử bằng Camera 3D
                </button>
              )}
              {!arCamActive && (
                <button type="button" className="btn btn-ghost" onClick={() => setAutoSpin3D(!autoSpin3D)}>
                  {autoSpin3D ? '⏸ Dừng xoay' : '▶ Tự xoay 360°'}
                </button>
              )}
            </div>

            <div className="kb3d-ar-tip">
              💡 <strong>Mẹo nhận diện mặt sàn chuẩn:</strong> Khi mở AR, hãy hướng camera xuống <strong>mặt sàn đủ sáng</strong> và di chuyển chậm sang trái/phải 2–3 giây để điện thoại khóa mặt sàn trước khi đặt.
            </div>
          </div>
        )}

        {/* TAB 2: ƯỚM THỬ VÀO PHÒNG & SO CHIỀU CAO BÉ */}
        {activeTab === 'room' && (
          <>
            <div className="kb3d-room-grid">
              <div className="kb3d-stage-wrap">
                <div className="kb3d-stage-meta">
                  <div className="kb3d-meta-dim">
                    📐 {Math.round(pL * 100)}×{Math.round(pW * 100)}×{dimH} cm · <strong>{areaPct}% sàn</strong>
                    {loading3D ? ' · ⏳' : ''}
                  </div>
                  <div className={`kb3d-status-pill ${statusInfo.cls}`}>{statusInfo.badge}</div>
                </div>

                <div ref={gl3dRef} className="kb3d-room-canvas" />

                <div className="kb3d-toolbar-row">
                  <button
                    type="button"
                    className={`kb3d-toolbtn ${camPreset === 'close' ? 'on' : ''}`}
                    onClick={() => setCamPreset('close')}
                  >
                    🔍 Cận cảnh
                  </button>
                  <button
                    type="button"
                    className={`kb3d-toolbtn ${camPreset === 'room' ? 'on' : ''}`}
                    onClick={() => setCamPreset('room')}
                  >
                    🏠 Toàn phòng
                  </button>
                  <button
                    type="button"
                    className={`kb3d-toolbtn ${camPreset === 'top' ? 'on' : ''}`}
                    onClick={() => setCamPreset('top')}
                  >
                    📐 Từ trên
                  </button>
                  <button type="button" className="kb3d-toolbtn" onClick={() => setVrRot(!vrRot)}>
                    ↻ Xoay 90°
                  </button>
                  <button type="button" className="kb3d-toolbtn" onClick={() => setVrPos({ px: 0.5, py: 0.5 })}>
                    ⊕ Giữa phòng
                  </button>
                  <button type="button" className="kb3d-toolbtn capture" onClick={captureRoom3DPhoto}>
                    📸 Chụp ảnh
                  </button>
                </div>
              </div>

              <div className="kb3d-controls">
                <div className="kb3d-card">
                  <h4>🏠 Căn phòng của bạn</h4>
                  <div className="kb3d-presets">
                    <button
                      type="button"
                      className={`kb3d-preset ${roomL === 3 && roomW === 2.5 ? 'on' : ''}`}
                      onClick={() => {
                        setRoomL(3);
                        setRoomW(2.5);
                      }}
                    >
                      Phòng nhỏ<small>3×2.5m</small>
                    </button>
                    <button
                      type="button"
                      className={`kb3d-preset ${roomL === 4 && roomW === 3.2 ? 'on' : ''}`}
                      onClick={() => {
                        setRoomL(4);
                        setRoomW(3.2);
                      }}
                    >
                      Phòng vừa<small>4×3.2m</small>
                    </button>
                    <button
                      type="button"
                      className={`kb3d-preset ${roomL === 5.5 && roomW === 4 ? 'on' : ''}`}
                      onClick={() => {
                        setRoomL(5.5);
                        setRoomW(4);
                      }}
                    >
                      Phòng lớn<small>5.5×4m</small>
                    </button>
                  </div>
                  <label>
                    Chiều dài phòng: <span className="val">{roomL.toFixed(1)} m</span>
                    <input
                      type="range"
                      min="2.2"
                      max="8"
                      step="0.1"
                      value={roomL}
                      onChange={(e) => setRoomL(Number(e.target.value))}
                    />
                  </label>
                  <label>
                    Chiều rộng phòng: <span className="val">{roomW.toFixed(1)} m</span>
                    <input
                      type="range"
                      min="2"
                      max="7"
                      step="0.1"
                      value={roomW}
                      onChange={(e) => setRoomW(Number(e.target.value))}
                    />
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
                          type="button"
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
                    type="button"
                    className="btn btn-sun"
                    style={{ width: '100%', marginTop: 10, minHeight: '2.35rem', fontSize: '.85rem' }}
                    onClick={() => openChatWithContext({ activeProductId: vrPid, roomL, roomW, kidH })}
                  >
                    🐻 Hỏi Gấu Ca Cao tư vấn phòng này
                  </button>
                </div>
              </div>
            </div>

            <details className="kb3d-details" style={{ marginTop: 12 }}>
              <summary>📐 Xem thêm sơ đồ mặt bằng 2D &amp; biểu đồ so chiều cao với trần nhà 2.6m</summary>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginTop: 14 }}>
                <div>
                  <strong style={{ fontSize: '.9rem' }}>Sơ đồ mặt bằng 2D (Chạm vào sàn để di chuyển vị trí)</strong>
                  <canvas
                    ref={roomCanvas2DRef}
                    height={340}
                    style={{
                      width: '100%',
                      height: 'auto',
                      borderRadius: 14,
                      border: '1px solid var(--line)',
                      marginTop: 8,
                      cursor: 'grab',
                      background: '#FFFDF7'
                    }}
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
                  <svg
                    viewBox="0 0 640 240"
                    style={{
                      width: '100%',
                      height: 'auto',
                      display: 'block',
                      marginTop: 8,
                      background: '#FFFDF7',
                      borderRadius: 14,
                      border: '1px solid var(--line)'
                    }}
                  >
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

        {/* XEM TRƯỚC & LƯU ẢNH ĐÃ CHỤP */}
        {capturedPhoto && (
          <div className="kb3d-photo-preview">
            <div className="kb3d-photo-head">
              <strong>📸 Ảnh ướm thử vừa chụp</strong>
              <button type="button" className="kb3d-toolbtn" onClick={() => setCapturedPhoto(null)}>
                ✕ Đóng ảnh
              </button>
            </div>
            <img src={capturedPhoto.url} alt="Ảnh ướm thử 3D Kenbo" className="kb3d-photo-img" />
            <div className="kb3d-photo-acts">
              <button type="button" className="btn btn-sage" onClick={saveCapturedPhotoToDevice}>
                💾 Lưu ảnh về máy / Chia sẻ Zalo
              </button>
              <a href={capturedPhoto.url} download={capturedPhoto.filename} className="btn btn-ghost">
                ⬇ Tải file PNG
              </a>
            </div>
            <p className="kb3d-photo-note">
              Trên iPhone Safari: bấm <strong>“Lưu ảnh về máy / Chia sẻ Zalo”</strong> → chọn <strong>Lưu hình ảnh</strong> (hoặc nhấn giữ trực tiếp vào ảnh phía trên để lưu).
            </p>
          </div>
        )}
      </div>

      {/* STICKY FOOTER CUỐI POP-UP — THÊM VÀO GIỎ SAU KHI TRẢI NGHIỆM */}
      {activeProduct && (
        <div className="kb3d-footer">
          <div className="kb3d-footer-info">
            <div className="kb3d-footer-price">{fmtVnd(activeProduct.price)}</div>
            <div className={`kb3d-footer-fit ${statusInfo.cls}`}>
              {activeTab === 'room' ? statusInfo.short : `${dimL}×${dimW}×${dimH} cm`}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-wood kb3d-footer-cta"
            onClick={() => {
              addCart(activeProduct.id);
              if (mode === 'modal' && onClose) onClose();
            }}
          >
            🛒 Thêm vào giỏ hàng
          </button>
        </div>
      )}
    </div>
  );
}
