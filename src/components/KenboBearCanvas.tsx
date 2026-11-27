'use client';

import React, { useEffect, useRef } from 'react';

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
  leftArm?: number; // radians, 0 = down at side, negative = raised outward/up (left side)
  rightArm?: number; // radians, 0 = down at side, positive = raised outward/up (right side)
  leftLeg?: number; // radians
  rightLeg?: number; // radians
  bodyTilt?: number;
  headTilt?: number;
  squat?: number; // 0..1 squash
  facing?: 1 | -1;
  mood?: 'happy' | 'excited' | 'focus' | 'oops';
  blink?: boolean;
  hasCape?: boolean;
  scarfWave?: number;
}

export function drawCuteBear(
  c: CanvasRenderingContext2D,
  x: number,
  y: number, // hip / center-of-body vertical anchor; feet reach ~y + 34*scale, top of ears ~y - 54*scale
  scale: number,
  skinKey: string,
  pose: BearPose = {}
) {
  const pal = BEAR_PALETTES[skinKey] || BEAR_PALETTES.cacao;
  const {
    leftArm = -0.35,
    rightArm = 0.35,
    leftLeg = -0.1,
    rightLeg = 0.1,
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

  // Superhero cape behind bear if unlocked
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

  // Helper for rounded limb (leg or arm)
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

    // Cute paw / foot pad at the tip
    c.fillStyle = pal.belly;
    c.beginPath();
    c.ellipse(0, len - r * 0.62, r * 0.65, r * (isLeg ? 0.52 : 0.48), 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // 1. Two legs (articulated)
  drawLimb(-10, 12, leftLeg, 24, 7.2, true);
  drawLimb(10, 12, rightLeg, 24, 7.2, true);

  // 2. Back arm (left side when facing right)
  drawLimb(-16, -9, leftArm, 22, 6.2, false);

  // 3. Chubby torso + soft belly patch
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

  // 4. Front arm (right side)
  drawLimb(16, -9, rightArm, 22, 6.2, false);

  // 5. Cozy Scarf around neck
  c.save();
  c.fillStyle = pal.scarf;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2.1;
  // Scarf tail
  c.beginPath();
  c.moveTo(-8, -13);
  c.quadraticCurveTo(-18 - scarfWave * 5, -7, -20 - scarfWave * 7, -1);
  c.quadraticCurveTo(-13, 1, -6, -9);
  c.closePath();
  c.fill();
  c.stroke();
  // Scarf collar
  c.beginPath();
  c.roundRect(-14, -17, 28, 7.5, 4);
  c.fill();
  c.stroke();
  c.restore();

  // 6. Head (ears, face, sparkling eyes, rosy cheeks, snout, nose & mouth)
  c.save();
  c.translate(0, -29);
  c.rotate(headTilt);

  // Ears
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

  // Main head
  c.fillStyle = pal.fur;
  c.strokeStyle = pal.outline;
  c.lineWidth = 2.6;
  c.beginPath();
  c.ellipse(0, 0, 21.5, 19.5, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Rosy cheeks
  c.fillStyle = pal.cheek;
  c.globalAlpha = 0.55;
  c.beginPath();
  c.ellipse(-12.5, 4, 4.4, 2.7, 0, 0, Math.PI * 2);
  c.ellipse(12.5, 4, 4.4, 2.7, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;

  // Snout oval
  c.fillStyle = pal.belly;
  c.beginPath();
  c.ellipse(0, 5.5, 9.2, 6.8, 0, 0, Math.PI * 2);
  c.fill();

  // Eyes (with blink & expression)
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
      // Catchlight sparkle
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(ex - 1, eyeY - 1.1, 1.15, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Cute button nose
  c.fillStyle = pal.outline;
  c.beginPath();
  c.ellipse(0, 3.2, 3.6, 2.5, 0, 0, Math.PI * 2);
  c.fill();

  // Mouth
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
  // Cute cross stitch button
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
  // Leaf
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

  // Shadow underneath
  c.fillStyle = 'rgba(67, 48, 29, 0.14)';
  c.beginPath();
  c.ellipse(0, 18, 36, 6, 0, 0, Math.PI * 2);
  c.fill();

  // Back & front wheels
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

  // Wooden frame
  c.fillStyle = '#C96A44';
  c.strokeStyle = '#43301D';
  c.lineWidth = 2.2;
  c.beginPath();
  c.roundRect(-24, -6, 44, 11, 5);
  c.fill();
  c.stroke();

  // Full-body cute bear seated & holding handlebars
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

  // Handlebar post + cute Fox ear shield at front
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

export function BearExerciseDemo({
  toyId,
  missionIdx,
  missionName,
  skin = 'cacao',
  hasCape = false,
  celebrateTick = 0
}: {
  toyId: string;
  missionIdx: number;
  missionName: string;
  skin?: string;
  hasCape?: boolean;
  celebrateTick?: number;
}) {
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const boostRef = useRef(0);

  useEffect(() => {
    if (celebrateTick > 0) {
      boostRef.current = 1.0;
    }
  }, [celebrateTick]);

  useEffect(() => {
    let raf = 0;
    let t = 0;

    const loop = () => {
      t += 0.025;
      if (boostRef.current > 0) boostRef.current = Math.max(0, boostRef.current - 0.022);
      const cv = cvRef.current;
      if (cv) {
        const c = cv.getContext('2d');
        if (c) {
          const W = cv.width;
          const H = cv.height;
          c.clearRect(0, 0, W, H);

          // Warm cream storybook backdrop + soft floor mat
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

          // Soft safety mat under bear
          c.fillStyle = '#CFE0B0';
          c.beginPath();
          c.roundRect(70, floorY - 5, W - 140, 14, 7);
          c.fill();

          const blink = Math.sin(t * 0.7) > 0.96;
          const hop = boostRef.current > 0 ? Math.sin(boostRef.current * Math.PI) * 28 : 0;

          // Helper to draw wooden A-frame Xadu / Slide / Pikler props cleanly
          if (toyId === 'xadu-full') {
            // Wooden & metal Xadu frame
            c.strokeStyle = '#8F6537';
            c.lineWidth = 8;
            c.beginPath();
            c.moveTo(125, floorY);
            c.lineTo(125, 42);
            c.lineTo(395, 42);
            c.lineTo(395, floorY);
            c.stroke();

            if (missionIdx === 0) {
              // Đảo 1: Đu dây / đu xà qua lại
              const ang = Math.sin(t * 2.2) * 0.55;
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
              // Rope ring
              c.strokeStyle = '#D95D39';
              c.beginPath();
              c.arc(gx, gy, 8, 0, Math.PI * 2);
              c.stroke();

              drawCuteBear(c, gx, gy + 48 - hop, 0.96, skin, {
                leftArm: -2.75,
                rightArm: 2.75,
                leftLeg: 0.28 + Math.sin(t * 2.2) * 0.35,
                rightLeg: -0.15 + Math.sin(t * 2.2) * 0.35,
                bodyTilt: -ang * 0.55,
                mood: 'excited',
                blink,
                hasCape,
                scarfWave: Math.abs(Math.sin(t * 2.2))
              });
            } else if (missionIdx === 1) {
              // Đảo 2: Leo bậc lên xuống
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
              const climbCycle = (Math.sin(t * 1.7) + 1) / 2;
              const by = floorY - 38 - climbCycle * 92;
              const step = Math.sin(t * 6.5);
              drawCuteBear(c, 200, by - hop, 0.9, skin, {
                leftArm: -2.4 + step * 0.45,
                rightArm: 2.4 + step * 0.45,
                leftLeg: -0.3 + step * 0.4,
                rightLeg: 0.3 + step * 0.4,
                mood: 'focus',
                blink,
                hasCape
              });
            } else if (missionIdx === 2) {
              // Đảo 3: Cầu trượt tiếp đất 2 chân
              c.strokeStyle = '#C08A5A';
              c.lineWidth = 14;
              c.lineCap = 'round';
              c.beginPath();
              c.moveTo(150, 90);
              c.quadraticCurveTo(235, 165, 360, floorY - 4);
              c.stroke();
              const prog = (t * 0.55) % 1;
              const bx = 160 + prog * 195;
              const by = 82 + prog * (floorY - 122);
              const landed = prog > 0.78;
              drawCuteBear(c, bx, by - hop, 0.92, skin, {
                leftArm: landed ? -2.2 : -1.4,
                rightArm: landed ? 2.2 : 1.4,
                leftLeg: landed ? -0.12 : 0.4,
                rightLeg: landed ? 0.12 : 0.65,
                bodyTilt: landed ? 0 : -0.35,
                mood: 'excited',
                blink,
                hasCape
              });
            } else if (missionIdx === 3) {
              // Đảo 4: Bám xà treo người đếm giây
              const sway = Math.sin(t * 2) * 0.08;
              drawCuteBear(c, 260, 108 - hop, 0.98, skin, {
                leftArm: -2.95,
                rightArm: 2.95,
                leftLeg: -0.05 + sway,
                rightLeg: 0.05 + sway,
                bodyTilt: sway,
                mood: 'focus',
                blink,
                hasCape
              });
            } else {
              // Đảo 5: Nhảy tiếp đất giữ tư thế vững
              const cycle = (t * 0.65) % 1;
              const jumping = cycle < 0.45;
              const jumpP = cycle / 0.45;
              const bx = jumping ? 190 + jumpP * 115 : 305;
              const by = jumping ? floorY - 42 - Math.sin(jumpP * Math.PI) * 68 : floorY - 36;
              drawCuteBear(c, bx, by - hop, 0.96, skin, {
                leftArm: -2.1,
                rightArm: 2.1,
                leftLeg: jumping ? -0.35 : -0.2,
                rightLeg: jumping ? 0.35 : 0.2,
                squat: !jumping ? 0.8 : 0,
                mood: 'excited',
                blink,
                hasCape: true
              });
            }
          } else if (toyId === 'pikler-tri') {
            // Pikler triangle frame
            c.strokeStyle = '#8F6537';
            c.lineWidth = 8;
            c.beginPath();
            c.moveTo(155, floorY);
            c.lineTo(260, 74);
            c.lineTo(365, floorY);
            c.stroke();
            [0.25, 0.5, 0.75].forEach((r) => {
              c.fillStyle = '#C08A5A';
              c.beginPath();
              c.arc(155 + (260 - 155) * r, floorY + (74 - floorY) * r, 5, 0, Math.PI * 2);
              c.arc(365 + (260 - 365) * r, floorY + (74 - floorY) * r, 5, 0, Math.PI * 2);
              c.fill();
            });

            if (missionIdx === 1) {
              // Chui qua hầm Pikler
              const px = 140 + ((t * 52) % 240);
              drawCuteBear(c, px, floorY - 24 - hop, 0.85, skin, {
                bodyTilt: 1.15,
                leftArm: -1.1 + Math.sin(t * 7) * 0.4,
                rightArm: 1.1 - Math.sin(t * 7) * 0.4,
                leftLeg: Math.sin(t * 7) * 0.4,
                rightLeg: -Math.sin(t * 7) * 0.4,
                mood: 'happy',
                blink,
                hasCape
              });
            } else if (missionIdx === 2) {
              // Dốc trượt Pikler
              c.strokeStyle = '#C08A5A';
              c.lineWidth = 12;
              c.beginPath();
              c.moveTo(260, 86);
              c.lineTo(425, floorY - 4);
              c.stroke();
              const prog = (t * 0.55) % 1;
              drawCuteBear(c, 265 + prog * 145, 76 + prog * (floorY - 114) - hop, 0.9, skin, {
                leftArm: -1.5,
                rightArm: 1.5,
                leftLeg: 0.45,
                rightLeg: 0.65,
                bodyTilt: -0.3,
                mood: 'excited',
                blink,
                hasCape
              });
            } else if (missionIdx === 3) {
              // Đứng thăng bằng trên bậc thấp
              const sway = Math.sin(t * 2.4) * 0.12;
              drawCuteBear(c, 210, floorY - 58 - hop, 0.92, skin, {
                leftArm: -1.55 + sway,
                rightArm: 1.55 + sway,
                bodyTilt: sway * 0.8,
                mood: 'focus',
                blink,
                hasCape
              });
            } else {
              // Leo qua đỉnh tam giác Pikler
              const prog = (Math.sin(t * 1.4) + 1) / 2;
              const bx = 170 + prog * 180;
              const by = floorY - 36 - Math.sin(prog * Math.PI) * 124;
              drawCuteBear(c, bx, by - hop, 0.88, skin, {
                leftArm: -2.2 + Math.sin(t * 6) * 0.35,
                rightArm: 2.2 - Math.sin(t * 6) * 0.35,
                leftLeg: Math.sin(t * 6) * 0.35,
                rightLeg: -Math.sin(t * 6) * 0.35,
                mood: 'happy',
                blink,
                hasCape
              });
            }
          } else if (toyId === 'horse') {
            // Wooden rocking horse
            const rockFreq = missionIdx === 4 ? 4.4 : 2.1;
            const frozen = missionIdx === 3 && Math.sin(t * 0.9) > 0.35;
            const rockAng = frozen ? 0 : Math.sin(t * rockFreq) * (missionIdx === 4 ? 0.25 : 0.16);
            c.save();
            c.translate(260, floorY - 20);
            c.rotate(rockAng);

            // Curved wooden rocker
            c.strokeStyle = '#8F6537';
            c.lineWidth = 9;
            c.beginPath();
            c.arc(0, -48, 66, 0.55, Math.PI - 0.55);
            c.stroke();

            // Horse body + head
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

            // Cute bear sitting on horse!
            drawCuteBear(c, -2, -62 - hop, 0.9, skin, {
              leftArm: missionIdx === 1 ? -2.4 + Math.sin(t * 6) * 0.45 : -0.8,
              rightArm: 1.25,
              leftLeg: 0.45,
              rightLeg: 0.65,
              mood: frozen ? 'focus' : 'excited',
              blink,
              hasCape
            });
            c.restore();

            if (frozen) {
              c.fillStyle = '#C96A44';
              c.font = '900 18px Baloo 2, sans-serif';
              c.textAlign = 'center';
              c.fillText('🛑 DỪNG ĐÚNG LÚC!', W / 2, 42);
            }
          } else if (toyId === 'ride-fox') {
            // Floor pillows for slalom / finish tape
            if (missionIdx === 1) {
              [190, 290, 390].forEach((px, idx) => drawCutePillow(c, px, idx % 2 === 0 ? floorY - 38 : floorY - 10, 36, 22));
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

            const speed = missionIdx === 3 && ((t * 0.45) % 1) > 0.68 ? 0 : 1;
            const prog = missionIdx === 3 ? Math.min(0.68, (t * 0.45) % 1) : (t * 0.38) % 1;
            const rx = 85 + prog * 340;
            const ry = missionIdx === 1 ? floorY - 22 + Math.sin(prog * Math.PI * 3) * 14 : floorY - 22;
            drawWoodenFoxBike(c, rx, ry - hop, speed ? t * 7 : 0, skin, hasCape, 'happy');
          } else if (toyId === 'slide-std') {
            // Standalone wooden slide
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
              const climb = (Math.sin(t * 1.8) + 1) / 2;
              drawCuteBear(c, 155, floorY - 36 - climb * 110 - hop, 0.9, skin, {
                leftArm: -2.3 + Math.sin(t * 6) * 0.4,
                rightArm: 2.3 - Math.sin(t * 6) * 0.4,
                mood: 'focus',
                blink,
                hasCape
              });
            } else {
              const prog = (t * 0.55) % 1;
              const bx = 165 + prog * 215;
              const by = 72 + prog * (floorY - 110);
              const land = prog > 0.78;
              drawCuteBear(c, bx, by - hop, 0.92, skin, {
                leftArm: land || missionIdx === 2 ? -2.2 : -1.3,
                rightArm: land || missionIdx === 2 ? 2.2 : 1.3,
                bodyTilt: land ? 0 : -0.3,
                mood: 'excited',
                blink,
                hasCape: hasCape || missionIdx === 2
              });
            }
          } else {
            // trial-home: exercises at home without equipment
            if (missionIdx === 0) {
              // Nhảy qua 3 gối
              [170, 260, 350].forEach((px) => drawCutePillow(c, px, floorY - 10, 42, 24));
              const prog = (t * 0.42) % 1;
              const bx = 110 + prog * 300;
              const jumpArc = Math.abs(Math.sin(prog * Math.PI * 3)) * 66;
              drawCuteBear(c, bx, floorY - 38 - jumpArc - hop, 0.92, skin, {
                leftArm: -2.0,
                rightArm: 2.0,
                leftLeg: jumpArc > 15 ? -0.35 : -0.1,
                rightLeg: jumpArc > 15 ? 0.35 : 0.1,
                mood: 'excited',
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
              const bx = 140 + ((Math.sin(t * 1.1) + 1) / 2) * 240;
              const sway = Math.sin(t * 3.5) * 0.12;
              drawCuteBear(c, bx, floorY - 36 - hop, 0.94, skin, {
                leftArm: -1.6 + sway,
                rightArm: 1.6 + sway,
                leftLeg: Math.sin(t * 5) * 0.35,
                rightLeg: -Math.sin(t * 5) * 0.35,
                bodyTilt: sway * 0.7,
                mood: 'focus',
                blink,
                hasCape
              });
            } else if (missionIdx === 2) {
              // Bò chui dưới gầm bàn
              c.fillStyle = '#C08A5A';
              c.fillRect(150, 128, 220, 14);
              c.fillRect(160, 142, 12, floorY - 142);
              c.fillRect(348, 142, 12, floorY - 142);
              const bx = 135 + ((t * 55) % 260);
              drawCuteBear(c, bx, floorY - 22 - hop, 0.86, skin, {
                bodyTilt: 1.15,
                leftArm: -1.1 + Math.sin(t * 7) * 0.4,
                rightArm: 1.1 - Math.sin(t * 7) * 0.4,
                leftLeg: Math.sin(t * 7) * 0.4,
                rightLeg: -Math.sin(t * 7) * 0.4,
                mood: 'happy',
                blink,
                hasCape
              });
            } else if (missionIdx === 3) {
              // Hạc đứng 1 chân giang tay
              const sway = Math.sin(t * 2.4) * 0.1;
              drawCuteBear(c, 260, floorY - 38 - hop, 0.98, skin, {
                leftArm: -1.75 + sway,
                rightArm: 1.75 + sway,
                leftLeg: 0.05,
                rightLeg: 1.05,
                bodyTilt: sway * 0.8,
                mood: 'focus',
                blink,
                hasCape
              });
            } else {
              // Siêu nhân tiếp đất từ bậc thấp
              c.fillStyle = '#C08A5A';
              c.fillRect(130, floorY - 36, 75, 36);
              const cyc = (t * 0.6) % 1;
              const jump = cyc < 0.45;
              const jp = cyc / 0.45;
              const bx = jump ? 168 + jp * 130 : 298;
              const by = jump ? floorY - 72 - Math.sin(jp * Math.PI) * 55 : floorY - 36;
              drawCuteBear(c, bx, by - hop, 0.95, skin, {
                leftArm: -2.2,
                rightArm: 2.2,
                squat: !jump ? 0.75 : 0,
                mood: 'excited',
                blink,
                hasCape: true
              });
            }
          }

          // Top ribbon prompt
          c.fillStyle = 'rgba(255,255,255,0.92)';
          c.beginPath();
          c.roundRect(14, 12, W - 28, 32, 16);
          c.fill();
          c.fillStyle = '#647646';
          c.font = '800 13px Nunito, sans-serif';
          c.textAlign = 'center';
          c.fillText(`🐻 ${(BEAR_PALETTES[skin] || BEAR_PALETTES.cacao).name} đang làm mẫu: ${missionName}`, W / 2, 32);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [toyId, missionIdx, missionName, skin, hasCape]);

  return (
    <div className="bear-demo-wrap">
      <canvas ref={cvRef} width={520} height={268} className="bear-demo-canvas" />
    </div>
  );
}
