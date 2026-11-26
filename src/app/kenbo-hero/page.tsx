'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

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
    const a = Math.floor(Math.random() * 5) + 3; // 3..7
    const b = Math.floor(Math.random() * 6) + 4; // 4..9
    return { text: `${a} × ${b} = ?`, expected: a * b, ans: '' };
  }
  const a = Math.floor(Math.random() * 14) + 12; // 12..25
  const b = Math.floor(Math.random() * 11) + 7; // 7..17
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

  // Workspace Tab
  const [activeZone, setActiveZone] = useState<'islands' | 'minigames' | 'bear'>('islands');
  const [soundOn, setSoundOn] = useState(true);

  // Game Profile State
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

  // Active Mission & Anti-Spam Rhythm Coach State
  const [gameCur, setGameCur] = useState<number | null>(null);
  const [gameCount, setGameCount] = useState(0);
  const [rhythmPct, setRhythmPct] = useState(100);
  const [timerRunning, setTimerRunning] = useState(false);
  const [safetyChecked, setSafetyChecked] = useState(false);
  const [parentOk, setParentOk] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<any>(null);

  // Mini-game Canvas State (3 Modes × 3 Difficulty Levels)
  const [miniGameMode, setMiniGameMode] = useState<'swing' | 'balance' | 'race'>('swing');
  const [miniLevel, setMiniLevel] = useState<1 | 2 | 3>(1);
  const [windVal, setWindVal] = useState(0);
  const swingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const gameStateRef = useRef({
    t: 0,
    // Shared particles
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; color: string }[],
    // Swing
    swMode: 'swing' as 'swing' | 'fly' | 'land' | 'miss',
    swX: 0,
    swY: 0,
    swVx: 0,
    swVy: 0,
    swWind: 0,
    swPlatX: 480,
    swPlatDir: 1,
    swStars: [] as { x: number; y: number; got: boolean }[],
    swCollected: 0,
    // Balance
    balAngle: 0,
    balVel: 0,
    balBearX: 0, // -1..1 normalized on plank
    balTimer: 0,
    balActive: false,
    balStars: 0,
    balItems: [] as { x: number; y: number; vy: number; kind: 'star' | 'weight' }[],
    balWind: 0,
    // Race
    raceLane: 1,
    raceDist: 0,
    raceActive: false,
    raceStars: 0,
    raceLives: 2,
    raceInvuln: 0,
    raceObs: [] as { x: number; lane: number; kind: 'pillow' | 'star' | 'apple' }[]
  });

  // Parental Portal Modal
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalUnlocked, setPortalUnlocked] = useState(false);
  const [portalTab, setPortalTab] = useState<'medal' | 'passport' | 'vouchers' | 'restore'>('medal');
  const [mathChallenge, setMathChallenge] = useState(() => makeParentalChallenge());
  const [restoreInput, setRestoreInput] = useState('');
  const medalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Latest state refs to avoid stale closures in persistGame & canvas
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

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

  // Load initial game profile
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

  // Anti-spam Rhythm Cooldown for repetitive missions (1.4s per rep)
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

  // Real-second timer for duration-based missions ("giây giữ", "giây treo", "giây đứng")
  useEffect(() => {
    if (!timerRunning || !gameToy || gameCur === null) return;
    const m = MISSIONS[gameToy][gameCur];
    const target = Math.max(1, Math.round(m.target * ageFactor));
    const id = setInterval(() => {
      setGameCount((prev) => {
        if (prev + 1 >= target) {
          setTimerRunning(false);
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

  // Setup mini-game level state whenever mode or level changes
  function setupSwingLevel(lvl: 1 | 2 | 3) {
    const gs = gameStateRef.current;
    gs.swMode = 'swing';
    gs.t = Math.random() * 2;
    const maxW = lvl === 1 ? 1 : lvl === 2 ? 2 : 3;
    gs.swWind = Math.round((Math.random() * 2 - 1) * maxW);
    gs.swPlatX = 490;
    gs.swPlatDir = 1;
    gs.swCollected = 0;
    gs.swStars =
      lvl === 1
        ? [
            { x: 315, y: 120, got: false },
            { x: 420, y: 150, got: false }
          ]
        : lvl === 2
        ? [
            { x: 300, y: 95, got: false },
            { x: 390, y: 130, got: false },
            { x: 470, y: 165, got: false }
          ]
        : [
            { x: 290, y: 82, got: false },
            { x: 380, y: 105, got: false },
            { x: 465, y: 145, got: false }
          ];
    setWindVal(gs.swWind);
  }

  function startBalanceLevel(lvl: 1 | 2 | 3) {
    const gs = gameStateRef.current;
    gs.balAngle = (Math.random() - 0.5) * 0.16;
    gs.balVel = 0;
    gs.balBearX = 0;
    gs.balTimer = 0;
    gs.balStars = 0;
    gs.balItems = [];
    gs.balWind = (Math.random() - 0.5) * 0.002 * lvl;
    gs.balActive = true;
  }

  function startRaceLevel(lvl: 1 | 2 | 3) {
    const gs = gameStateRef.current;
    gs.raceDist = 0;
    gs.raceLane = 1;
    gs.raceStars = 0;
    gs.raceLives = 2;
    gs.raceInvuln = 0;
    gs.raceObs = [
      { x: 380, lane: 0, kind: 'pillow' },
      { x: 480, lane: 1, kind: 'star' },
      { x: 560, lane: 2, kind: 'pillow' },
      { x: 680, lane: 0, kind: 'pillow' },
      { x: 760, lane: 2, kind: 'star' }
    ];
    if (lvl >= 2) gs.raceObs.push({ x: 860, lane: 1, kind: 'pillow' });
    gs.raceActive = true;
  }

  function releaseSwing() {
    const gs = gameStateRef.current;
    if (gs.swMode !== 'swing') return;
    const ax = 135;
    const ay = 38;
    const len = 148;
    const speedMult = miniLevel === 1 ? 1.75 : miniLevel === 2 ? 2.15 : 2.55;
    const ang = Math.sin(gs.t * speedMult) * 0.88;
    const spd = Math.cos(gs.t * speedMult) * 0.88 * speedMult;
    gs.swX = ax + Math.sin(ang) * len;
    gs.swY = ay + Math.cos(ang) * len;
    gs.swVx = Math.cos(ang) * spd * len * 0.024;
    gs.swVy = -Math.sin(ang) * spd * len * 0.024;
    gs.swMode = 'fly';
    playTone(440, 0.1);
  }

  function handleWinMiniGame(modeName: string) {
    playTone(784, 0.28);
    const gs = gameStateRef.current;
    for (let i = 0; i < 24; i++) {
      gs.particles.push({
        x: 350,
        y: 160,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.7) * 8,
        life: 40,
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

  // Reset mini-game setup on mode/level change
  useEffect(() => {
    setupSwingLevel(miniLevel);
    gameStateRef.current.balActive = false;
    gameStateRef.current.raceActive = false;
  }, [miniGameMode, miniLevel]);

  // Keyboard controls for Mini-games on PC / TV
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
        if (e.key === 'ArrowLeft') gs.balVel -= 0.014;
        if (e.key === 'ArrowRight') gs.balVel += 0.014;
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
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeZone, miniGameMode, miniLevel]);

  // Canvas 60fps loop for 3 Upgraded Mini-Games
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

          // Sky backdrop + moving clouds
          const sky = c.createLinearGradient(0, 0, 0, H);
          sky.addColorStop(0, '#E9F5FC');
          sky.addColorStop(1, '#FFF8E7');
          c.fillStyle = sky;
          c.fillRect(0, 0, W, H);

          c.fillStyle = 'rgba(255,255,255,0.85)';
          const cx1 = ((gs.t * 18) % (W + 120)) - 60;
          const cx2 = (((gs.t * 11) + 320) % (W + 120)) - 60;
          [cx1, cx2].forEach((cx, i) => {
            const cy = i === 0 ? 52 : 84;
            c.beginPath();
            c.arc(cx, cy, 18, 0, Math.PI * 2);
            c.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
            c.arc(cx + 38, cy, 16, 0, Math.PI * 2);
            c.fill();
          });

          const skinEmo = (BEAR_SKINS[bearSkin] || BEAR_SKINS.cacao).emo;

          if (miniGameMode === 'swing') {
            const ax = 135;
            const ay = 38;
            const len = 148;
            const platW = miniLevel === 1 ? 114 : miniLevel === 2 ? 90 : 72;
            const platY = 278;
            const needStars = miniLevel === 3 ? 2 : 1;

            // Moving platform on Level 2 & 3
            if (miniLevel >= 2) {
              const spd = miniLevel === 2 ? 1.15 : 1.95;
              gs.swPlatX += gs.swPlatDir * spd;
              if (gs.swPlatX < 380) {
                gs.swPlatX = 380;
                gs.swPlatDir = 1;
              } else if (gs.swPlatX > W - platW - 24) {
                gs.swPlatX = W - platW - 24;
                gs.swPlatDir = -1;
              }
            }

            // Grass & wood stand
            c.fillStyle = '#8A9B6A';
            c.fillRect(0, 296, W, 44);
            c.fillStyle = '#8F6537';
            c.fillRect(20, 28, 150, 12);
            c.fillRect(30, 38, 12, 260);

            // Target Platform
            c.fillStyle = '#647646';
            c.fillRect(gs.swPlatX, platY, platW, 18);
            c.fillStyle = '#FFF';
            c.font = '800 12px Nunito, sans-serif';
            c.textAlign = 'center';
            c.fillText('BỤC ĐÍCH', gs.swPlatX + platW / 2, platY + 13);

            // Floating Stars to collect mid-air
            gs.swStars.forEach((st) => {
              if (!st.got) {
                c.font = '26px serif';
                c.fillText('⭐', st.x, st.y + Math.sin(gs.t * 4 + st.x) * 4);
              }
            });

            let bx = 0;
            let by = 0;
            const speedMult = miniLevel === 1 ? 1.75 : miniLevel === 2 ? 2.15 : 2.55;
            if (gs.swMode === 'swing') {
              const ang = Math.sin(gs.t * speedMult) * 0.88;
              bx = ax + Math.sin(ang) * len;
              by = ay + Math.cos(ang) * len;
              c.strokeStyle = '#8F6537';
              c.lineWidth = 4;
              c.beginPath();
              c.moveTo(ax, ay);
              c.lineTo(bx, by);
              c.stroke();
            } else {
              if (gs.swMode === 'fly') {
                gs.swVy += 0.3;
                gs.swVx += gs.swWind * 0.015;
                gs.swX += gs.swVx;
                gs.swY += gs.swVy;

                // Collect mid-air stars
                gs.swStars.forEach((st) => {
                  if (!st.got && Math.hypot(gs.swX - st.x, gs.swY - st.y) < 30) {
                    st.got = true;
                    gs.swCollected += 1;
                    playTone(920, 0.12);
                    for (let i = 0; i < 8; i++) {
                      gs.particles.push({ x: st.x, y: st.y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 22, color: '#F2B84B' });
                    }
                  }
                });

                if (gs.swVy > 0 && gs.swY >= platY - 12 && gs.swX >= gs.swPlatX && gs.swX <= gs.swPlatX + platW) {
                  if (gs.swCollected >= needStars) {
                    gs.swMode = 'land';
                    handleWinMiniGame('Đu dây hái sao');
                    setTimeout(() => setupSwingLevel(miniLevel), 1400);
                  } else {
                    gs.swMode = 'miss';
                    playTone(220, 0.2);
                    setTimeout(() => setupSwingLevel(miniLevel), 1200);
                  }
                } else if (gs.swY > H - 20 || gs.swX > W + 25 || gs.swX < -25) {
                  gs.swMode = 'miss';
                  playTone(200, 0.2);
                  setTimeout(() => setupSwingLevel(miniLevel), 1100);
                }
              }
              bx = gs.swX;
              by = gs.swY;
            }

            c.font = '34px serif';
            c.textAlign = 'center';
            c.fillText(skinEmo, bx, by + 10);

            // HUD
            c.fillStyle = '#43301D';
            c.font = '800 14px Nunito, sans-serif';
            c.textAlign = 'left';
            c.fillText(`Cấp ${miniLevel} · ⭐ Hái được: ${gs.swCollected}/${needStars} · Gió: ${gs.swWind > 0 ? `+${gs.swWind} →` : gs.swWind < 0 ? `← ${gs.swWind}` : '0'}`, 18, 22);

            if (gs.swMode === 'miss') {
              c.fillStyle = '#8A3B1E';
              c.font = '800 16px Nunito, sans-serif';
              c.textAlign = 'center';
              c.fillText(`Cần ăn đủ ${needStars} ⭐ trên không và đáp trúng bục!`, W / 2, 54);
            }
          } else if (miniGameMode === 'balance') {
            const targetSec = miniLevel === 1 ? 10 : miniLevel === 2 ? 14 : 18;
            const needStars = miniLevel === 1 ? 2 : miniLevel === 2 ? 3 : 4;

            c.fillStyle = '#8A9B6A';
            c.fillRect(0, 296, W, 44);
            c.fillStyle = '#8F6537';
            c.beginPath();
            c.moveTo(W / 2 - 30, 296);
            c.lineTo(W / 2 + 30, 296);
            c.lineTo(W / 2, 232);
            c.closePath();
            c.fill();

            if (gs.balActive) {
              // Dynamic wind gust + tilt physics
              if (Math.random() < 0.015 * miniLevel) {
                gs.balWind = (Math.random() - 0.5) * 0.0028 * miniLevel;
              }
              gs.balVel += gs.balWind + gs.balAngle * 0.0014 * miniLevel;
              gs.balAngle += gs.balVel;
              gs.balBearX = Math.max(-0.85, Math.min(0.85, gs.balBearX + gs.balAngle * 0.045));
              gs.balTimer += 0.016;

              // Spawn stars and wooden weights
              if (Math.random() < 0.022 + miniLevel * 0.006) {
                const isWeight = Math.random() < (miniLevel === 1 ? 0.25 : miniLevel === 2 ? 0.35 : 0.45);
                gs.balItems.push({
                  x: W / 2 + (Math.random() - 0.5) * 260,
                  y: 16,
                  vy: 1.8 + miniLevel * 0.5,
                  kind: isWeight ? 'weight' : 'star'
                });
              }

              const bearWorldX = W / 2 + Math.cos(gs.balAngle) * (gs.balBearX * 145);
              const bearWorldY = 232 + Math.sin(gs.balAngle) * (gs.balBearX * 145) - 22;

              gs.balItems = gs.balItems.filter((it) => {
                it.y += it.vy;
                if (Math.hypot(it.x - bearWorldX, it.y - bearWorldY) < 32) {
                  if (it.kind === 'star') {
                    gs.balStars += 1;
                    playTone(880, 0.1);
                    for (let i = 0; i < 6; i++) {
                      gs.particles.push({ x: it.x, y: it.y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, life: 18, color: '#F2B84B' });
                    }
                  } else {
                    gs.balVel += (it.x > bearWorldX ? -1 : 1) * 0.025;
                    playTone(180, 0.15, 'sawtooth');
                  }
                  return false;
                }
                return it.y < 305;
              });

              if (Math.abs(gs.balAngle) > 0.68) {
                gs.balActive = false;
                playTone(190, 0.25);
                toast('Gấu nghiêng quá rồi! Giữ thăng bằng lại nhé!');
              } else if (gs.balTimer >= targetSec) {
                gs.balActive = false;
                if (gs.balStars >= needStars) {
                  handleWinMiniGame('Giữ thăng bằng');
                } else {
                  playTone(260, 0.2);
                  toast(`Hết giờ nhưng mới hứng ${gs.balStars}/${needStars} ⭐ — thử lại để thắng nhé!`);
                }
              }
            }

            // Draw falling items
            c.font = '26px serif';
            c.textAlign = 'center';
            gs.balItems.forEach((it) => {
              c.fillText(it.kind === 'star' ? '⭐' : '🪵', it.x, it.y);
            });

            // Draw plank + bear
            c.save();
            c.translate(W / 2, 232);
            c.rotate(gs.balAngle);
            c.fillStyle = '#C08A5A';
            c.fillRect(-165, -9, 330, 18);
            c.font = '38px serif';
            c.textAlign = 'center';
            c.fillText(skinEmo, gs.balBearX * 145, -16);
            c.restore();

            c.fillStyle = '#43301D';
            c.font = '800 14px Nunito, sans-serif';
            c.textAlign = 'left';
            c.fillText(
              gs.balActive
                ? `Cấp ${miniLevel} · ⏱ ${gs.balTimer.toFixed(1)}/${targetSec}s · ⭐ Hứng: ${gs.balStars}/${needStars} (Né 🪵!)`
                : `Cấp ${miniLevel} · Bấm "Bắt đầu thăng bằng" · Dùng ⬅️ / ➡️ giữ ván & hứng ${needStars} ⭐`,
              18,
              24
            );
          } else {
            // Game 3: Race 3 lanes, multi-obstacle, stars, apples, 2 hearts
            const laneY = [110, 185, 260];
            const maxDist = miniLevel === 1 ? 1200 : miniLevel === 2 ? 1800 : 2400;
            const needStars = miniLevel === 1 ? 3 : miniLevel === 2 ? 5 : 7;

            c.fillStyle = '#F7DFB9';
            c.fillRect(0, 72, W, 230);
            c.strokeStyle = '#FFF8E7';
            c.setLineDash([18, 12]);
            c.lineWidth = 3;
            [148, 222].forEach((ly) => {
              c.beginPath();
              c.moveTo(0, ly);
              c.lineTo(W, ly);
              c.stroke();
            });
            c.setLineDash([]);
            c.fillStyle = '#647646';
            c.fillRect(W - 30, 72, 16, 230);

            if (gs.raceActive) {
              const baseSpd = 3.2 + miniLevel * 0.9 + (gs.raceDist / maxDist) * 1.6;
              gs.raceDist += baseSpd * 0.9;
              if (gs.raceInvuln > 0) gs.raceInvuln -= 1;

              gs.raceObs.forEach((ob) => {
                ob.x -= baseSpd;
                if (ob.x < -30) {
                  ob.x = W + 40 + Math.random() * 190;
                  ob.lane = Math.floor(Math.random() * 3);
                  const roll = Math.random();
                  ob.kind = roll < 0.34 ? 'star' : roll < 0.42 ? 'apple' : 'pillow';
                }
                if (Math.abs(ob.x - 115) < 34 && ob.lane === gs.raceLane) {
                  if (ob.kind === 'star') {
                    gs.raceStars += 1;
                    ob.x = -50;
                    playTone(880, 0.1);
                  } else if (ob.kind === 'apple') {
                    gs.raceDist += 90;
                    ob.x = -50;
                    playTone(1040, 0.14);
                  } else if (gs.raceInvuln === 0) {
                    gs.raceLives -= 1;
                    gs.raceInvuln = 45;
                    ob.x = -50;
                    playTone(170, 0.2, 'sawtooth');
                    if (gs.raceLives <= 0) {
                      gs.raceActive = false;
                      toast('Hết tim rồi! Bé bấm Xuất phát để đua lại nhé!');
                    }
                  }
                }
              });

              if (gs.raceDist >= maxDist) {
                gs.raceActive = false;
                if (gs.raceStars >= needStars) {
                  handleWinMiniGame('Đua xe né gối');
                } else {
                  playTone(250, 0.2);
                  toast(`Về đích nhưng mới ăn ${gs.raceStars}/${needStars} ⭐ — thử lại nhé!`);
                }
              }
            }

            c.font = '30px serif';
            c.textAlign = 'center';
            gs.raceObs.forEach((ob) => {
              const icon = ob.kind === 'star' ? '⭐' : ob.kind === 'apple' ? '🍎' : '🛋️';
              c.fillText(icon, ob.x, laneY[ob.lane] + 10);
            });
            c.globalAlpha = gs.raceInvuln > 0 && Math.floor(gs.raceInvuln / 5) % 2 === 0 ? 0.4 : 1;
            c.font = '34px serif';
            c.fillText(`${skinEmo}🛞`, 115, laneY[gs.raceLane] + 12);
            c.globalAlpha = 1;

            const pct = Math.min(100, Math.round((gs.raceDist / maxDist) * 100));
            c.fillStyle = '#43301D';
            c.font = '800 14px Nunito, sans-serif';
            c.textAlign = 'left';
            c.fillText(
              `Cấp ${miniLevel} · ${'❤️'.repeat(Math.max(0, gs.raceLives))} · ⭐ ${gs.raceStars}/${needStars} · Quãng đường: ${pct}%`,
              18,
              24
            );
          }

          // Particles
          gs.particles = gs.particles.filter((pt) => {
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.life -= 1;
            c.fillStyle = pt.color;
            c.globalAlpha = Math.max(0, pt.life / 40);
            c.beginPath();
            c.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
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

    ctx.font = '140px serif';
    ctx.fillText(skin.emo, 400, 440);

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
          <div
            className="bear-face"
            style={{
              background: (BEAR_SKINS[bearSkin] || BEAR_SKINS.cacao).bg,
              border: `2px solid ${(BEAR_SKINS[bearSkin] || BEAR_SKINS.cacao).color}`
            }}
          >
            {bearLevel[0]}
          </div>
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

        {/* ZONE 1: ISLANDS & ANTI-SPAM WORKOUT */}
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

              {curMission && (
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

                  <p style={{ marginTop: 8 }}>
                    Nhiệm vụ thật: bé hãy <strong>{curMission.act}</strong> — đủ{' '}
                    <strong>
                      {missionTarget(curMission)} {curMission.unit}
                    </strong>
                    .
                  </p>

                  <div className="bigcount">
                    {gameCount} / {missionTarget(curMission)}
                  </div>

                  {isTimeMission ? (
                    <div style={{ margin: '14px 0' }}>
                      <button
                        className="tapbtn"
                        style={{ background: timerRunning ? 'var(--clay)' : 'var(--sage-d)', color: '#fff', width: 140, height: 140 }}
                        disabled={gameCount >= missionTarget(curMission)}
                        onClick={() => setTimerRunning(!timerRunning)}
                      >
                        {gameCount >= missionTarget(curMission)
                          ? 'ĐỦ GIÂY ✓'
                          : timerRunning
                          ? 'ĐANG ĐẾM\n(Tạm dừng)'
                          : 'BẮT ĐẦU\nĐẾM GIÂY'}
                      </button>
                      <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>
                        ⏱️ Đồng hồ chạy theo giây thực tế — không thể bấm nhảy số!
                      </small>
                    </div>
                  ) : (
                    <div style={{ margin: '12px 0' }}>
                      <div className="rhythm-bar">
                        <i style={{ width: `${rhythmPct}%` }} />
                      </div>
                      <button
                        className="tapbtn"
                        disabled={rhythmPct < 100 || gameCount >= missionTarget(curMission)}
                        style={{ opacity: rhythmPct < 100 ? 0.55 : 1 }}
                        onClick={() => {
                          const target = missionTarget(curMission);
                          if (gameCount < target && rhythmPct >= 100) {
                            const next = gameCount + 1;
                            setGameCount(next);
                            setRhythmPct(0);
                            playTone(540 + next * 25, 0.1);
                          }
                        }}
                      >
                        {gameCount >= missionTarget(curMission)
                          ? 'ĐỦ LƯỢT ✓'
                          : rhythmPct < 100
                          ? `CHỜ NHỊP\n${rhythmPct}%`
                          : 'HOÀN THÀNH\n+1 LƯỢT'}
                      </button>
                      <small style={{ color: 'var(--ink2)', fontWeight: 700 }}>
                        🥁 Nhịp tập 1.4 giây/lượt chống bấm liên thanh — làm xong 1 nhịp mới bấm tiếp!
                      </small>
                    </div>
                  )}

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      margin: '12px 0 8px',
                      fontSize: '.86rem',
                      fontWeight: 800,
                      color: 'var(--ink2)',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={safetyChecked}
                      onChange={(e) => setSafetyChecked(e.target.checked)}
                      style={{ width: 18, height: 18 }}
                    />
                    🛡️ Ba mẹ đã kiểm tra thảm êm &amp; vùng an toàn 50 cm khi bé tập
                  </label>

                  <div className="rowbtns" style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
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

        {/* ZONE 2: 3 MINI-GAMES × 3 DIFFICULTY LEVELS */}
        {activeZone === 'minigames' && (
          <div className="gpanel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <h4 style={{ margin: 0 }}>🕹️ Đấu trường 3 Mini-Game (Hỗ trợ Cảm ứng &amp; Phím Mũi tên / Space)</h4>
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
                [1, '🌟 Cấp 1: Tập sự'],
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

            <canvas
              id="swing"
              ref={swingCanvasRef}
              width={700}
              height={340}
              onPointerDown={() => {
                if (miniGameMode === 'swing') releaseSwing();
              }}
            />

            {miniGameMode === 'swing' && (
              <div className="rowbtns" style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button className="btn btn-sun" style={{ flex: 1 }} onClick={releaseSwing}>
                  🪂 Thả dây! (Hoặc nhấn phím Space)
                </button>
                <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setupSwingLevel(miniLevel)}>
                  ↻ Chơi lại màn này
                </button>
              </div>
            )}

            {miniGameMode === 'balance' && (
              <div className="rowbtns" style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                <button className="btn btn-wood" onClick={() => startBalanceLevel(miniLevel)}>
                  ⚖️ Bắt đầu thăng bằng
                </button>
                <button className="btn btn-sun" style={{ flex: 1 }} onClick={() => (gameStateRef.current.balVel -= 0.015)}>
                  ⬅️ Nghiêng Trái
                </button>
                <button className="btn btn-sun" style={{ flex: 1 }} onClick={() => (gameStateRef.current.balVel += 0.015)}>
                  Nghiêng Phải ➡️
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
                Thức ăn cho Gấu chỉ kiếm được khi bé hoàn thành Đảo vận động (+2) hoặc thắng Mini-game (+1).
              </p>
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
