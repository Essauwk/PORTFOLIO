import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/* ==========================================================================
   5-ZONE CUSTOM BLENDER 3D WORLD · ONE CONTINUOUS SCROLL-DRIVEN CAMERA PATH
   --------------------------------------------------------------------------
   Loads the user's 5 modular environment zones + 2,759-frame web camera path:
     1. portfolio_laptop_environment.glb     (Laptop Hall & MacBook Pro 16")
     2. portfolio_vr_environment.glb         (VR Passage, Rotunda & Quest 2)
     3. portfolio_experience_environment.glb (Experience Gallery & Stations)
     4. portfolio_github_environment.glb     (GitHub Showcase Hall)
     5. portfolio_contact_environment.glb    (Contact Link & Lounge)

   Flow:
     Hero -> Laptop Hall -> Projects (1:1 on MacBook OLED) -> VR Passage
     -> VR Rotunda -> Orbit Quest 2 -> Enter Lens Tunnel -> Experience Gallery
     -> About & Experience (1:1 on EXP_Station_03) -> GitHub Hall
     -> Contact Lounge -> Contact (1:1 on CON_Contact_Display_Screen)
   ========================================================================== */

export const portalJourneyState = {
  /** world is rendered / visible (Hero has started leaving) */
  active: false,
  /** 0..1 Hero vertical exit progress (gates world panels so they never overlap Hero) */
  heroExit: 0,
  /** 0..1 position along the single master camera journey */
  journeyU: 0,
  /** 0..1 continuous scroll progress along the Laptop Approach Hall (WP0 -> WP2) */
  laptopProgress: 0,
  /** 0..1 continuous scroll depth progress while inside the Projects gallery */
  projectsProgress: 0,
  /** 0..1 continuous scroll progress along the VR Passage corridor (between Laptop exit & VR Rotunda) */
  corridorProgress: 0,
  /** 0..1 continuous scroll progress while orbiting the VR headset before entering the lens */
  vrProgress: 0,
  /** 0..1 continuous scroll progress while inside Experience Station 01 (Clients) */
  clientsProgress: 0,
  /** 0..1 continuous scroll progress while inside Experience Station 02 (Skills) */
  skillsProgress: 0,
  /** 0..1 continuous scroll progress while inside Experience Station 03 (About Me) */
  aboutProgress: 0,
  /** true while virtual scroll is inside HOLDS[WP.macFit] */
  inProjectsHold: false,
  pointerX: 0,
  pointerY: 0,
  /** which DOM pages are currently aligned with the camera (interactive) */
  live: {
    projects: false,
    clients: false,
    skills: false,
    about: false,
    behance: false,
    github: false,
    contact: false,
  },
};

/* ------------------------------ constants -------------------------------- */
const FOV_BASE = 37.299;
const AMBER = '#ff9233';
const CYAN = '#18dcff';

// Exact rig transforms from portfolio_camera_journey_web.json
const LAP_POS: [number, number, number] = [0, 0.595, 2];
const LAP_SCALE = 4.5;
const VR_POS: [number, number, number] = [-0.1904, 1.3351, -61.7917];
const VR_SCALE = 0.28;
const VR_ROT_Y = Math.PI / 2;

// Exact display screens from portfolio_experience_environment.glb & contact GLB
const EXP_S1_C = new THREE.Vector3(27.0, 2.1, -66.9); // Station 01 (North wall, faces +Z) -> Clients
const EXP_S1_W = 3.6;
const EXP_S1_H = 2.0;

const EXP_S2_C = new THREE.Vector3(38.5, 2.1, -57.06); // Station 02 (South wall, faces -Z) -> Skills
const EXP_S2_W = 3.8;
const EXP_S2_H = 2.14;

const EXP_SCREEN_C = new THREE.Vector3(50, 2.1, -66.9); // Station 03 (North wall, faces +Z) -> About Me
const EXP_SCREEN_W = 3.6;
const EXP_SCREEN_H = 2.0;

const EXP_S4_C = new THREE.Vector3(61.5, 2.1, -57.06); // Station 04 (South wall, faces -Z) -> Behance
const EXP_S4_W = 3.8;
const EXP_S4_H = 2.14;

const GIT_SCREEN_C = new THREE.Vector3(105.75, 2.75, -62.0); // GitHub Hall Central Screen (faces -X) -> GitHub Contributions
const GIT_SCREEN_W = 9.8;
const GIT_SCREEN_H = 4.4;

const CON_SCREEN_C = new THREE.Vector3(96, 2.85, -98.385);
const CON_SCREEN_W = 6.4;
const CON_SCREEN_H = 3.4;

/* ------------------------- scroll -> journey table ----------------------- */
const SEG = [2.2, 2.0, 1.5, 1.6, 1.4, 1.4, 1.6, 1.6, 1.3, 1.3, 1.5, 1.6, 1.5, 1.5, 1.5, 2.4, 2.0, 2.0];
const WP_COUNT = SEG.length + 1;
const HOLDS: number[] = new Array(WP_COUNT).fill(0);
HOLDS[2] = 7.6; // Curated 8-project 3D Projects Gallery walk-through (fast, smooth pace)
HOLDS[12] = 1.2; // Station 01: Clients & Partners (horizontal swipe/scroll; vertical scroll advances to Skills)
HOLDS[13] = 1.2; // Station 02: My Skills & Tools (editorial 6+6+2 chamfered grid)
HOLDS[14] = 4.8; // Station 03: About Me pure-white scroll-lit bio + 3D inward timeline (docked history)
HOLDS[15] = 1.6; // Station 04: Another Side of Mahmoud (Minimal Behance on EXP_Station_04)
HOLDS[16] = 2.2; // GitHub Hall: Live GitHub Contributions on GIT_Central_Display_Screen
HOLDS[18] = 1.4; // Contact aligned 1:1 on CON_Contact_Display_Screen

export const WP = {
  macFit: 2,
  headsetFar: 6,
  clientsHold: 12,
  skillsHold: 13,
  lensHold: 14,
  behanceHold: 15,
  githubHold: 16,
  contactFit: 18,
  last: WP_COUNT - 1,
} as const;
export const JOURNEY_TOTAL_VH = SEG.reduce((a, b) => a + b, 0) + HOLDS.reduce((a, b) => a + b, 0);

const ARRIVE: number[] = [];
{
  let acc = 0;
  for (let i = 0; i < WP_COUNT; i++) {
    ARRIVE[i] = acc;
    acc += HOLDS[i];
    if (i < SEG.length) acc += SEG[i];
  }
}

export function journeyAt(sVh: number): { u: number; idx: number; hold: boolean } {
  if (sVh <= 0) return { u: 0, idx: 0, hold: false };
  for (let i = 0; i < WP_COUNT; i++) {
    const holdEnd = ARRIVE[i] + HOLDS[i];
    if (sVh < holdEnd) return { u: i / (WP_COUNT - 1), idx: i, hold: true };
    if (i < SEG.length) {
      const segEnd = holdEnd + SEG[i];
      if (sVh < segEnd) {
        const f = (sVh - holdEnd) / SEG[i];
        return { u: (i + f) / (WP_COUNT - 1), idx: i, hold: false };
      }
    }
  }
  return { u: 1, idx: WP_COUNT - 1, hold: true };
}

export function journeyScrollAt(idx: number, mid = 0): number {
  return ARRIVE[idx] + HOLDS[idx] * mid;
}
/** 0..1 progress while inside HOLDS[idx] (0 before, 1 after) */
export function journeyHoldProgress(sVh: number, idx: number): { p: number; active: boolean } {
  const start = ARRIVE[idx];
  const dur = HOLDS[idx];
  if (dur <= 0) return { p: sVh >= start ? 1 : 0, active: false };
  if (sVh < start) return { p: 0, active: false };
  if (sVh > start + dur) return { p: 1, active: false };
  return { p: (sVh - start) / dur, active: true };
}
const uOf = (i: number) => i / (WP_COUNT - 1);
const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/* ------------------- waypoint index -> Blender camera t ------------------ */
// Maps WP 0..16 directly onto the user's continuous 5,516-frame camera path t ∈ [0, 1]
const WP_CAM_T: number[] = [
  0.0, // WP0: CAM_01_Laptop_Entrance
  0.06419, // WP1: CAM_02_Laptop_Approach
  0.10861, // WP2: CAM_03_Laptop_Screen (Projects 1:1 hold)
  0.155, // WP3: Glide past Laptop into VR_Passage
  0.215, // WP4: Mid VR_Passage
  0.255, // WP5: Approaching VR Rotunda
  0.28305, // WP6: CAM_04_VR_Entrance
  0.335, // WP7: Approaching Quest 2 front
  0.37552, // WP8: CAM_05_VR_Orbit
  0.408, // WP9: Behind Quest 2 aligning to lens
  0.42756, // WP10: CAM_06_VR_Lens (enter Quest 2 lens & VR_LensTunnel)
  0.46165, // WP11: CAM_07_Experience_Entrance (emerge into Experience Gallery)
  0.50435, // WP12: EXP_Station_01 (Clients & Brand Partners 1:1 hold)
  0.55838, // WP13: EXP_Station_02 (Skills & Software Arsenal 1:1 hold)
  0.61240, // WP14: EXP_Station_03 (About Me scroll-lit story 1:1 hold)
  0.66679, // WP15: EXP_Station_04 (Behance — last side station before GitHub Hall)
  0.78477, // WP16: CAM_09_GitHub (GitHub Contributions 1:1 hold)
  0.915, // WP17: Contact Link -> Lounge approach
  1.0, // WP18: CAM_10_Contact (Contact 1:1 hold on CON_Contact_Display_Screen)
];

/* ------------------------------ camera data ------------------------------ */
interface CamFrame {
  f: number;
  pos: [number, number, number];
  target: [number, number, number];
}
interface CamJourneyData {
  frames?: CamFrame[];
  frames_data?: CamFrame[];
  fovV_deg?: number;
}

const camStore: { frames: CamFrame[] | null; fovV: number; version: number } = {
  frames: null,
  fovV: FOV_BASE,
  version: 0,
};

fetch('/models/env/portfolio_camera_journey_web.json')
  .then((r) => r.json())
  .then((data: CamJourneyData) => {
    const arr = Array.isArray(data?.frames_data) ? data.frames_data : null;
    if (arr && arr.length > 1) {
      camStore.frames = arr;
      if (typeof data.fovV_deg === 'number') camStore.fovV = data.fovV_deg;
      camStore.version++;
    }
  })
  .catch(() => {});

function sampleCamFrames(frames: CamFrame[], t: number, outPos: THREE.Vector3, outTarget: THREE.Vector3) {
  const n = frames.length;
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  const fIdx = clamped * (n - 1);
  const i0 = Math.floor(fIdx);
  const i1 = Math.min(n - 1, i0 + 1);
  const a = fIdx - i0;
  const A = frames[i0];
  const B = frames[i1];
  outPos.set(
    A.pos[0] + (B.pos[0] - A.pos[0]) * a,
    A.pos[1] + (B.pos[1] - A.pos[1]) * a,
    A.pos[2] + (B.pos[2] - A.pos[2]) * a
  );
  outTarget.set(
    A.target[0] + (B.target[0] - A.target[0]) * a,
    A.target[1] + (B.target[1] - A.target[1]) * a,
    A.target[2] + (B.target[2] - A.target[2]) * a
  );
}

/* ------------------------------ landmarks -------------------------------- */
const V3 = THREE.Vector3;
interface MacLM {
  C: THREE.Vector3;
  n: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
  w: number;
  h: number;
}
const LM = {
  version: 0,
  mac: {
    C: new V3(0, 1.2925, 1.4397),
    n: new V3(0, 0, 1),
    right: new V3(1, 0, 0),
    up: new V3(0, 1, 0),
    w: 1.55,
    h: 0.98,
  } as MacLM,
};

function attachMeshopt(loader: any) {
  loader.setMeshoptDecoder(MeshoptDecoder);
}

function readMacLandmarks(obj: THREE.Mesh) {
  const geo = obj.geometry as THREE.BufferGeometry;
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const M = obj.matrixWorld;
  const axes = [0, 1, 2].map((i) => new V3().setFromMatrixColumn(M, i));
  const size = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
  const ext = size.map((s, i) => s * axes[i].length());
  const dirs = axes.map((a) => a.clone().normalize());
  const thin = ext.indexOf(Math.min(...ext));
  const others = [0, 1, 2].filter((i) => i !== thin);
  const wIdx = Math.abs(dirs[others[0]].x) > Math.abs(dirs[others[1]].x) ? others[0] : others[1];
  const hIdx = others[0] === wIdx ? others[1] : others[0];
  const right = dirs[wIdx].clone();
  if (right.x < 0) right.negate();
  const up = dirs[hIdx].clone();
  if (up.y < 0) up.negate();
  const n = new V3().crossVectors(right, up).normalize();
  const C = bb.getCenter(new V3()).applyMatrix4(M).addScaledVector(n, ext[thin] / 2);
  LM.mac = { C, n, right, up, w: ext[wIdx], h: ext[hIdx] };
  LM.version++;
}

/* -------------------- 5 custom Blender environment GLBs ------------------ */
function enhanceEnvironmentScene(scene: THREE.Object3D) {
  scene.traverse((o: any) => {
    if (!o.isMesh) return;
    o.castShadow = false;
    o.receiveShadow = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m: any) => {
      if (!m) return;
      const n = m.name || '';
      if (n === 'M_Baked_Unlit') {
        // Preserve Blender's baked vertex-color lighting without ACESFilmic dark-toe crushing or fog darkening
        m.toneMapped = false;
        m.fog = false;
        m.color.setRGB(1.45, 1.48, 1.52);
        m.needsUpdate = true;
      } else if (
        n.startsWith('M_Neon_') ||
        n.startsWith('M_LED_') ||
        n === 'M_Glass_Backlight' ||
        n.startsWith('MAT_Accent_') ||
        n.startsWith('MAT_Light_')
      ) {
        m.toneMapped = false;
        m.fog = false;
        if (typeof m.emissiveIntensity === 'number') {
          m.emissiveIntensity = Math.max(m.emissiveIntensity, 1.2);
        }
      } else if (n === 'M_Glass_Smoked') {
        m.envMapIntensity = 1.25;
        m.fog = false;
      } else if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
        m.envMapIntensity = 1.15;
      }
    });
  });
}

function EnvZone({ url }: { url: string }) {
  const gltf = useGLTF(url, true, true, attachMeshopt);
  const scene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    enhanceEnvironmentScene(clone);
    return clone;
  }, [gltf.scene]);
  return <primitive object={scene} />;
}

/* ------------------------------ 3D exhibits ------------------------------ */
function Laptop({ groupRef }: { groupRef: React.RefObject<THREE.Group | null> }) {
  const gltf = useGLTF('/models/macbook.glb', true, true, attachMeshopt);

  const root = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const r = new THREE.Group();
    r.position.set(LAP_POS[0], LAP_POS[1], LAP_POS[2]);
    clone.scale.setScalar(LAP_SCALE);
    r.add(clone);
    r.updateMatrixWorld(true);

    let oled: THREE.Mesh | null = null;
    clone.traverse((o: any) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const next = mats.map((m: any) => {
        if (m && m.name === 'OLED') {
          oled = o;
          return new THREE.MeshStandardMaterial({
            name: 'OLED_Projects',
            color: new THREE.Color('#040914'),
            emissive: new THREE.Color('#030812'),
            emissiveIntensity: 0.35,
            roughness: 0.12,
            metalness: 0.1,
            side: THREE.DoubleSide,
          });
        }
        return m;
      });
      o.material = Array.isArray(o.material) ? next : next[0];
    });
    if (oled) readMacLandmarks(oled);
    return r;
  }, [gltf.scene]);

  return (
    <group ref={groupRef}>
      <primitive object={root} />
      <ContactShadows
        position={[LAP_POS[0], LAP_POS[1] + 0.008, LAP_POS[2]]}
        opacity={0.72}
        scale={4.0}
        blur={1.6}
        far={1.5}
        frames={1}
        color="#02050c"
      />
    </group>
  );
}

function Headset({ groupRef }: { groupRef: React.RefObject<THREE.Group | null> }) {
  const gltf = useGLTF('/models/oculus-quest-2.glb', true, true, attachMeshopt);

  const root = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const r = new THREE.Group();
    r.position.set(VR_POS[0], VR_POS[1], VR_POS[2]);
    r.rotation.y = VR_ROT_Y;
    clone.scale.setScalar(VR_SCALE);
    r.add(clone);
    r.updateMatrixWorld(true);

    clone.traverse((o: any) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const next = mats.map((m: any) => {
        if (m && m.name === 'Lens') {
          return new THREE.MeshStandardMaterial({
            name: 'Lens_Optical',
            color: new THREE.Color('#c8e2f4'),
            emissive: new THREE.Color('#0c5c82'),
            emissiveIntensity: 0.65,
            roughness: 0.08,
            metalness: 0.24,
          });
        }
        return m;
      });
      o.material = Array.isArray(o.material) ? next : next[0];
    });
    return r;
  }, [gltf.scene]);

  return (
    <group ref={groupRef}>
      <primitive object={root} />
      {!IS_MOBILE_GPU && (
        <ContactShadows
          position={[VR_POS[0], 0.85, VR_POS[2]]}
          opacity={0.7}
          scale={3.0}
          blur={1.6}
          far={2.0}
          frames={1}
          color="#02050c"
        />
      )}
    </group>
  );
}

function ShadowBake() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl]);
  return null;
}

/* -------------------- world-anchored DOM page projection ------------------ */
const _v4 = new THREE.Vector4();
const _pts = [0, 1, 2, 3].map(() => ({ x: 0, y: 0 }));

function project(cam: THREE.Camera, p: THREE.Vector3, W: number, H: number, out: { x: number; y: number }) {
  _v4.set(p.x, p.y, p.z, 1).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);
  if (_v4.w <= 1e-4) return false;
  out.x = (_v4.x / _v4.w * 0.5 + 0.5) * W;
  out.y = (1 - (_v4.y / _v4.w * 0.5 + 0.5)) * H;
  return true;
}

function quadFrom(c: THREE.Vector3, right: THREE.Vector3, up: THREE.Vector3, w: number, h: number, out: THREE.Vector3[]) {
  out[0].copy(c).addScaledVector(right, -w / 2).addScaledVector(up, h / 2);
  out[1].copy(c).addScaledVector(right, w / 2).addScaledVector(up, h / 2);
  out[2].copy(c).addScaledVector(right, w / 2).addScaledVector(up, -h / 2);
  out[3].copy(c).addScaledVector(right, -w / 2).addScaledVector(up, -h / 2);
}

function homography(q: { x: number; y: number }[], W: number, H: number): string | null {
  const [p0, p1, p2, p3] = q;
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
  let g = 0, h = 0;
  if (Math.abs(dx3) > 1e-6 || Math.abs(dy3) > 1e-6) {
    const den = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(den) < 1e-9) return null;
    g = (dx3 * dy2 - dx2 * dy3) / den;
    h = (dx1 * dy3 - dx3 * dy1) / den;
  }
  const a = p1.x - p0.x + g * p1.x, b = p3.x - p0.x + h * p3.x, c = p0.x;
  const d = p1.y - p0.y + g * p1.y, e = p3.y - p0.y + h * p3.y, f = p0.y;
  const m = [a / W, d / W, 0, g / W, b / H, e / H, 0, h / H, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => v.toFixed(7)).join(',')})`;
}

interface PanelResult {
  shown: boolean;
  live: boolean;
}

function placePage(
  cam: THREE.Camera,
  el: HTMLElement | null,
  corners: THREE.Vector3[],
  W: number,
  H: number,
  maxScale: number,
  gate: boolean
): PanelResult {
  if (!el) return { shown: false, live: false };
  let ok = gate;
  for (let i = 0; ok && i < 4; i++) ok = project(cam, corners[i], W, H, _pts[i]);
  let scale = 0;
  let err = 1e9;
  if (ok) {
    const xs = _pts.map((p) => p.x);
    const ys = _pts.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    scale = (maxX - minX) / W;
    ok = scale > 0.003 && scale <= maxScale && maxX > 0 && minX < W && maxY > 0 && minY < H;
    err = Math.max(
      Math.abs(_pts[0].x), Math.abs(_pts[0].y),
      Math.abs(_pts[1].x - W), Math.abs(_pts[1].y),
      Math.abs(_pts[2].x - W), Math.abs(_pts[2].y - H),
      Math.abs(_pts[3].x), Math.abs(_pts[3].y - H)
    );
  }
  if (!ok) {
    if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden';
    return { shown: false, live: false };
  }
  el.style.visibility = 'visible';
  el.style.transformOrigin = '0 0';
  const css = err < 8 ? 'none' : homography(_pts, W, H);
  el.style.transform = css ?? 'none';
  return { shown: true, live: err < 26 && scale < 1.7 };
}

/* ------------------------------ camera rig -------------------------------- */
function mapUtoBlenderT(u: number): number {
  const f = u * (WP_COUNT - 1);
  if (f <= 0) return 0;
  if (f >= WP_COUNT - 1) return 1;
  const i0 = Math.floor(f);
  const i1 = Math.min(WP_COUNT - 1, i0 + 1);
  const frac = f - i0;
  return WP_CAM_T[i0] + (WP_CAM_T[i1] - WP_CAM_T[i0]) * frac;
}

function JourneyRig({ headset }: { headset: React.RefObject<THREE.Group | null> }) {
  const { camera, size } = useThree();
  const curPos = useRef(new V3(0, 2, 24.5));
  const curQuat = useRef(new THREE.Quaternion());
  const ready = useRef(false);
  const dPos = useRef(new V3());
  const dLook = useRef(new V3());
  const mat = useRef(new THREE.Matrix4());
  const dQuat = useRef(new THREE.Quaternion());
  const up = useRef(new V3(0, 1, 0));
  const macQ = useRef([0, 1, 2, 3].map(() => new V3()));
  const s1Q = useRef([0, 1, 2, 3].map(() => new V3()));
  const s2Q = useRef([0, 1, 2, 3].map(() => new V3()));
  const expQ = useRef([0, 1, 2, 3].map(() => new V3()));
  const behQ = useRef([0, 1, 2, 3].map(() => new V3()));
  const gitQ = useRef([0, 1, 2, 3].map(() => new V3()));
  const conQ = useRef([0, 1, 2, 3].map(() => new V3()));
  const tmpA = useRef(new V3());
  const tmpB = useRef(new V3());

  const dom = useRef<{
    proj: HTMLElement | null;
    projWrap: HTMLElement | null;
    clients: HTMLElement | null;
    skills: HTMLElement | null;
    about: HTMLElement | null;
    aboutWrap: HTMLElement | null;
    behance: HTMLElement | null;
    github: HTMLElement | null;
    contact: HTMLElement | null;
  }>({
    proj: null,
    projWrap: null,
    clients: null,
    skills: null,
    about: null,
    aboutWrap: null,
    behance: null,
    github: null,
    contact: null,
  });
  const flags = useRef({
    proj: false,
    clients: false,
    skills: false,
    about: false,
    behance: false,
    github: false,
    contact: false,
  });

  useEffect(() => {
    const byId = (id: string) => document.getElementById(id);
    const proj = byId('projects');
    const about = byId('about');
    dom.current = {
      proj,
      projWrap: proj?.parentElement ?? null,
      clients: byId('clients'),
      skills: byId('skills'),
      about,
      aboutWrap: about?.parentElement ?? null,
      behance: byId('behance'),
      github: byId('github'),
      contact: byId('contact'),
    };
  }, []);

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const W = size.width;
    const H = size.height;
    const aspect = W / H;
    const st = portalJourneyState;
    const frames = camStore.frames;

    // Portrait mobile FOV compensation: keeps Desktop (aspect >= 1) 100% identical
    // while giving narrow phones generous horizontal framing of the 3D halls & devices
    const targetFov = aspect < 1
      ? Math.min(58, camStore.fovV / Math.pow(Math.max(aspect, 0.42), 0.44))
      : camStore.fovV;
    if (Math.abs(cam.fov - targetFov) > 1e-3) {
      cam.fov = targetFov;
      cam.updateProjectionMatrix();
    }
    const fT = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));

    const u = THREE.MathUtils.clamp(st.journeyU, 0, 1);
    const bt = mapUtoBlenderT(u);

    if (frames) {
      sampleCamFrames(frames, bt, dPos.current, dLook.current);
    } else {
      dPos.current.set(0, 2, 24.5);
      dLook.current.set(0, 1.3, 1.44);
    }

    // Direct bypass from Station 04 (Behance) straight to GitHub Hall — skips looking at empty Station 05!
    const uBeh = uOf(WP.behanceHold);
    const uGit = uOf(WP.githubHold);
    if (u > uBeh && u < uGit) {
      const segT = (u - uBeh) / (uGit - uBeh);
      const s = segT * segT * (3 - 2 * segT);
      const wpBeh = Math.min(EXP_S4_W, EXP_S4_H * aspect);
      const dS4 = wpBeh / aspect / 2 / fT;
      const wpGit = Math.min(GIT_SCREEN_W, GIT_SCREEN_H * aspect);
      const dGit = wpGit / aspect / 2 / fT;

      // Start at Behance 1:1 view -> pull into gallery center -> glide straight to GitHub 1:1 view
      const p0x = EXP_S4_C.x;
      const p0y = EXP_S4_C.y;
      const p0z = EXP_S4_C.z - dS4;
      const p1x = GIT_SCREEN_C.x - dGit;
      const p1y = GIT_SCREEN_C.y;
      const p1z = GIT_SCREEN_C.z;
      const midPullZ = Math.sin(s * Math.PI) * -1.2;

      dPos.current.set(
        THREE.MathUtils.lerp(p0x, p1x, s),
        THREE.MathUtils.lerp(p0y, p1y, s),
        THREE.MathUtils.lerp(p0z, p1z, s) + midPullZ
      );
      // Turn gaze cleanly from Station 04 directly forward onto the GitHub Hall central screen
      const lookS = Math.min(1, Math.pow(s, 0.72));
      dLook.current.set(
        THREE.MathUtils.lerp(EXP_S4_C.x, GIT_SCREEN_C.x, lookS),
        THREE.MathUtils.lerp(EXP_S4_C.y, GIT_SCREEN_C.y, lookS),
        THREE.MathUtils.lerp(EXP_S4_C.z, GIT_SCREEN_C.z, lookS)
      );
    }

    // Smooth 1:1 viewport alignment snaps at the 3 interactive destination holds
    // 1) Projects on MacBook OLED (WP.macFit)
    const macAlignW = Math.exp(-Math.pow((u - uOf(WP.macFit)) / 0.015, 2));
    if (macAlignW > 0.01) {
      const m = LM.mac;
      const wp = Math.min(m.w, m.h * aspect);
      const hp = wp / aspect;
      const dMac = hp / 2 / fT;
      tmpA.current.copy(m.C).addScaledVector(m.n, dMac);
      dPos.current.lerp(tmpA.current, macAlignW);
      dLook.current.lerp(m.C, macAlignW);
    }

    // 2a) Station 01 — Clients on EXP_Station_01_Display_Screen (WP.clientsHold, North wall facing +Z)
    const s1AlignW = Math.exp(-Math.pow((u - uOf(WP.clientsHold)) / 0.017, 2));
    if (s1AlignW > 0.01) {
      const wp = Math.min(EXP_S1_W, EXP_S1_H * aspect);
      const hp = wp / aspect;
      const dS1 = hp / 2 / fT;
      tmpA.current.set(EXP_S1_C.x, EXP_S1_C.y, EXP_S1_C.z + dS1);
      dPos.current.lerp(tmpA.current, s1AlignW);
      dLook.current.lerp(EXP_S1_C, s1AlignW);
    }

    // 2b) Station 02 — Skills on EXP_Station_02_Display_Screen (WP.skillsHold, South wall facing -Z)
    const s2AlignW = Math.exp(-Math.pow((u - uOf(WP.skillsHold)) / 0.017, 2));
    if (s2AlignW > 0.01) {
      const wp = Math.min(EXP_S2_W, EXP_S2_H * aspect);
      const hp = wp / aspect;
      const dS2 = hp / 2 / fT;
      tmpA.current.set(EXP_S2_C.x, EXP_S2_C.y, EXP_S2_C.z - dS2);
      dPos.current.lerp(tmpA.current, s2AlignW);
      dLook.current.lerp(EXP_S2_C, s2AlignW);
    }

    // 2c) Station 03 — About Me on EXP_Station_03_Display_Screen (WP.lensHold, North wall facing +Z)
    const expAlignW = Math.exp(-Math.pow((u - uOf(WP.lensHold)) / 0.017, 2));
    if (expAlignW > 0.01) {
      const wp = Math.min(EXP_SCREEN_W, EXP_SCREEN_H * aspect);
      const hp = wp / aspect;
      const dExp = hp / 2 / fT;
      tmpA.current.set(EXP_SCREEN_C.x, EXP_SCREEN_C.y, EXP_SCREEN_C.z + dExp);
      dPos.current.lerp(tmpA.current, expAlignW);
      dLook.current.lerp(EXP_SCREEN_C, expAlignW);
    }

    // 2d) Station 04 — Behance / Graphic Design on EXP_Station_04_Display_Screen (WP.behanceHold, South wall faces -Z)
    const behAlignW = Math.exp(-Math.pow((u - uOf(WP.behanceHold)) / 0.017, 2));
    if (behAlignW > 0.01) {
      const wp = Math.min(EXP_S4_W, EXP_S4_H * aspect);
      const hp = wp / aspect;
      const dS4 = hp / 2 / fT;
      tmpA.current.set(EXP_S4_C.x, EXP_S4_C.y, EXP_S4_C.z - dS4);
      dPos.current.lerp(tmpA.current, behAlignW);
      dLook.current.lerp(EXP_S4_C, behAlignW);
    }

    // 2e) GitHub Hall — Live GitHub Contributions on GIT_Central_Display_Screen (WP.githubHold, faces -X)
    const gitAlignW = Math.exp(-Math.pow((u - uOf(WP.githubHold)) / 0.018, 2));
    if (gitAlignW > 0.01) {
      const wp = Math.min(GIT_SCREEN_W, GIT_SCREEN_H * aspect);
      const hp = wp / aspect;
      const dGit = hp / 2 / fT;
      tmpA.current.set(GIT_SCREEN_C.x - dGit, GIT_SCREEN_C.y, GIT_SCREEN_C.z);
      dPos.current.lerp(tmpA.current, gitAlignW);
      dLook.current.lerp(GIT_SCREEN_C, gitAlignW);
    }

    // 3) Contact on CON_Contact_Display_Screen (WP.contactFit)
    const conAlignW = Math.exp(-Math.pow((u - uOf(WP.contactFit)) / 0.018, 2));
    if (conAlignW > 0.01) {
      const wp = Math.min(CON_SCREEN_W, CON_SCREEN_H * aspect);
      const hp = wp / aspect;
      const dCon = hp / 2 / fT;
      tmpA.current.set(CON_SCREEN_C.x, CON_SCREEN_C.y, CON_SCREEN_C.z + dCon);
      dPos.current.lerp(tmpA.current, conAlignW);
      dLook.current.lerp(CON_SCREEN_C, conAlignW);
    }

    // Subtle mouse parallax while traveling; zero at interactive holds
    const holdW = Math.max(macAlignW, s1AlignW, s2AlignW, expAlignW, behAlignW, gitAlignW, conAlignW);
    const par = 1 - holdW;
    dPos.current.x += st.pointerX * 0.22 * par;
    dPos.current.y -= st.pointerY * 0.09 * par;

    mat.current.lookAt(dPos.current, dLook.current, up.current);
    dQuat.current.setFromRotationMatrix(mat.current);
    if (!ready.current) {
      curPos.current.copy(dPos.current);
      curQuat.current.copy(dQuat.current);
      ready.current = true;
    } else {
      const k = 1 - Math.exp(-9 * Math.min(dt, 0.05));
      curPos.current.lerp(dPos.current, k);
      curQuat.current.slerp(dQuat.current, k);
    }
    cam.position.copy(curPos.current);
    cam.quaternion.copy(curQuat.current);
    cam.updateMatrixWorld(true);

    const camP = cam.position;
    const m = LM.mac;
    const worldVisible = st.active && st.heroExit > 0.01;

    // Hide Quest 2 only during the brief moment the camera flies inside VR_LensTunnel (x > -0.25)
    if (headset.current) {
      const insideTunnel = bt > 0.428 && bt < 0.455 && camP.x > -0.25;
      headset.current.visible = !insideTunnel;
    }

    // --- Projects: mapped onto the MacBook OLED, strictly hidden while Hero is on screen ---
    const macWp = Math.min(m.w, m.h * aspect);
    quadFrom(m.C, m.right, m.up, macWp, macWp / aspect, macQ.current);
    const projGate = worldVisible && bt <= 0.145;
    const proj = placePage(cam, dom.current.proj, macQ.current, W, H, 1.8, projGate);
    if (dom.current.projWrap) {
      if (st.heroExit < 0.999) {
        const topPct = ((1 - easeIO(st.heroExit)) * 100).toFixed(2);
        dom.current.projWrap.style.clipPath = `inset(${topPct}% 0 0 0)`;
      } else {
        dom.current.projWrap.style.clipPath = 'none';
      }
    }

    // --- Station 01: Clients & Brand Partners mapped onto EXP_Station_01_Display_Screen (+Z) ---
    const s1Wp = Math.min(EXP_S1_W, EXP_S1_H * aspect);
    quadFrom(EXP_S1_C, tmpA.current.set(1, 0, 0), tmpB.current.set(0, 1, 0), s1Wp, s1Wp / aspect, s1Q.current);
    const clientsGate = worldVisible && bt >= 0.46 && bt <= 0.545;
    const clients = placePage(cam, dom.current.clients, s1Q.current, W, H, 2.2, clientsGate);

    // --- Station 02: Skills & Software Arsenal mapped onto EXP_Station_02_Display_Screen (-Z, right = -X) ---
    const s2Wp = Math.min(EXP_S2_W, EXP_S2_H * aspect);
    quadFrom(EXP_S2_C, tmpA.current.set(-1, 0, 0), tmpB.current.set(0, 1, 0), s2Wp, s2Wp / aspect, s2Q.current);
    const skillsGate = worldVisible && bt >= 0.52 && bt <= 0.598;
    const skills = placePage(cam, dom.current.skills, s2Q.current, W, H, 2.2, skillsGate);

    // --- Station 03: About Me mapped onto EXP_Station_03_Display_Screen (+Z) ---
    const expWp = Math.min(EXP_SCREEN_W, EXP_SCREEN_H * aspect);
    quadFrom(EXP_SCREEN_C, tmpA.current.set(1, 0, 0), tmpB.current.set(0, 1, 0), expWp, expWp / aspect, expQ.current);
    const aboutGate = worldVisible && bt >= 0.57 && bt <= 0.69;
    const about = placePage(cam, dom.current.about, expQ.current, W, H, 2.2, aboutGate);
    if (dom.current.aboutWrap) dom.current.aboutWrap.style.clipPath = 'none';

    // --- Station 04: Behance mapped onto EXP_Station_04_Display_Screen (-Z, right = -X) ---
    const behWp = Math.min(EXP_S4_W, EXP_S4_H * aspect);
    quadFrom(EXP_S4_C, tmpA.current.set(-1, 0, 0), tmpB.current.set(0, 1, 0), behWp, behWp / aspect, behQ.current);
    const behanceGate = worldVisible && bt >= 0.635 && bt <= 0.72;
    const behance = placePage(cam, dom.current.behance, behQ.current, W, H, 2.2, behanceGate);

    // --- GitHub Hall: Live Contributions mapped onto GIT_Central_Display_Screen (-X, right = +Z) ---
    const gitWp = Math.min(GIT_SCREEN_W, GIT_SCREEN_H * aspect);
    quadFrom(GIT_SCREEN_C, tmpA.current.set(0, 0, 1), tmpB.current.set(0, 1, 0), gitWp, gitWp / aspect, gitQ.current);
    const githubGate = worldVisible && bt >= 0.675 && bt <= 0.87;
    const github = placePage(cam, dom.current.github, gitQ.current, W, H, 2.2, githubGate);

    // --- Contact: mapped onto CON_Contact_Display_Screen inside the Contact Lounge ---
    const conWp = Math.min(CON_SCREEN_W, CON_SCREEN_H * aspect);
    quadFrom(CON_SCREEN_C, tmpA.current.set(1, 0, 0), tmpB.current.set(0, 1, 0), conWp, conWp / aspect, conQ.current);
    const contactGate = worldVisible && bt >= 0.88;
    const contact = placePage(cam, dom.current.contact, conQ.current, W, H, 2.2, contactGate);

    const setLive = (
      key: 'proj' | 'clients' | 'skills' | 'about' | 'behance' | 'github' | 'contact',
      el: HTMLElement | null,
      cls: string,
      v: boolean
    ) => {
      if (flags.current[key] !== v) {
        flags.current[key] = v;
        el?.classList.toggle(cls, v);
      }
    };
    setLive('proj', dom.current.proj, 'projects-sec--interactive', proj.live);
    setLive('clients', dom.current.clients, 'clients-sec--interactive', clients.live);
    setLive('skills', dom.current.skills, 'skills-sec--interactive', skills.live);
    setLive('about', dom.current.about, 'about-sec--interactive', about.live);
    setLive('behance', dom.current.behance, 'behance-sec--interactive', behance.live);
    setLive('github', dom.current.github, 'github-sec--interactive', github.live);
    setLive('contact', dom.current.contact, 'contact-sec--interactive', contact.live);
    st.live.projects = proj.live;
    st.live.clients = clients.live;
    st.live.skills = skills.live;
    st.live.about = about.live;
    st.live.behance = behance.live;
    st.live.github = github.live;
    st.live.contact = contact.live;
  });
  return null;
}

/* --------------------- zone-tracking studio lighting --------------------- */
function StudioLights() {
  const keyRef = useRef<THREE.PointLight>(null);
  const amberRef = useRef<THREE.PointLight>(null);
  const cyanRef = useRef<THREE.PointLight>(null);
  const fwdRef = useRef(new THREE.Vector3());
  const rightRef = useRef(new THREE.Vector3());

  useFrame(({ camera }) => {
    const p = camera.position;
    const fwd = fwdRef.current.set(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = rightRef.current.set(1, 0, 0).applyQuaternion(camera.quaternion);
    if (keyRef.current) keyRef.current.position.set(p.x + fwd.x * 5, p.y + 4.5, p.z + fwd.z * 5);
    if (amberRef.current) amberRef.current.position.set(p.x + fwd.x * 5 - right.x * 8, p.y + 2.2, p.z + fwd.z * 5 - right.z * 8);
    if (cyanRef.current) cyanRef.current.position.set(p.x + fwd.x * 5 + right.x * 8, p.y + 2.2, p.z + fwd.z * 5 + right.z * 8);
  });

  return (
    <>
      <ambientLight intensity={0.45} color="#a8c6e8" />
      <hemisphereLight args={['#94c8f8', '#141e2e', 0.88]} />
      <directionalLight position={[30, 42, 24]} intensity={1.25} color="#dceeff" />
      <pointLight ref={keyRef} position={[0, 6.5, 16]} intensity={65} color="#dceeff" distance={48} decay={2} />
      <pointLight ref={amberRef} position={[-8, 4.0, 12]} intensity={18} color={AMBER} distance={26} decay={2} />
      <pointLight ref={cyanRef} position={[8, 4.0, 12]} intensity={20} color={CYAN} distance={26} decay={2} />
    </>
  );
}

function EnvIntensity() {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    scene.environmentIntensity = 0.9;
  }, [scene]);
  return null;
}

function FrameloopGate() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const t0 = performance.now();
    let last: boolean | null = null;
    const id = setInterval(() => {
      // Pause outer 3D world completely while fullscreen inside Projects Gallery (saves 50% GPU!)
      const inProjectsFullscreen = portalJourneyState.inProjectsHold && portalJourneyState.live.projects;
      const on = (portalJourneyState.active && !inProjectsFullscreen) || performance.now() - t0 < 4000;
      if (on !== last) {
        last = on;
        setFrameloop(on ? 'always' : 'never');
        if (on) invalidate();
      }
    }, 100);
    return () => clearInterval(id);
  }, [setFrameloop, invalidate]);
  return null;
}

/** Distance-based zone culling: renders only the active & adjacent Blender zones (cuts GPU draw calls by ~60%) */
function ZoneCuller({
  zones,
}: {
  zones: {
    lap: React.RefObject<THREE.Group | null>;
    vr: React.RefObject<THREE.Group | null>;
    exp: React.RefObject<THREE.Group | null>;
    git: React.RefObject<THREE.Group | null>;
    con: React.RefObject<THREE.Group | null>;
  };
}) {
  useFrame(() => {
    const bt = mapUtoBlenderT(THREE.MathUtils.clamp(portalJourneyState.journeyU, 0, 1));
    if (zones.lap.current) zones.lap.current.visible = bt < 0.36;
    if (zones.vr.current) zones.vr.current.visible = bt > 0.05 && bt < 0.62;
    if (zones.exp.current) zones.exp.current.visible = bt > 0.36 && bt < 0.80;
    if (zones.git.current) zones.git.current.visible = bt > 0.58 && bt < 0.94;
    if (zones.con.current) zones.con.current.visible = bt > 0.76;
  });
  return null;
}

function World() {
  const laptop = useRef<THREE.Group>(null);
  const headset = useRef<THREE.Group>(null);
  const zLap = useRef<THREE.Group>(null);
  const zVr = useRef<THREE.Group>(null);
  const zExp = useRef<THREE.Group>(null);
  const zGit = useRef<THREE.Group>(null);
  const zCon = useRef<THREE.Group>(null);
  return (
    <>
      <group ref={zLap}>
        <EnvZone url="/models/env/portfolio_laptop_environment.glb" />
        <Laptop groupRef={laptop} />
      </group>
      <group ref={zVr}>
        <EnvZone url="/models/env/portfolio_vr_environment.glb" />
        <Headset groupRef={headset} />
      </group>
      <group ref={zExp}>
        <EnvZone url="/models/env/portfolio_experience_environment.glb" />
      </group>
      <group ref={zGit}>
        <EnvZone url="/models/env/portfolio_github_environment.glb" />
      </group>
      <group ref={zCon}>
        <EnvZone url="/models/env/portfolio_contact_environment.glb" />
      </group>
      <ZoneCuller zones={{ lap: zLap, vr: zVr, exp: zExp, git: zGit, con: zCon }} />
      <JourneyRig headset={headset} />
      <ShadowBake />
    </>
  );
}

const IS_MOBILE_GPU =
  typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth <= 820);

export function PortalJourney3D() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      portalJourneyState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      portalJourneyState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="portal-3d-layer" aria-hidden="true">
      <Canvas
        shadows={!IS_MOBILE_GPU}
        style={{ pointerEvents: 'none' }}
        dpr={IS_MOBILE_GPU ? [1.25, 1.75] : [1, 1.5]}
        camera={{ fov: FOV_BASE, near: 0.05, far: 320, position: [0, 2, 24.5] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault(), false);
        }}
      >
        <color attach="background" args={['#080d16']} />
        <EnvIntensity />
        <FrameloopGate />
        <StudioLights />
        <Environment resolution={IS_MOBILE_GPU ? 64 : 256} frames={1}>
          <Lightformer form="rect" intensity={3.0} color="#d6eeff" position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[28, 12, 1]} />
          <Lightformer form="rect" intensity={1.3} color="#ff9a3c" position={[-18, 5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[20, 7, 1]} />
          <Lightformer form="rect" intensity={1.4} color="#18dcff" position={[18, 5, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[20, 7, 1]} />
          <Lightformer form="rect" intensity={1.6} color="#7eb4ee" position={[0, 6, 20]} rotation={[0, Math.PI, 0]} scale={[20, 6, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <World />
        </Suspense>
      </Canvas>
    </div>
  );
}
