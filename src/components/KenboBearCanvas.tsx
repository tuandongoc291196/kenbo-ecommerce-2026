'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface BearPalette {
  name: string;
  fur: string;
  furDark: string;
  belly: string;
  earInner: string;
  scarf: string;
  cheek: string;
  outline: string;
  bg: string;
}

export const BEAR_PALETTES: Record<string, BearPalette> = {
  cacao: {
    name: 'Gấu Ca Cao',
    fur: '#B87E4E',
    furDark: '#8C5930',
    belly: '#FCE8C8',
    earInner: '#F6CCA0',
    scarf: '#D95D39',
    cheek: '#F59B82',
    outline: '#43301D',
    bg: '#FFF3DC'
  },
  honey: {
    name: 'Gấu Mật',
    fur: '#E6A83E',
    furDark: '#BE7F1C',
    belly: '#FFF4D2',
    earInner: '#FFE099',
    scarf: '#647646',
    cheek: '#F48E72',
    outline: '#43301D',
    bg: '#FFF6D6'
  },
  snow: {
    name: 'Gấu Tuyết',
    fur: '#F3F7FB',
    furDark: '#C8D8E8',
    belly: '#FFFFFF',
    earInner: '#FFD6DC',
    scarf: '#3D84B8',
    cheek: '#FFA6B8',
    outline: '#425B76',
    bg: '#EAF5FC'
  },
  cloud: {
    name: 'Gấu Mây',
    fur: '#94B07A',
    furDark: '#6A8354',
    belly: '#F5F9EB',
    earInner: '#E2EFC9',
    scarf: '#E69F35',
    cheek: '#F5A58E',
    outline: '#364728',
    bg: '#EDF5DF'
  }
};

export interface BearPose {
  leftArm?: number;
  rightArm?: number;
  leftLeg?: number;
  rightLeg?: number;
  bodyTilt?: number;
  headTilt?: number;
  squat?: number;
  facing?: 1 | -1;
  mood?: 'happy' | 'excited' | 'focus' | 'oops';
  blink?: boolean;
  hasCape?: boolean;
  scarfWave?: number;
}

export function drawCuteBear(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  skinKey: string,
  pose: BearPose = {}
) {
  const pal = BEAR_PALETTES[skinKey] || BEAR_PALETTES.cacao;
  const {
    leftArm = -0.35,
    rightArm = 0.35,
    leftLeg = -0.08,
    rightLeg = 0.08,
    bodyTilt = 0,
    headTilt = 0,
    squat = 0,
    facing = 1,
    mood = 'happy',
    blink = false,
    hasCape = false,
    scarfWave = 0
  } = pose;

  c.save();
  c.translate(x, y);
  c.scale(facing * scale, scale);
  c.rotate(bodyTilt);
  const sy = 1 - squat * 0.14;
  const sx = 1 + squat * 0.08;
  c.scale(sx, sy);

  c.lineJoin = 'round';
  c.lineCap = 'round';

  if (hasCape) {
    c.save();
    c.fillStyle = '#E04F33';
    c.strokeStyle = pal.outline;
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-12, -14);
    c.quadraticCurveTo(-28 - scarfWave * 6, 8, -22 - scarfWave * 8, 28);
    c.quadraticCurveTo(0, 32, 22, 25);
    c.lineTo(12, -14);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }

  function drawLimb(ox: number, oy: number, angle: number, len: number, r: number, isLeg: boolean) {
    c.save();
    c.translate(ox, oy);
    c.rotate(angle);
    c.fillStyle = pal.fur;
    c.strokeStyle = pal.outline;
    c.lineWidth = 2.4;
    c.beginPath();
    c.roundRect(-r, 0, r * 2, len, r);
    c.fill();
    c.stroke();

    c.fillStyle = pal.belly;
    c.beginPath();
    c.ellipse(0, len - r * 0.62, r * 0.65, r * (isLeg ? 0.52 : 0.48), 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  drawLimb(-10, 12, leftLeg, 24, 7.2, true);
  drawLimb(10, 12, rightLeg, 24, 7.2, true);
  drawLimb(-16, -9, leftArm, 22, 6.2, false);

  c.fillStyle = pal.fur;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2.6;
  c.beginPath();
  c.ellipse(0, 2, 18.5, 20, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  c.fillStyle = pal.belly;
  c.beginPath();
  c.ellipse(1.5, 4, 11.5, 13, 0, 0, Math.PI * 2);
  c.fill();

  drawLimb(16, -9, rightArm, 22, 6.2, false);

  c.save();
  c.fillStyle = pal.scarf;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2.1;
  c.beginPath();
  c.moveTo(-8, -13);
  c.quadraticCurveTo(-18 - scarfWave * 5, -7, -20 - scarfWave * 7, -1);
  c.quadraticCurveTo(-13, 1, -6, -9);
  c.closePath();
  c.fill();
  c.stroke();
  c.beginPath();
  c.roundRect(-14, -17, 28, 7.5, 4);
  c.fill();
  c.stroke();
  c.restore();

  c.save();
  c.translate(0, -29);
  c.rotate(headTilt);

  [-15, 15].forEach((ex) => {
    c.fillStyle = pal.fur;
    c.strokeStyle = pal.outline;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(ex, -15, 8.2, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    c.fillStyle = pal.earInner;
    c.beginPath();
    c.arc(ex, -15, 4.4, 0, Math.PI * 2);
    c.fill();
  });

  c.fillStyle = pal.fur;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2.6;
  c.beginPath();
  c.ellipse(0, 0, 21.5, 19.5, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  c.fillStyle = pal.cheek;
  c.globalAlpha = 0.55;
  c.beginPath();
  c.ellipse(-12.5, 4, 4.4, 2.7, 0, 0, Math.PI * 2);
  c.ellipse(12.5, 4, 4.4, 2.7, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;

  c.fillStyle = pal.belly;
  c.beginPath();
  c.ellipse(0, 5.5, 9.2, 6.8, 0, 0, Math.PI * 2);
  c.fill();

  const eyeX = 8.2;
  const eyeY = -2.2;
  if (blink || mood === 'oops') {
    c.strokeStyle = pal.outline;
    c.lineWidth = 2.3;
    [-eyeX, eyeX].forEach((ex, idx) => {
      c.beginPath();
      if (mood === 'oops') {
        if (idx === 0) {
          c.moveTo(ex - 3, eyeY - 2);
          c.lineTo(ex + 2, eyeY);
          c.lineTo(ex - 3, eyeY + 2);
        } else {
          c.moveTo(ex + 3, eyeY - 2);
          c.lineTo(ex - 2, eyeY);
          c.lineTo(ex + 3, eyeY + 2);
        }
      } else {
        c.arc(ex, eyeY + 1, 3.2, Math.PI, 0);
      }
      c.stroke();
    });
  } else {
    [-eyeX, eyeX].forEach((ex) => {
      c.fillStyle = pal.outline;
      c.beginPath();
      c.arc(ex, eyeY, 3.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(ex - 1, eyeY - 1.1, 1.15, 0, Math.PI * 2);
      c.fill();
    });
  }

  c.fillStyle = pal.outline;
  c.beginPath();
  c.ellipse(0, 3.2, 3.6, 2.5, 0, 0, Math.PI * 2);
  c.fill();

  c.strokeStyle = pal.outline;
  c.lineWidth = 2;
  if (mood === 'excited') {
    c.fillStyle = '#E06458';
    c.beginPath();
    c.arc(0, 6.4, 4.4, 0, Math.PI);
    c.closePath();
    c.fill();
    c.stroke();
  } else if (mood === 'oops') {
    c.beginPath();
    c.arc(0, 8.2, 2.4, 0, Math.PI * 2);
    c.stroke();
  } else if (mood === 'focus') {
    c.beginPath();
    c.moveTo(-3.5, 7.6);
    c.quadraticCurveTo(0, 9.2, 3.5, 7.6);
    c.stroke();
  } else {
    c.beginPath();
    c.moveTo(0, 5.5);
    c.lineTo(0, 7.2);
    c.moveTo(-3.6, 7.2);
    c.quadraticCurveTo(-1.8, 9.5, 0, 7.2);
    c.quadraticCurveTo(1.8, 9.5, 3.6, 7.2);
    c.stroke();
  }

  c.restore();
  c.restore();
}

/**
 * True horizontal 3/4 side-profile bear crawling on hands and knees along the floor.
 * Anchor y is floorY (paws and knees touch y = 0).
 */
export function drawCrawlingBear(
  c: CanvasRenderingContext2D,
  x: number,
  floorY: number,
  scale: number,
  skinKey: string,
  phase: number,
  options: { hasCape?: boolean; blink?: boolean; facing?: 1 | -1 } = {}
) {
  const pal = BEAR_PALETTES[skinKey] || BEAR_PALETTES.cacao;
  const { hasCape = false, blink = false, facing = 1 } = options;
  const stepA = Math.sin(phase);
  const stepB = Math.sin(phase + Math.PI);

  c.save();
  c.translate(x, floorY);
  c.scale(facing * scale, scale);
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // Soft floor shadow
  c.fillStyle = 'rgba(67, 48, 29, 0.14)';
  c.beginPath();
  c.ellipse(0, 0, 34, 5, 0, 0, Math.PI * 2);
  c.fill();

  function drawCrawlLimb(hipX: number, hipY: number, stride: number, isKnee: boolean, isDark: boolean) {
    c.save();
    c.translate(hipX, hipY);
    c.fillStyle = isDark ? pal.furDark : pal.fur;
    c.strokeStyle = pal.outline;
    c.lineWidth = 2.3;
    if (isKnee) {
      // Bent crawling leg (thigh + shin touching floor)
      const lift = Math.max(0, -stride) * 4;
      c.beginPath();
      c.roundRect(-6 + stride * 7, -2, 13, 19 - lift * 0.4, 6);
      c.fill();
      c.stroke();
      // Back foot paw sticking out slightly behind knee
      c.beginPath();
      c.ellipse(-8 + stride * 7, 15 - lift * 0.4, 7.5, 4.5, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else {
      // Front arm reaching forward onto palm
      const lift = Math.max(0, stride) * 4.5;
      c.rotate(-0.18 + stride * 0.34);
      c.beginPath();
      c.roundRect(-5.5, 0, 11, 20 - lift * 0.3, 5.5);
      c.fill();
      c.stroke();
      c.fillStyle = pal.belly;
      c.beginPath();
      c.ellipse(1.5, 18 - lift * 0.3, 5.5, 3.6, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  // Far-side arm & knee (behind horizontal torso)
  drawCrawlLimb(15, -18, stepB, false, true);
  drawCrawlLimb(-17, -18, stepA, true, true);

  // Cute round pom-pom tail at rear
  c.fillStyle = pal.belly;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(-28, -26, 6.2, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Optional superhero cape draped along horizontal back
  if (hasCape) {
    c.fillStyle = '#E04F33';
    c.strokeStyle = pal.outline;
    c.lineWidth = 2.1;
    c.beginPath();
    c.moveTo(14, -34);
    c.quadraticCurveTo(-8, -42, -32, -31);
    c.quadraticCurveTo(-20, -18, 10, -20);
    c.closePath();
    c.fill();
    c.stroke();
  }

  // Horizontal plump torso
  c.fillStyle = pal.fur;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2.5;
  c.beginPath();
  c.ellipse(-1, -24, 24.5, 14.5, -0.05, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Cream tummy underneath
  c.fillStyle = pal.belly;
  c.beginPath();
  c.ellipse(1, -15.5, 16.5, 6.2, 0, 0, Math.PI * 2);
  c.fill();

  // Near-side knee & front arm (in front of torso)
  drawCrawlLimb(-15, -16, stepB, true, false);
  drawCrawlLimb(17, -16, stepA, false, false);

  // Cozy neck scarf
  c.fillStyle = pal.scarf;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(12, -33, 9, 17, 4.5);
  c.fill();
  c.stroke();

  // Head lifted & looking forward (3/4 cute side profile)
  c.save();
  c.translate(27, -34 + Math.abs(stepA) * 1.4);

  // Back ear & front ear
  [
    { ex: 8, ey: -15, dark: true },
    { ex: -7, ey: -16, dark: false }
  ].forEach(({ ex, ey, dark }) => {
    c.fillStyle = dark ? pal.furDark : pal.fur;
    c.strokeStyle = pal.outline;
    c.lineWidth = 2.3;
    c.beginPath();
    c.arc(ex, ey, 7.2, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = pal.earInner;
    c.beginPath();
    c.arc(ex, ey, 3.8, 0, Math.PI * 2);
    c.fill();
  });

  // Round head
  c.fillStyle = pal.fur;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2.5;
  c.beginPath();
  c.ellipse(0, 0, 18.5, 17, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Snout facing forward-right
  c.fillStyle = pal.belly;
  c.beginPath();
  c.ellipse(10.5, 4.5, 8.2, 6.2, 0, 0, Math.PI * 2);
  c.fill();

  // Cheek
  c.fillStyle = pal.cheek;
  c.globalAlpha = 0.55;
  c.beginPath();
  c.ellipse(-2, 4.5, 4.2, 2.6, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;

  // Eyes (3/4 view: front eye + outer eye)
  if (blink) {
    c.strokeStyle = pal.outline;
    c.lineWidth = 2.2;
    [3.5, 13.2].forEach((ex) => {
      c.beginPath();
      c.arc(ex, -2, 2.8, Math.PI, 0);
      c.stroke();
    });
  } else {
    [
      { ex: 3.5, r: 3.1 },
      { ex: 13.5, r: 2.7 }
    ].forEach(({ ex, r }) => {
      c.fillStyle = pal.outline;
      c.beginPath();
      c.arc(ex, -2.5, r, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(ex - 0.8, -3.5, 1.05, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Nose + smile
  c.fillStyle = pal.outline;
  c.beginPath();
  c.ellipse(15.5, 2.2, 3.2, 2.2, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = pal.outline;
  c.lineWidth = 1.9;
  c.beginPath();
  c.arc(11.5, 5.5, 3.6, 0.15, Math.PI * 0.82);
  c.stroke();

  c.restore();
  c.restore();
}

export function drawCuteStar(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot = 0,
  glow = true
) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  if (glow) {
    c.fillStyle = 'rgba(242, 184, 75, 0.28)';
    c.beginPath();
    c.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#FFD147';
  c.strokeStyle = '#B87209';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.48;
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}

export function drawCutePillow(c: CanvasRenderingContext2D, x: number, y: number, w = 44, h = 28) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#E58A6E';
  c.strokeStyle = '#6E3725';
  c.lineWidth = 2.2;
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 9);
  c.fill();
  c.stroke();
  c.strokeStyle = '#FFF3DF';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-4, -4);
  c.lineTo(4, 4);
  c.moveTo(4, -4);
  c.lineTo(-4, 4);
  c.stroke();
  c.restore();
}

export function drawCuteApple(c: CanvasRenderingContext2D, x: number, y: number, r = 14) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#E24B3B';
  c.strokeStyle = '#5A2117';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 2, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#759B47';
  c.beginPath();
  c.ellipse(5, -r + 2, 6, 3.2, -0.5, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.restore();
}

export function drawWoodenFoxBike(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  wheelRot: number,
  skinKey: string,
  hasCape = false,
  mood: BearPose['mood'] = 'happy'
) {
  c.save();
  c.translate(x, y);

  c.fillStyle = 'rgba(67, 48, 29, 0.14)';
  c.beginPath();
  c.ellipse(0, 18, 36, 6, 0, 0, Math.PI * 2);
  c.fill();

  [-22, 22].forEach((wx) => {
    c.save();
    c.translate(wx, 7);
    c.rotate(wheelRot);
    c.fillStyle = '#43301D';
    c.beginPath();
    c.arc(0, 0, 11, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#F7DFB9';
    c.beginPath();
    c.arc(0, 0, 6.5, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#8F6537';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-5, 0);
    c.lineTo(5, 0);
    c.moveTo(0, -5);
    c.lineTo(0, 5);
    c.stroke();
    c.restore();
  });

  c.fillStyle = '#C96A44';
  c.strokeStyle = '#43301D';
  c.lineWidth = 2.2;
  c.beginPath();
  c.roundRect(-24, -6, 44, 11, 5);
  c.fill();
  c.stroke();

  drawCuteBear(c, -2, -24, 0.62, skinKey, {
    leftArm: -1.1,
    rightArm: 1.25,
    leftLeg: 0.55 + Math.sin(wheelRot) * 0.25,
    rightLeg: -0.25 - Math.sin(wheelRot) * 0.25,
    bodyTilt: 0.14,
    mood,
    hasCape,
    scarfWave: 0.7
  });

  c.strokeStyle = '#8F6537';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(18, 3);
  c.lineTo(13, -24);
  c.stroke();

  c.fillStyle = '#F2B84B';
  c.strokeStyle = '#43301D';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(10, -28, 12, 13, 4);
  c.fill();
  c.stroke();

  c.restore();
}

export function BearAvatar({
  skin = 'cacao',
  hasCape = false,
  size = 76,
  mood = 'happy'
}: {
  skin?: string;
  hasCape?: boolean;
  size?: number;
  mood?: BearPose['mood'];
}) {
  const cvRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    let t = 0;
    const render = () => {
      t += 0.04;
      const cv = cvRef.current;
      if (cv) {
        const c = cv.getContext('2d');
        if (c) {
          const w = cv.width;
          const h = cv.height;
          const pal = BEAR_PALETTES[skin] || BEAR_PALETTES.cacao;
          c.clearRect(0, 0, w, h);
          c.fillStyle = pal.bg;
          c.beginPath();
          c.roundRect(0, 0, w, h, w * 0.28);
          c.fill();

          const bounce = Math.sin(t) * 2.5;
          const blink = Math.sin(t * 0.45) > 0.96;
          drawCuteBear(c, w / 2, h * 0.63 + bounce, (w / 100) * 0.85, skin, {
            leftArm: -0.45 + Math.sin(t * 1.4) * 0.28,
            rightArm: 0.45 - Math.sin(t * 1.4) * 0.28,
            leftLeg: -0.08,
            rightLeg: 0.08,
            headTilt: Math.sin(t * 0.7) * 0.05,
            blink,
            hasCape,
            mood
          });
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [skin, hasCape, mood]);

  return (
    <canvas
      ref={cvRef}
      width={160}
      height={160}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        border: `2px solid ${(BEAR_PALETTES[skin] || BEAR_PALETTES.cacao).furDark}`,
        flex: 'none',
        boxShadow: '0 6px 16px rgba(143, 101, 55, 0.14)'
      }}
      aria-label="Bạn Gấu Ca Cao dễ thương"
    />
  );
}

/**
 * Rep-by-Rep Exercise Coach:
 * - Plays 1 full realistic demonstration when an island opens, then rests at starting stance ('idle').
 * - Replays 1 single rep each time parent/child taps "+1 LƯỢT" (`repTrigger` increments) or clicks "↻ Xem lại mẫu".
 * - Supports live hold pose while duration timer is running (`isHoldingTime`) and celebration pose when finished (`isCompleted`).
 */
export function BearExerciseDemo({
  toyId,
  missionIdx,
  missionName,
  skin = 'cacao',
  hasCape = false,
  repTrigger = 0,
  isHoldingTime = false,
  isCompleted = false
}: {
  toyId: string;
  missionIdx: number;
  missionName: string;
  skin?: string;
  hasCape?: boolean;
  repTrigger?: number;
  isHoldingTime?: boolean;
  isCompleted?: boolean;
}) {
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const [phaseLabel, setPhaseLabel] = useState<'demo' | 'idle' | 'holding' | 'done'>('demo');
  const prevRepRef = useRef(repTrigger);

  const animRef = useRef({
    mode: 'demo' as 'demo' | 'idle' | 'holding' | 'done',
    p: 0, // 0..1 inside a single rep
    idleT: 0,
    sparkles: [] as { x: number; y: number; vx: number; vy: number; life: number }[]
  });

  function spawnSparkles(cx = 260, cy = 150) {
    for (let i = 0; i < 14; i++) {
      animRef.current.sparkles.push({
        x: cx,
        y: cy,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.75) * 6,
        life: 36
      });
    }
  }

  // Trigger 1 fresh demo whenever island or toy changes
  useEffect(() => {
    animRef.current.mode = isCompleted ? 'done' : 'demo';
    animRef.current.p = 0;
    setPhaseLabel(animRef.current.mode);
  }, [toyId, missionIdx]);

  // Trigger 1 single rep whenever +1 LƯỢT is tapped
  useEffect(() => {
    if (repTrigger > prevRepRef.current) {
      prevRepRef.current = repTrigger;
      animRef.current.mode = 'demo';
      animRef.current.p = 0;
      setPhaseLabel('demo');
      spawnSparkles(260, 145);
    }
  }, [repTrigger]);

  // Sync hold timer & completion
  useEffect(() => {
    if (isCompleted && animRef.current.mode !== 'demo') {
      animRef.current.mode = 'done';
      setPhaseLabel('done');
    } else if (isHoldingTime) {
      animRef.current.mode = 'holding';
      setPhaseLabel('holding');
    } else if (animRef.current.mode === 'holding') {
      animRef.current.mode = 'idle';
      animRef.current.p = 0;
      setPhaseLabel('idle');
    }
  }, [isHoldingTime, isCompleted]);

  function replayOnce() {
    animRef.current.mode = 'demo';
    animRef.current.p = 0;
    setPhaseLabel('demo');
  }

  useEffect(() => {
    let raf = 0;

    const loop = () => {
      const st = animRef.current;
      st.idleT += 0.04;

      if (st.mode === 'demo') {
        st.p += 0.0085; // ~1.95s smooth single rep
        if (st.p >= 1) {
          st.p = 0;
          st.mode = isCompleted ? 'done' : isHoldingTime ? 'holding' : 'idle';
          setPhaseLabel(st.mode);
        }
      }

      const cv = cvRef.current;
      if (cv) {
        const c = cv.getContext('2d');
        if (c) {
          const W = cv.width;
          const H = cv.height;
          c.clearRect(0, 0, W, H);

          const grad = c.createLinearGradient(0, 0, 0, H);
          grad.addColorStop(0, '#FFF8E8');
          grad.addColorStop(1, '#FFF1D4');
          c.fillStyle = grad;
          c.fillRect(0, 0, W, H);

          const floorY = 236;
          c.fillStyle = '#E8F0D8';
          c.fillRect(0, floorY, W, H - floorY);
          c.strokeStyle = '#B9C98F';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(0, floorY);
          c.lineTo(W, floorY);
          c.stroke();

          c.fillStyle = '#CFE0B0';
          c.beginPath();
          c.roundRect(65, floorY - 5, W - 130, 14, 7);
          c.fill();

          const p = st.mode === 'demo' ? st.p : 0;
          const isIdle = st.mode === 'idle';
          const isHolding = st.mode === 'holding';
          const isDone = st.mode === 'done';
          const breathe = Math.sin(st.idleT) * 2;
          const blink = Math.sin(st.idleT * 0.45) > 0.96;
          const activeSwing = (cycles = 1) => Math.sin(p * Math.PI * 2 * cycles);

          // ========= RENDER MISSION-ACCURATE SCENE + SINGLE REP / IDLE =========
          if (toyId === 'xadu-full') {
            c.strokeStyle = '#8F6537';
            c.lineWidth = 8;
            c.beginPath();
            c.moveTo(125, floorY);
            c.lineTo(125, 42);
            c.lineTo(395, 42);
            c.lineTo(395, floorY);
            c.stroke();

            if (missionIdx === 0) {
              // Đu dây: 1 chu kỳ đu qua -> đu lại -> về giữa nghỉ
              const ang = st.mode === 'demo' ? Math.sin(p * Math.PI * 2) * 0.62 : Math.sin(st.idleT * 0.6) * 0.04;
              const ax = 260;
              const ay = 42;
              const rLen = 96;
              const gx = ax + Math.sin(ang) * rLen;
              const gy = ay + Math.cos(ang) * rLen;
              c.strokeStyle = '#C08A5A';
              c.lineWidth = 4;
              c.beginPath();
              c.moveTo(ax, ay);
              c.lineTo(gx, gy);
              c.stroke();
              c.strokeStyle = '#D95D39';
              c.beginPath();
              c.arc(gx, gy, 8, 0, Math.PI * 2);
              c.stroke();

              drawCuteBear(c, gx, gy + 48, 0.96, skin, {
                leftArm: -2.75,
                rightArm: 2.75,
                leftLeg: 0.25 + ang * 0.5,
                rightLeg: -0.15 + ang * 0.5,
                bodyTilt: -ang * 0.55,
                mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
                blink,
                hasCape,
                scarfWave: Math.abs(ang)
              });
            } else if (missionIdx === 1) {
              // Leo bậc: leo lên đỉnh thang rồi leo xuống lại chân thang (1 lượt hoàn chỉnh)
              c.strokeStyle = '#C08A5A';
              c.lineWidth = 6;
              [175, 225].forEach((lx) => {
                c.beginPath();
                c.moveTo(lx, floorY);
                c.lineTo(lx, 42);
                c.stroke();
              });
              for (let r = 0; r < 5; r++) {
                const ry = 76 + r * 34;
                c.beginPath();
                c.moveTo(175, ry);
                c.lineTo(225, ry);
                c.stroke();
              }
              const climbH = st.mode === 'demo' ? Math.sin(p * Math.PI) * 102 : 0;
              const step = st.mode === 'demo' ? Math.sin(p * Math.PI * 6) * 0.45 : 0;
              drawCuteBear(c, 200, floorY - 36 - climbH + (isIdle ? breathe * 0.4 : 0), 0.9, skin, {
                leftArm: st.mode === 'demo' ? -2.4 + step : -0.4,
                rightArm: st.mode === 'demo' ? 2.4 + step : 0.4,
                leftLeg: step,
                rightLeg: -step,
                mood: st.mode === 'demo' ? 'focus' : 'happy',
                blink,
                hasCape
              });
            } else if (missionIdx === 2) {
              // Cầu trượt: xuất phát đầu dốc -> trượt xuống -> đứng vẫy tay -> về đầu dốc chuẩn bị
              c.strokeStyle = '#C08A5A';
              c.lineWidth = 14;
              c.lineCap = 'round';
              c.beginPath();
              c.moveTo(150, 90);
              c.quadraticCurveTo(235, 165, 360, floorY - 4);
              c.stroke();
              const slideP = st.mode === 'demo' ? Math.min(1, p / 0.78) : 0;
              const bx = 160 + slideP * 195;
              const by = 82 + slideP * (floorY - 120);
              const landed = st.mode === 'demo' && p >= 0.78;
              drawCuteBear(c, bx, by + (isIdle ? breathe * 0.4 : 0), 0.92, skin, {
                leftArm: landed || isDone ? -2.2 : -1.2,
                rightArm: landed || isDone ? 2.2 : 1.2,
                leftLeg: landed ? -0.1 : 0.4,
                rightLeg: landed ? 0.1 : 0.6,
                bodyTilt: landed || isIdle ? 0 : -0.35,
                mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
                blink,
                hasCape
              });
            } else if (missionIdx === 3) {
              // Đảo Treo Người: đứng dưới sàn khi nghỉ; nhấc chân treo xà khi đang giữ đếm giây hoặc đang làm mẫu
              const active = st.mode === 'demo' || isHolding;
              const hangLift = active ? 88 : 0;
              const sway = active ? Math.sin(st.idleT * 1.6) * 0.08 : 0;
              drawCuteBear(c, 260, floorY - 36 - hangLift + (isIdle ? breathe * 0.4 : 0), 0.96, skin, {
                leftArm: active ? -2.95 : -2.6,
                rightArm: active ? 2.95 : 2.6,
                leftLeg: -0.05 + sway,
                rightLeg: 0.05 + sway,
                bodyTilt: sway,
                mood: active ? 'focus' : 'happy',
                blink,
                hasCape
              });
            } else {
              // Đảo Tiếp Đất: đứng trên bậc thấp -> bật nhảy -> tiếp đất khuỵu gối -> trở về bậc
              c.fillStyle = '#C08A5A';
              c.fillRect(148, 152, 60, floorY - 152);
              let bx = 178;
              let by = 116;
              let squat = 0;
              if (st.mode === 'demo') {
                if (p < 0.52) {
                  const jp = p / 0.52;
                  bx = 178 + jp * 135;
                  by = 116 - Math.sin(jp * Math.PI) * 52 + jp * (floorY - 36 - 116);
                } else {
                  bx = 313;
                  by = floorY - 36;
                  squat = 0.85;
                }
              }
              drawCuteBear(c, bx, by + (isIdle ? breathe * 0.4 : 0), 0.94, skin, {
                leftArm: st.mode === 'demo' || isDone ? -2.1 : -0.4,
                rightArm: st.mode === 'demo' || isDone ? 2.1 : 0.4,
                squat,
                mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
                blink,
                hasCape: true
              });
            }
          } else if (toyId === 'pikler-tri') {
            if (missionIdx === 1) {
              // Đảo Đường Hầm Pikler — CHIỀU SÂU 3D THỰC TẾ (Gấu bò ngang CHUI XUYÊN QUA giữa chân sau và chân trước!)
              // 1. Chân sau tam giác Pikler (vẽ phía sau Gấu)
              c.strokeStyle = '#7A5230';
              c.lineWidth = 8;
              c.beginPath();
              c.moveTo(155, floorY);
              c.lineTo(260, 74);
              c.lineTo(365, floorY);
              c.stroke();

              // Thanh ngang đỉnh kết nối
              c.strokeStyle = '#A87447';
              c.lineWidth = 7;
              c.beginPath();
              c.moveTo(255, 74);
              c.lineTo(278, 86);
              c.stroke();

              // 2. Gấu Ca Cao BÒ NGANG thực tế chui qua hầm từ trái sang phải (hoặc chờ ở cửa hầm)
              const bx = st.mode === 'demo' ? 105 + p * 310 : 108;
              const crawlPhase = st.mode === 'demo' ? p * Math.PI * 8 : 0;
              drawCrawlingBear(c, bx, floorY - 1, 0.94, skin, crawlPhase, { hasCape, blink });

              // 3. Chân trước tam giác Pikler (vẽ ĐÈ LÊN TRÊN Gấu để tạo cảm giác chui vào trong đường hầm thật!)
              c.strokeStyle = '#C08A5A';
              c.lineWidth = 8;
              c.beginPath();
              c.moveTo(175, floorY + 2);
              c.lineTo(278, 86);
              c.lineTo(385, floorY + 2);
              c.stroke();

              // Các thanh bậc thang phía trước
              [0.32, 0.62].forEach((r) => {
                c.fillStyle = '#E8C88A';
                c.strokeStyle = '#43301D';
                c.lineWidth = 1.6;
                c.beginPath();
                c.arc(175 + (278 - 175) * r, floorY + 2 + (86 - floorY - 2) * r, 4.5, 0, Math.PI * 2);
                c.arc(385 + (278 - 385) * r, floorY + 2 + (86 - floorY - 2) * r, 4.5, 0, Math.PI * 2);
                c.fill();
                c.stroke();
              });
            } else if (missionIdx === 2) {
              // Đảo Dốc Trượt Pikler
              c.strokeStyle = '#8F6537';
              c.lineWidth = 8;
              c.beginPath();
              c.moveTo(135, floorY);
              c.lineTo(225, 86);
              c.lineTo(315, floorY);
              c.stroke();
              c.strokeStyle = '#C08A5A';
              c.lineWidth = 12;
              c.beginPath();
              c.moveTo(225, 92);
              c.lineTo(410, floorY - 4);
              c.stroke();

              const slideP = st.mode === 'demo' ? Math.min(1, p / 0.8) : 0;
              drawCuteBear(c, 228 + slideP * 165, 80 + slideP * (floorY - 116) + (isIdle ? breathe * 0.4 : 0), 0.9, skin, {
                leftArm: -1.4,
                rightArm: 1.4,
                bodyTilt: st.mode === 'demo' && p < 0.8 ? -0.32 : 0,
                mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
                blink,
                hasCape
              });
            } else if (missionIdx === 3) {
              // Đảo Thăng Bằng trên bậc thấp nhất (tĩnh khi nghỉ, dang tay giữ thăng bằng khi đang đếm giây/làm mẫu)
              c.strokeStyle = '#8F6537';
              c.lineWidth = 8;
              c.beginPath();
              c.moveTo(155, floorY);
              c.lineTo(260, 74);
              c.lineTo(365, floorY);
              c.stroke();
              c.strokeStyle = '#D98E0B';
              c.lineWidth = 7;
              c.beginPath();
              c.moveTo(175, floorY - 28);
              c.lineTo(345, floorY - 28);
              c.stroke();

              const active = st.mode === 'demo' || isHolding;
              const sway = active ? Math.sin(st.idleT * 1.5) * 0.14 : 0;
              drawCuteBear(c, 200, floorY - 62 + (isIdle ? breathe * 0.4 : 0), 0.92, skin, {
                leftArm: active ? -1.65 + sway : -0.4,
                rightArm: active ? 1.65 + sway : 0.4,
                bodyTilt: sway * 0.75,
                mood: active ? 'focus' : 'happy',
                blink,
                hasCape
              });
            } else {
              // Đảo Tam Giác / Vòng Quanh: leo qua đỉnh Pikler 1 lượt rồi trở về chân bên trái
              c.strokeStyle = '#8F6537';
              c.lineWidth = 8;
              c.beginPath();
              c.moveTo(155, floorY);
              c.lineTo(260, 74);
              c.lineTo(365, floorY);
              c.stroke();
              const climbP = st.mode === 'demo' ? p : 0;
              const bx = 165 + climbP * 190;
              const by = floorY - 36 - Math.sin(climbP * Math.PI) * 124;
              const step = st.mode === 'demo' ? Math.sin(p * Math.PI * 8) * 0.35 : 0;
              drawCuteBear(c, bx, by + (isIdle ? breathe * 0.4 : 0), 0.88, skin, {
                leftArm: st.mode === 'demo' ? -2.2 + step : -0.4,
                rightArm: st.mode === 'demo' ? 2.2 - step : 0.4,
                leftLeg: step,
                rightLeg: -step,
                mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
                blink,
                hasCape
              });
            }
          } else if (toyId === 'horse') {
            const rockAng =
              st.mode === 'demo'
                ? missionIdx === 3 && p > 0.68
                  ? 0
                  : Math.sin(p * Math.PI * (missionIdx === 4 ? 6 : 2)) * 0.22
                : Math.sin(st.idleT * 0.5) * 0.02;

            c.save();
            c.translate(260, floorY - 20);
            c.rotate(rockAng);
            c.strokeStyle = '#8F6537';
            c.lineWidth = 9;
            c.beginPath();
            c.arc(0, -48, 66, 0.55, Math.PI - 0.55);
            c.stroke();
            c.fillStyle = '#C08A5A';
            c.strokeStyle = '#43301D';
            c.lineWidth = 2.4;
            c.beginPath();
            c.roundRect(-42, -32, 84, 22, 10);
            c.fill();
            c.stroke();
            c.beginPath();
            c.roundRect(24, -66, 20, 42, 8);
            c.fill();
            c.stroke();
            c.beginPath();
            c.ellipse(42, -62, 14, 9, 0.3, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            drawCuteBear(c, -2, -62, 0.9, skin, {
              leftArm: missionIdx === 1 && st.mode === 'demo' ? -2.4 + Math.sin(p * Math.PI * 6) * 0.45 : -0.8,
              rightArm: 1.25,
              leftLeg: 0.45,
              rightLeg: 0.65,
              mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
              blink,
              hasCape
            });
            c.restore();

            if (missionIdx === 3 && st.mode === 'demo' && p > 0.68) {
              c.fillStyle = '#C96A44';
              c.font = '900 18px Baloo 2, sans-serif';
              c.textAlign = 'center';
              c.fillText('🛑 DỪNG ĐÚNG LÚC!', W / 2, 56);
            }
          } else if (toyId === 'ride-fox') {
            if (missionIdx === 1) {
              [190, 290, 390].forEach((px, idx) => drawCutePillow(c, px, idx % 2 === 0 ? floorY - 36 : floorY - 10, 36, 22));
            } else if (missionIdx === 2 || missionIdx === 3) {
              c.strokeStyle = '#C96A44';
              c.lineWidth = 5;
              c.beginPath();
              c.moveTo(410, floorY - 70);
              c.lineTo(410, floorY);
              c.stroke();
              c.fillStyle = '#F2B84B';
              c.fillRect(410, floorY - 70, 34, 22);
            }

            const rideP = st.mode === 'demo' ? (missionIdx === 3 ? Math.min(0.75, p * 0.9) : p) : 0;
            const rx = 88 + rideP * 335;
            const ry = missionIdx === 1 ? floorY - 22 + Math.sin(rideP * Math.PI * 3) * 14 : floorY - 22;
            const wheelRot = st.mode === 'demo' && !(missionIdx === 3 && p > 0.8) ? p * Math.PI * 8 : 0;
            drawWoodenFoxBike(c, rx, ry, wheelRot, skin, hasCape, st.mode === 'demo' ? 'excited' : 'happy');
          } else if (toyId === 'slide-std') {
            c.strokeStyle = '#8F6537';
            c.lineWidth = 7;
            c.beginPath();
            c.moveTo(155, floorY);
            c.lineTo(155, 76);
            c.stroke();
            c.strokeStyle = '#C08A5A';
            c.lineWidth = 14;
            c.beginPath();
            c.moveTo(155, 76);
            c.quadraticCurveTo(255, 160, 385, floorY - 4);
            c.stroke();

            if (missionIdx === 1) {
              const climb = st.mode === 'demo' ? Math.sin(p * Math.PI) * 110 : 0;
              drawCuteBear(c, 155, floorY - 36 - climb, 0.9, skin, {
                leftArm: st.mode === 'demo' ? -2.3 + Math.sin(p * Math.PI * 6) * 0.4 : -0.4,
                rightArm: st.mode === 'demo' ? 2.3 - Math.sin(p * Math.PI * 6) * 0.4 : 0.4,
                mood: st.mode === 'demo' ? 'focus' : 'happy',
                blink,
                hasCape
              });
            } else {
              const slideP = st.mode === 'demo' ? Math.min(1, p / 0.8) : 0;
              const land = st.mode === 'demo' && p >= 0.8;
              drawCuteBear(c, 165 + slideP * 215, 72 + slideP * (floorY - 110), 0.92, skin, {
                leftArm: land || missionIdx === 2 || isDone ? -2.2 : -1.2,
                rightArm: land || missionIdx === 2 || isDone ? 2.2 : 1.2,
                bodyTilt: land || isIdle ? 0 : -0.3,
                mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
                blink,
                hasCape: hasCape || missionIdx === 2
              });
            }
          } else {
            // trial-home
            if (missionIdx === 0) {
              // Nhảy qua 3 gối từng nhịp 1 lượt -> quay về đầu thảm
              [175, 260, 345].forEach((px) => drawCutePillow(c, px, floorY - 10, 40, 23));
              const jumpP = st.mode === 'demo' ? p : 0;
              const bx = 110 + jumpP * 300;
              const jumpArc = st.mode === 'demo' ? Math.abs(Math.sin(jumpP * Math.PI * 3)) * 66 : 0;
              drawCuteBear(c, bx, floorY - 38 - jumpArc + (isIdle ? breathe * 0.4 : 0), 0.92, skin, {
                leftArm: st.mode === 'demo' ? -2.0 : -0.35,
                rightArm: st.mode === 'demo' ? 2.0 : 0.35,
                leftLeg: jumpArc > 15 ? -0.35 : -0.08,
                rightLeg: jumpArc > 15 ? 0.35 : 0.08,
                mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
                blink,
                hasCape
              });
            } else if (missionIdx === 1) {
              // Đi vạch thẳng trên sàn
              c.strokeStyle = '#D95D39';
              c.lineWidth = 6;
              c.beginPath();
              c.moveTo(110, floorY + 2);
              c.lineTo(410, floorY + 2);
              c.stroke();
              const walkP = st.mode === 'demo' ? p : 0;
              const bx = 130 + walkP * 260;
              const sway = st.mode === 'demo' ? Math.sin(p * Math.PI * 6) * 0.14 : 0;
              drawCuteBear(c, bx, floorY - 36 + (isIdle ? breathe * 0.4 : 0), 0.94, skin, {
                leftArm: st.mode === 'demo' ? -1.6 + sway : -0.4,
                rightArm: st.mode === 'demo' ? 1.6 + sway : 0.4,
                leftLeg: sway * 2,
                rightLeg: -sway * 2,
                bodyTilt: sway * 0.6,
                mood: st.mode === 'demo' ? 'focus' : 'happy',
                blink,
                hasCape
              });
            } else if (missionIdx === 2) {
              // Bò chui ngang dưới gầm bàn — CHIỀU SÂU 3D THỰC TẾ (Gấu bò ngang lọt giữa chân sau và chân trước bàn)
              // 1. Chân sau bàn (vẽ phía sau Gấu)
              c.fillStyle = '#8F6537';
              c.fillRect(156, 138, 11, floorY - 138);
              c.fillRect(344, 138, 11, floorY - 138);

              // 2. Gấu bò ngang trên 4 chân
              const bx = st.mode === 'demo' ? 100 + p * 320 : 102;
              const crawlPhase = st.mode === 'demo' ? p * Math.PI * 8 : 0;
              drawCrawlingBear(c, bx, floorY - 1, 0.94, skin, crawlPhase, { hasCape, blink });

              // 3. Chân trước & mặt bàn gỗ (vẽ phía trước Gấu)
              c.fillStyle = '#C08A5A';
              c.fillRect(145, 128, 230, 14);
              c.fillRect(166, 142, 12, floorY - 140);
              c.fillRect(354, 142, 12, floorY - 140);
            } else if (missionIdx === 3) {
              // Hạc đứng 1 chân (chỉ nâng 1 chân giữ thăng bằng khi đang đếm giây / làm mẫu)
              const active = st.mode === 'demo' || isHolding;
              const sway = active ? Math.sin(st.idleT * 1.4) * 0.1 : 0;
              drawCuteBear(c, 260, floorY - 38 + (isIdle ? breathe * 0.4 : 0), 0.98, skin, {
                leftArm: active ? -1.75 + sway : -0.35,
                rightArm: active ? 1.75 + sway : 0.35,
                leftLeg: 0.05,
                rightLeg: active ? 1.05 : 0.05,
                bodyTilt: sway * 0.8,
                mood: active ? 'focus' : 'happy',
                blink,
                hasCape
              });
            } else {
              // Siêu nhân tiếp đất từ bậc thấp
              c.fillStyle = '#C08A5A';
              c.fillRect(130, floorY - 36, 75, 36);
              let bx = 168;
              let by = floorY - 72;
              let squat = 0;
              if (st.mode === 'demo') {
                if (p < 0.55) {
                  const jp = p / 0.55;
                  bx = 168 + jp * 135;
                  by = floorY - 72 - Math.sin(jp * Math.PI) * 58 + jp * 36;
                } else {
                  bx = 303;
                  by = floorY - 36;
                  squat = 0.8;
                }
              }
              drawCuteBear(c, bx, by + (isIdle ? breathe * 0.4 : 0), 0.95, skin, {
                leftArm: st.mode === 'demo' || isDone ? -2.2 : -0.4,
                rightArm: st.mode === 'demo' || isDone ? 2.2 : 0.4,
                squat,
                mood: st.mode === 'demo' || isDone ? 'excited' : 'happy',
                blink,
                hasCape: true
              });
            }
          }

          // Confetti star sparkles on rep trigger
          st.sparkles = st.sparkles.filter((sp) => {
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.life -= 1;
            drawCuteStar(c, sp.x, sp.y, 7, sp.life * 0.2, false);
            return sp.life > 0;
          });

          // Top status banner inside demo stage
          c.fillStyle = 'rgba(255,255,255,0.92)';
          c.beginPath();
          c.roundRect(14, 10, W - 28, 30, 15);
          c.fill();
          c.fillStyle = st.mode === 'demo' ? '#C96A44' : st.mode === 'holding' ? '#647646' : '#43301D';
          c.font = '800 12.5px Nunito, sans-serif';
          c.textAlign = 'center';
          const bannerText =
            st.mode === 'demo'
              ? `🎬 ${(BEAR_PALETTES[skin] || BEAR_PALETTES.cacao).name} đang làm mẫu 1 lượt: ${missionName}`
              : st.mode === 'holding'
              ? `⏱️ Gấu đang giữ tư thế cùng bé — Cố lên!`
              : st.mode === 'done'
              ? `🎉 Tuyệt vời! Bé & Gấu đã hoàn thành đủ số lượt!`
              : `👀 Đã làm mẫu xong — Bé tập theo rồi bấm +1 Lượt nhé!`;
          c.fillText(bannerText, W / 2, 29);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [toyId, missionIdx, missionName, skin, hasCape, isHoldingTime, isCompleted]);

  return (
    <div className="bear-demo-wrap">
      <canvas ref={cvRef} width={520} height={268} className="bear-demo-canvas" />
      <div className="bear-demo-foot">
        <span className="bear-demo-state">
          {phaseLabel === 'demo'
            ? '🐻 Đang làm mẫu 1 lượt...'
            : phaseLabel === 'holding'
            ? '⏱️ Đang giữ tư thế...'
            : phaseLabel === 'done'
            ? '🏆 Đủ lượt rồi!'
            : '✅ Gấu đang chờ bé tập'}
        </span>
        <button type="button" className="demo-replay-btn" onClick={replayOnce}>
          ↻ Xem lại mẫu
        </button>
      </div>
    </div>
  );
}
