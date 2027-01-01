import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

/**
 * Custom GLB model loader & exporter pipeline.
 * Attempts to load optional user-supplied/Blender-exported `.glb` assets from `/models/*.glb`
 * and falls back gracefully to our procedural cel-shaded rigs when absent.
 * Also provides `exportObjectToGLB()` so any procedural mesh can be downloaded as a `.glb`
 * for further sculpting in Blender!
 */
const loader = new GLTFLoader();
const glbCache = new Map<string, THREE.Group>();

export const HIGGSFIELD_GLB_ASSETS = {
  cake: '/models/cake.glb',
  throne: '/models/throne.glb',
  boar: '/models/boar.glb',
  catapult: '/models/catapult.glb',
  outpostTower: '/models/outpost-tower.glb',
  chibiPine: '/models/chibi-pine.glb',
} as const;

export async function preloadGameGLBs(): Promise<void> {
  await Promise.allSettled(
    Object.values(HIGGSFIELD_GLB_ASSETS).map((p) => loadOptionalGLB(p))
  );
}

export async function loadOptionalGLB(
  path: string
): Promise<THREE.Group | null> {
  if (glbCache.has(path)) {
    return glbCache.get(path)!.clone(true);
  }
  try {
    const resp = await fetch(path, { method: 'HEAD' });
    if (!resp.ok) return null;
    const gltf = await loader.loadAsync(path);
    const root = gltf.scene;
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    glbCache.set(path, root);
    return root.clone(true);
  } catch {
    return null;
  }
}

/**
 * Exports any Three.js Object3D to a downloadable `.glb` file (great for importing into Blender!).
 */
export function exportObjectToGLB(obj: THREE.Object3D, filename = 'royal-cake-model.glb'): void {
  const exporter = new GLTFExporter();
  exporter.parse(
    obj,
    (result) => {
      if (result instanceof ArrayBuffer) {
        const blob = new Blob([result], { type: 'model/gltf-binary' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    },
    (err) => {
      console.warn('GLB export failed:', err);
    },
    { binary: true }
  );
}
