import * as THREE from 'three';

/** Warm dark ink color for storybook cel-shaded outlines */
export const INK_COLOR = 0x261a1e;

let cachedToon3: THREE.DataTexture | null = null;
let cachedToon4: THREE.DataTexture | null = null;
let cachedOutlineMat: THREE.MeshBasicMaterial | null = null;

/**
 * Crisp 3-band stepped toon gradient map (shadow / mid / lit)
 */
export function getToonGradient3(): THREE.DataTexture {
  if (cachedToon3) return cachedToon3;
  const data = new Uint8Array([
    108, 108, 108, 255,
    182, 182, 182, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedToon3 = tex;
  return tex;
}

/**
 * Smooth-stepped 4-band toon gradient map for characters & hero props
 */
export function getToonGradient4(): THREE.DataTexture {
  if (cachedToon4) return cachedToon4;
  const data = new Uint8Array([
    98, 98, 98, 255,
    158, 158, 158, 255,
    218, 218, 218, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedToon4 = tex;
  return tex;
}

export function toonMat(
  color: number,
  options?: {
    map?: THREE.Texture;
    emissive?: number;
    emissiveIntensity?: number;
    transparent?: boolean;
    opacity?: number;
    side?: THREE.Side;
    bands?: 3 | 4;
  }
): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: options?.bands === 3 ? getToonGradient3() : getToonGradient4(),
    map: options?.map ?? null,
    emissive: options?.emissive ?? 0x000000,
    emissiveIntensity: options?.emissiveIntensity ?? 0,
    transparent: options?.transparent ?? false,
    opacity: options?.opacity ?? 1,
    side: options?.side ?? THREE.FrontSide,
  });
}

export function getOutlineMaterial(): THREE.MeshBasicMaterial {
  if (cachedOutlineMat) return cachedOutlineMat;
  cachedOutlineMat = new THREE.MeshBasicMaterial({
    color: INK_COLOR,
    side: THREE.BackSide,
  });
  return cachedOutlineMat;
}

/**
 * Adds a crisp inverted-hull ink outline child to a mesh.
 */
export function addOutline(
  mesh: THREE.Mesh,
  thickness = 1.07,
  color?: number
): THREE.Mesh {
  const mat = color
    ? new THREE.MeshBasicMaterial({ color, side: THREE.BackSide })
    : getOutlineMaterial();
  const outline = new THREE.Mesh(mesh.geometry, mat);
  outline.scale.setScalar(thickness);
  outline.castShadow = false;
  outline.receiveShadow = false;
  outline.userData.isOutline = true;
  mesh.add(outline);
  return outline;
}
