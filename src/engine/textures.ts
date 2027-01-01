import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

import { MapTheme } from '../maps';

/** Bright storybook grass / canyon / snow with painted tufts and subtle speckles */
export function createGrassTexture(theme?: MapTheme): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = theme?.groundBase ?? '#6ec94b';
  ctx.fillRect(0, 0, 512, 512);

  // Seamless wrapped painterly patches (zero tile seams on huge maps!)
  const patches = theme?.groundPatches ?? ['#7bd455', '#5db83f', '#66c246', '#85dc5c'];
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = patches[i % patches.length];
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    const r = 18 + (i % 5) * 10;
    for (const ox of [-512, 0, 512]) {
      for (const oy of [-512, 0, 512]) {
        if (x + ox + r < 0 || x + ox - r > 512 || y + oy + r < 0 || y + oy - r > 512) continue;
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy, r, r * 0.72, (i % 6) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Stylized grass / sand / snow tufts
  ctx.lineCap = 'round';
  for (let i = 0; i < 220; i++) {
    const x = (i * 131 + 19) % 512;
    const y = (i * 73 + 41) % 512;
    ctx.strokeStyle = i % 2 === 0 ? (theme?.bladeDark ?? '#4ca332') : (theme?.bladeLight ?? '#96e86b');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 9);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y - 8);
    ctx.stroke();
  }

  // Hand-drawn subtle storybook stepping cell outlines (Fat Princess grassy hex-patch vibe!)
  ctx.strokeStyle = 'rgba(38, 26, 30, 0.10)';
  ctx.lineWidth = 2.4;
  for (let gy = 0; gy < 512; gy += 64) {
    for (let gx = 0; gx < 512; gx += 64) {
      const off = (gy / 64) % 2 === 0 ? 0 : 32;
      ctx.beginPath();
      ctx.roundRect(gx + off + 4, gy + 4, 56, 56, 18);
      ctx.stroke();
    }
  }

  // Hand-inked colorful wildflowers (red, blue, yellow, white — Fat Princess style!)
  const flowers =
    theme?.id === 'frost'
      ? ['#ffffff', '#cceeff', '#e0fbfc']
      : theme?.id === 'canyon' || theme?.id === 'mars'
        ? ['#f5cb8c', '#c96f3a', '#ffe5b4']
        : ['#fff7d1', '#ffe169', '#ff595e', '#3a86ff', '#ffd6e0'];
  for (let i = 0; i < 42; i++) {
    const x = (i * 179 + 37) % 512;
    const y = (i * 211 + 83) % 512;
    const fc = flowers[i % flowers.length];
    ctx.fillStyle = fc;
    ctx.beginPath();
    ctx.arc(x, y, 4.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 23, 28, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  return finalizeTexture(c, 8, 5);
}

/** Warm castle cobblestone / masonry texture */
export function createStoneTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#a89f96';
  ctx.fillRect(0, 0, 256, 256);

  const brickColors = ['#c9c0b5', '#b8aea3', '#d4cbc0', '#aca196'];
  const rows = 8;
  const cols = 4;
  const h = 256 / rows;
  const w = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : w / 2;
    for (let col = -1; col <= cols; col++) {
      const bx = col * w + offset;
      const by = r * h;
      ctx.fillStyle = brickColors[(r * 3 + col + 8) % brickColors.length];
      ctx.beginPath();
      ctx.roundRect(bx + 3, by + 3, w - 6, h - 6, 7);
      ctx.fill();

      // Top highlight
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(bx + 8, by + 6, w - 16, 4);

      // Subtle outline
      ctx.strokeStyle = '#6c625b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx + 3, by + 3, w - 6, h - 6, 7);
      ctx.stroke();
    }
  }

  return finalizeTexture(c, 2, 2);
}

/** Warm hand-inked courtyard flagstone tiles (golden-cream storybook Fat Princess look!) */
export function createCobbleTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#8b7968';
  ctx.fillRect(0, 0, 256, 256);

  const tiles = ['#e8d7b7', '#dcc8a2', '#f0e2c6', '#d1bb94', '#e3cca4'];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const ox = (y % 2) * 16;
      ctx.fillStyle = tiles[(x * 5 + y * 3) % tiles.length];
      ctx.beginPath();
      ctx.roundRect(x * 32 + ox - 14, y * 32 + 2, 28, 28, 7);
      ctx.fill();
      // Warm sunlit top highlight bevel
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(x * 32 + ox - 10, y * 32 + 5, 20, 4);
      // Crisp dark storybook ink outline
      ctx.strokeStyle = '#473930';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }

  return finalizeTexture(c, 4, 4);
}

/** Chunky wooden plank texture for bridges, gates, ladders */
export function createWoodTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#9a6234';
  ctx.fillRect(0, 0, 256, 256);

  const planks = ['#b87943', '#a76a38', '#c4864f', '#9b6030'];
  const ph = 32;
  for (let r = 0; r < 8; r++) {
    ctx.fillStyle = planks[r % planks.length];
    ctx.fillRect(0, r * ph + 2, 256, ph - 4);
    ctx.strokeStyle = '#633b1c';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, r * ph + 2, 256, ph - 4);

    // Wood grain lines
    ctx.strokeStyle = 'rgba(70,38,14,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, r * ph + 12);
    ctx.bezierCurveTo(80, r * ph + 6, 170, r * ph + 20, 256, r * ph + 11);
    ctx.stroke();

    // Nail heads
    ctx.fillStyle = '#403430';
    ctx.beginPath();
    ctx.arc(14, r * ph + 16, 3.2, 0, Math.PI * 2);
    ctx.arc(242, r * ph + 16, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, 1, 1);
}

/** Bright stylized cartoon water / magma / ice river with white foam swirls */
export function createWaterTexture(theme?: MapTheme): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = theme?.waterBase ?? '#29b6f6';
  ctx.fillRect(0, 0, 256, 256);

  // Seamless wrapped ripples
  ctx.fillStyle = theme?.waterRipple ?? '#4fc3f7';
  for (let i = 0; i < 24; i++) {
    const x = (i * 53) % 256;
    const y = (i * 89) % 256;
    for (const ox of [-256, 0, 256]) {
      for (const oy of [-256, 0, 256]) {
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy, 24, 9, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Crisp cartoon white sparkles / wave crests
  ctx.strokeStyle = 'rgba(255,255,255,0.68)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = (i * 71 + 17) % 256;
    const y = (i * 43 + 11) % 256;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0.2, Math.PI * 0.78);
    ctx.stroke();
  }

  return finalizeTexture(c, 1, 6);
}
