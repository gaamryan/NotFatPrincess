import * as THREE from 'three';

export type FaceEmotion =
  | 'neutral'
  | 'happy'
  | 'angry'
  | 'hurt'
  | 'scared'
  | 'eating'
  | 'ko'
  | 'smug';

const faceCache = new Map<string, THREE.CanvasTexture>();

function drawFace(emotion: FaceEmotion, skinHex = '#ffd7b5'): THREE.CanvasTexture {
  const key = `${emotion}:${skinHex}`;
  const existing = faceCache.get(key);
  if (existing) return existing;

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Clean skin background
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, size, size);

  const ink = '#24171c';
  const cx = size / 2;
  const eyeY = 122;
  const eyeDX = 48;

  // Rosy chibi cheeks
  ctx.fillStyle = emotion === 'eating' ? 'rgba(255, 105, 140, 0.72)' : 'rgba(255, 138, 160, 0.56)';
  ctx.beginPath();
  ctx.ellipse(cx - 72, 152, emotion === 'eating' ? 24 : 18, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 72, 152, emotion === 'eating' ? 24 : 18, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Eyes by emotion — EXTRA BOLD & large for crisp overhead isometric readability!
  const eyeY2 = 114;
  const eyeDX2 = 52;
  if (emotion === 'neutral' || emotion === 'smug') {
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDX2;
      if (emotion === 'smug' && s === 1) {
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(ex, eyeY2 + 8, 22, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(ex, eyeY2, 22, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 7, eyeY2 - 10, 10, 0, Math.PI * 2);
        ctx.arc(ex + 7, eyeY2 + 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ink;
      }
    }
  } else if (emotion === 'happy' || emotion === 'eating') {
    ctx.lineWidth = 15;
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDX2;
      ctx.beginPath();
      ctx.arc(ex, eyeY2 + 14, 24, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  } else if (emotion === 'angry') {
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDX2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY2 + 5, 20, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 5, eyeY2 - 3, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ink;

      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(ex - s * 28, eyeY2 - 14);
      ctx.lineTo(ex + s * 26, eyeY2 - 36);
      ctx.stroke();
    }
  } else if (emotion === 'hurt') {
    ctx.lineWidth = 15;
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDX2;
      ctx.beginPath();
      ctx.moveTo(ex - s * 22, eyeY2 - 18);
      ctx.lineTo(ex + s * 20, eyeY2 + 2);
      ctx.lineTo(ex - s * 22, eyeY2 + 20);
      ctx.stroke();
    }
  } else if (emotion === 'scared') {
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDX2;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, eyeY2, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(ex, eyeY2 + 3, 10.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx + 96, 60);
    ctx.quadraticCurveTo(cx + 116, 98, cx + 96, 108);
    ctx.quadraticCurveTo(cx + 76, 98, cx + 96, 60);
    ctx.fill();
  } else if (emotion === 'ko') {
    ctx.lineWidth = 15;
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDX2;
      ctx.beginPath();
      ctx.moveTo(ex - 21, eyeY2 - 21);
      ctx.lineTo(ex + 21, eyeY2 + 21);
      ctx.moveTo(ex + 21, eyeY2 - 21);
      ctx.lineTo(ex - 21, eyeY2 + 21);
      ctx.stroke();
    }
  }

  // Mouths by emotion!
  const mouthY = 172;
  ctx.lineWidth = 8.5;
  if (emotion === 'neutral') {
    ctx.beginPath();
    ctx.arc(cx, mouthY - 6, 16, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (emotion === 'happy') {
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(cx, mouthY - 4, 22, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (emotion === 'angry') {
    // Open battle-cry grin
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(cx - 26, mouthY - 10, 52, 22, 8);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 24, mouthY + 1);
    ctx.lineTo(cx + 24, mouthY + 1);
    ctx.stroke();
  } else if (emotion === 'hurt') {
    // Wobbly ouch mouth
    ctx.beginPath();
    ctx.moveTo(cx - 22, mouthY + 6);
    ctx.quadraticCurveTo(cx - 10, mouthY - 8, cx, mouthY + 6);
    ctx.quadraticCurveTo(cx + 10, mouthY - 8, cx + 22, mouthY + 6);
    ctx.stroke();
  } else if (emotion === 'scared') {
    // Little shocked 'O' mouth
    ctx.fillStyle = '#9d1b28';
    ctx.beginPath();
    ctx.ellipse(cx, mouthY + 4, 15, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (emotion === 'eating') {
    // Happy chomping mouth with cute pink tongue
    ctx.fillStyle = '#ff6b8b';
    ctx.beginPath();
    ctx.arc(cx, mouthY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (emotion === 'ko') {
    // Dizzy tongue sticking out
    ctx.beginPath();
    ctx.moveTo(cx - 20, mouthY);
    ctx.lineTo(cx + 20, mouthY);
    ctx.stroke();
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath();
    ctx.arc(cx + 8, mouthY + 10, 10, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  } else if (emotion === 'smug') {
    ctx.beginPath();
    ctx.moveTo(cx - 18, mouthY + 2);
    ctx.quadraticCurveTo(cx + 2, mouthY + 14, cx + 22, mouthY - 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  faceCache.set(key, tex);
  return tex;
}

export function getFaceTexture(emotion: FaceEmotion, isPrincess = false): THREE.CanvasTexture {
  return drawFace(emotion, isPrincess ? '#ffe0c2' : '#ffd7b5');
}

export const EMOTION_EMOJI: Record<FaceEmotion, string> = {
  neutral: '😊',
  happy: '😄',
  angry: '😠',
  hurt: '😣',
  scared: '😱',
  eating: '😋',
  ko: '😵',
  smug: '😏',
};
