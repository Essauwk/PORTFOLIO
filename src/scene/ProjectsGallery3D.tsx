import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { ProjectItem } from '../data/projects';
import { portalJourneyState } from './PortalJourney3D';

/* ==========================================================================
   3D PROJECTS GALLERY (PROJECTS_GALLERY_ENVIRONMENT.glb + PROJECT_DISPLAY_TEMPLATE.glb)
   --------------------------------------------------------------------------
   Dynamically extends the modular architectural corridor (repeating Bay_03 +
   Bay_04 in 19m units) to fit all N filtered projects (up to 68) at constant
   60fps, maps each project's real cover image & info plaque onto the 3D
   display stands, and flies a cinematic sweeping S-curve camera through them
   driven by scroll progress.
   ========================================================================== */

const BAY_PITCH = 9.5;
const FIRST_Z = -12.25;
const UNIT_LEN = 19.0;
const YAW_RAD = (32 * Math.PI) / 180;
const OFFSET_X = 5.0;

function attachMeshopt(loader: any) {
  loader.setMeshoptDecoder(MeshoptDecoder);
}

/* --------------------- cached image & info textures ---------------------- */
const texLoader = new THREE.TextureLoader();
const imageTexCache = new Map<string, THREE.Texture>();
const infoTexCache = new Map<string, THREE.CanvasTexture>();

function getProjectImageTexture(url: string): THREE.Texture {
  const cached = imageTexCache.get(url);
  if (cached) return cached;
  const tex = texLoader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 4;
  imageTexCache.set(url, tex);
  return tex;
}

function getProjectInfoTexture(proj: ProjectItem, index: number, total: number): THREE.CanvasTexture {
  const key = `${proj.id}_${index}_${total}`;
  const cached = infoTexCache.get(key);
  if (cached) return cached;

  const W = 1024;
  const H = 208;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Dark brushed architectural plaque background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#07101f');
  bg.addColorStop(0.55, '#0a1628');
  bg.addColorStop(1, '#07101d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top cyan/amber hairline
  const line = ctx.createLinearGradient(0, 0, W, 0);
  line.addColorStop(0, '#ff9233');
  line.addColorStop(0.4, '#18dcff');
  line.addColorStop(1, 'rgba(24,220,255,0.15)');
  ctx.fillStyle = line;
  ctx.fillRect(0, 0, W, 4);

  // Index counter badge (top-right)
  const numStr = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  ctx.font = '700 26px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#18dcff';
  ctx.textAlign = 'right';
  ctx.fillText(numStr, W - 40, 56);

  // Engine / Category pill (top-left)
  ctx.textAlign = 'left';
  const tagText = `${proj.engine}  •  ${proj.cardSubtitle}`.toUpperCase();
  ctx.font = '700 20px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#ff9d42';
  ctx.fillText(tagText, 40, 48);

  // Project Title
  ctx.font = '800 44px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  const titleText = proj.title.length > 34 ? proj.title.slice(0, 32) + '…' : proj.title;
  ctx.fillText(titleText, 40, 108);

  // Short Description (bottom zone)
  ctx.font = '500 24px Inter, system-ui, sans-serif';
  ctx.fillStyle = 'rgba(205, 226, 246, 0.85)';
  const desc = proj.description.length > 78 ? proj.description.slice(0, 76) + '…' : proj.description;
  ctx.fillText(desc, 40, 164);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  infoTexCache.set(key, tex);
  return tex;
}

/* --------------------- material tuning (match Blender 1:1) --------------- */
function enhanceGalleryMaterials(root: THREE.Object3D) {
  root.traverse((o: any) => {
    if (!o.isMesh) return;
    o.castShadow = false;
    o.receiveShadow = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m: any) => {
      if (!m) return;
      const n = m.name || '';
      if (n === 'M_Baked_Unlit') {
        m.toneMapped = false;
        m.fog = false;
        m.color.setRGB(1.42, 1.45, 1.48);
        m.needsUpdate = true;
      } else if (n === 'M_Void_Black') {
        m.toneMapped = false;
        m.fog = false;
      } else if (
        n.startsWith('M_Ring_') ||
        n.startsWith('M_Star_') ||
        n.startsWith('M_Linear_') ||
        n === 'M_Spot_Lens' ||
        n === 'M_Trail_Dot' ||
        n.startsWith('M_Neon_') ||
        n.startsWith('M_LED_') ||
        n === 'M_Glass_Backlight' ||
        n === 'M_Project_Light_Cyan' ||
        n === 'M_Project_Light_Amber'
      ) {
        m.toneMapped = false;
        m.fog = false;
        if (typeof m.emissiveIntensity === 'number') {
          m.emissiveIntensity = Math.max(m.emissiveIntensity, 1.25);
        }
      } else if (n === 'M_Glass_Smoked') {
        m.fog = false;
        m.envMapIntensity = 1.25;
      }
    });
  });
}

/* --------------------- extendable corridor shell ------------------------- */
function ExtendableCorridor({ total, centerPair }: { total: number; centerPair: number }) {
  const gltf = useGLTF('/models/gallery/PROJECTS_GALLERY_ENVIRONMENT.glb', true, true, attachMeshopt);

  const extraPairs = Math.ceil(Math.max(0, total - 6) / 2);
  const extraLen = extraPairs * UNIT_LEN;

  // Prepare base corridor (Entry, Lobby, Bay_01..04, and shifted Bay_05..06 + Exit) + reusable Bay_03+04 unit
  const { baseGroup, repeatUnit } = useMemo(() => {
    const base = gltf.scene.clone(true);
    enhanceGalleryMaterials(base);

    const unit = new THREE.Group();
    const toShift: THREE.Object3D[] = [];
    base.children.forEach((child) => {
      const name = child.name || '';
      if (name.startsWith('GAL_Bay_03_') || name.startsWith('GAL_Bay_04_')) {
        unit.add(child.clone(true));
      }
      if (
        name.startsWith('GAL_Bay_05_') ||
        name.startsWith('GAL_Bay_06_') ||
        name.startsWith('GAL_Exit_') ||
        name.startsWith('GAL_ExitPassage_') ||
        name === 'GALLERY_EXIT' ||
        name === 'GAL_Decor_Niche_P05' ||
        name === 'GAL_Decor_Niche_P06'
      ) {
        toShift.push(child);
      }
    });
    toShift.forEach((obj) => {
      obj.position.z -= extraLen;
    });
    return { baseGroup: base, repeatUnit: unit };
  }, [gltf.scene, extraLen]);

  // Window only the 4 nearest repeating pairs (76m span) around the camera for locked 60fps even with 68 projects!
  const visiblePairs = useMemo(() => {
    if (extraPairs <= 0) return [];
    const out: number[] = [];
    const minP = Math.max(1, centerPair - 1);
    const maxP = Math.min(extraPairs, centerPair + 2);
    for (let p = minP; p <= maxP; p++) out.push(p);
    return out;
  }, [extraPairs, centerPair]);

  const pairClones = useMemo(() => {
    return visiblePairs.map((pairIdx) => {
      const c = repeatUnit.clone(true);
      c.position.z = -pairIdx * UNIT_LEN;
      return { pairIdx, obj: c };
    });
  }, [repeatUnit, visiblePairs]);

  return (
    <group>
      <primitive object={baseGroup} />
      {pairClones.map(({ pairIdx, obj }) => (
        <primitive key={pairIdx} object={obj} />
      ))}
    </group>
  );
}

/* --------------------- single 3D project display stand ------------------- */
function ProjectDisplayStand({
  proj,
  index,
  total,
  onSelect,
}: {
  proj: ProjectItem;
  index: number;
  total: number;
  onSelect: (p: ProjectItem) => void;
}) {
  const gltf = useGLTF('/models/gallery/PROJECT_DISPLAY_TEMPLATE.glb', true, true, attachMeshopt);
  const side = index % 2 === 0 ? -1 : 1; // even -> LEFT (-5), odd -> RIGHT (+5)
  const posZ = FIRST_Z - BAY_PITCH * index;
  const rotY = side === -1 ? YAW_RAD : -YAW_RAD;

  const root = useMemo(() => {
    const clone = gltf.scene.clone(true);
    enhanceGalleryMaterials(clone);
    const imgTex = getProjectImageTexture(proj.image);
    const infoTex = getProjectInfoTexture(proj, index, total);

    clone.traverse((o: any) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const next = mats.map((m: any) => {
        if (!m) return m;
        if (m.name === 'M_Project_Screen_Image') {
          return new THREE.MeshBasicMaterial({
            name: 'M_Project_Screen_Image_Live',
            map: imgTex,
            toneMapped: false,
            fog: false,
          });
        }
        if (m.name === 'M_Project_Info_Panel') {
          return new THREE.MeshBasicMaterial({
            name: 'M_Project_Info_Panel_Live',
            map: infoTex,
            toneMapped: false,
            fog: false,
          });
        }
        return m;
      });
      o.material = Array.isArray(o.material) ? next : next[0];
    });
    return clone;
  }, [gltf.scene, proj, index, total]);

  return (
    <group
      position={[side * OFFSET_X, 0, posZ]}
      rotation={[0, rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(proj);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      <primitive object={root} />
    </group>
  );
}

/* --------------------- rock-steady center-rail dolly camera -------------- */
function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function GalleryCameraRig({
  total,
  manualCursor,
  onActiveChange,
  onPairChange,
}: {
  total: number;
  manualCursor: React.MutableRefObject<{ override: number | null; lastScrollP: number }>;
  onActiveChange: (idx: number, normP: number) => void;
  onPairChange: (pair: number) => void;
}) {
  const { camera } = useThree();
  const smoothP = useRef(0);
  const curPos = useRef(new THREE.Vector3(0, 1.65, -0.8));
  const curLook = useRef(new THREE.Vector3(0, 2.3, -30));
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const ready = useRef(false);
  const lastIdx = useRef(-1);
  const lastPair = useRef(-1);

  const extraLen = Math.ceil(Math.max(0, total - 6) / 2) * UNIT_LEN;
  const exitZ = -70.0 - extraLen;

  useFrame((_state, dt) => {
    const stepDt = Math.min(dt, 0.05);
    const rawP = THREE.MathUtils.clamp(portalJourneyState.projectsProgress, 0, 1);

    // If the user scrolled manually, clear arrow-click override
    if (Math.abs(rawP - manualCursor.current.lastScrollP) > 0.0025) {
      manualCursor.current.lastScrollP = rawP;
      manualCursor.current.override = null;
    }

    const desiredP =
      manualCursor.current.override !== null && total > 1
        ? 0.04 + (manualCursor.current.override / (total - 1)) * 0.9
        : rawP;

    // Clean, responsive inertia smoothing along the straight rail
    if (!ready.current) {
      smoothP.current = desiredP;
    } else {
      smoothP.current += (desiredP - smoothP.current) * (1 - Math.exp(-7.5 * stepDt));
    }
    const p = smoothP.current;

    // Finish walking through all N projects by p=0.84, glide into exit doorway [0.84..0.91],
    // then hold comfortably in the exit doorway [0.91..1.0] so "EXPLORE ALL PROJECTS" stays centered & clickable!
    const normP = THREE.MathUtils.clamp((p - 0.04) / 0.8, 0, 1);
    const floatIdx = normP * Math.max(0, total - 1);
    const activeIdx = Math.min(total - 1, Math.max(0, Math.round(floatIdx)));

    const cam = camera as THREE.PerspectiveCamera;
    const isPortrait = cam.aspect < 1;

    // Straight center-rail dolly: ZERO side-to-side X sway, ZERO vertical bobbing, ZERO roll
    // On portrait mobile ONLY, pull the camera comfortably back & widen FOV so the corridor feels spacious
    const STAND_OFF = isPortrait ? 8.8 : 4.85;
    const EYE_Y = isPortrait ? 2.05 : 1.65;

    if (p < 0.04) {
      const e = smoothstep01(p / 0.04);
      targetPos.current.set(0, EYE_Y, THREE.MathUtils.lerp(-0.8, FIRST_Z + STAND_OFF, e));
      targetLook.current.set(
        THREE.MathUtils.lerp(0, -4.85, e),
        THREE.MathUtils.lerp(2.3, 2.55, e),
        THREE.MathUtils.lerp(-32, FIRST_Z - 0.35, e)
      );
    } else if (p > 0.84) {
      const e = smoothstep01((p - 0.84) / 0.07);
      const lastK = Math.max(0, total - 1);
      const lastSide = lastK % 2 === 0 ? -1 : 1;
      const lastZ = FIRST_Z - BAY_PITCH * lastK;
      targetPos.current.set(0, EYE_Y, THREE.MathUtils.lerp(lastZ + STAND_OFF, exitZ, e));
      targetLook.current.set(
        THREE.MathUtils.lerp(lastSide * 4.85, 0, e),
        THREE.MathUtils.lerp(2.55, 2.1, e),
        THREE.MathUtils.lerp(lastZ - 0.35, exitZ - 16, e)
      );
    } else {
      const k0 = Math.floor(floatIdx);
      const k1 = Math.min(total - 1, k0 + 1);
      const frac = floatIdx - k0;
      const pan = smoothstep01(frac);

      const s0 = k0 % 2 === 0 ? -1 : 1;
      const s1 = k1 % 2 === 0 ? -1 : 1;
      const z0 = FIRST_Z - BAY_PITCH * k0;
      const z1 = FIRST_Z - BAY_PITCH * k1;

      // Steady forward travel strictly along Z (no swaying), smooth gaze pan between displays
      const camZ = THREE.MathUtils.lerp(z0 + STAND_OFF, z1 + STAND_OFF, frac);
      const lookX = THREE.MathUtils.lerp(s0 * 4.85, s1 * 4.85, pan);
      const lookZ = THREE.MathUtils.lerp(z0 - 0.35, z1 - 0.35, pan);

      targetPos.current.set(0, EYE_Y, camZ);
      targetLook.current.set(lookX, 2.55, lookZ);
    }

    if (!ready.current) {
      curPos.current.copy(targetPos.current);
      curLook.current.copy(targetLook.current);
      ready.current = true;
    } else {
      const kPos = 1 - Math.exp(-8.5 * stepDt);
      const kLook = 1 - Math.exp(-7.0 * stepDt);
      curPos.current.lerp(targetPos.current, kPos);
      curLook.current.lerp(targetLook.current, kLook);
    }

    cam.position.copy(curPos.current);
    cam.lookAt(curLook.current);
    // Keep horizon strictly level (zero roll); Desktop stays locked at 44deg, portrait mobile widens cleanly
    const targetFov = isPortrait
      ? Math.min(76, 44 / Math.pow(Math.max(cam.aspect, 0.40), 0.60))
      : 44;
    if (Math.abs(cam.fov - targetFov) > 0.01) {
      cam.fov = targetFov;
      cam.updateProjectionMatrix();
    }

    if (activeIdx !== lastIdx.current) {
      lastIdx.current = activeIdx;
      onActiveChange(activeIdx, normP);
    }

    const pair = Math.max(1, Math.floor(Math.max(0, -curPos.current.z - 26.5) / UNIT_LEN));
    if (pair !== lastPair.current) {
      lastPair.current = pair;
      onPairChange(pair);
    }
  });

  return null;
}

/** Forces WebGL buffer to always match full viewport size (prevents iOS Safari matrix3d 35x75px blurry canvas bug!) */
function GalleryResizer() {
  const { gl, camera, size } = useThree();
  useEffect(() => {
    const sync = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w > 0 && h > 0 && (Math.abs(size.width - w) > 8 || Math.abs(size.height - h) > 8)) {
        gl.setSize(w, h, false);
        const cam = camera as THREE.PerspectiveCamera;
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      }
    };
    sync();
    const id = setInterval(sync, 250);
    window.addEventListener('resize', sync);
    return () => {
      clearInterval(id);
      window.removeEventListener('resize', sync);
    };
  }, [gl, camera, size.width, size.height]);
  return null;
}

/** Pauses WebGL loop when Projects Gallery is not active & preloads gallery GLBs once Hero exits */
function GalleryFrameloopGate() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let last: boolean | null = null;
    let preloaded = false;
    const id = setInterval(() => {
      if (!preloaded && portalJourneyState.active) {
        preloaded = true;
        useGLTF.preload('/models/gallery/PROJECTS_GALLERY_ENVIRONMENT.glb', true, true, attachMeshopt);
        useGLTF.preload('/models/gallery/PROJECT_DISPLAY_TEMPLATE.glb', true, true, attachMeshopt);
      }
      // Pause 3D Gallery completely while Project Detail / Archive modal is open so video decoding gets 100% GPU!
      const on =
        !portalJourneyState.modalOpen &&
        (portalJourneyState.inProjectsHold || portalJourneyState.live.projects);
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

function GalleryWorld({
  projects,
  activeIdx,
  manualCursor,
  onActiveChange,
  onSelectProject,
}: {
  projects: ProjectItem[];
  activeIdx: number;
  manualCursor: React.MutableRefObject<{ override: number | null; lastScrollP: number }>;
  onActiveChange: (idx: number, normP: number) => void;
  onSelectProject: (p: ProjectItem) => void;
}) {
  const [centerPair, setCenterPair] = useState(1);
  const total = projects.length;

  // Window visible 3D display stands around the active project for locked 60fps
  const visibleDisplays = useMemo(() => {
    const back = IS_MOBILE_GALLERY ? 1 : 2;
    const ahead = IS_MOBILE_GALLERY ? 3 : 4;
    const start = Math.max(0, activeIdx - back);
    const end = Math.min(total - 1, activeIdx + ahead);
    const list: { proj: ProjectItem; index: number }[] = [];
    for (let i = start; i <= end; i++) list.push({ proj: projects[i], index: i });
    return list;
  }, [projects, activeIdx, total]);

  return (
    <>
      <ExtendableCorridor total={total} centerPair={centerPair} />
      {visibleDisplays.map(({ proj, index }) => (
        <ProjectDisplayStand
          key={`${proj.id}_${index}`}
          proj={proj}
          index={index}
          total={total}
          onSelect={onSelectProject}
        />
      ))}
      <GalleryCameraRig
        total={total}
        manualCursor={manualCursor}
        onActiveChange={onActiveChange}
        onPairChange={setCenterPair}
      />
    </>
  );
}

const IS_MOBILE_GALLERY =
  typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth <= 820);

export function ProjectsGallery3D({
  projects,
  activeIndex,
  manualCursor,
  onActiveChange,
  onSelectProject,
}: {
  projects: ProjectItem[];
  activeIndex: number;
  manualCursor: React.MutableRefObject<{ override: number | null; lastScrollP: number }>;
  onActiveChange: (idx: number, normP: number) => void;
  onSelectProject: (p: ProjectItem) => void;
}) {
  // On mobile/iOS Safari, mount the 2nd WebGL context ONLY while inside Projects to prevent dual-context OOM crashes
  const [mountCanvas, setMountCanvas] = useState(!IS_MOBILE_GALLERY);

  useEffect(() => {
    if (!IS_MOBILE_GALLERY) return;
    let last = false;
    const id = setInterval(() => {
      // Mount on mobile ONLY when aligned fullscreen (transform: none) so iOS Safari initializes full-res Retina buffer!
      const need = portalJourneyState.inProjectsHold || portalJourneyState.live.projects;
      if (need !== last) {
        last = need;
        setMountCanvas(need);
      }
    }, 100);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="proj-gallery-3d">
      {mountCanvas && (
        <Canvas
          frameloop="never"
          dpr={IS_MOBILE_GALLERY ? [1.25, 1.65] : [1, 1.35]}
          camera={{ fov: 44, near: 0.1, far: 180, position: [0, 1.75, -0.8] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
          onCreated={({ gl, camera }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault(), false);
            const w = window.innerWidth;
            const h = window.innerHeight;
            if (w > 0 && h > 0) {
              gl.setSize(w, h, false);
              const cam = camera as THREE.PerspectiveCamera;
              cam.aspect = w / h;
              cam.updateProjectionMatrix();
            }
          }}
        >
          <color attach="background" args={['#080d16']} />
          <ambientLight intensity={0.55} color="#b4d2f0" />
          <hemisphereLight args={['#a4d2ff', '#121b2b', 0.85]} />
          <Environment resolution={64} frames={1}>
            <Lightformer form="rect" intensity={2.2} color="#d6eeff" position={[0, 12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[20, 10, 1]} />
            <Lightformer form="rect" intensity={1.4} color="#ff9233" position={[-12, 4, 0]} rotation={[0, Math.PI / 2, 0]} scale={[14, 5, 1]} />
            <Lightformer form="rect" intensity={1.6} color="#18dcff" position={[12, 4, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[14, 5, 1]} />
          </Environment>
          <GalleryResizer />
          <GalleryFrameloopGate />
          <Suspense fallback={null}>
            <GalleryWorld
              projects={projects}
              activeIdx={activeIndex}
              manualCursor={manualCursor}
              onActiveChange={onActiveChange}
              onSelectProject={onSelectProject}
            />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
