'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import {
  BEAR_PALETTES,
  BearAvatar,
  BearExerciseDemo,
  drawCuteApple,
  drawCuteBear,
  drawCutePillow,
  drawCuteStar,
  drawWoodenFoxBike
} from '@/components/KenboBearCanvas';

interface Mission {
  emo: string;
  name: string;
  act: string;
  target: number;
  unit: string;
}

const MISSIONS: Record<string, Mission[]> = {
  'trial-home': [
    { emo: '🛋️', name: 'Đảo Nhảy Qua Gối', act: 'đặt 3 chiếc gối trên thảm phòng khách và nhảy qua từng chiếc bằng 2 chân', target: 6, unit: 'lần nhảy' },
    { emo: '📏', name: 'Đảo Đi Vạch Thẳng', act: 'đi thăng bằng từng bước dọc theo đường băng dính dán trên sàn', target: 5, unit: 'lượt đi' },
    { emo: '🚇', name: 'Đảo Bò Đường Hầm', act: 'bò chui dưới gầm bàn hoặc ghế thấp không chạm lưng', target: 6, unit: 'lần chui' },
    { emo: '🦩', name: 'Đảo Hạc Đứng 1 Chân', act: 'giơ hai tay sang ngang giữ thăng bằng trên 1 chân, ba mẹ đếm giây', target: 8, unit: 'giây giữ' },
    { emo: '🦸', name: 'Đảo Siêu Nhân Tiếp Đất', act: 'bật nhảy từ bậc thềm thấp xuống thảm êm và giữ tư thế siêu nhân 3 giây', target: 6, unit: 'lần nhảy' }
  ],
  'xadu-full': [
    { emo: '🦥', name: 'Đảo Đu Dây', act: 'đu dây / đu xà qua lại', target: 10, unit: 'lần đu' },
    { emo: '🧗', name: 'Đảo Leo Bậc', act: 'leo lên rồi leo xuống khung xà đu', target: 6, unit: 'lượt leo' },
    { emo: '🛝', name: 'Đảo Cầu Trượt', act: 'trượt cầu trượt và tiếp đất bằng hai chân', target: 8, unit: 'lần trượt' },
    { emo: '⏱️', name: 'Đảo Treo Người', act: 'bám xà treo người, ba mẹ đếm giây thành tiếng', target: 10, unit: 'giây treo' },
    { emo: '🦘', name: 'Đảo Tiếp Đất', act: 'nhảy từ bậc thấp xuống thảm và đứng vững 3 giây', target: 8, unit: 'lần nhảy' }
  ],
  'pikler-tri': [
    { emo: '🔺', name: 'Đảo Tam Giác', act: 'leo lên đỉnh khung Pikler rồi xuống phía bên kia', target: 5, unit: 'lượt leo' },
    { emo: '🚇', name: 'Đảo Đường Hầm', act: 'chui qua gầm khung Pikler', target: 8, unit: 'lần chui' },
    { emo: '🛝', name: 'Đảo Dốc Trượt', act: 'trườn / trượt xuống tấm dốc ghép với Pikler', target: 8, unit: 'lần trượt' },
    { emo: '⚖️', name: 'Đảo Thăng Bằng', act: 'đứng trên bậc thấp nhất, giữ thăng bằng, ba mẹ đếm giây', target: 12, unit: 'giây đứng' },
    { emo: '🔁', name: 'Đảo Vòng Quanh', act: 'leo một vòng quanh khung không chạm đất', target: 4, unit: 'vòng leo' }
  ],
  horse: [
    { emo: '🐴', name: 'Đảo Bập Bênh', act: 'ngồi ngựa gỗ bập bênh đều nhịp', target: 15, unit: 'nhịp bập bênh' },
    { emo: '🙌', name: 'Đảo Không Vịn', act: 'bập bênh và buông một tay vẫy chào (ba mẹ đỡ sát bên)', target: 6, unit: 'lần vẫy' },
    { emo: '📖', name: 'Đảo Kể Chuyện', act: 'vừa bập bênh vừa kể một câu chuyện ngắn tới hết chuyện', target: 1, unit: 'câu chuyện' },
    { emo: '🎯', name: 'Đảo Dừng Đúng Lúc', act: 'bập bênh rồi dừng lại đúng khi ba mẹ hô “dừng”', target: 5, unit: 'lần dừng đúng' },
    { emo: '🏁', name: 'Đảo Phi Nước Đại', act: 'bập bênh nhanh dần trong 10 nhịp cuối (ba mẹ giám sát)', target: 10, unit: 'nhịp nhanh' }
  ],
  'ride-fox': [
    { emo: '🦊', name: 'Đảo Chòi Chân', act: 'chòi chân xe cáo một vòng quanh phòng', target: 4, unit: 'vòng phòng' },
    { emo: '🚧', name: 'Đảo Né Chướng Ngại', act: 'lái xe lượn qua 3 chiếc gối đặt trên sàn', target: 6, unit: 'lần lượn qua' },
    { emo: '🏁', name: 'Đảo Về Đích', act: 'chòi chân từ vạch xuất phát về tới chỗ Gấu Ca Cao', target: 5, unit: 'lượt về đích' },
    { emo: '🛑', name: 'Đảo Phanh Đúng Vạch', act: 'chòi chân và dừng chân đúng trên vạch tape dán sẵn', target: 6, unit: 'lần dừng đúng' },
    { emo: '🧸', name: 'Đảo Chở Gấu', act: 'chở gấu bông trên xe đi một vòng mà không làm rơi gấu', target: 3, unit: 'vòng chở gấu' }
  ],
  'slide-std': [
    { emo: '🛝', name: 'Đảo Trượt Dốc', act: 'trượt cầu trượt gỗ và tiếp đất an toàn', target: 8, unit: 'lần trượt' },
    { emo: '🧗', name: 'Đảo Leo Lên', act: 'leo bậc lên đỉnh cầu trượt bằng hai tay bám', target: 6, unit: 'lượt leo' },
    { emo: '🦸', name: 'Đảo Siêu Nhân', act: 'trượt xuống và dang hai tay như siêu nhân khi tiếp đất', target: 6, unit: 'lần trượt' },
    { emo: '🔢', name: 'Đảo Đếm Ngược', act: 'ba mẹ đếm ngược 3-2-1 rồi bé mới trượt', target: 6, unit: 'lần trượt đúng hiệu lệnh' },
    { emo: '🎯', name: 'Đảo Tiếp Đất Đúng Ô', act: 'trượt xuống và đứng gọn trong ô tape dán dưới chân dốc', target: 6, unit: 'lần đứng đúng ô' }
  ]
};

const BEAR_SKINS: Record<string, { emo: string; name: string; bg: string; color: string }> = {
  cacao: { emo: '🐻', name: 'Gấu Ca Cao', bg: '#F7DFB9', color: '#8F6537' },
  honey: { emo: '🍯', name: 'Gấu Mật', bg: '#FFE9B8', color: '#D98E0B' },
  snow: { emo: '🐻‍❄️', name: 'Gấu Tuyết', bg: '#EBF5FB', color: '#5A7D9A' },
  cloud: { emo: '☁️', name: 'Gấu Mây', bg: '#EAF2D8', color: '#647646' }
};

function makeParentalChallenge() {
  const useMult = Math.random() > 0.5;
  if (useMult) {
    const a = Math.floor(Math.random() * 5) + 3;
    const b = Math.floor(Math.random() * 6) + 4;
    return { text: `${a} × ${b} = ?`, expected: a * b, ans: '' };
  }
  const a = Math.floor(Math.random() * 14) + 12;
  const b = Math.floor(Math.random() * 11) + 7;
  return { text: `${a} + ${b} = ?`, expected: a + b, ans: '' };
}

function KenboHeroContent() {
  const searchParams = useSearchParams();
  const {
    sessionKey,
    setSessionKey,
    childHeightCm,
    setChildHeightCm,
    vouchers,
    voucherClaims,
    setVouchers,
    setVoucherClaims,
    validateAndApplyVoucher,
    toast
  } = useStore();

  const [activeZone, setActiveZone] = useState<'islands' | 'minigames' | 'bear'>('islands');
  const [soundOn, setSoundOn] = useState(true);

  const [continueCode, setContinueCode] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [bearSkin, setBearSkin] = useState('cacao');
  const [childNickname, setChildNickname] = useState('');
  const [childWeightKg, setChildWeightKg] = useState('');
  const [parentPhoneLink, setParentPhoneLink] = useState('');
  const [installDate, setInstallDate] = useState('');
  const [streakCount, setStreakCount] = useState(1);
  const [petStats, setPetStats] = useState({ hunger: 75, thirst: 75, fun: 75, feedsLeft: 0 });
  const [tvMode, setTvMode] = useState(false);

  const [gameAge, setGameAge] = useState<string | null>(null);
  const [gameToy, setGameToy] = useState<string | null>(null);
  const [gameStars, setGameStars] = useState(0);
  const [gameDone, setGameDone] = useState<Record<string, boolean>>({});
  const [swingWins, setSwingWins] = useState(0);

  // Active Mission & Rhythm Coach State
  const [gameCur, setGameCur] = useState<number | null>(null);
  const [gameCount, setGameCount] = useState(0);
  const [rhythmPct, setRhythmPct] = useState(100);
  const [timerRunning, setTimerRunning] = useState(false);
  const [safetyChecked, setSafetyChecked] = useState(false);
  const [parentOk, setParentOk] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [celebrateTick, setCelebrateTick] = useState(0);
  const holdTimerRef = useRef<any>(null);

  // Mini-game Canvas State (3 Modes × 3 Levels)
  const [miniGameMode, setMiniGameMode] = useState<'swing' | 'balance' | 'race'>('swing');
  const [miniLevel, setMiniLevel] = useState<1 | 2 | 3>(1);
  const swingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const balSteerRef = useRef<-1 | 0 | 1>(0);
  const keySteerRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });

  const gameStateRef = useRef({
    t: 0,
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; color: string }[],
    // Mini-Game 1: Swing (calibrated parabolic reach + sticky moving platform)
    swMode: 'swing' as 'swing' | 'fly' | 'land' | 'miss',
    swX: 0,
    swY: 0,
    swVx: 0,
    swVy: 0,
    swWind: 0,
    swPlatX: 430,
    swPlatDir: 1,
    swLandOffsetX: 60,
    swStars: [] as { x: number; y: number; got: boolean }[],
    swCollected: 0,
    swStatusMsg: '',
    // Mini-Game 2: Balance (damped, responsive & fair)
    balAngle: 0,
    balVel: 0,
    balBearX: 0,
    balTimer: 0,
    balActive: false,
    balStars: 0,
    balItems: [] as { x: number; y: number; vy: number; kind: 'star' | 'weight' }[],
    balSpawnTick: 0,
    balResultMsg: '',
    // Mini-Game 3: Race (world-scrolling course + true physical finish line crossing)
    raceLane: 1,
    raceDrawY: 185,
    raceDist: 0,
    raceFinishWorldX: 1350,
    raceActive: false,
    raceCrossing: false,
    raceCoastX: 0,
    raceRibbonBroken: false,
    raceBoostFrames: 0,
    raceStars: 0,
    raceLives: 3,
    raceInvuln: 0,
    raceObs: [] as { worldX: number; lane: number; kind: 'pillow' | 'star' | 'apple'; collected?: boolean }[],
    raceResultMsg: ''
  });

  // Parental Portal Modal
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalUnlocked, setPortalUnlocked] = useState(false);
  const [portalTab, setPortalTab] = useState<'medal' | 'passport' | 'vouchers' | 'restore'>('medal');
  const [mathChallenge, setMathChallenge] = useState(() => makeParentalChallenge());
  const [restoreInput, setRestoreInput] = useState('');
  const medalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  const gameStarsRef = useRef(gameStars);
  gameStarsRef.current = gameStars;

  function playTone(freq: number, dur = 0.12, type: OscillatorType = 'sine') {
    if (!soundOnRef.current || typeof window === 'undefined') return;
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AC();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {}
  }

  function hydrateGameData(pr: any, vouchersList?: any[], claimsList?: any[]) {
    if (!pr) return;
    if (pr.sessionKey) setSessionKey(pr.sessionKey);
    if (pr.continueCode) setContinueCode(pr.continueCode);
    if (pr.referralCode) setReferralCode(pr.referralCode);
    if (pr.bearSkin) setBearSkin(pr.bearSkin);
    if (pr.childNickname) setChildNickname(pr.childNickname);
    if (pr.childHeightCm) setChildHeightCm(Number(pr.childHeightCm));
    if (pr.childWeightKg) setChildWeightKg(String(pr.childWeightKg));
    if (pr.parentPhone) setParentPhoneLink(pr.parentPhone);
    if (pr.installDate) setInstallDate(pr.installDate);
    if (pr.streakCount) setStreakCount(pr.streakCount);
    if (pr.petStats) {
      setPetStats({
        hunger: pr.petStats.hunger ?? 75,
        thirst: pr.petStats.thirst ?? 75,
        fun: pr.petStats.fun ?? 75,
        feedsLeft: pr.petStats.feedsLeft ?? 0
      });
    }
    if (pr.selectedAge) setGameAge(pr.selectedAge);
    const toyParam = searchParams.get('toy');
    const chosenToy = toyParam && MISSIONS[toyParam] ? toyParam : pr.selectedToyId;
    if (chosenToy) {
      setGameToy(chosenToy);
      if (chosenToy === 'pikler-tri' || chosenToy === 'horse') setMiniGameMode('balance');
      else if (chosenToy === 'ride-fox' || chosenToy === 'slide-std' || chosenToy === 'trial-home') setMiniGameMode('race');
      else setMiniGameMode('swing');
    }
    setGameStars(pr.stars || 0);
    setSwingWins(pr.swingWins || 0);
    setGameDone(pr.completedMissions || {});
    if (vouchersList) setVouchers(vouchersList);
    if (claimsList) setVoucherClaims(claimsList);
  }

  useEffect(() => {
    if (!sessionKey || sessionKey === 'default-family') return;
    fetch(`/api/v1/game?sessionKey=${encodeURIComponent(sessionKey)}`)
      .then((r) => r.json())
      .then((gRes) => {
        if (gRes.ok && gRes.progress) {
          hydrateGameData(gRes.progress, gRes.vouchers, gRes.claims);
        }
      })
      .catch(() => {});
  }, [sessionKey]);

  function persistGame(patch: any) {
    fetch('/api/v1/game', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionKey,
        selectedAge: gameAge,
        selectedToyId: gameToy,
        stars: gameStars,
        swingWins,
        bearSkin,
        childNickname,
        childHeightCm,
        childWeightKg: childWeightKg ? Number(childWeightKg) : null,
        parentPhone: parentPhoneLink,
        installDate,
        petStats,
        completedMissions: gameDone,
        ...patch
      })
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.ok) {
          if (res.claims) setVoucherClaims(res.claims);
          if (res.vouchers) setVouchers(res.vouchers);
          if (res.newlyUnlockedVouchers?.length) {
            const firstV = res.newlyUnlockedVouchers[0];
            toast(`🎁 Mở khóa Voucher ${firstV.voucherCode}: ${firstV.voucher?.title || ''}`);
          }
        }
      })
      .catch(() => {});
  }

  // Anti-spam Rhythm Cooldown (1.4s per rep)
  useEffect(() => {
    if (rhythmPct >= 100) return;
    const id = setInterval(() => {
      setRhythmPct((prev) => {
        const next = Math.min(100, prev + 8);
        if (next === 100 && prev < 100) playTone(660, 0.08);
        return next;
      });
    }, 105);
    return () => clearInterval(id);
  }, [rhythmPct]);

  // Real-second timer for duration missions
  useEffect(() => {
    if (!timerRunning || !gameToy || gameCur === null) return;
    const m = MISSIONS[gameToy][gameCur];
    const target = Math.max(1, Math.round(m.target * ageFactor));
    const id = setInterval(() => {
      setGameCount((prev) => {
        if (prev + 1 >= target) {
          setTimerRunning(false);
          setCelebrateTick((c) => c + 1);
          playTone(880, 0.25);
          toast('🎉 Đủ thời gian giữ tư thế rồi! Ba mẹ xác nhận cho bé nhé!');
          return target;
        }
        playTone(520, 0.05);
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, gameToy, gameCur, gameAge]);

  // Ballistic helper shared between live aim preview and actual release
  function computeSwingState(tVal: number, lvl: 1 | 2 | 3, wind: number) {
    const ax = 135;
    const ay = 34;
    const len = 128;
    const speedMult = lvl === 1 ? 1.3 : lvl === 2 ? 1.55 : 1.85;
    const ang = Math.sin(tVal * speedMult) * 0.85;
    const bx = ax + Math.sin(ang) * len;
    const by = ay + Math.cos(ang) * len;
    const vx = 3.85 + Math.max(0, Math.cos(ang)) * 1.45 + wind * 0.08;
    const vy = -(3.85 + Math.max(0, Math.sin(ang)) * 1.9);
    return { ax, ay, len, ang, bx, by, vx, vy };
  }

  function setupSwingLevel(lvl: 1 | 2 | 3) {
    const gs = gameStateRef.current;
    gs.swMode = 'swing';
    gs.t = 0.2;
    const maxW = lvl === 1 ? 0 : lvl === 2 ? 1 : 2;
    gs.swWind = maxW === 0 ? 0 : Math.round((Math.random() * 2 - 1) * maxW);
    gs.swPlatX = 435;
    gs.swPlatDir = 1;
    gs.swCollected = 0;
    gs.swStatusMsg = '';
    // Placed squarely along reachable parabolic flight arc
    gs.swStars =
      lvl === 1
        ? [
            { x: 280, y: 112, got: false },
            { x: 375, y: 122, got: false }
          ]
        : lvl === 2
        ? [
            { x: 270, y: 108, got: false },
            { x: 355, y: 108, got: false },
            { x: 440, y: 148, got: false }
          ]
        : [
            { x: 265, y: 104, got: false },
            { x: 350, y: 100, got: false },
            { x: 435, y: 140, got: false }
          ];
  }

  function startBalanceLevel(lvl: 1 | 2 | 3) {
    const gs = gameStateRef.current;
    gs.balAngle = 0;
    gs.balVel = 0;
    gs.balBearX = 0;
    gs.balTimer = 0;
    gs.balStars = 0;
    gs.balSpawnTick = 20;
    gs.balResultMsg = '';
    gs.balItems = [{ x: 350, y: 36, vy: 1.55, kind: 'star' }];
    gs.balActive = true;
    playTone(580, 0.1);
  }

  function buildFairRaceWave(worldX: number, lvl: 1 | 2 | 3, forceStar = false) {
    const items: { worldX: number; lane: number; kind: 'pillow' | 'star' | 'apple'; collected?: boolean }[] = [];
    const safeLane = Math.floor(Math.random() * 3);
    const otherLanes = [0, 1, 2].filter((l) => l !== safeLane);
    items.push({
      worldX,
      lane: safeLane,
      kind: forceStar || Math.random() < 0.78 ? 'star' : 'apple'
    });
    items.push({ worldX: worldX + 18, lane: otherLanes[0], kind: 'pillow' });
    if (lvl >= 2 && Math.random() < 0.55) {
      items.push({ worldX: worldX + 34, lane: otherLanes[1], kind: 'pillow' });
    }
    return items;
  }

  function startRaceLevel(lvl: 1 | 2 | 3) {
    const gs = gameStateRef.current;
    const finishWorldX = lvl === 1 ? 1350 : lvl === 2 ? 1850 : 2350;
    const gap = lvl === 1 ? 195 : lvl === 2 ? 175 : 155;
    gs.raceDist = 0;
    gs.raceFinishWorldX = finishWorldX;
    gs.raceLane = 1;
    gs.raceDrawY = 185;
    gs.raceStars = 0;
    gs.raceLives = lvl === 3 ? 2 : 3;
    gs.raceInvuln = 0;
    gs.raceCrossing = false;
    gs.raceCoastX = 0;
    gs.raceRibbonBroken = false;
    gs.raceBoostFrames = 0;
    gs.raceResultMsg = '';

    const obs: { worldX: number; lane: number; kind: 'pillow' | 'star' | 'apple'; collected?: boolean }[] = [];
    let wx = 340;
    let waveIdx = 0;
    // Leave clean 240px runway before finish line so finish crossing feels rewarding
    while (wx <= finishWorldX - 240) {
      obs.push(...buildFairRaceWave(wx, lvl, waveIdx < 4 || waveIdx % 2 === 0));
      wx += gap;
      waveIdx += 1;
    }
    gs.raceObs = obs;
    gs.raceActive = true;
    playTone(580, 0.1);
  }

  function releaseSwing() {
    const gs = gameStateRef.current;
    if (gs.swMode !== 'swing') return;
    const sw = computeSwingState(gs.t, miniLevel, gs.swWind);
    gs.swX = sw.bx;
    gs.swY = sw.by;
    gs.swVx = sw.vx;
    gs.swVy = sw.vy;
    gs.swMode = 'fly';
    gs.swStatusMsg = '';
    playTone(440, 0.1);
  }

  function handleWinMiniGame(modeName: string) {
    playTone(784, 0.28);
    const gs = gameStateRef.current;
    for (let i = 0; i < 28; i++) {
      gs.particles.push({
        x: 350,
        y: 160,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.7) * 9,
        life: 44,
        color: ['#F2B84B', '#C96A44', '#647646', '#4B8FB8'][i % 4]
      });
    }
    setSwingWins((prevWins) => {
      const nextWins = prevWins + 1;
      setPetStats((prevPet) => {
        const nextPet = { ...prevPet, feedsLeft: (prevPet.feedsLeft || 0) + 1, fun: Math.min(100, prevPet.fun + 10) };
        setGameStars((prevStars) => {
          const nextStars = prevStars + 1;
          persistGame({ swingWins: nextWins, stars: nextStars, petStats: nextPet });
          return nextStars;
        });
        return nextPet;
      });
      toast(`🏆 Thắng ${modeName} Cấp ${miniLevel}! (+1 ⭐ & +1 Thức ăn chăm Gấu!)`);
      return nextWins;
    });
  }

  useEffect(() => {
    setupSwingLevel(miniLevel);
    gameStateRef.current.balActive = false;
    gameStateRef.current.raceActive = false;
    gameStateRef.current.balResultMsg = '';
    gameStateRef.current.raceResultMsg = '';
  }, [miniGameMode, miniLevel]);

  // Smooth keyboard & hold-to-steer controls
  useEffect(() => {
    if (activeZone !== 'minigames') return;
    function onKeyDown(e: KeyboardEvent) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        if (document.activeElement?.tagName !== 'INPUT') e.preventDefault();
      }
      const gs = gameStateRef.current;
      if (miniGameMode === 'swing' && e.key === ' ') {
        releaseSwing();
      } else if (miniGameMode === 'balance') {
        if (e.key === 'ArrowLeft') keySteerRef.current.left = true;
        if (e.key === 'ArrowRight') keySteerRef.current.right = true;
      } else if (miniGameMode === 'race') {
        if (e.key === 'ArrowUp') {
          gs.raceLane = Math.max(0, gs.raceLane - 1);
          playTone(520, 0.06);
        }
        if (e.key === 'ArrowDown') {
          gs.raceLane = Math.min(2, gs.raceLane + 1);
          playTone(420, 0.06);
        }
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') keySteerRef.current.left = false;
      if (e.key === 'ArrowRight') keySteerRef.current.right = false;
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [activeZone, miniGameMode, miniLevel]);

  // 60fps Arena Loop with Cute Full-Body Bear & Calibrated Kid-Friendly Physics
  useEffect(() => {
    if (activeZone !== 'minigames') return;
    let rafId: number;
    const gs = gameStateRef.current;

    function loop() {
      const canvas = swingCanvasRef.current;
      if (canvas) {
        const c = canvas.getContext('2d');
        if (c) {
          gs.t += 0.016;
          const W = canvas.width;
          const H = canvas.height;
          c.clearRect(0, 0, W, H);

          const sky = c.createLinearGradient(0, 0, 0, H);
          sky.addColorStop(0, '#E9F5FC');
          sky.addColorStop(1, '#FFF8E7');
          c.fillStyle = sky;
          c.fillRect(0, 0, W, H);

          // Soft fluffy clouds
          c.fillStyle = 'rgba(255,255,255,0.88)';
          const cx1 = ((gs.t * 16) % (W + 120)) - 60;
          const cx2 = (((gs.t * 10) + 320) % (W + 120)) - 60;
          [cx1, cx2].forEach((cx, i) => {
            const cy = i === 0 ? 54 : 84;
            c.beginPath();
            c.arc(cx, cy, 18, 0, Math.PI * 2);
            c.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
            c.arc(cx + 38, cy, 16, 0, Math.PI * 2);
            c.fill();
          });

          const blink = Math.sin(gs.t * 1.4) > 0.96;
          const cape = gameStarsRef.current >= 30;

          if (miniGameMode === 'swing') {
            const platW = miniLevel === 1 ? 148 : miniLevel === 2 ? 122 : 102;
            const platY = 274;
            const needStars = miniLevel === 3 ? 2 : 1;

            if (miniLevel >= 2) {
              const spd = miniLevel === 2 ? 0.95 : 1.45;
              gs.swPlatX += gs.swPlatDir * spd;
              if (gs.swPlatX < 395) {
                gs.swPlatX = 395;
                gs.swPlatDir = 1;
              } else if (gs.swPlatX > W - platW - 28) {
                gs.swPlatX = W - platW - 28;
                gs.swPlatDir = -1;
              }
            }

            // Grass & wooden swing tower
            c.fillStyle = '#8A9B6A';
            c.fillRect(0, 296, W, 44);
            c.fillStyle = '#8F6537';
            c.beginPath();
            c.roundRect(18, 26, 152, 13, 6);
            c.fill();
            c.fillRect(30, 36, 14, 262);

            // Cushioned landing mat
            c.fillStyle = '#647646';
            c.strokeStyle = '#3E4C28';
            c.lineWidth = 2.5;
            c.beginPath();
            c.roundRect(gs.swPlatX, platY, platW, 24, 10);
            c.fill();
            c.stroke();
            c.fillStyle = '#FFF8E7';
            c.font = '800 13px Nunito, sans-serif';
            c.textAlign = 'center';
            c.fillText('🎯 BỤC ĐÁP ÊM', gs.swPlatX + platW / 2, platY + 16);

            // Floating Stars
            gs.swStars.forEach((st) => {
              if (!st.got) {
                drawCuteStar(c, st.x, st.y + Math.sin(gs.t * 4 + st.x) * 4, 15, gs.t * 1.4, true);
              }
            });

            const sw = computeSwingState(gs.t, miniLevel, gs.swWind);
            let bx = 0;
            let by = 0;
            let bearPose: any = { leftArm: -2.8, rightArm: 2.8, mood: 'excited', blink, hasCape: cape };
            let inPerfectWindow = false;

            if (gs.swMode === 'swing') {
              bx = sw.bx;
              by = sw.by;
              // Draw wooden rope & handle bar
              c.strokeStyle = '#8F6537';
              c.lineWidth = 4.5;
              c.beginPath();
              c.moveTo(sw.ax, sw.ay);
              c.lineTo(bx, by);
              c.stroke();
              c.strokeStyle = '#D95D39';
              c.lineWidth = 5;
              c.beginPath();
              c.moveTo(bx - 12, by);
              c.lineTo(bx + 12, by);
              c.stroke();

              // Predict trajectory dots simulating moving platform ahead in time!
              let px = sw.bx;
              let py = sw.by;
              let pvx = sw.vx;
              let pvy = sw.vy;
              let simPlatX = gs.swPlatX;
              let simPlatDir = gs.swPlatDir;
              const simSpd = miniLevel === 2 ? 0.95 : miniLevel === 3 ? 1.45 : 0;
              let hitMat = false;
              const maxDots = miniLevel === 1 ? 66 : miniLevel === 2 ? 44 : 28;
              for (let step = 1; step <= 70; step++) {
                if (miniLevel >= 2) {
                  simPlatX += simPlatDir * simSpd;
                  if (simPlatX < 395) {
                    simPlatX = 395;
                    simPlatDir = 1;
                  } else if (simPlatX > W - platW - 28) {
                    simPlatX = W - platW - 28;
                    simPlatDir = -1;
                  }
                }
                pvy += 0.22;
                pvx += gs.swWind * 0.006;
                px += pvx;
                py += pvy;
                if (py >= platY - 12 && px >= simPlatX && px <= simPlatX + platW) {
                  hitMat = true;
                  break;
                }
                if (step <= maxDots && step % 4 === 0 && py < 292) {
                  c.fillStyle = 'rgba(217, 93, 57, 0.55)';
                  c.beginPath();
                  c.arc(px, py, 3.2, 0, Math.PI * 2);
                  c.fill();
                }
              }
              inPerfectWindow = hitMat;

              bearPose = {
                leftArm: -2.75,
                rightArm: 2.75,
                leftLeg: 0.25 + Math.sin(gs.t * 3) * 0.2,
                rightLeg: -0.15 + Math.sin(gs.t * 3) * 0.2,
                bodyTilt: -sw.ang * 0.5,
                mood: hitMat ? 'excited' : 'happy',
                blink,
                hasCape: cape,
                scarfWave: 0.5
              };
              // Draw bear holding bar (center slightly below hand grip)
              drawCuteBear(c, bx, by + 34, 0.66, bearSkin, bearPose);
            } else {
              if (gs.swMode === 'fly') {
                gs.swVy += 0.22;
                gs.swVx += gs.swWind * 0.006;
                gs.swX += gs.swVx;
                gs.swY += gs.swVy;

                gs.swStars.forEach((st) => {
                  if (!st.got && Math.hypot(gs.swX - st.x, gs.swY - st.y) < 42) {
                    st.got = true;
                    gs.swCollected += 1;
                    playTone(920, 0.12);
                    for (let i = 0; i < 10; i++) {
                      gs.particles.push({
                        x: st.x,
                        y: st.y,
                        vx: (Math.random() - 0.5) * 5,
                        vy: (Math.random() - 0.5) * 5,
                        life: 24,
                        color: '#F2B84B'
                      });
                    }
                  }
                });

                // Landing onto cushion mat — lock swLandOffsetX so Gấu rides WITH moving platform!
                if (gs.swVy > 0 && gs.swY + 18 >= platY && gs.swY <= platY + 28 && gs.swX >= gs.swPlatX - 10 && gs.swX <= gs.swPlatX + platW + 10) {
                  gs.swLandOffsetX = Math.max(18, Math.min(platW - 18, gs.swX - gs.swPlatX));
                  gs.swX = gs.swPlatX + gs.swLandOffsetX;
                  gs.swY = platY - 22;
                  if (gs.swCollected >= needStars) {
                    gs.swMode = 'land';
                    gs.swStatusMsg = '🎉 Tuyệt vời! Gấu đáp êm & hái đủ sao!';
                    handleWinMiniGame('Đu dây hái sao');
                    setTimeout(() => setupSwingLevel(miniLevel), 1650);
                  } else {
                    gs.swMode = 'miss';
                    gs.swStatusMsg = `Đã đáp bục nhưng cần hái đủ ${needStars} ⭐ trên đường bay!`;
                    playTone(230, 0.2);
                    setTimeout(() => setupSwingLevel(miniLevel), 1400);
                  }
                } else if (gs.swY > 294 || gs.swX > W + 24 || gs.swX < -24) {
                  gs.swMode = 'miss';
                  gs.swStatusMsg = 'Ối! Chưa trúng bục rồi, canh vạch chấm tròn rồi thả lại nhé!';
                  playTone(200, 0.2);
                  setTimeout(() => setupSwingLevel(miniLevel), 1300);
                }
              } else if (gs.swMode === 'land') {
                // Keep bear anchored onto moving platform while celebrating!
                gs.swX = gs.swPlatX + gs.swLandOffsetX;
                gs.swY = platY - 22;
              }

              bx = gs.swX;
              by = gs.swY;
              drawCuteBear(c, bx, by, 0.68, bearSkin, {
                leftArm: gs.swMode === 'land' ? -2.4 + Math.sin(gs.t * 10) * 0.25 : -2.2,
                rightArm: gs.swMode === 'land' ? 2.4 - Math.sin(gs.t * 10) * 0.25 : 2.2,
                leftLeg: gs.swMode === 'land' ? -0.15 : 0.35,
                rightLeg: gs.swMode === 'land' ? 0.15 : -0.25,
                bodyTilt: gs.swMode === 'fly' ? 0.28 : 0,
                mood: gs.swMode === 'miss' ? 'oops' : 'excited',
                blink,
                hasCape: true,
                scarfWave: gs.swMode === 'land' ? 0.2 : 0.9
              });
            }

            // Top HUD
            c.fillStyle = '#43301D';
            c.font = '800 14px Nunito, sans-serif';
            c.textAlign = 'left';
            c.fillText(
              `Cấp ${miniLevel} · ⭐ Hái được: ${gs.swCollected}/${needStars} · Gió: ${gs.swWind > 0 ? `+${gs.swWind} →` : gs.swWind < 0 ? `← ${gs.swWind}` : 'Êm'}`,
              18,
              24
            );

            if (inPerfectWindow && gs.swMode === 'swing') {
              c.fillStyle = '#647646';
              c.beginPath();
              c.roundRect(W / 2 - 78, 36, 156, 30, 15);
              c.fill();
              c.fillStyle = '#FFFFFF';
              c.font = '900 14px Nunito, sans-serif';
              c.textAlign = 'center';
              c.fillText('✨ THẢ NGAY! ✓', W / 2, 56);
            } else if (gs.swStatusMsg) {
              c.fillStyle = gs.swMode === 'land' ? '#44542A' : '#8A3B1E';
              c.font = '800 15px Nunito, sans-serif';
              c.textAlign = 'center';
              c.fillText(gs.swStatusMsg, W / 2, 56);
            }
          } else if (miniGameMode === 'balance') {
            const targetSec = miniLevel === 1 ? 12 : miniLevel === 2 ? 15 : 18;
            const needStars = miniLevel === 1 ? 2 : miniLevel === 2 ? 3 : 4;
            const pivotX = W / 2;
            const pivotY = 250;

            // Grass & soft play mat under Montessori wooden balance board
            c.fillStyle = '#8A9B6A';
            c.fillRect(0, 296, W, 44);
            c.fillStyle = '#CFE0B0';
            c.beginPath();
            c.roundRect(W / 2 - 190, 284, 380, 14, 7);
            c.fill();

            // Rounded Montessori wooden rocker base (not a sharp unstable triangle!)
            c.fillStyle = '#8F6537';
            c.strokeStyle = '#43301D';
            c.lineWidth = 2.5;
            c.beginPath();
            c.arc(pivotX, 250, 36, 0, Math.PI);
            c.closePath();
            c.fill();
            c.stroke();

            // Top semi-circular Balance Safety Gauge
            c.save();
            c.translate(pivotX, 62);
            c.strokeStyle = '#E7D6B5';
            c.lineWidth = 9;
            c.beginPath();
            c.arc(0, 0, 36, Math.PI, 0);
            c.stroke();
            c.strokeStyle = Math.abs(gs.balAngle) < 0.38 ? '#647646' : Math.abs(gs.balAngle) < 0.56 ? '#E69F35' : '#C96A44';
            c.lineWidth = 9;
            c.beginPath();
            c.arc(0, 0, 36, Math.PI + 0.5, -0.5);
            c.stroke();
            const needleAng = -Math.PI / 2 + gs.balAngle * 1.4;
            c.strokeStyle = '#43301D';
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(Math.cos(needleAng) * 32, Math.sin(needleAng) * 32);
            c.stroke();
            c.restore();

            if (gs.balActive) {
              const steerDir =
                balSteerRef.current !== 0
                  ? balSteerRef.current
                  : (keySteerRef.current.right ? 1 : 0) - (keySteerRef.current.left ? 1 : 0);

              // Kid-friendly damped physics with gentle predictable breeze
              const windBreeze = Math.sin(gs.t * (0.9 + miniLevel * 0.3)) * (0.00075 * miniLevel);
              const springStabilize = -gs.balAngle * (miniLevel === 1 ? 0.0022 : 0.0012);
              const steerForce = steerDir * 0.0038;

              gs.balVel = (gs.balVel + windBreeze + springStabilize + steerForce) * 0.89;
              gs.balAngle += gs.balVel;
              gs.balBearX = Math.max(-0.82, Math.min(0.82, gs.balBearX + steerDir * 0.022 + gs.balAngle * 0.012));
              gs.balTimer += 0.016;

              gs.balSpawnTick += 1;
              const spawnInterval = miniLevel === 1 ? 56 : miniLevel === 2 ? 48 : 40;
              if (gs.balSpawnTick >= spawnInterval) {
                gs.balSpawnTick = 0;
                const isWeight = miniLevel >= 2 && Math.random() < (miniLevel === 2 ? 0.25 : 0.34);
                gs.balItems.push({
                  x: pivotX + (Math.random() - 0.5) * 240,
                  y: 24,
                  vy: 1.5 + miniLevel * 0.35,
                  kind: isWeight ? 'weight' : 'star'
                });
              }

              const bearWorldX = pivotX + Math.cos(gs.balAngle) * (gs.balBearX * 135);
              const bearWorldY = pivotY + Math.sin(gs.balAngle) * (gs.balBearX * 135) - 24;

              gs.balItems = gs.balItems.filter((it) => {
                it.y += it.vy;
                if (Math.hypot(it.x - bearWorldX, it.y - bearWorldY) < 40) {
                  if (it.kind === 'star') {
                    gs.balStars += 1;
                    playTone(880, 0.1);
                    for (let i = 0; i < 8; i++) {
                      gs.particles.push({
                        x: it.x,
                        y: it.y,
                        vx: (Math.random() - 0.5) * 4,
                        vy: (Math.random() - 0.5) * 4,
                        life: 20,
                        color: '#F2B84B'
                      });
                    }
                  } else {
                    gs.balVel += (it.x > bearWorldX ? -1 : 1) * 0.012;
                    playTone(210, 0.14, 'triangle');
                  }
                  return false;
                }
                return it.y < 292;
              });

              if (Math.abs(gs.balAngle) > 0.72) {
                gs.balActive = false;
                gs.balResultMsg = 'Ối! Ván nghiêng quá rồi — bấm Bắt đầu để giữ thăng bằng lại nhé!';
                playTone(190, 0.25);
              } else if (gs.balTimer >= targetSec) {
                gs.balActive = false;
                if (gs.balStars >= needStars) {
                  gs.balResultMsg = `🎉 Thăng bằng đỉnh cao! Hứng đủ ${gs.balStars} ⭐!`;
                  handleWinMiniGame('Giữ thăng bằng');
                } else {
                  playTone(260, 0.2);
                  gs.balResultMsg = `Hết giờ (${gs.balStars}/${needStars} ⭐) — giữ thêm 1 chút sao nữa là thắng!`;
                }
              }
            }

            // Falling stars & wooden blocks
            gs.balItems.forEach((it) => {
              if (it.kind === 'star') {
                drawCuteStar(c, it.x, it.y, 14, gs.t * 2, true);
              } else {
                drawCutePillow(c, it.x, it.y, 34, 22);
              }
            });

            // Wooden plank + Full-body cute bear balancing with outstretched arms!
            c.save();
            c.translate(pivotX, pivotY);
            c.rotate(gs.balAngle);
            c.fillStyle = '#C08A5A';
            c.strokeStyle = '#43301D';
            c.lineWidth = 2.4;
            c.beginPath();
            c.roundRect(-165, -9, 330, 18, 9);
            c.fill();
            c.stroke();

            drawCuteBear(c, gs.balBearX * 135, -36, 0.68, bearSkin, {
              leftArm: -1.65 + gs.balAngle * 1.1,
              rightArm: 1.65 + gs.balAngle * 1.1,
              leftLeg: -0.15,
              rightLeg: 0.15,
              bodyTilt: -gs.balAngle * 0.45,
              mood: Math.abs(gs.balAngle) > 0.5 ? 'oops' : 'focus',
              blink,
              hasCape: cape,
              scarfWave: Math.abs(gs.balAngle) * 1.2
            });
            c.restore();

            c.fillStyle = '#43301D';
            c.font = '800 14px Nunito, sans-serif';
            c.textAlign = 'left';
            c.fillText(
              gs.balActive
                ? `Cấp ${miniLevel} · ⏱ ${gs.balTimer.toFixed(1)}/${targetSec}s · ⭐ Hứng: ${gs.balStars}/${needStars}`
                : `Cấp ${miniLevel} · Bấm "Bắt đầu" · Giữ ⬅️ / ➡️ (hoặc chạm trái/phải khung) để hứng ${needStars} ⭐`,
              18,
              24
            );

            if (!gs.balActive && gs.balResultMsg) {
              c.fillStyle = gs.balResultMsg.includes('🎉') ? '#44542A' : '#8A3B1E';
              c.font = '800 14px Nunito, sans-serif';
              c.textAlign = 'center';
              c.fillText(gs.balResultMsg, W / 2, 118);
            }
          } else {
            // Game 3: True World-Scrolling 3-Lane Race + Real Finish-Line Crossing!
            const laneY = [110, 185, 260];
            const BEAR_BASE_X = 122;
            const finishWorldX = gs.raceFinishWorldX || (miniLevel === 1 ? 1350 : miniLevel === 2 ? 1850 : 2350);
            const needStars = miniLevel === 1 ? 3 : miniLevel === 2 ? 4 : 6;

            // Road surface
            c.fillStyle = '#F7DFB9';
            c.fillRect(0, 72, W, 230);

            // Scrolling lane dashes
            const dashOffset = -(gs.raceDist % 44);
            c.strokeStyle = '#FFF8E7';
            c.setLineDash([22, 22]);
            c.lineDashOffset = -dashOffset;
            c.lineWidth = 3;
            [148, 222].forEach((ly) => {
              c.beginPath();
              c.moveTo(0, ly);
              c.lineTo(W, ly);
              c.stroke();
            });
            c.setLineDash([]);
            c.lineDashOffset = 0;

            // Update smooth vertical lane transition
            gs.raceDrawY += (laneY[gs.raceLane] - gs.raceDrawY) * 0.28;

            if (gs.raceActive) {
              const boostBonus = gs.raceBoostFrames > 0 ? 1.8 : 0;
              if (gs.raceBoostFrames > 0) gs.raceBoostFrames -= 1;
              const baseSpd = 2.8 + miniLevel * 0.65 + (gs.raceDist / finishWorldX) * 0.9 + boostBonus;
              gs.raceDist += baseSpd;
              if (gs.raceInvuln > 0) gs.raceInvuln -= 1;

              gs.raceObs.forEach((ob) => {
                if (ob.collected) return;
                const obScreenX = BEAR_BASE_X + (ob.worldX - gs.raceDist);
                if (Math.abs(obScreenX - BEAR_BASE_X) < 34 && ob.lane === gs.raceLane) {
                  if (ob.kind === 'star') {
                    ob.collected = true;
                    gs.raceStars += 1;
                    playTone(880, 0.1);
                    for (let i = 0; i < 6; i++) {
                      gs.particles.push({
                        x: BEAR_BASE_X,
                        y: gs.raceDrawY,
                        vx: (Math.random() - 0.5) * 4,
                        vy: (Math.random() - 0.5) * 4,
                        life: 18,
                        color: '#F2B84B'
                      });
                    }
                  } else if (ob.kind === 'apple') {
                    ob.collected = true;
                    gs.raceBoostFrames = 40;
                    playTone(1040, 0.14);
                  } else if (gs.raceInvuln === 0) {
                    ob.collected = true;
                    gs.raceLives -= 1;
                    gs.raceInvuln = 55;
                    playTone(170, 0.2, 'sawtooth');
                    if (gs.raceLives <= 0) {
                      gs.raceActive = false;
                      gs.raceResultMsg = 'Hết tim rồi! Bấm "Xuất phát!" để đua lại nhé!';
                    }
                  }
                }
              });

              // Physical Finish-Line Crossing Check: front wheel reaches checkered finishWorldX!
              if (gs.raceDist >= finishWorldX) {
                gs.raceActive = false;
                gs.raceCrossing = true;
                gs.raceRibbonBroken = true;
                gs.raceCoastX = 0;
                if (gs.raceStars >= needStars) {
                  gs.raceResultMsg = `🏁 Gấu cán đích rực rỡ với ${gs.raceStars} ⭐!`;
                  handleWinMiniGame('Đua xe né gối');
                } else {
                  playTone(250, 0.2);
                  gs.raceResultMsg = `Gấu đã qua vạch đích nhưng mới ăn ${gs.raceStars}/${needStars} ⭐ — thử lại nhé!`;
                }
              }
            } else if (gs.raceCrossing && gs.raceCoastX < 74) {
              // Coast smoothly +74px past the finish line for celebratory crossing!
              gs.raceCoastX += 2.6;
            }

            // Draw real Checkered Finish Line + Arch entering from right when approaching end
            const finishScreenX = BEAR_BASE_X + (finishWorldX - gs.raceDist);
            if (finishScreenX <= W + 60 && finishScreenX >= -80) {
              const sq = 14;
              for (let row = 0; row < 16; row++) {
                for (let col = 0; col < 2; col++) {
                  c.fillStyle = (row + col) % 2 === 0 ? '#3A2817' : '#FFFBF1';
                  c.fillRect(finishScreenX + col * sq, 72 + row * 14.375, sq, 14.375);
                }
              }
              // Finish Arch Banner
              c.fillStyle = '#C96A44';
              c.strokeStyle = '#43301D';
              c.lineWidth = 2;
              c.beginPath();
              c.roundRect(finishScreenX - 24, 42, 74, 26, 13);
              c.fill();
              c.stroke();
              c.fillStyle = '#FFF8E7';
              c.font = '900 13px Nunito, sans-serif';
              c.textAlign = 'center';
              c.fillText('🏁 ĐÍCH', finishScreenX + 13, 59);

              // Red finish ribbon across road (snaps when crossed!)
              if (!gs.raceRibbonBroken) {
                c.strokeStyle = '#E24B3B';
                c.lineWidth = 4;
                c.beginPath();
                c.moveTo(finishScreenX + 4, 76);
                c.lineTo(finishScreenX + 4, 298);
                c.stroke();
              }
            }

            // Draw visible world-space obstacles & collectibles
            gs.raceObs.forEach((ob) => {
              if (ob.collected) return;
              const sx = BEAR_BASE_X + (ob.worldX - gs.raceDist);
              if (sx < -45 || sx > W + 45) return;
              const oy = laneY[ob.lane];
              if (ob.kind === 'star') drawCuteStar(c, sx, oy, 14, gs.t * 2.5, true);
              else if (ob.kind === 'apple') drawCuteApple(c, sx, oy, 13);
              else drawCutePillow(c, sx, oy, 42, 26);
            });

            const bearDrawX = BEAR_BASE_X + gs.raceCoastX;
            c.globalAlpha = gs.raceInvuln > 0 && Math.floor(gs.raceInvuln / 5) % 2 === 0 ? 0.45 : 1;
            drawWoodenFoxBike(
              c,
              bearDrawX,
              gs.raceDrawY + 4,
              gs.raceActive || (gs.raceCrossing && gs.raceCoastX < 74) ? gs.t * 9 : 0,
              bearSkin,
              cape,
              gs.raceInvuln > 0 ? 'oops' : 'excited'
            );
            c.globalAlpha = 1;

            const pct = Math.min(100, Math.round((gs.raceDist / finishWorldX) * 100));
            c.fillStyle = '#43301D';
            c.font = '800 14px Nunito, sans-serif';
            c.textAlign = 'left';
            c.fillText(
              `Cấp ${miniLevel} · ${'❤️'.repeat(Math.max(0, gs.raceLives))} · ⭐ ${gs.raceStars}/${needStars} · Quãng đường: ${pct}%`,
              18,
              24
            );

            if (!gs.raceActive && gs.raceResultMsg) {
              c.fillStyle = gs.raceResultMsg.includes('🏁') ? '#44542A' : '#8A3B1E';
              c.font = '800 15px Nunito, sans-serif';
              c.textAlign = 'center';
              c.fillText(gs.raceResultMsg, W / 2, 52);
            }
          }

          // Confetti particles
          gs.particles = gs.particles.filter((pt) => {
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.life -= 1;
            c.fillStyle = pt.color;
            c.globalAlpha = Math.max(0, pt.life / 44);
            c.beginPath();
            c.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
            c.fill();
            c.globalAlpha = 1;
            return pt.life > 0;
          });
        }
      }
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [activeZone, miniGameMode, miniLevel, bearSkin]);

  function careBear(kind: 'hunger' | 'thirst' | 'fun', label: string) {
    if (petStats.feedsLeft <= 0) {
      toast('Gấu hết lượt thức ăn rồi! Bé hoàn thành Đảo vận động (+2) hoặc thắng Mini-game (+1) để kiếm thêm nhé!');
      return;
    }
    const nextPet = {
      ...petStats,
      [kind]: Math.min(100, (petStats[kind] || 70) + 15),
      feedsLeft: Math.max(0, petStats.feedsLeft - 1)
    };
    const nextStars = gameStars + 1;
    setPetStats(nextPet);
    setGameStars(nextStars);
    persistGame({ petStats: nextPet, stars: nextStars });
    playTone(740, 0.14);
    toast(`${label} — Gấu vui quá! (+1 ⭐)`);
  }

  function speakMission(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast('Trình duyệt chưa hỗ trợ giọng đọc tự động');
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'vi-VN';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
    toast('🔊 Đang đọc hướng dẫn cho bé...');
  }

  function startHoldConfirm() {
    if (parentOk || holdTimerRef.current) return;
    const start = Date.now();
    holdTimerRef.current = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / 1500) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        setParentOk(true);
        playTone(880, 0.18);
        toast('✓ Ba mẹ đã xác nhận bé hoàn thành vận động thật!');
      }
    }, 45);
  }

  function stopHoldConfirm() {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (!parentOk) setHoldProgress(0);
  }

  function openParentalPortal(targetTab: 'medal' | 'passport' | 'vouchers' | 'restore' = 'medal') {
    setPortalTab(targetTab);
    if (!portalUnlocked) setMathChallenge(makeParentalChallenge());
    setPortalOpen(true);
  }

  function drawMedalCard() {
    const cv = medalCanvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const skin = BEAR_SKINS[bearSkin] || BEAR_SKINS.cacao;
    ctx.fillStyle = '#FFFBF1';
    ctx.fillRect(0, 0, 800, 1000);
    ctx.strokeStyle = '#8F6537';
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 752, 952);
    ctx.fillStyle = '#FFE9B8';
    ctx.fillRect(50, 50, 700, 220);
    ctx.fillStyle = '#43301D';
    ctx.font = '800 42px Baloo 2, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THẺ HUY CHƯƠNG KENBO HERO', 400, 120);
    ctx.font = '700 26px Nunito, sans-serif';
    ctx.fillStyle = '#8F6537';
    ctx.fillText(`Bé ${childNickname || 'Siêu Nhí'} · ${gameStars} ⭐ · Chuỗi ${streakCount} ngày`, 400, 175);
    ctx.fillText(`${skin.name} — Cấp ${bearLevel[1]}`, 400, 220);

    // Draw full-body cute bear instead of emoji
    drawCuteBear(ctx, 400, 415, 1.9, bearSkin, {
      leftArm: -2.1,
      rightArm: 2.1,
      mood: 'excited',
      hasCape: gameStars >= 30
    });

    ctx.fillStyle = '#F2F7E3';
    ctx.fillRect(70, 510, 660, 160);
    ctx.strokeStyle = '#647646';
    ctx.lineWidth = 4;
    ctx.strokeRect(70, 510, 660, 160);
    ctx.fillStyle = '#44542A';
    ctx.font = '800 28px Nunito, sans-serif';
    ctx.fillText(`Đã hoàn thành ${Object.keys(gameDone).length} Đảo Vận Động`, 400, 575);
    ctx.font = '700 22px Nunito, sans-serif';
    ctx.fillText('Vận động khỏe mỗi ngày — Giảm TV & iPad cùng Kenbo', 400, 625);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(90, 720, 180, 180);
    ctx.strokeStyle = '#43301D';
    ctx.lineWidth = 3;
    ctx.strokeRect(90, 720, 180, 180);
    ctx.fillStyle = '#43301D';
    for (let r = 0; r < 9; r++) {
      for (let col = 0; col < 9; col++) {
        const seed = (referralCode.charCodeAt((r + col) % Math.max(1, referralCode.length)) + r * 7 + col * 13) % 3;
        if (seed !== 0 || (r < 2 && col < 2) || (r > 6 && col < 2) || (r < 2 && col > 6)) {
          ctx.fillRect(108 + col * 16, 738 + r * 16, 12, 12);
        }
      }
    }
    ctx.textAlign = 'left';
    ctx.font = '800 26px Nunito, sans-serif';
    ctx.fillStyle = '#C96A44';
    ctx.fillText(`MÃ GIỚI THIỆU: ${referralCode}`, 300, 775);
    ctx.fillStyle = '#43301D';
    ctx.font = '700 21px Nunito, sans-serif';
    ctx.fillText('Quét mã hoặc nhập link mời để bé chơi thử', 300, 818);
    ctx.fillText('và nhận ngay Voucher 150.000₫ (REF150K)!', 300, 852);
    ctx.fillStyle = '#7A6650';
    ctx.font = '700 18px Nunito, sans-serif';
    ctx.fillText(`dochoikenbo.com/kenbo-hero?ref=${referralCode}`, 300, 892);
  }

  useEffect(() => {
    if (portalOpen && portalUnlocked && portalTab === 'medal') {
      setTimeout(drawMedalCard, 50);
    }
  }, [portalOpen, portalUnlocked, portalTab, bearSkin, gameStars, childNickname, referralCode]);

  const ageFactor = gameAge === '2-3' ? 0.6 : gameAge === '3-4' ? 0.8 : gameAge === '5-7' ? 1.3 : 1;
  const missionTarget = (m: Mission) => Math.max(1, Math.round(m.target * ageFactor));
  const gameReady = Boolean(gameAge && gameToy && MISSIONS[gameToy]);
  const doneCount = Object.keys(gameDone).length;
  const bearLevel =
    gameStars >= 30
      ? ['🦸', 'Gấu Siêu Nhân']
      : gameStars >= 16
      ? ['💪', 'Gấu Khỏe']
      : gameStars >= 6
      ? ['🧣', 'Gấu Nhí']
      : [(BEAR_SKINS[bearSkin] || BEAR_SKINS.cacao).emo, 'Gấu Con'];

  const curMission = gameReady && gameCur !== null ? MISSIONS[gameToy!][gameCur] : null;
  const isTimeMission = curMission ? curMission.unit.includes('giây') : false;

  return (
    <main className="wrap" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span>/</span>
        <span>🎮 Game Kenbo Hero 2.0</span>
      </nav>

      <section className={`game-shell ${tvMode ? 'tv-mode' : ''}`} aria-label="Game Kenbo Hero 2.0" style={{ marginTop: 10 }}>
        {/* HEADER STATUS BAR */}
        <div className="game-top">
          <BearAvatar skin={bearSkin} hasCape={gameStars >= 30} size={82} mood={gameStars >= 6 ? 'excited' : 'happy'} />
          <div style={{ flex: 1, minWidth: 230 }}>
            <h1 style={{ fontSize: '1.45rem' }}>
              {(BEAR_SKINS[bearSkin] || BEAR_SKINS.cacao).name} — Cấp {bearLevel[1]}
              {childNickname ? ` (Bé ${childNickname})` : ''}
            </h1>
            <p>
              Mã khôi phục: <strong style={{ color: 'var(--wood-d)' }}>{continueCode || '...'}</strong> · Chuỗi:{' '}
              <strong style={{ color: 'var(--clay)' }}>🔥 {streakCount} ngày</strong> · Thức ăn Gấu:{' '}
              <strong>🍎 {petStats.feedsLeft} lượt</strong>
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '.82rem', minHeight: '2.1rem' }} onClick={() => setTvMode(!tvMode)}>
                {tvMode ? '↙ Thu nhỏ' : '📺 Chế độ TV'}
              </button>
              <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '.82rem', minHeight: '2.1rem' }} onClick={() => setSoundOn(!soundOn)}>
                {soundOn ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt'}
              </button>
              <button className="btn btn-sun" style={{ padding: '6px 12px', fontSize: '.82rem', minHeight: '2.1rem' }} onClick={() => openParentalPortal('medal')}>
                🏅 Thẻ Huy Chương QR
              </button>
              <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '.82rem', minHeight: '2.1rem' }} onClick={() => openParentalPortal('passport')}>
                👨‍👩‍👧 Cổng Bố Mẹ ({voucherClaims.length} Voucher)
              </button>
            </div>
          </div>
          <div className="starbar">
            <div>
              <span className="n">{gameStars}</span> ⭐{' '}
              <span style={{ color: 'var(--ink2)', fontWeight: 800 }}>
                · Mốc: {gameStars < 6 ? '6⭐' : gameStars < 16 ? '16⭐' : gameStars < 30 ? '30⭐' : 'Tối đa!'}
              </span>
            </div>
            <div className="progress">
              <i style={{ width: `${Math.min(100, Math.round((gameStars / 30) * 100))}%` }}></i>
            </div>
          </div>
        </div>

        {/* 3 CLEAN ZONE TABS */}
        <div className="hero-tabs">
          <button className={`hero-tab ${activeZone === 'islands' ? 'on' : ''}`} onClick={() => setActiveZone('islands')}>
            🏝️ 1. Bản Đồ 5 Đảo &amp; Buồng Tập Thật
          </button>
          <button className={`hero-tab ${activeZone === 'minigames' ? 'on' : ''}`} onClick={() => setActiveZone('minigames')}>
            🕹️ 2. Đấu Trường 3 Mini-Game (3 Cấp Độ)
          </button>
          <button className={`hero-tab ${activeZone === 'bear' ? 'on' : ''}`} onClick={() => setActiveZone('bear')}>
            🐻 3. Nhà Gấu &amp; Kho Voucher ({voucherClaims.length})
          </button>
        </div>

        {/* ZONE 1: ISLANDS & FULL-BODY BEAR EXERCISE COACH */}
        {activeZone === 'islands' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="gpanel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
              <div>
                <h4>1 · Chọn độ tuổi của bé</h4>
                <div className="gchips">
                  {['2-3', '3-4', '4-5', '5-7'].map((ag) => (
                    <button
                      key={ag}
                      className={`gchip ${gameAge === ag ? 'on' : ''}`}
                      onClick={() => {
                        setGameAge(ag);
                        setGameCur(null);
                        persistGame({ selectedAge: ag });
                      }}
                    >
                      {ag.replace('-', '–')} tuổi
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4>2 · Chọn góc chơi tại nhà hoặc đồ chơi Kenbo</h4>
                <div className="gchips">
                  {[
                    ['trial-home', '🌱 Chưa có đồ chơi (Chơi thử tại nhà)'],
                    ['xadu-full', 'Xà đu đa năng'],
                    ['pikler-tri', 'Pikler tam giác'],
                    ['horse', 'Ngựa bập bênh'],
                    ['ride-fox', 'Xe chòi chân'],
                    ['slide-std', 'Cầu trượt gỗ']
                  ].map(([tid, tname]) => (
                    <button
                      key={tid}
                      className={`gchip toy ${gameToy === tid ? 'on' : ''}`}
                      onClick={() => {
                        setGameToy(tid);
                        setGameCur(null);
                        if (tid === 'pikler-tri' || tid === 'horse') setMiniGameMode('balance');
                        else if (tid === 'ride-fox' || tid === 'slide-std' || tid === 'trial-home') setMiniGameMode('race');
                        else setMiniGameMode('swing');
                        persistGame({ selectedToyId: tid });
                      }}
                    >
                      {tname}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="gpanel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <h4 style={{ margin: 0 }}>3 · Hành trình 5 Đảo Vận Động (Mở khóa tuần tự Đảo 1 → Đảo 5)</h4>
                {gameToy === 'trial-home' && (
                  <Link href="/vr-studio" className="btn btn-sage" style={{ padding: '6px 12px', fontSize: '.82rem', minHeight: '2rem' }}>
                    🥽 Ướm thử đồ thật vào phòng ({childHeightCm} cm)
                  </Link>
                )}
              </div>

              {!gameReady ? (
                <p style={{ color: 'var(--ink2)', fontWeight: 700, textAlign: 'center', padding: '22px 0' }}>
                  🔒 Hãy chọn đủ Tuổi của bé (Mục 1) và Bộ đồ chơi / Chơi thử tại nhà (Mục 2) ở trên để mở bản đồ 5 đảo.
                </p>
              ) : (
                <div className="island-track">
                  {MISSIONS[gameToy!].map((m, idx) => {
                    const key = `${gameToy}-${idx}`;
                    const isDone = Boolean(gameDone[key]);
                    const isUnlocked = idx === 0 || Boolean(gameDone[`${gameToy}-${idx - 1}`]) || isDone;
                    return (
                      <button
                        key={key}
                        disabled={!isUnlocked}
                        className={`island-step ${isDone ? 'done' : ''} ${gameCur === idx ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}`}
                        onClick={() => {
                          setGameCur(idx);
                          setGameCount(0);
                          setTimerRunning(false);
                          setRhythmPct(100);
                          setParentOk(false);
                          setSafetyChecked(false);
                          setHoldProgress(0);
                        }}
                      >
                        <span style={{ fontSize: '.74rem', fontWeight: 900, color: 'var(--wood-d)' }}>ĐẢO {idx + 1}</span>
                        <span style={{ fontSize: '1.85rem' }}>{isUnlocked ? m.emo : '🔒'}</span>
                        <strong style={{ fontSize: '.88rem' }}>{m.name}</strong>
                        <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>
                          {isDone ? '✓ Đã xong (+2 ⭐)' : isUnlocked ? `${missionTarget(m)} ${m.unit}` : `Xong Đảo ${idx} để mở`}
                        </small>
                      </button>
                    );
                  })}
                </div>
              )}

              {curMission && gameCur !== null && (
                <div className="mission" style={{ marginTop: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h4 style={{ margin: 0 }}>
                      {curMission.emo} {curMission.name}
                    </h4>
                    <button
                      type="button"
                      className="btn btn-sun"
                      style={{ padding: '6px 12px', fontSize: '.82rem', minHeight: '2.1rem' }}
                      onClick={() =>
                        speakMission(
                          `Chào bé! Nhiệm vụ ${curMission.name} là hãy ${curMission.act}, đủ ${missionTarget(curMission)} ${curMission.unit} nhé!`
                        )
                      }
                    >
                      🔊 Gấu đọc cho bé nghe
                    </button>
                  </div>

                  <p style={{ marginTop: 8, textAlign: 'left' }}>
                    Nhiệm vụ thật: bé hãy <strong>{curMission.act}</strong> — đủ{' '}
                    <strong>
                      {missionTarget(curMission)} {curMission.unit}
                    </strong>
                    .
                  </p>

                  {/* BƯỚC AN TOÀN BẮT BUỘC TRƯỚC KHI BẮT ĐẦU TẬP */}
                  <label className={`safety-gate-box ${safetyChecked ? 'checked' : ''}`}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: '.9rem', color: safetyChecked ? '#44542A' : '#8A3B1E' }}>
                      <input
                        type="checkbox"
                        checked={safetyChecked}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSafetyChecked(checked);
                          if (!checked) {
                            setTimerRunning(false);
                          } else {
                            playTone(680, 0.12);
                            setCelebrateTick((c) => c + 1);
                            toast('✓ Đã mở khóa buổi tập! Bé làm theo mẫu của Gấu nhé!');
                          }
                        }}
                        style={{ width: 20, height: 20, accentColor: '#647646', flex: 'none' }}
                      />
                      <span>
                        🛡️ Bước 1 (Bắt buộc): Ba mẹ đã trải thảm êm, kiểm tra khung chắc chắn &amp; vùng an toàn 50 cm quanh bé
                      </span>
                    </span>
                    <span
                      style={{
                        fontSize: '.76rem',
                        fontWeight: 900,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: safetyChecked ? '#647646' : '#C96A44',
                        color: '#fff'
                      }}
                    >
                      {safetyChecked ? '✓ Đã sẵn sàng tập' : '🔒 Cần tích trước khi chơi'}
                    </span>
                  </label>

                  {/* 2-COLUMN WORKOUT STAGE: FULL-BODY BEAR COACH LEFT + COUNTER RIGHT */}
                  <div className="mission-coach-grid">
                    <div>
                      <BearExerciseDemo
                        toyId={gameToy!}
                        missionIdx={gameCur}
                        missionName={curMission.name}
                        skin={bearSkin}
                        hasCape={gameStars >= 30}
                        repTrigger={celebrateTick}
                        isHoldingTime={timerRunning}
                        isCompleted={gameCount >= missionTarget(curMission)}
                      />
                    </div>

                    <div className="mission-ctrl-col">
                      <div className="bigcount">
                        {gameCount} / {missionTarget(curMission)}
                      </div>

                      {isTimeMission ? (
                        <div style={{ margin: '8px 0', display: 'grid', justifyItems: 'center', gap: 6 }}>
                          <button
                            className="tapbtn"
                            style={{
                              background: !safetyChecked ? '#D9CBB5' : timerRunning ? 'var(--clay)' : 'var(--sage-d)',
                              color: !safetyChecked ? '#7A6650' : '#fff',
                              width: 136,
                              height: 136,
                              opacity: !safetyChecked ? 0.75 : 1
                            }}
                            disabled={!safetyChecked || gameCount >= missionTarget(curMission)}
                            onClick={() => setTimerRunning(!timerRunning)}
                          >
                            {!safetyChecked
                              ? '🔒 TÍCH AN TOÀN\nTRƯỚC KHI TẬP'
                              : gameCount >= missionTarget(curMission)
                              ? 'ĐỦ GIÂY ✓'
                              : timerRunning
                              ? 'ĐANG ĐẾM\n(Tạm dừng)'
                              : 'BẮT ĐẦU\nĐẾM GIÂY'}
                          </button>
                          <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>
                            ⏱️ Đồng hồ chạy theo giây thực tế
                          </small>
                        </div>
                      ) : (
                        <div style={{ margin: '8px 0', width: '100%' }}>
                          <div className="rhythm-bar">
                            <i style={{ width: `${rhythmPct}%` }} />
                          </div>
                          <button
                            className="tapbtn"
                            disabled={!safetyChecked || rhythmPct < 100 || gameCount >= missionTarget(curMission)}
                            style={{
                              opacity: !safetyChecked || rhythmPct < 100 ? 0.55 : 1,
                              background: !safetyChecked ? '#D9CBB5' : undefined,
                              color: !safetyChecked ? '#7A6650' : undefined
                            }}
                            onClick={() => {
                              if (!safetyChecked) return;
                              const target = missionTarget(curMission);
                              if (gameCount < target && rhythmPct >= 100) {
                                const next = gameCount + 1;
                                setGameCount(next);
                                setRhythmPct(0);
                                setCelebrateTick((c) => c + 1);
                                playTone(540 + next * 25, 0.1);
                              }
                            }}
                          >
                            {!safetyChecked
                              ? '🔒 TÍCH AN TOÀN\nĐỂ BẮT ĐẦU'
                              : gameCount >= missionTarget(curMission)
                              ? 'ĐỦ LƯỢT ✓'
                              : rhythmPct < 100
                              ? `CHỜ NHỊP\n${rhythmPct}%`
                              : 'HOÀN THÀNH\n+1 LƯỢT'}
                          </button>
                          <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>
                            🥁 Nhịp tập 1.4 giây/lượt chống bấm liên thanh — mỗi lượt Gấu thực hiện lại 1 lần
                          </small>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rowbtns" style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 14 }}>
                    <button
                      type="button"
                      className={`btn hold-btn ${parentOk ? 'ok' : ''}`}
                      disabled={gameCount < missionTarget(curMission) || !safetyChecked || parentOk}
                      onPointerDown={startHoldConfirm}
                      onPointerUp={stopHoldConfirm}
                      onPointerLeave={stopHoldConfirm}
                      onPointerCancel={stopHoldConfirm}
                    >
                      <span className="hold-fill" style={{ width: `${parentOk ? 100 : holdProgress}%` }} />
                      <span style={{ position: 'relative', zIndex: 1 }}>
                        {parentOk
                          ? '✓ Ba mẹ đã xác nhận thành công'
                          : holdProgress > 0
                          ? `Đang xác nhận... ${holdProgress}%`
                          : '👨‍👩‍👧 Ấn GIỮ 1.5 giây để xác nhận bé làm thật'}
                      </span>
                    </button>
                    <button
                      className="btn btn-wood"
                      disabled={!parentOk}
                      onClick={() => {
                        const key = `${gameToy}-${gameCur}`;
                        const isFirst = !gameDone[key];
                        const nextDone = { ...gameDone, [key]: true };
                        const nextStars = isFirst ? gameStars + 2 : gameStars;
                        const nextPet = isFirst ? { ...petStats, feedsLeft: petStats.feedsLeft + 2 } : petStats;
                        setGameDone(nextDone);
                        setGameStars(nextStars);
                        setPetStats(nextPet);
                        setGameCur(null);
                        setParentOk(false);
                        setSafetyChecked(false);
                        setHoldProgress(0);
                        persistGame({ stars: nextStars, completedMissions: nextDone, petStats: nextPet });
                        playTone(880, 0.25);
                        toast(
                          isFirst
                            ? '🎉 Bé nhận +2 ⭐ & +2 Thức ăn cho Gấu! Đảo tiếp theo đã mở!'
                            : '✓ Bé vừa ôn lại đảo thành công!'
                        );
                      }}
                    >
                      Nhận 2 sao ⭐⭐ &amp; +2 🍎
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ZONE 2: 3 UPGRADED MINI-GAMES */}
        {activeZone === 'minigames' && (
          <div className="gpanel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <h4 style={{ margin: 0 }}>🕹️ Đấu trường 3 Mini-Game (Chạm màn hình hoặc Phím mũi tên / Space)</h4>
              <span style={{ fontWeight: 800, color: 'var(--clay)' }}>
                Số trận thắng: {swingWins} · Mỗi lần thắng tặng +1 ⭐ &amp; +1 🍎 Thức ăn
              </span>
            </div>

            <div className="mgame-tabs">
              <button className={`mgame-tab ${miniGameMode === 'swing' ? 'on' : ''}`} onClick={() => setMiniGameMode('swing')}>
                🪂 Đu dây hái sao (Xà đu)
              </button>
              <button className={`mgame-tab ${miniGameMode === 'balance' ? 'on' : ''}`} onClick={() => setMiniGameMode('balance')}>
                ⚖️ Thăng bằng hứng sao (Pikler / Ngựa)
              </button>
              <button className={`mgame-tab ${miniGameMode === 'race' ? 'on' : ''}`} onClick={() => setMiniGameMode('race')}>
                🦊 Đua xe né gối (Xe chòi / Nhà)
              </button>
            </div>

            <div className="lvl-pills">
              {[
                [1, '🌟 Cấp 1: Dễ cho bé'],
                [2, '🔥 Cấp 2: Khéo léo'],
                [3, '👑 Cấp 3: Siêu anh hùng']
              ].map(([lv, label]) => (
                <button
                  key={lv}
                  className={`lvl-pill ${miniLevel === lv ? 'on' : ''}`}
                  onClick={() => setMiniLevel(lv as 1 | 2 | 3)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mgame-stage-wrap">
              <canvas
                id="swing"
                ref={swingCanvasRef}
                width={700}
                height={340}
                onPointerDown={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const relX = (e.clientX - rect.left) / rect.width;
                  const relY = (e.clientY - rect.top) / rect.height;
                  if (miniGameMode === 'swing') {
                    releaseSwing();
                  } else if (miniGameMode === 'balance') {
                    if (!gameStateRef.current.balActive) startBalanceLevel(miniLevel);
                    balSteerRef.current = relX < 0.5 ? -1 : 1;
                  } else if (miniGameMode === 'race') {
                    if (!gameStateRef.current.raceActive) startRaceLevel(miniLevel);
                    const targetLane = relY < 0.42 ? 0 : relY < 0.68 ? 1 : 2;
                    gameStateRef.current.raceLane = targetLane;
                    playTone(500 - targetLane * 60, 0.05);
                  }
                }}
                onPointerUp={() => {
                  balSteerRef.current = 0;
                }}
                onPointerLeave={() => {
                  balSteerRef.current = 0;
                }}
                onPointerCancel={() => {
                  balSteerRef.current = 0;
                }}
              />
            </div>

            {miniGameMode === 'swing' && (
              <div className="rowbtns" style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                <button className="btn btn-sun" style={{ flex: 1 }} onClick={releaseSwing}>
                  🪂 Thả dây! (Chạm khung hoặc nhấn Space khi thấy vạch chấm trúng bục)
                </button>
                <button className="btn btn-ghost" style={{ flex: '0 0 auto' }} onClick={() => setupSwingLevel(miniLevel)}>
                  ↻ Chơi lại
                </button>
              </div>
            )}

            {miniGameMode === 'balance' && (
              <div className="rowbtns" style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                <button className="btn btn-wood" onClick={() => startBalanceLevel(miniLevel)}>
                  ⚖️ Bắt đầu thăng bằng
                </button>
                <button
                  type="button"
                  className="btn btn-sun mgame-steer-btn"
                  style={{ flex: 1 }}
                  onPointerDown={() => (balSteerRef.current = -1)}
                  onPointerUp={() => (balSteerRef.current = 0)}
                  onPointerLeave={() => (balSteerRef.current = 0)}
                  onPointerCancel={() => (balSteerRef.current = 0)}
                >
                  ⬅️ Giữ Nghiêng Trái
                </button>
                <button
                  type="button"
                  className="btn btn-sun mgame-steer-btn"
                  style={{ flex: 1 }}
                  onPointerDown={() => (balSteerRef.current = 1)}
                  onPointerUp={() => (balSteerRef.current = 0)}
                  onPointerLeave={() => (balSteerRef.current = 0)}
                  onPointerCancel={() => (balSteerRef.current = 0)}
                >
                  Giữ Nghiêng Phải ➡️
                </button>
              </div>
            )}

            {miniGameMode === 'race' && (
              <div className="rowbtns" style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                <button className="btn btn-wood" onClick={() => startRaceLevel(miniLevel)}>
                  🏁 Xuất phát!
                </button>
                <button
                  className="btn btn-sun"
                  style={{ flex: 1 }}
                  onClick={() => {
                    gameStateRef.current.raceLane = Math.max(0, gameStateRef.current.raceLane - 1);
                    playTone(520, 0.06);
                  }}
                >
                  ⬆️ Làn Trên
                </button>
                <button
                  className="btn btn-sun"
                  style={{ flex: 1 }}
                  onClick={() => {
                    gameStateRef.current.raceLane = Math.min(2, gameStateRef.current.raceLane + 1);
                    playTone(420, 0.06);
                  }}
                >
                  ⬇️ Làn Dưới
                </button>
              </div>
            )}
          </div>
        )}

        {/* ZONE 3: CARE BEAR + BADGES + VOUCHERS */}
        {activeZone === 'bear' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
            <div className="gpanel">
              <h4>🐻 Chọn bạn Gấu &amp; Chăm Gấu Tamagotchi</h4>
              <p className="hint">
                Thức ăn cho Gấu kiếm được khi bé hoàn thành Đảo vận động (+2) hoặc thắng Mini-game (+1).
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 12px', background: '#FFFDF7', border: '1px solid var(--line)', borderRadius: 16, marginBottom: 12 }}>
                <BearAvatar
                  skin={bearSkin}
                  hasCape={gameStars >= 30}
                  size={84}
                  mood={petStats.fun >= 85 ? 'excited' : 'happy'}
                />
                <div>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--ink)' }}>
                    {(BEAR_PALETTES[bearSkin] || BEAR_PALETTES.cacao).name}
                  </strong>
                  <div style={{ fontSize: '.82rem', color: 'var(--sage-d)', fontWeight: 800 }}>
                    Cấp {bearLevel[1]} · {gameStars} ⭐
                  </div>
                  <div style={{ fontSize: '.78rem', color: 'var(--ink2)', marginTop: 2 }}>
                    {petStats.feedsLeft > 0 ? `Đang có ${petStats.feedsLeft} lượt thức ăn sẵn sàng!` : 'Tập thêm 1 đảo hoặc chơi Mini-game để nhận táo nhé!'}
                  </div>
                </div>
              </div>

              <div className="skin-row">
                {Object.entries(BEAR_SKINS).map(([skId, sk]) => (
                  <button
                    key={skId}
                    className={`skin-btn ${bearSkin === skId ? 'on' : ''}`}
                    onClick={() => {
                      setBearSkin(skId);
                      persistGame({ bearSkin: skId });
                    }}
                  >
                    <span>{sk.emo}</span>
                    <span>{sk.name}</span>
                  </button>
                ))}
              </div>
              <div className="pet-gauges">
                <div className="pgauge">
                  <div>🍎 No bụng: {petStats.hunger}%</div>
                  <div className="bar">
                    <i style={{ width: `${petStats.hunger}%` }}></i>
                  </div>
                </div>
                <div className="pgauge">
                  <div>💧 Uống nước: {petStats.thirst}%</div>
                  <div className="bar">
                    <i style={{ width: `${petStats.thirst}%`, background: '#4B8FB8' }}></i>
                  </div>
                </div>
                <div className="pgauge">
                  <div>🎈 Vui vẻ: {petStats.fun}%</div>
                  <div className="bar">
                    <i style={{ width: `${petStats.fun}%`, background: '#C96A44' }}></i>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
                <button className="btn btn-ghost" style={{ flex: 1, padding: '6px 8px', fontSize: '.8rem' }} onClick={() => careBear('hunger', '🍎 Cho Gấu ăn Táo')}>
                  🍎 Cho ăn Táo
                </button>
                <button className="btn btn-ghost" style={{ flex: 1, padding: '6px 8px', fontSize: '.8rem' }} onClick={() => careBear('thirst', '💧 Cho Gấu uống Nước')}>
                  💧 Uống Nước
                </button>
                <button className="btn btn-ghost" style={{ flex: 1, padding: '6px 8px', fontSize: '.8rem' }} onClick={() => careBear('fun', '🎈 Xoa đầu Gấu')}>
                  🎈 Xoa đầu Gấu
                </button>
              </div>
              <small style={{ display: 'block', marginTop: 8, color: 'var(--clay)', fontWeight: 800 }}>
                🍎 Lượt thức ăn đang có: {petStats.feedsLeft} lượt
              </small>

              <h4 style={{ marginTop: 18 }}>🏅 Huy hiệu đã mở</h4>
              <div className="badges">
                <span className={`badgeitem ${gameStars > 0 ? 'got' : ''}`}>🌟 Sao đầu tiên</span>
                <span className={`badgeitem ${doneCount >= 3 ? 'got' : ''}`}>🔥 Qua nửa đảo</span>
                <span className={`badgeitem ${swingWins >= 3 ? 'got' : ''}`}>🪂 Cao thủ mini-game</span>
                <span className={`badgeitem ${doneCount >= 5 ? 'got' : ''}`}>👑 Chinh phục 5 đảo</span>
              </div>
            </div>

            <div className="gpanel">
              <h4>🎁 Kho Voucher Thật Từ Sao Của Bé</h4>
              <p className="hint">Đạt đủ mốc sao để mở khóa và bấm áp dụng thẳng vào Giỏ hàng Kenbo.</p>
              {vouchers.length === 0 ? (
                <p style={{ fontSize: '.84rem', color: 'var(--ink2)' }}>Đang tải danh sách Voucher...</p>
              ) : (
                vouchers.map((v) => {
                  const claim = voucherClaims.find((c) => c.voucherCode === v.code);
                  const unlocked = Boolean(claim) || (v.requiredStars > 0 && gameStars >= v.requiredStars);
                  return (
                    <div key={v.code} className={`vouch-card ${unlocked ? 'unlocked' : ''}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ color: unlocked ? 'var(--sage-d)' : 'var(--wood-d)', fontSize: '.92rem' }}>
                          {unlocked ? '🔓' : '🔒'} {v.code}
                        </strong>
                        <span style={{ fontSize: '.78rem', fontWeight: 800, color: 'var(--ink2)' }}>
                          {v.requiredStars > 0 ? `Mốc ${v.requiredStars} ⭐` : 'Mời bạn bè'}
                        </span>
                      </div>
                      <div style={{ fontSize: '.83rem', fontWeight: 700 }}>{v.title}</div>
                      {unlocked ? (
                        <button
                          className="btn btn-sage"
                          style={{ padding: '5px 10px', fontSize: '.8rem', minHeight: '2rem', marginTop: 2 }}
                          onClick={() => validateAndApplyVoucher(v.code, true)}
                        >
                          🛒 Áp mã {v.code} vào Giỏ hàng
                        </button>
                      ) : (
                        <div className="progress" style={{ height: 6 }}>
                          <i
                            style={{
                              width: `${v.requiredStars > 0 ? Math.min(100, Math.round((gameStars / v.requiredStars) * 100)) : 0}%`
                            }}
                          ></i>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </section>

      {/* PARENTAL PORTAL & MEDAL QR MODAL */}
      {portalOpen && (
        <div className="modal show" onClick={(e) => e.target === e.currentTarget && setPortalOpen(false)}>
          <div className="box wide">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: '1.45rem' }}>👨‍👩‍👧 Cổng Bố Mẹ, Hộ Chiếu Vận Động &amp; Thẻ Huy Chương</h2>
                <p style={{ color: 'var(--ink2)', margin: '2px 0 0', fontSize: '.88rem' }}>
                  Kiểm soát hành trình vận động, đồng bộ chiều cao vào VR Studio &amp; xuất ảnh Thẻ Huy Chương chia sẻ nhận thưởng.
                </p>
              </div>
              <button className="xbtn" onClick={() => setPortalOpen(false)}>
                ✕
              </button>
            </div>

            {!portalUnlocked ? (
              <div style={{ marginTop: 18, padding: 20, borderRadius: 18, background: 'var(--surface2)', textAlign: 'center' }}>
                <h3 style={{ marginBottom: 6 }}>🔒 Cổng dành riêng cho Ba Mẹ</h3>
                <p style={{ color: 'var(--ink2)', marginBottom: 14 }}>
                  Để bé không tự bấm nhầm vào phần mua hàng hoặc cài đặt, ba mẹ giải giúp phép tính nhỏ nhé:
                </p>
                <div style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--wood-d)', marginBottom: 12 }}>
                  {mathChallenge.text}
                </div>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
                  <input
                    type="number"
                    value={mathChallenge.ans}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMathChallenge({ ...mathChallenge, ans: val });
                      if (Number(val) === mathChallenge.expected) {
                        setPortalUnlocked(true);
                        toast('✓ Đã mở khóa Cổng Bố Mẹ!');
                      }
                    }}
                    placeholder="Nhập đáp án"
                    style={{ width: 130, padding: '10px 14px', borderRadius: 12, border: '2px solid var(--wood)', textAlign: 'center', fontWeight: 900, fontSize: '1.1rem' }}
                  />
                  <button
                    type="button"
                    className="btn btn-wood"
                    onClick={() => {
                      if (Number(mathChallenge.ans) === mathChallenge.expected) {
                        setPortalUnlocked(true);
                        toast('✓ Đã mở khóa Cổng Bố Mẹ!');
                      } else {
                        toast('Đáp án chưa đúng, ba mẹ thử lại nhé');
                      }
                    }}
                  >
                    Mở khóa
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ marginTop: 14 }}>
                <div className="chips" style={{ marginBottom: 14 }}>
                  <button className={`chip ${portalTab === 'medal' ? 'on' : ''}`} onClick={() => setPortalTab('medal')}>
                    🏅 Thẻ Huy Chương &amp; Mời bạn
                  </button>
                  <button className={`chip ${portalTab === 'passport' ? 'on' : ''}`} onClick={() => setPortalTab('passport')}>
                    📐 Hộ chiếu Bé &amp; Nhắc siết ốc 90 ngày
                  </button>
                  <button className={`chip ${portalTab === 'vouchers' ? 'on' : ''}`} onClick={() => setPortalTab('vouchers')}>
                    🎁 Kho Voucher ({voucherClaims.length})
                  </button>
                  <button className={`chip ${portalTab === 'restore' ? 'on' : ''}`} onClick={() => setPortalTab('restore')}>
                    🔑 Khôi phục bằng Mã
                  </button>
                </div>

                {portalTab === 'medal' && (
                  <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
                    <canvas
                      ref={medalCanvasRef}
                      width={800}
                      height={1000}
                      style={{ width: '100%', maxWidth: 380, height: 'auto', borderRadius: 18, boxShadow: '0 10px 26px rgba(67,48,29,.14)' }}
                    />
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-wood"
                        onClick={() => {
                          drawMedalCard();
                          const cv = medalCanvasRef.current;
                          if (!cv) return;
                          const a = document.createElement('a');
                          a.href = cv.toDataURL('image/png');
                          a.download = `kenbo-hero-${continueCode || 'medal'}.png`;
                          a.click();
                          toast('📥 Đã tải ảnh Thẻ Huy Chương PNG!');
                        }}
                      >
                        📥 Tải ảnh Thẻ Huy Chương (PNG)
                      </button>
                      <button
                        type="button"
                        className="btn btn-sun"
                        onClick={() => {
                          const shareUrl = `${window.location.origin}/kenbo-hero?ref=${referralCode}`;
                          navigator.clipboard?.writeText(shareUrl);
                          toast(`🔗 Đã sao chép link mời (?ref=${referralCode})!`);
                        }}
                      >
                        🔗 Copy Link mời (+2 ⭐ &amp; tặng bạn REF150K)
                      </button>
                    </div>
                  </div>
                )}

                {portalTab === 'passport' && (
                  <div className="co" style={{ display: 'grid', gap: 12 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <label>
                        Tên gọi ở nhà của bé (Nickname)
                        <input value={childNickname} onChange={(e) => setChildNickname(e.target.value)} placeholder="VD: Bé Bắp, Bé Mít..." />
                      </label>
                      <label>
                        SĐT Ba / Mẹ (Đồng bộ Member &amp; Hộ chiếu)
                        <input value={parentPhoneLink} onChange={(e) => setParentPhoneLink(e.target.value)} placeholder="09xx xxx xxx" />
                      </label>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <label>
                        Chiều cao bé (cm) — Đồng bộ VR Studio ({childHeightCm} cm)
                        <input
                          type="number"
                          min={70}
                          max={160}
                          value={childHeightCm}
                          onChange={(e) => setChildHeightCm(Number(e.target.value) || 105)}
                        />
                      </label>
                      <label>
                        Cân nặng bé (kg)
                        <input type="number" min={8} max={60} value={childWeightKg} onChange={(e) => setChildWeightKg(e.target.value)} placeholder="VD: 16" />
                      </label>
                    </div>
                    <div style={{ background: '#FFFDF6', border: '1.5px solid var(--sun)', borderRadius: 14, padding: 12 }}>
                      <strong style={{ fontSize: '.92rem' }}>🔧 Nhắc kiểm tra &amp; siết lại ốc gỗ định kỳ 90 ngày</strong>
                      <p style={{ fontSize: '.84rem', color: 'var(--ink2)', margin: '4px 0 8px' }}>
                        {installDate
                          ? (() => {
                              const daysPassed = Math.max(0, Math.floor((Date.now() - new Date(installDate).getTime()) / 86400000));
                              const remain = 90 - daysPassed;
                              return remain > 0
                                ? `Ngày lắp / kiểm tra gần nhất: ${installDate} · Còn ${remain} ngày tới kỳ siết ốc định kỳ.`
                                : `⚠️ Đã quá ${Math.abs(remain)} ngày so với chu kỳ 90 ngày kể từ ${installDate}! Ba mẹ nên kiểm tra siết lại lục giác khung gỗ nhé.`;
                            })()
                          : 'Chưa ghi nhận ngày lắp đặt / kiểm tra ốc gần nhất.'}
                      </p>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ padding: '6px 12px', fontSize: '.82rem', minHeight: '2.1rem' }}
                        onClick={() => {
                          const today = new Date().toISOString().slice(0, 10);
                          setInstallDate(today);
                          persistGame({ installDate: today });
                          toast(`✓ Đã ghi nhận ngày siết ốc kiểm tra an toàn: ${today}`);
                        }}
                      >
                        🔧 Đánh dấu đã kiểm tra siết ốc hôm nay
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-wood"
                        onClick={() => {
                          persistGame({
                            childNickname,
                            parentPhone: parentPhoneLink,
                            childHeightCm,
                            childWeightKg: childWeightKg ? Number(childWeightKg) : null,
                            installDate
                          });
                          toast('✓ Đã lưu Hộ chiếu Vận động vào MySQL!');
                        }}
                      >
                        💾 Lưu Hộ chiếu vào MySQL
                      </button>
                      <Link href="/vr-studio" className="btn btn-sage" onClick={() => setPortalOpen(false)}>
                        🥽 Mở VR Studio với bé cao {childHeightCm} cm
                      </Link>
                    </div>
                  </div>
                )}

                {portalTab === 'vouchers' && (
                  <div style={{ display: 'grid', gap: 10 }}>
                    {vouchers.map((v) => {
                      const claim = voucherClaims.find((c) => c.voucherCode === v.code);
                      const unlocked = Boolean(claim) || (v.requiredStars > 0 && gameStars >= v.requiredStars);
                      return (
                        <div key={v.code} className={`vouch-card ${unlocked ? 'unlocked' : ''}`}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong>
                              {unlocked ? '🔓' : '🔒'} {v.code} — {v.title}
                            </strong>
                            <small>{claim?.isUsed ? 'Đã sử dụng' : unlocked ? 'Sẵn sàng dùng' : `Cần ${v.requiredStars} ⭐`}</small>
                          </div>
                          {unlocked && !claim?.isUsed && (
                            <button
                              type="button"
                              className="btn btn-sage"
                              style={{ alignSelf: 'start', padding: '5px 12px', fontSize: '.82rem', minHeight: '2rem' }}
                              onClick={() => {
                                setPortalOpen(false);
                                validateAndApplyVoucher(v.code, true);
                              }}
                            >
                              🛒 Áp mã này vào Giỏ hàng ngay
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {portalTab === 'restore' && (
                  <div className="co" style={{ display: 'grid', gap: 12 }}>
                    <div style={{ background: 'var(--surface2)', padding: 14, borderRadius: 14 }}>
                      <div>
                        Mã Continue Code hiện tại của bé: <strong style={{ fontSize: '1.1rem', color: 'var(--wood-d)' }}>{continueCode}</strong>
                      </div>
                      <div style={{ fontSize: '.85rem', color: 'var(--ink2)', marginTop: 4 }}>
                        Ba mẹ lưu lại mã này (hoặc gắn SĐT trong tab Hộ chiếu) để mở sang máy khác, TV hoặc điện thoại mới không bị mất sao.
                      </div>
                    </div>
                    <label>
                      Nhập Continue Code (KBxxxxxx) hoặc SĐT Ba/Mẹ để khôi phục tiến trình:
                      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                        <input
                          value={restoreInput}
                          onChange={(e) => setRestoreInput(e.target.value)}
                          placeholder="VD: KB123456 hoặc 0909..."
                          style={{ flex: 1 }}
                        />
                        <button
                          type="button"
                          className="btn btn-wood"
                          onClick={async () => {
                            const val = restoreInput.trim();
                            if (!val) return;
                            const isPhone = /^0\d{8,10}$/.test(val.replace(/[\s.-]/g, ''));
                            const qs = isPhone ? `parentPhone=${encodeURIComponent(val)}` : `continueCode=${encodeURIComponent(val)}`;
                            const res = await fetch(`/api/v1/game?${qs}`).then((r) => r.json());
                            if (res.ok && res.progress && (res.progress.stars > 0 || res.progress.childNickname || res.progress.continueCode === val.toUpperCase())) {
                              hydrateGameData(res.progress, res.vouchers, res.claims);
                              try {
                                localStorage.setItem('kenbo_hero_session_key', res.progress.sessionKey);
                              } catch {}
                              toast(`✓ Đã khôi phục tiến trình (${res.progress.stars} ⭐) từ MySQL!`);
                            } else {
                              toast('Không tìm thấy hồ sơ khớp với mã / SĐT vừa nhập');
                            }
                          }}
                        >
                          Khôi phục
                        </button>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function KenboHeroPage() {
  return (
    <Suspense fallback={<div className="wrap" style={{ padding: '40px 20px' }}>Đang tải Game Kenbo Hero 2.0...</div>}>
      <KenboHeroContent />
    </Suspense>
  );
}
