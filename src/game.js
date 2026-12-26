(function () {
const {
  loadAllImages, AudioEngine,
  ZONES, DRAW_TILE, MAP_COLS, MAP_ROWS,
  HERO_CLASSES, HERO_COLORS, PET_OPTIONS, ITEMS_META, RARITIES, RELIC_KEYS,
  generateMathQuestion, TOPICS, CloudSync,
} = globalThis.Arithmos;

const SAVE_KEY = 'cronicas_arithmos_v2';

function isImgReady(img) {
  return !!(img && img.complete && img.naturalWidth > 0);
}

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getFreshDailyState() {
  return {
    dateKey: getTodayKey(),
    correctToday: 0,
    battlesWonToday: 0,
    claimed: false,
  };
}

function defaultState() {
  return {
    gradeMode: 'misto',
    focusTopic: 'all',
    zone: 'village',
    player: {
      name: 'Aprendiz',
      turma: '6º A',
      studentCode: '',
      classId: 'adventurer',
      colorId: 'classic',
      petId: 'capybara',
      x: 10 * DRAW_TILE,
      y: 7.8 * DRAW_TILE,
      dir: 'down',
      facingLeft: false,
      hp: 22,
      maxHp: 22,
      atk: 6,
      def: 2,
      gold: 25,
      swordLevel: 1,
      shieldLevel: 1,
      ring: null,
      relics: [],
      items: {
        potionRed: 2,
        potionGreen: 0,
        bread: 1,
        apple: 1,
        scroll: 2,
      },
    },
    petPos: { x: 9.4 * DRAW_TILE, y: 8.2 * DRAW_TILE },
    alchemyDone: 0,
    cookingDone: 0,
    sawmillDone: false,
    furnaceDone: false,
    gateUnlocked: false,
    chestOpened: false,
    forestChestOpened: false,
    frostChestOpened: false,
    fishCount: 0,
    farmCount: 0,
    brokenObjects: [],
    defeatedEnemies: [],
    seals: [false, false, false],
    arenaWins: 0,
    stats: {
      answered: 0,
      correct: 0,
      streak: 0,
      bestStreak: 0,
      titleId: null,
      titleLabel: null,
      byTopic: {},
    },
    daily: getFreshDailyState(),
  };
}

let state = loadState();
let hasExistingSave = false;
try {
  hasExistingSave = !!localStorage.getItem(SAVE_KEY);
} catch {
  hasExistingSave = false;
}

let images = {};
const audio = new AudioEngine();

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const def = defaultState();
    return {
      ...def,
      ...parsed,
      player: {
        ...def.player,
        ...(parsed.player || {}),
        relics: Array.isArray(parsed.player && parsed.player.relics) ? parsed.player.relics : [],
        items: { ...def.player.items, ...((parsed.player && parsed.player.items) || {}) },
      },
      stats: { ...def.stats, ...(parsed.stats || {}) },
      daily:
        parsed.daily && parsed.daily.dateKey === getTodayKey()
          ? { ...getFreshDailyState(), ...parsed.daily }
          : getFreshDailyState(),
    };
  } catch {
    return defaultState();
  }
}

function grantRelic(key, showFloat = true) {
  if (!state.player.relics) state.player.relics = [];
  if (state.player.relics.includes(key)) return false;
  state.player.relics.push(key);
  if (key === 'steelArmor') state.player.def += 1;
  if (key === 'solarAmulet') state.player.atk += 2;
  if (showFloat && ITEMS_META[key]) {
    addFloatingText(state.player.x, state.player.y - 34, `🏺 ${ITEMS_META[key].name}!`, '#ffd15c');
  }
  return true;
}

function syncUnlockedRelics() {
  if (!state.player.relics) state.player.relics = [];
  if (state.gateUnlocked) grantRelic('tomeEuler', false);
  if (state.player.shieldLevel >= 2 || (state.defeatedEnemies && state.defeatedEnemies.includes('mob_golem'))) {
    grantRelic('steelArmor', false);
  }
  if (state.frostChestOpened) grantRelic('icePrism', false);
  if (state.seals && state.seals[2]) grantRelic('solarAmulet', false);
  if (state.arenaWins > 0) grantRelic('arenaTrophy', false);
  if (state.seals && state.seals.every(Boolean)) grantRelic('crownSeal', false);
}

function equipDiamondRing() {
  const p = state.player;
  if (p.ring === 'diamondRing') return false;
  if (p.ring === 'rubyRing') {
    p.atk += 1;
    p.def += 2;
    p.maxHp += 6;
    p.hp += 6;
  } else if (p.ring === 'emeraldRing') {
    p.atk += 3;
    p.def += 1;
    p.maxHp += 2;
    p.hp += 2;
  } else {
    p.atk += 3;
    p.def += 2;
    p.maxHp += 6;
    p.hp += 6;
  }
  p.ring = 'diamondRing';
  return true;
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
  if (CloudSync && state && state.zone && ZONES[state.zone]) {
    CloudSync.syncProgress(state, ZONES[state.zone].name);
  }
}

// DOM Refs
const stageWrap = document.getElementById('stage-wrap');
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const WORLD_W = MAP_COLS * DRAW_TILE; // 960
const WORLD_H = MAP_ROWS * DRAW_TILE; // 576

function resizeCanvas() {
  if (!stageWrap) return;
  const w = Math.max(320, stageWrap.clientWidth);
  const h = Math.max(240, stageWrap.clientHeight);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    ctx.imageSmoothingEnabled = false;
  }
}

window.addEventListener('resize', resizeCanvas);
document.addEventListener('fullscreenchange', resizeCanvas);

const elZoneBadge = document.getElementById('zone-badge');
const elHearts = document.getElementById('hearts-container');
const elHeroName = document.getElementById('stat-hero-name');
const elHp = document.getElementById('stat-hp');
const elAtk = document.getElementById('stat-atk');
const elDef = document.getElementById('stat-def');
const elGold = document.getElementById('stat-gold');
const elSeals = document.getElementById('stat-seals');
const elStreak = document.getElementById('stat-streak');
const elQuest = document.getElementById('quest-text');
const elExitsHint = document.getElementById('zone-exits-hint');
const elInteractHint = document.getElementById('interact-hint');
const elInteractLabel = document.getElementById('interact-label');
const elGradeSelect = document.getElementById('grade-select');
const elFocusTopicSelect = document.getElementById('focus-topic-select');

// Overlays
const overlaySplash = document.getElementById('overlay-splash');
const overlayTitle = document.getElementById('overlay-title');
const overlayDialog = document.getElementById('overlay-dialog');
const overlayBattle = document.getElementById('overlay-battle');
const overlayBag = document.getElementById('overlay-bag');
const overlayQuests = document.getElementById('overlay-quests');
const overlayLeaderboard = document.getElementById('overlay-leaderboard');
const overlayReport = document.getElementById('overlay-report');
const splashCanvas = document.getElementById('splash-canvas');
const btnSplashContinue = document.getElementById('btn-splash-continue');
const btnTouchAction = document.getElementById('btn-touch-action');
const touchDpad = document.getElementById('touch-dpad');

// Creator refs
const heroNameInput = document.getElementById('hero-name-input');
const heroTurmaInput = document.getElementById('hero-turma-input');
const titleGradeSelect = document.getElementById('title-grade-select');
const classChoicesEl = document.getElementById('class-choices');
const colorChoicesEl = document.getElementById('color-choices');
const petChoicesEl = document.getElementById('pet-choices');
const creatorPreviewCanvas = document.getElementById('creator-preview-canvas');
const creatorStatsEl = document.getElementById('creator-class-stats');
const btnContinueSave = document.getElementById('btn-continue-save');

let draftCreator = {
  classId: state.player.classId || 'adventurer',
  colorId: state.player.colorId || 'classic',
  petId: state.player.petId || 'capybara',
};

const keys = {};
let activeModal = 'splash';
let leaderboardReturnModal = null;
let animTime = 0;
let lastFrameTime = performance.now();
let nearestInteractable = null;
const floatingTexts = [];

function clearMovementKeys() {
  keys.ArrowUp = false;
  keys.ArrowDown = false;
  keys.ArrowLeft = false;
  keys.ArrowRight = false;
  keys.KeyW = false;
  keys.KeyS = false;
  keys.KeyA = false;
  keys.KeyD = false;
  document.querySelectorAll('.dpad-btn').forEach((b) => b.classList.remove('active'));
}

function syncModalBodyState() {
  const open = activeModal !== null;
  document.body.classList.toggle('modal-open', open);
  if (open) clearMovementKeys();
}

// Ambient weather particles (leaves / snow)
const leaves = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 73) % 960,
  y: (i * 47) % 576,
  vx: 14 + (i % 5) * 4,
  vy: 18 + (i % 4) * 5,
}));
let playerWorldAnim = null; // { kind: 'fish' | 'water' | 'collect', timer: number }

function addFloatingText(wx, wy, text, color = '#ffd65c') {
  floatingTexts.push({ x: wx, y: wy, text, color, life: 1.5 });
}

function drawItemIconToCanvas(targetCanvas, itemKey, size = 32) {
  const meta = ITEMS_META[itemKey];
  if (!meta || !targetCanvas) return;
  const cctx = targetCanvas.getContext('2d');
  cctx.imageSmoothingEnabled = false;
  cctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  if (isImgReady(images.items32)) {
    cctx.drawImage(images.items32, meta.col * 32, meta.row * 32, 32, 32, 0, 0, size, size);
  }
}

// --- CHARACTER CREATOR UI ---

function buildCreatorUI() {
  if (hasExistingSave) {
    btnContinueSave.classList.remove('hidden');
  } else {
    btnContinueSave.classList.add('hidden');
  }

  // Class cards
  classChoicesEl.innerHTML = '';
  for (const cls of Object.values(HERO_CLASSES)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `class-card ${draftCreator.classId === cls.id ? 'selected' : ''}`;
    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    c.dataset.classSprite = cls.spriteIdle;
    c.dataset.frameSize = String(cls.frameSizeIdle);
    btn.appendChild(c);
    const title = document.createElement('strong');
    title.textContent = cls.title;
    const desc = document.createElement('small');
    desc.textContent = cls.desc;
    btn.appendChild(title);
    btn.appendChild(desc);
    btn.onclick = () => {
      draftCreator.classId = cls.id;
      audio.playSfx('click', 0.4);
      buildCreatorUI();
    };
    classChoicesEl.appendChild(btn);
  }

  // Color swatches
  colorChoicesEl.innerHTML = '';
  for (const col of HERO_COLORS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch-btn ${draftCreator.colorId === col.id ? 'selected' : ''}`;
    btn.innerHTML = `<span class="swatch-dot" style="background:${col.dot}"></span>${col.name}`;
    btn.onclick = () => {
      draftCreator.colorId = col.id;
      audio.playSfx('tap', 0.4);
      buildCreatorUI();
    };
    colorChoicesEl.appendChild(btn);
  }

  // Pet options
  petChoicesEl.innerHTML = '';
  for (const pet of PET_OPTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pet-btn ${draftCreator.petId === pet.id ? 'selected' : ''}`;
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    c.dataset.petCol = String(pet.col);
    c.dataset.petRow = String(pet.row);
    btn.appendChild(c);
    const lbl = document.createElement('span');
    lbl.textContent = pet.name;
    btn.appendChild(lbl);
    btn.onclick = () => {
      draftCreator.petId = pet.id;
      audio.playSfx('tap', 0.4);
      buildCreatorUI();
    };
    petChoicesEl.appendChild(btn);
  }

  const chosenClass = HERO_CLASSES[draftCreator.classId];
  creatorStatsEl.textContent = `HP ${chosenClass.hp} · ATQ ${chosenClass.atk} · DEF ${chosenClass.def}`;
  refreshCreatorThumbnails();
}

function refreshCreatorThumbnails() {
  classChoicesEl.querySelectorAll('canvas').forEach((c) => {
    const img = images[c.dataset.classSprite];
    const fs = Number(c.dataset.frameSize);
    const cctx = c.getContext('2d');
    cctx.imageSmoothingEnabled = false;
    cctx.clearRect(0, 0, 48, 48);
    if (isImgReady(img)) {
      const pad = fs === 64 ? -12 : 4;
      const sz = fs === 64 ? 72 : 40;
      cctx.drawImage(img, 0, 0, fs, fs, pad, pad, sz, sz);
    }
  });
  petChoicesEl.querySelectorAll('canvas').forEach((c) => {
    const col = Number(c.dataset.petCol);
    const row = Number(c.dataset.petRow);
    const cctx = c.getContext('2d');
    cctx.imageSmoothingEnabled = false;
    cctx.clearRect(0, 0, 32, 32);
    if (isImgReady(images.animals32)) {
      cctx.drawImage(images.animals32, col * 32, row * 32, 32, 32, 0, 0, 32, 32);
    }
  });
}

function refreshSplashSaveState() {
  if (!btnSplashContinue) return;
  if (hasExistingSave && state && state.player) {
    const sealsCount = Array.isArray(state.seals) ? state.seals.filter(Boolean).length : 0;
    btnSplashContinue.textContent = `⏩ Continuar (${state.player.name} · ${sealsCount}/3 Selos)`;
    btnSplashContinue.classList.remove('hidden');
  } else {
    btnSplashContinue.classList.add('hidden');
  }
}

function renderSplashScene() {
  if (activeModal !== 'splash' || !splashCanvas) return;
  const sctx = splashCanvas.getContext('2d');
  const W = splashCanvas.width;
  const H = splashCanvas.height;
  sctx.imageSmoothingEnabled = false;

  // Twilight sky gradient
  const sky = sctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#121024');
  sky.addColorStop(0.55, '#2b2042');
  sky.addColorStop(1, '#4c324a');
  sctx.fillStyle = sky;
  sctx.fillRect(0, 0, W, H);

  // Twinkling pixel stars
  for (let i = 0; i < 26; i++) {
    const sx = (i * 97 + 19) % W;
    const sy = (i * 43 + 11) % 98;
    const tw = 0.45 + 0.55 * Math.sin(animTime * 2.5 + i);
    sctx.fillStyle = `rgba(255, 240, 185, ${tw.toFixed(2)})`;
    sctx.fillRect(sx, sy, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2);
  }

  // Floating math runes in sky
  const runes = ['π', '∑', '√x', 'a²+b²', '÷', '%', 'Δ', '∞'];
  sctx.font = 'bold 14px monospace';
  sctx.textAlign = 'center';
  runes.forEach((r, idx) => {
    const rx = 50 + idx * 78;
    const ry = 34 + Math.sin(animTime * 1.7 + idx * 0.9) * 8 + (idx % 2) * 14;
    sctx.fillStyle = 'rgba(245, 185, 66, 0.34)';
    sctx.fillText(r, rx, ry);
  });

  // Distant pixel hills
  sctx.fillStyle = '#202638';
  sctx.beginPath();
  sctx.moveTo(0, 134);
  sctx.lineTo(110, 96);
  sctx.lineTo(230, 128);
  sctx.lineTo(360, 88);
  sctx.lineTo(500, 124);
  sctx.lineTo(640, 94);
  sctx.lineTo(640, H);
  sctx.lineTo(0, H);
  sctx.closePath();
  sctx.fill();

  // Ground grass + dirt path
  sctx.fillStyle = '#2f6a3c';
  sctx.fillRect(0, 132, W, 58);
  sctx.fillStyle = '#3f834a';
  sctx.fillRect(0, 132, W, 8);
  sctx.fillStyle = '#7b5839';
  sctx.fillRect(0, 152, W, 22);
  sctx.fillStyle = '#5a3d26';
  sctx.fillRect(0, 174, W, 16);

  // Scenery trees & bonfire
  if (isImgReady(images.trees)) {
    sctx.drawImage(images.trees, 0, 0, 48, 96, 16, 46, 56, 112);
    sctx.drawImage(images.trees, 0, 0, 48, 96, 568, 42, 60, 120);
  }
  if (isImgReady(images.trees2)) {
    sctx.drawImage(images.trees2, 0, 0, 48, 96, 396, 50, 52, 104);
  }
  if (isImgReady(images.bonfire)) {
    const bf = Math.floor(animTime * 8) % 4;
    sctx.drawImage(images.bonfire, bf * 32, 0, 32, 32, 286, 122, 42, 42);
  }

  // Hero party (left to center)
  const f4 = Math.floor(animTime * 6) % 4;
  const f6 = Math.floor(animTime * 9) % 6;
  if (isImgReady(images.heroRunSide)) {
    sctx.drawImage(images.heroRunSide, f6 * 64, 0, 64, 64, 86, 98, 82, 82);
  }
  if (isImgReady(images.npcWizardRun)) {
    sctx.drawImage(images.npcWizardRun, f6 * 64, 0, 64, 64, 146, 98, 82, 82);
  }
  if (isImgReady(images.npcKnightRun)) {
    sctx.drawImage(images.npcKnightRun, f6 * 64, 0, 64, 64, 202, 98, 82, 82);
  }
  if (isImgReady(images.animals32)) {
    const hop = Math.abs(Math.sin(animTime * 4.5)) * 4;
    sctx.drawImage(images.animals32, 1 * 32, 1 * 32, 32, 32, 64, 140 - hop, 32, 32);
    sctx.drawImage(images.animals32, 4 * 32, 0 * 32, 32, 32, 252, 142 - hop * 0.7, 30, 30);
  }

  // Floating Golden Seal & guardians on right
  const sealBob = Math.sin(animTime * 3) * 5;
  sctx.fillStyle = 'rgba(255, 214, 92, 0.24)';
  sctx.beginPath();
  sctx.arc(386, 120 + sealBob, 22, 0, Math.PI * 2);
  sctx.fill();
  if (isImgReady(images.items32)) {
    sctx.drawImage(images.items32, 0 * 32, 19 * 32, 32, 32, 370, 104 + sealBob, 32, 32);
  }
  if (isImgReady(images.mobOrcWarrior)) {
    sctx.save();
    sctx.translate(490, 0);
    sctx.scale(-1, 1);
    sctx.drawImage(images.mobOrcWarrior, f4 * 32, 0, 32, 32, 0, 124, 46, 46);
    sctx.restore();
  }
  if (isImgReady(images.mobSkeletonMage)) {
    sctx.save();
    sctx.translate(544, 0);
    sctx.scale(-1, 1);
    sctx.drawImage(images.mobSkeletonMage, f4 * 32, 0, 32, 32, 0, 122, 46, 46);
    sctx.restore();
  }
}

function renderCreatorPreview() {
  if (activeModal !== 'title') return;
  const pctx = creatorPreviewCanvas.getContext('2d');
  pctx.imageSmoothingEnabled = false;
  pctx.clearRect(0, 0, 128, 96);

  const cls = HERO_CLASSES[draftCreator.classId] || HERO_CLASSES.adventurer;
  const col = HERO_COLORS.find((x) => x.id === draftCreator.colorId) || HERO_COLORS[0];
  const pet = PET_OPTIONS.find((x) => x.id === draftCreator.petId) || PET_OPTIONS[0];
  const f = Math.floor(animTime * 6) % 4;
  const img = images[cls.spriteIdle];

  if (isImgReady(img)) {
    pctx.save();
    pctx.filter = col.tint;
    if (cls.frameSizeIdle === 64) {
      pctx.drawImage(img, f * 64, 0, 64, 64, -4, -10, 110, 110);
    } else {
      pctx.drawImage(img, f * 32, 0, 32, 32, 16, 14, 64, 64);
    }
    pctx.restore();
  }

  if (isImgReady(images.animals32)) {
    const hop = Math.abs(Math.sin(animTime * 4)) * 4;
    pctx.drawImage(images.animals32, pet.col * 32, pet.row * 32, 32, 32, 76, 44 - hop, 40, 40);
  }
}

// --- HUD & QUESTS ---

function updateHud() {
  const p = state.player;
  const z = ZONES[state.zone];
  const cls = HERO_CLASSES[p.classId] || HERO_CLASSES.adventurer;
  if (elZoneBadge) elZoneBadge.textContent = z.name;
  if (elExitsHint) elExitsHint.textContent = z.exitsHint;
  if (elHeroName) elHeroName.textContent = `${p.name} (${cls.name})`;
  if (elHp) elHp.textContent = `HP ${p.hp}/${p.maxHp}`;
  if (elAtk) elAtk.textContent = `ATQ ${p.atk}`;
  if (elDef) elDef.textContent = `DEF ${p.def}`;
  if (elGold) elGold.textContent = `${p.gold} Ouro`;
  const sealsCount = state.seals.filter(Boolean).length;
  if (elSeals) elSeals.textContent = `Selos: ${sealsCount}/3`;
  if (elStreak) elStreak.textContent = `🔥 x${(state.stats && state.stats.streak) || 0}`;
  if (elGradeSelect) elGradeSelect.value = state.gradeMode;
  if (elFocusTopicSelect) elFocusTopicSelect.value = state.focusTopic || 'all';

  elHearts.innerHTML = '';
  const totalHearts = 5;
  const hpPerHeart = p.maxHp / totalHearts;
  for (let i = 0; i < totalHearts; i++) {
    const heartMin = i * hpPerHeart;
    const ratio = Math.max(0, Math.min(1, (p.hp - heartMin) / hpPerHeart));
    const frame = Math.round(ratio * 4);
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    c.className = 'heart-icon';
    const hctx = c.getContext('2d');
    hctx.imageSmoothingEnabled = false;
    if (isImgReady(images.heart)) {
      hctx.drawImage(images.heart, frame * 16, 0, 16, 16, 0, 0, 16, 16);
    }
    elHearts.appendChild(c);
  }

  if (sealsCount === 3) {
    elQuest.textContent = 'Todos os 3 Selos restaurados! Desafie o Cristal da Arena no Salão do Trono ou fale com Arquimedes!';
  } else if (!state.gateUnlocked) {
    elQuest.textContent = 'Explore a Vila, Taverna e Bosque. Depois abra o Portão Norte para entrar na Cripta!';
  } else if (!state.seals[0] || !state.seals[1]) {
    elQuest.textContent = `Recupere os Selos 1 e 2 na Cripta dos Selos (${sealsCount}/3).`;
  } else {
    elQuest.textContent = 'Suba a escada norte da Cripta para enfrentar Grak no Salão do Trono!';
  }
}

const DAILY_QUESTS_POOL = [
  {
    id: 'correct5',
    title: 'Acerte 5 questões hoje',
    goal: 5,
    rewardText: '+30 Ouro e +1 Elixir da Razão',
    progress: (s) => (s.daily ? s.daily.correctToday : 0),
    reward: () => {
      state.player.gold += 30;
      state.player.items.potionGreen = (state.player.items.potionGreen || 0) + 1;
    },
  },
  {
    id: 'battle2',
    title: 'Vença 2 batalhas hoje',
    goal: 2,
    rewardText: '+35 Ouro e +1 Poção Vermelha',
    progress: (s) => (s.daily ? s.daily.battlesWonToday : 0),
    reward: () => {
      state.player.gold += 35;
      state.player.items.potionRed = (state.player.items.potionRed || 0) + 1;
    },
  },
  {
    id: 'streak3',
    title: 'Alcance sequência de 3 acertos seguidos',
    goal: 3,
    rewardText: '+30 Ouro e +1 Pergaminho da Dica',
    progress: (s) => Math.min(3, (s.stats && s.stats.streak) || 0),
    reward: () => {
      state.player.gold += 30;
      state.player.items.scroll = (state.player.items.scroll || 0) + 1;
    },
  },
  {
    id: 'correct8',
    title: 'Acerte 8 questões hoje',
    goal: 8,
    rewardText: '+45 Ouro e +1 Pergaminho da Dica',
    progress: (s) => (s.daily ? s.daily.correctToday : 0),
    reward: () => {
      state.player.gold += 45;
      state.player.items.scroll = (state.player.items.scroll || 0) + 1;
    },
  },
];

function ensureDailyState() {
  const today = getTodayKey();
  if (!state.daily || state.daily.dateKey !== today) {
    state.daily = getFreshDailyState();
  }
}

function getDailyQuestSpec() {
  ensureDailyState();
  const parts = state.daily.dateKey.split('-').map(Number);
  const seed = (parts[0] || 2026) * 372 + (parts[1] || 1) * 31 + (parts[2] || 1);
  return DAILY_QUESTS_POOL[seed % DAILY_QUESTS_POOL.length];
}

function checkDailyQuestCompletion() {
  ensureDailyState();
  if (state.daily.claimed) return false;
  const dq = getDailyQuestSpec();
  if (dq.progress(state) >= dq.goal) {
    state.daily.claimed = true;
    dq.reward();
    addFloatingText(state.player.x, state.player.y - 42, `🎯 Desafio do Dia! ${dq.rewardText}`, '#a8ff9e');
    audio.playSfx('powerUp', 0.55);
    return true;
  }
  return false;
}

function evaluateHeroTitle() {
  const s = state.stats;
  const sealsCount = (state.seals || []).filter(Boolean).length;
  const relicsCount = (state.player.relics || []).length;
  const acc = s.answered >= 10 ? s.correct / s.answered : 0;

  let chosen = null;
  if (sealsCount >= 3 || (state.arenaWins || 0) >= 2) {
    chosen = { id: 'champion', label: '👑 Lenda de Numerália' };
  } else if ((s.bestStreak || 0) >= 10) {
    chosen = { id: 'streak10', label: '⚡ Mente Brilhante' };
  } else if (acc >= 0.85) {
    chosen = { id: 'precision', label: '🎯 Precisão Cirúrgica' };
  } else if (relicsCount >= 3) {
    chosen = { id: 'relicHunter', label: '🏺 Caçador de Relíquias' };
  } else if ((s.bestStreak || 0) >= 5) {
    chosen = { id: 'streak5', label: '🔥 Em Chamas' };
  }
  s.titleId = chosen ? chosen.id : null;
  s.titleLabel = chosen ? chosen.label : null;
}

function populateFocusTopicSelect() {
  if (!elFocusTopicSelect) return;
  const prev = state.focusTopic || 'all';
  elFocusTopicSelect.innerHTML = '<option value="all">🎯 Tudo da Série</option>';
  for (const [k, meta] of Object.entries(TOPICS)) {
    const opt = document.createElement('option');
    opt.value = k;
    opt.textContent = `🎯 ${meta.label}`;
    elFocusTopicSelect.appendChild(opt);
  }
  elFocusTopicSelect.value = TOPICS[prev] ? prev : 'all';
}

function recordMathAnswer(topic, isCorrect) {
  ensureDailyState();
  state.stats.answered += 1;
  if (isCorrect) {
    state.stats.correct += 1;
    state.stats.streak = (state.stats.streak || 0) + 1;
    state.stats.bestStreak = Math.max(state.stats.bestStreak || 0, state.stats.streak);
    state.daily.correctToday += 1;

    const st = state.stats.streak;
    if (st === 3) {
      state.player.gold += 8;
      addFloatingText(state.player.x, state.player.y - 26, '🔥 Sequência x3! +8 Ouro', '#ffb86b');
    } else if (st === 5) {
      state.player.gold += 15;
      state.player.items.scroll = (state.player.items.scroll || 0) + 1;
      addFloatingText(state.player.x, state.player.y - 28, '⚡ Sequência x5! +15 Ouro & +1 Dica!', '#ffd15c');
    } else if (st >= 10 && st % 5 === 0) {
      state.player.gold += 25;
      state.player.items.potionGreen = (state.player.items.potionGreen || 0) + 1;
      addFloatingText(state.player.x, state.player.y - 30, `👑 Sequência x${st}! +25 Ouro & Elixir!`, '#a8ff9e');
    }
  } else {
    state.stats.streak = 0;
  }
  if (!state.stats.byTopic[topic]) {
    state.stats.byTopic[topic] = { answered: 0, correct: 0 };
  }
  state.stats.byTopic[topic].answered += 1;
  if (isCorrect) state.stats.byTopic[topic].correct += 1;

  evaluateHeroTitle();
  checkDailyQuestCompletion();
  updateHud();
  saveState();
}

// --- MAP RENDERING ---

function drawTileSprite(img, sx, sy, sw, sh, dx, dy, dw, dh) {
  if (!isImgReady(img)) return;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function renderZone() {
  resizeCanvas();
  const zone = ZONES[state.zone];
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Widescreen cover-scale + smooth clamped camera (zero black bars!)
  const coverScale = Math.max(canvas.width / WORLD_W, canvas.height / WORLD_H);
  const viewW = canvas.width / coverScale;
  const viewH = canvas.height / coverScale;
  const camX = Math.max(0, Math.min(WORLD_W - viewW, state.player.x - viewW / 2));
  const camY = Math.max(0, Math.min(WORLD_H - viewH, state.player.y - viewH / 2));

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.scale(coverScale, coverScale);
  ctx.translate(-camX, -camY);

  // 1. Base tiles
  for (let r = 0; r < MAP_ROWS; r++) {
    const rowStr = zone.grid[r];
    for (let c = 0; c < MAP_COLS; c++) {
      const ch = rowStr[c];
      const dx = c * DRAW_TILE;
      const dy = r * DRAW_TILE;

      if (zone.id === 'village' || zone.id === 'forest' || zone.id === 'frost') {
        if (ch === 'G') {
          drawTileSprite(images.floors, 16, 0, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        } else if (ch === 'I') {
          drawTileSprite(images.floors, 16, 224, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        } else if (ch === 'P') {
          drawTileSprite(images.floors, 176, 0, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        } else if (ch === 'W') {
          drawTileSprite(images.water, 32, 160, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        } else if (ch === 'B') {
          drawTileSprite(images.water, 32, 160, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
          drawTileSprite(images.dungeon, 272, 16, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        }
      } else if (zone.id === 'tavern') {
        if (ch === 'W') {
          drawTileSprite(images.interiorWalls, 0, 0, 48, 48, dx, dy, DRAW_TILE, DRAW_TILE);
        } else if (ch === 'R') {
          drawTileSprite(images.floors, 176, 0, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
          drawTileSprite(images.interiorProps, 336, 336, 48, 48, dx, dy, DRAW_TILE, DRAW_TILE);
        } else if (ch === 'P') {
          drawTileSprite(images.dungeon, 272, 16, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        } else {
          drawTileSprite(images.dungeon, 272, 16, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        }
      } else {
        // Dungeon & Sanctum
        if (ch === 'W') {
          drawTileSprite(images.dungeon, 16, 16, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        } else if (ch === 'R') {
          drawTileSprite(images.dungeon, 48, 48, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
          drawTileSprite(images.dungeon, 96, 112, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        } else if (ch === 'B') {
          drawTileSprite(images.dungeon, 64, 336, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        } else {
          drawTileSprite(images.dungeon, 48, 48, 16, 16, dx, dy, DRAW_TILE, DRAW_TILE);
        }
      }
    }
  }

  // 2. Props
  for (const prop of zone.props) {
    const px = prop.tx * DRAW_TILE;
    const py = prop.ty * DRAW_TILE;
    if (prop.type === 'treeGreen') {
      drawTileSprite(images.trees, 0, 0, 48, 96, px, py, 105, 210);
    } else if (prop.type === 'treeOlive') {
      drawTileSprite(images.trees, 48, 0, 48, 96, px, py, 105, 210);
    } else if (prop.type === 'treeAutumn') {
      drawTileSprite(images.trees, 0, 96, 48, 96, px, py, 105, 210);
    } else if (prop.type === 'tree2Green') {
      drawTileSprite(images.trees2, 0, 0, 48, 96, px, py, 105, 210);
    } else if (prop.type === 'tree3Green') {
      drawTileSprite(images.trees3, 0, 0, 48, 96, px, py, 105, 210);
    } else if (prop.type === 'treeSnow') {
      drawTileSprite(images.trees, 144, 0, 48, 96, px, py, 105, 210);
    } else if (prop.type === 'rock') {
      drawTileSprite(images.rocks, 0, 28, 32, 32, px, py, 48, 48);
    } else if (prop.type === 'bonfire') {
      const f = Math.floor(animTime * 7) % 4;
      drawTileSprite(images.bonfire, f * 32, 0, 32, 32, px - 12, py - 12, 72, 72);
      drawTileSprite(images.smokeSheet, f * 32, 0, 32, 32, px - 8, py - 38, 60, 60);
    } else if (prop.type === 'alchemyStation') {
      const f = Math.floor(animTime * 4) % 6;
      const alchImg = state.alchemyDone >= 4 && isImgReady(images.alchemy3)
        ? images.alchemy3
        : state.alchemyDone >= 2 && isImgReady(images.alchemy2)
        ? images.alchemy2
        : images.alchemy;
      drawTileSprite(alchImg, f * 32, 0, 32, 64, px, py - 24, 64, 128);
    } else if (prop.type === 'anvilStation') {
      const ax = state.player.swordLevel >= 3 ? 176 : state.player.swordLevel >= 2 ? 72 : 0;
      drawTileSprite(images.anvil, ax, 32, 64, 48, px, py, 108, 81);
    } else if (prop.type === 'furnaceStation') {
      drawTileSprite(images.furnace, 64, 64, 64, 64, px, py, 86, 86);
    } else if (prop.type === 'sawmillStation') {
      const smImg = state.sawmillDone && isImgReady(images.sawmill2) ? images.sawmill2 : images.sawmill;
      drawTileSprite(smImg, 0, 0, 96, 64, px, py, 128, 86);
    } else if (prop.type === 'workbenchStation') {
      drawTileSprite(images.workbench, 64, 64, 64, 64, px, py, 84, 84);
    } else if (prop.type === 'farmGarden') {
      drawTileSprite(images.farm, 256, 0, 144, 64, px, py, 144, 64);
      drawTileSprite(images.farm, 0, 0, 96, 64, px + 18, py + 14, 96, 64);
    } else if (prop.type === 'ninjaPig') {
      const pf = Math.floor(animTime * 4) % 2;
      drawTileSprite(images.naPig, pf * 16, 0, 16, 16, px, py, 32, 32);
    } else if (prop.type === 'cookingStation') {
      drawTileSprite(images.cooking, 192, 64, 96, 80, px, py, 130, 108);
      const pf = Math.floor(animTime * 6) % 4;
      drawTileSprite(images.panAnim, pf * 32, 0, 32, 32, px + 6, py + 44, 40, 40);
    } else if (prop.type === 'tavernCounter') {
      drawTileSprite(images.interiorProps, 108, 220, 100, 36, px, py, 190, 68);
    } else if (prop.type === 'tavernTable') {
      drawTileSprite(images.interiorProps, 80, 0, 32, 32, px, py, 64, 64);
    } else if (prop.type === 'tavernBed') {
      drawTileSprite(images.interiorProps, 0, 300, 36, 52, px, py, 62, 88);
    } else if (prop.type === 'fireplace') {
      drawTileSprite(images.interiorProps, 272, 60, 64, 80, px, py, 96, 110);
    } else if (prop.type === 'tavernHouse') {
      drawTileSprite(images.buildingWalls, 144, 16, 80, 64, px, py + 42, 210, 90);
      drawTileSprite(images.buildingRoofs, 0, 0, 128, 96, px - 12, py - 14, 234, 96);
      drawTileSprite(images.buildingProps, 32, 0, 32, 48, px + 84, py + 62, 44, 68);
    } else if (prop.type === 'forgeHouse') {
      drawTileSprite(images.buildingWalls, 0, 16, 80, 64, px, py + 42, 210, 90);
      drawTileSprite(images.buildingRoofs, 128, 0, 128, 96, px - 12, py - 14, 234, 96);
      drawTileSprite(images.buildingProps, 64, 0, 32, 48, px + 84, py + 62, 44, 68);
    } else if (prop.type === 'dungeonGate') {
      drawTileSprite(images.dungeon, 0, 96, 48, 48, px, py - 4, 96, 76);
      if (!state.gateUnlocked) {
        ctx.fillStyle = 'rgba(20, 20, 30, 0.55)';
        ctx.fillRect(px + 22, py + 18, 52, 44);
      }
    } else if (prop.type === 'dungeonBannerRed') {
      drawTileSprite(images.dungeonProps, 64, 32, 16, 32, px, py, 32, 64);
    } else if (prop.type === 'dungeonBannerBlue') {
      drawTileSprite(images.dungeonProps, 80, 32, 16, 32, px, py, 32, 64);
    } else if (prop.type === 'animTorch') {
      const f = Math.floor(animTime * 8) % 6;
      drawTileSprite(images.animTiles32, f * 32, 5 * 32, 32, 32, px, py, 44, 44);
    } else if (prop.type === 'animBrazier') {
      const f = Math.floor(animTime * 8) % 6;
      drawTileSprite(images.animTiles32, f * 32, 1 * 32, 32, 32, px, py, 48, 48);
    } else if (prop.type === 'animal') {
      const bob = Math.sin(animTime * 3 + prop.tx) * 2;
      drawTileSprite(images.animals32, prop.col * 32, prop.row * 32, 32, 32, px, py + bob, 40, 40);
    }
  }

  // Chests
  if (zone.id === 'dungeon') {
    const sy = state.chestOpened ? 112 : 144;
    drawTileSprite(images.dungeon, 112, sy, 32, 32, 2 * DRAW_TILE - 24, 2.2 * DRAW_TILE - 24, 56, 56);
  }
  if (zone.id === 'forest') {
    const sy = state.forestChestOpened ? 112 : 144;
    drawTileSprite(images.dungeon, 112, sy, 32, 32, 2.3 * DRAW_TILE - 24, 2.1 * DRAW_TILE - 24, 56, 56);
  }
  if (zone.id === 'frost') {
    const sy = state.frostChestOpened ? 112 : 144;
    drawTileSprite(images.dungeon, 112, sy, 32, 32, 15.8 * DRAW_TILE - 24, 2.2 * DRAW_TILE - 24, 56, 56);
  }

  // Entities sorted by Y
  const drawList = [];
  for (const item of zone.interactables) {
    if (item.type === 'enemy' && state.defeatedEnemies.includes(item.id)) continue;
    if (item.type === 'breakable' && state.brokenObjects.includes(item.id)) continue;
    if (item.type === 'treasure_chest' && state.chestOpened) continue;
    if (item.type === 'treasure_chest_forest' && state.forestChestOpened) continue;
    if (item.type === 'treasure_chest_frost' && state.frostChestOpened) continue;
    if (!item.sprite) continue;
    drawList.push({ y: item.ty * DRAW_TILE, draw: () => drawEntity(item) });
  }

  // Pet follower
  drawList.push({ y: state.petPos.y, draw: () => drawPet() });
  // Player
  drawList.push({ y: state.player.y, draw: () => drawPlayer() });

  drawList.sort((a, b) => a.y - b.y);
  for (const entry of drawList) entry.draw();

  // Weather & atmospheric overlays
  if (zone.weather === 'leaf' && isImgReady(images.fxLeaf)) {
    ctx.save();
    ctx.globalAlpha = 0.65;
    for (const lf of leaves) {
      ctx.drawImage(images.fxLeaf, lf.x, lf.y, 18, 18);
    }
    ctx.restore();
  } else if (zone.weather === 'snow' && isImgReady(images.fxSnow)) {
    ctx.save();
    ctx.globalAlpha = 0.72;
    for (const lf of leaves) {
      ctx.drawImage(images.fxSnow, lf.x, lf.y, 20, 20);
    }
    ctx.restore();
  } else if (zone.weather === 'fog' && isImgReady(images.fxFog)) {
    ctx.save();
    ctx.globalAlpha = 0.2;
    const shift = Math.sin(animTime * 0.4) * 30;
    ctx.drawImage(images.fxFog, shift, 0, canvas.width + 60, canvas.height);
    ctx.restore();
  } else if (zone.weather === 'raylight' && isImgReady(images.fxRaylight)) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.drawImage(images.fxRaylight, 80, 0, 800, 500);
    ctx.restore();
  }

  // Floating texts
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ctx.font = 'bold 15px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#120d10';
    ctx.lineWidth = 4;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.restore();
}

function drawEntity(item) {
  const img = images[item.sprite];
  if (!isImgReady(img)) return;
  const cx = item.tx * DRAW_TILE;
  const cy = item.ty * DRAW_TILE;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (item.sprite32) {
    // 32rogues static boss sprite
    const bob = Math.sin(animTime * 4) * 2;
    ctx.drawImage(img, item.sprite32.col * 32, item.sprite32.row * 32, 32, 32, cx - 32, cy - 36 + bob, 64, 64);
  } else if (item.ninjaSprite) {
    const f = Math.floor(animTime * 4) % 4;
    ctx.drawImage(img, 0, (f % 2) * 16, 16, 16, cx - 24, cy - 26, 48, 48);
  } else if (item.type === 'breakable') {
    ctx.drawImage(img, cx - 18, cy - 18, 36, 36);
  } else {
    const f = Math.floor(animTime * 6) % 4;
    const fs = item.frameSize || 32;
    const drawSize = fs === 64 ? 96 : item.isBoss ? 72 : 56;
    ctx.drawImage(img, f * fs, 0, fs, fs, cx - drawSize / 2, cy - drawSize / 2 - 4, drawSize, drawSize);
  }

  if (item.emote && isImgReady(images[item.emote])) {
    const bob = Math.sin(animTime * 4) * 3;
    ctx.drawImage(images[item.emote], cx - 12, cy - 52 + bob, 24, 24);
  }

  ctx.font = 'bold 11px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(15,10,15,0.75)';
  const tw = ctx.measureText(item.name).width + 10;
  ctx.fillRect(cx - tw / 2, cy + 20, tw, 16);
  ctx.fillStyle = item.isBoss ? '#ff9980' : '#f5e6c8';
  ctx.fillText(item.name, cx, cy + 32);
}

function drawPet() {
  if (!isImgReady(images.animals32)) return;
  const pet = PET_OPTIONS.find((p) => p.id === state.player.petId) || PET_OPTIONS[0];
  const hop = isMoving() ? Math.abs(Math.sin(animTime * 11)) * 4 : Math.sin(animTime * 3) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(state.petPos.x, state.petPos.y + 12, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(
    images.animals32,
    pet.col * 32,
    pet.row * 32,
    32,
    32,
    state.petPos.x - 18,
    state.petPos.y - 20 - hop,
    36,
    36
  );
}

function drawPlayer() {
  const p = state.player;
  const cls = HERO_CLASSES[p.classId] || HERO_CLASSES.adventurer;
  const col = HERO_COLORS.find((c) => c.id === p.colorId) || HERO_COLORS[0];
  const moving = isMoving();

  let img;
  let frames;
  let fs;
  let drawSize;
  let flip = false;

  if (playerWorldAnim) {
    const map = { fish: 'heroFishDown', water: 'heroWaterDown', collect: 'heroCollectDown' };
    img = images[map[playerWorldAnim.kind]] || images.heroIdleDown;
    frames = 4;
    fs = 64;
    drawSize = 96;
    flip = false;
  } else if (cls.id === 'adventurer') {
    let sheetKey = 'heroIdleDown';
    frames = moving ? 6 : 4;
    fs = 64;
    drawSize = 96;
    if (moving) {
      sheetKey = p.dir === 'up' ? 'heroRunUp' : p.dir === 'down' ? 'heroRunDown' : 'heroRunSide';
    } else {
      sheetKey = p.dir === 'up' ? 'heroIdleUp' : p.dir === 'down' ? 'heroIdleDown' : 'heroIdleSide';
    }
    img = images[sheetKey];
    flip = p.dir === 'left' || (p.dir !== 'right' && p.facingLeft && sheetKey.includes('Side'));
  } else {
    img = moving ? images[cls.spriteRun] : images[cls.spriteIdle];
    frames = moving ? 6 : 4;
    fs = moving ? 64 : 32;
    drawSize = moving ? 96 : 58;
    flip = p.facingLeft;
  }

  if (!isImgReady(img)) return;
  const f = Math.floor(animTime * (moving ? 10 : 5)) % frames;

  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 16, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(p.x, p.y - 6);
  ctx.filter = col.tint;
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, f * fs, 0, fs, fs, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
  ctx.restore();
}

function isMoving() {
  return !!(
    keys['ArrowUp'] || keys['KeyW'] ||
    keys['ArrowDown'] || keys['KeyS'] ||
    keys['ArrowLeft'] || keys['KeyA'] ||
    keys['ArrowRight'] || keys['KeyD']
  );
}

// --- COLLISION & MOVEMENT ---

function collides(nx, ny) {
  const zone = ZONES[state.zone];
  const halfW = 12;
  const halfH = 10;
  const left = (nx - halfW) / DRAW_TILE;
  const right = (nx + halfW) / DRAW_TILE;
  const top = (ny - halfH) / DRAW_TILE;
  const bottom = (ny + halfH) / DRAW_TILE;

  if (left < 0.3 || right > MAP_COLS - 0.3 || top < 0.3 || bottom > MAP_ROWS - 0.3) return true;
  for (const s of zone.solids) {
    if (right > s.tx && left < s.tx + s.tw && bottom > s.ty && top < s.ty + s.th) return true;
  }
  return false;
}

function updatePlayer(dt) {
  if (activeModal) return;
  const p = state.player;
  let dx = 0;
  let dy = 0;
  if (keys['ArrowUp'] || keys['KeyW']) dy -= 1;
  if (keys['ArrowDown'] || keys['KeyS']) dy += 1;
  if (keys['ArrowLeft'] || keys['KeyA']) dx -= 1;
  if (keys['ArrowRight'] || keys['KeyD']) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    if (Math.abs(dx) > Math.abs(dy)) {
      p.dir = dx < 0 ? 'left' : 'right';
      p.facingLeft = dx < 0;
    } else {
      p.dir = dy < 0 ? 'up' : 'down';
    }
    const speed = 180;
    const nx = p.x + dx * speed * dt;
    const ny = p.y + dy * speed * dt;
    if (!collides(nx, p.y)) p.x = nx;
    if (!collides(p.x, ny)) p.y = ny;
    audio.playFootstep(state.zone);
  }

  // Smooth pet follow
  const targetX = p.x - (p.facingLeft ? -34 : 34);
  const targetY = p.y + 10;
  const pdx = targetX - state.petPos.x;
  const pdy = targetY - state.petPos.y;
  const pDist = Math.hypot(pdx, pdy);
  if (pDist > 6) {
    state.petPos.x += pdx * Math.min(1, dt * 5);
    state.petPos.y += pdy * Math.min(1, dt * 5);
  }

  // Auto edge travel between Village <-> Forest <-> Frost
  if (state.zone === 'village' && p.x < 34) {
    enterZone('forest');
    return;
  }
  if (state.zone === 'forest' && p.x > (MAP_COLS - 0.7) * DRAW_TILE) {
    enterZone('village', { x: 1.5, y: 5.8 });
    return;
  }
  if (state.zone === 'forest' && p.y < 28 && p.x > 7.5 * DRAW_TILE && p.x < 10.5 * DRAW_TILE) {
    enterZone('frost');
    return;
  }
  if (state.zone === 'frost' && p.y > (MAP_ROWS - 0.6) * DRAW_TILE && p.x > 7.5 * DRAW_TILE && p.x < 12 * DRAW_TILE) {
    enterZone('forest', { x: 9.0, y: 1.6 });
    return;
  }

  // Nearest interactable
  const zone = ZONES[state.zone];
  let best = null;
  let bestDist = 74;
  for (const item of zone.interactables) {
    if (item.type === 'enemy' && state.defeatedEnemies.includes(item.id)) continue;
    if (item.type === 'breakable' && state.brokenObjects.includes(item.id)) continue;
    if (item.type === 'treasure_chest' && state.chestOpened) continue;
    if (item.type === 'treasure_chest_forest' && state.forestChestOpened) continue;
    if (item.type === 'treasure_chest_frost' && state.frostChestOpened) continue;
    const d = Math.hypot(p.x - item.tx * DRAW_TILE, p.y - item.ty * DRAW_TILE);
    if (d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  nearestInteractable = best;
  if (best) {
    const labelText =
      best.type === 'enemy' ? `Desafiar ${best.name}`
      : best.type === 'breakable' ? `Abrir ${best.name}`
      : best.type === 'mini_fish' ? 'Pescar no Rio'
      : best.type === 'mini_farm' ? 'Regar Horta'
      : best.type === 'door_to_tavern' ? 'Entrar na Taverna'
      : best.type === 'travel_forest' ? 'Ir ao Bosque das Medidas'
      : best.type === 'travel_frost' ? 'Subir ao Pico Congelado'
      : best.type === 'gate_to_dungeon' ? (state.gateUnlocked ? 'Entrar na Cripta' : 'Abrir Portão (Enigma)')
      : best.type === 'stairs_to_sanctum' ? 'Subir para o Salão do Trono'
      : best.type.startsWith('exit_to_') ? best.name
      : best.type.startsWith('treasure_') ? `Abrir ${best.name}`
      : `Interagir: ${best.name}`;
    elInteractHint.classList.remove('hidden');
    elInteractLabel.textContent = labelText;
    if (btnTouchAction) {
      btnTouchAction.classList.add('touch-ready');
      btnTouchAction.classList.remove('touch-idle');
      btnTouchAction.textContent =
        best.type === 'enemy' ? '⚔️ Desafiar'
        : best.type === 'breakable' ? '📦 Quebrar'
        : best.type === 'mini_fish' ? '🎣 Pescar'
        : best.type === 'mini_farm' ? '🌱 Regar'
        : best.type.startsWith('treasure_') ? '💎 Abrir'
        : best.type.startsWith('door_') || best.type.startsWith('gate_') || best.type.startsWith('stairs_') || best.type.startsWith('travel_') || best.type.startsWith('exit_') ? '🚪 Entrar'
        : '💬 Falar';
    }
  } else {
    elInteractHint.classList.add('hidden');
    if (btnTouchAction) {
      btnTouchAction.classList.remove('touch-ready');
      btnTouchAction.classList.add('touch-idle');
      btnTouchAction.textContent = 'Interagir';
    }
  }
}

// --- DIALOG & STATIONS ---

const dialogSpeaker = document.getElementById('dialog-speaker');
const dialogRole = document.getElementById('dialog-role');
const dialogBody = document.getElementById('dialog-body');
const dialogPortrait = document.getElementById('dialog-portrait');
const dialogMathBox = document.getElementById('dialog-math-box');
const dialogActions = document.getElementById('dialog-actions');
const mathGradeBadge = document.getElementById('math-grade-badge');
const mathTopicBadge = document.getElementById('math-topic-badge');
const mathPrompt = document.getElementById('math-prompt');
const mathExpression = document.getElementById('math-expression');
const mathOptions = document.getElementById('math-options');
const mathFeedback = document.getElementById('math-feedback');
const btnDialogHint = document.getElementById('btn-dialog-hint');

let activeDialogQuestion = null;

function drawDialogPortrait(spriteKey, frameSize = 32, sprite32 = null) {
  const pctx = dialogPortrait.getContext('2d');
  pctx.imageSmoothingEnabled = false;
  pctx.clearRect(0, 0, 64, 64);
  if (spriteKey && isImgReady(images[spriteKey])) {
    if (sprite32) {
      pctx.drawImage(images[spriteKey], sprite32.col * 32, sprite32.row * 32, 32, 32, 4, 4, 56, 56);
    } else {
      pctx.drawImage(images[spriteKey], 0, 0, frameSize, frameSize, 4, 4, 56, 56);
    }
  } else if (isImgReady(images.items32)) {
    pctx.drawImage(images.items32, 0, 21 * 32, 32, 32, 8, 8, 48, 48);
  }
}

function openDialog({ speaker, role, sprite, frameSize = 32, sprite32 = null, bodyHtml, actions = [] }) {
  activeModal = 'dialog';
  audio.playSfx('bookOpen', 0.45);
  dialogSpeaker.textContent = speaker;
  dialogRole.textContent = role;
  dialogBody.innerHTML = bodyHtml;
  drawDialogPortrait(sprite, frameSize, sprite32);
  dialogMathBox.classList.add('hidden');
  mathFeedback.classList.add('hidden');
  dialogActions.innerHTML = '';
  for (const act of actions) {
    const btn = document.createElement('button');
    btn.className = `pixel-btn ${act.primary ? 'btn-primary' : ''}`;
    btn.textContent = act.label;
    btn.onclick = () => {
      audio.playSfx('click', 0.4);
      act.onClick();
    };
    dialogActions.appendChild(btn);
  }
  overlayDialog.classList.remove('hidden');
}

function closeDialog() {
  overlayDialog.classList.add('hidden');
  activeDialogQuestion = null;
  activeModal = null;
}

function startDialogChallenge({ topics, difficulty = 1, onSuccess, onFail }) {
  const q = generateMathQuestion({
    mode: state.gradeMode,
    preferredTopics: topics,
    focusTopic: state.focusTopic || 'all',
    difficulty,
  });
  activeDialogQuestion = q;
  dialogMathBox.classList.remove('hidden');
  mathFeedback.classList.add('hidden');
  mathGradeBadge.textContent = q.grade;
  mathTopicBadge.textContent = q.topicLabel;
  mathPrompt.textContent = q.prompt;
  mathExpression.textContent = q.mathDisplay;
  mathOptions.innerHTML = '';
  dialogActions.innerHTML = '';

  if (state.player.items.scroll > 0) {
    btnDialogHint.classList.remove('hidden');
    btnDialogHint.disabled = false;
    btnDialogHint.textContent = `📜 Usar Pergaminho da Dica (${state.player.items.scroll})`;
  } else {
    btnDialogHint.classList.add('hidden');
  }

  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'math-opt-btn';
    btn.textContent = opt;
    btn.onclick = () => {
      btnDialogHint.classList.add('hidden');
      const buttons = mathOptions.querySelectorAll('button');
      buttons.forEach((b) => (b.disabled = true));
      const ok = idx === q.correctIndex;
      recordMathAnswer(q.topic, ok);
      buttons[q.correctIndex].classList.add('is-correct');
      if (!ok) btn.classList.add('is-wrong');
      mathFeedback.classList.remove('hidden', 'ok', 'err');
      mathFeedback.classList.add(ok ? 'ok' : 'err');
      mathFeedback.innerHTML = ok
        ? `✅ <strong>Correto!</strong> ${q.explanation}`
        : `❌ <strong>Quase!</strong> ${q.explanation}`;

      if (ok) {
        audio.playSfx('powerUp', 0.5);
        onSuccess(q);
      } else {
        audio.playSfx('hurt', 0.45);
        if (onFail) onFail(q);
      }

      const closeBtn = document.createElement('button');
      closeBtn.className = 'pixel-btn btn-primary';
      closeBtn.textContent = 'Continuar';
      closeBtn.onclick = closeDialog;
      dialogActions.appendChild(closeBtn);
    };
    mathOptions.appendChild(btn);
  });
}

btnDialogHint.addEventListener('click', () => {
  if (!activeDialogQuestion || state.player.items.scroll <= 0) return;
  state.player.items.scroll -= 1;
  btnDialogHint.disabled = true;
  btnDialogHint.textContent = '📜 Dica aplicada!';
  audio.playSfx('book', 0.5);
  const btns = [...mathOptions.querySelectorAll('button')];
  let removed = 0;
  btns.forEach((b, i) => {
    if (i !== activeDialogQuestion.correctIndex && removed < 2 && !b.disabled) {
      b.disabled = true;
      b.style.opacity = '0.28';
      removed++;
    }
  });
  saveState();
});

function interactWith(item) {
  if (!item) return;

  if (item.type === 'breakable') {
    state.brokenObjects.push(item.id);
    playerWorldAnim = { kind: 'collect', timer: 0.45 };
    const gold = item.rewardGold || 5;
    state.player.gold += gold;
    audio.playSfx(item.sprite === 'pot' ? 'glassHit' : 'chop', 0.5);
    audio.playSfx('coin', 0.45);
    addFloatingText(item.tx * DRAW_TILE, item.ty * DRAW_TILE - 12, `+${gold} Ouro!`);
    updateHud();
    saveState();
    return;
  }

  if (item.type === 'mini_fish') {
    playerWorldAnim = { kind: 'fish', timer: 0.8 };
    audio.playSfx('jump', 0.45);
    openDialog({
      speaker: 'Pesca no Rio Numerália',
      role: 'Probabilidade & Frações',
      sprite: null,
      bodyHtml: '<p>Lance a linha! Resolva o cálculo para fisgar um <strong>Peixe Dourado (+12 Ouro)</strong> e ter chance de pescar um Pergaminho!</p>',
      actions: [
        {
          label: 'Puxar Anzol!',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['fracoes', 'probabilidade', 'porcentagem'],
              onSuccess: () => {
                state.fishCount = (state.fishCount || 0) + 1;
                state.player.gold += 12;
                if (state.fishCount % 2 === 1) state.player.items.scroll += 1;
                audio.playSfx('coin', 0.55);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Voltar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'mini_farm') {
    playerWorldAnim = { kind: 'water', timer: 0.8 };
    openDialog({
      speaker: 'Horta Comunitária',
      role: 'Área, Perímetro & Proporção',
      sprite: null,
      bodyHtml: '<p>Regue os canteiros na medida certa para colher <strong>+2 Maçãs Douradas (+6 HP cada)</strong> e <strong>+6 Ouro</strong>!</p>',
      actions: [
        {
          label: 'Regar e Colher',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['geometria', 'proporcao'],
              onSuccess: () => {
                state.farmCount = (state.farmCount || 0) + 1;
                state.player.items.apple += 2;
                state.player.gold += 6;
                audio.playSfx('powerUp', 0.5);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Voltar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'npc_guild_visitor') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: null,
      bodyHtml: '<p>E aí, colega de Guilda! Se você resolver meu desafio relâmpago de cálculo mental ou álgebra, te dou <strong>+15 Ouro</strong> e <strong>+1 Pão</strong>!</p>',
      actions: [
        {
          label: 'Aceitar Desafio (+15 Ouro)',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['expressoes', 'inteiros', 'algebra', 'pa'],
              difficulty: 2,
              onSuccess: () => {
                state.player.gold += 15;
                state.player.items.bread += 1;
                audio.playSfx('coin', 0.55);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Depois', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'npc_frost_master') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: null,
      bodyHtml: '<p>Bem-vindo ao <strong>Pico Congelado</strong>! Aqui treinamos a mente sob o frio. Resolva meu enigma para ganhar <strong>+20 Ouro</strong> e <strong>+1 Pergaminho da Dica</strong>!</p>',
      actions: [
        {
          label: 'Treinar no Gelo (+20 Ouro)',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['geometria', 'pitagoras', 'trigonometria', 'funcao_afim'],
              difficulty: 2,
              onSuccess: () => {
                state.player.gold += 20;
                state.player.items.scroll += 1;
                audio.playSfx('powerUp', 0.5);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Sair', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'npc_scholar') {
    const seals = state.seals.filter(Boolean).length;
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: item.sprite,
      bodyHtml:
        seals === 3
          ? `<p><strong>Vitória lendária, ${state.player.name}!</strong> Todos os <strong>3 Selos da Razão</strong> brilham novamente!</p>
             <p style="margin-top:8px">Vá até o <strong>Cristal da Arena Infinita</strong> no Salão do Trono para enfrentar o <strong>Lich</strong>, o <strong>Minotauro</strong> e o <strong>Dragão</strong>, ou veja seu Relatório!</p>`
          : `<p>Saudações, <strong>${state.player.name}</strong>! O reino tem <strong>5 áreas</strong> para explorar: esta <strong>Vila</strong>, a <strong>Taverna</strong> (porta à esquerda), o <strong>Bosque das Medidas</strong> (trilha a oeste) e a <strong>Cripta</strong> ao norte.</p>
             <p style="margin-top:8px">Dica: quebre caixotes e vasos pelo mapa para achar ouro e ganhe <strong>Pergaminhos da Dica</strong> em baús e na loja!</p>`,
      actions: [
        {
          label: 'Treinar Expressão (+12 Ouro)',
          primary: true,
          onClick: () => {
            dialogBody.innerHTML = '<p>Resolva para receber um incentivo da Guilda:</p>';
            startDialogChallenge({
              topics: ['expressoes', 'inteiros'],
              onSuccess: () => {
                state.player.gold += 12;
                updateHud();
                saveState();
                addFloatingText(state.player.x, state.player.y - 24, '+12 Ouro!');
              },
            });
          },
        },
        { label: 'Fechar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'station_alchemy') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: item.sprite,
      frameSize: 64,
      bodyHtml: `<p>Na <strong>Mesa de Alquimia</strong> (Nível ${state.alchemyDone >= 2 ? 2 : 1}), acerte frações ou proporções para destilar uma <strong>Poção Vermelha</strong> (+12 HP) grátis e ganhar +8 Ouro!</p>`,
      actions: [
        {
          label: 'Destilar Poção',
          primary: true,
          onClick: () => {
            dialogBody.innerHTML = '<p>Calcule a medida certa dos elixires:</p>';
            startDialogChallenge({
              topics: ['fracoes', 'proporcao'],
              onSuccess: () => {
                state.alchemyDone += 1;
                state.player.items.potionRed += 1;
                state.player.gold += 8;
                updateHud();
                saveState();
                addFloatingText(state.player.x, state.player.y - 24, '+1 Poção!');
              },
            });
          },
        },
        { label: 'Voltar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'station_anvil') {
    const swordCost = state.player.swordLevel * 15;
    const shieldCost = state.player.shieldLevel * 15;
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: item.sprite,
      bodyHtml: `<p>Use <strong>geometria ou equações</strong> na Bigorna para forjar armas lendárias!</p>
      <p style="margin-top:6px">Espada Nv.${state.player.swordLevel} (Próxima: ${swordCost} Ouro → +2 ATQ) · Escudo Nv.${state.player.shieldLevel} (Próximo: ${shieldCost} Ouro → +1 DEF e +4 HP Máx)</p>`,
      actions: [
        {
          label: `Forjar Espada (${swordCost} Ouro)`,
          primary: state.player.gold >= swordCost,
          onClick: () => {
            if (state.player.gold < swordCost) {
              dialogBody.innerHTML = `<p>Falta ouro! Você precisa de <strong>${swordCost} Ouro</strong>.</p>`;
              return;
            }
            dialogBody.innerHTML = '<p>Acerte a medida para temperar a lâmina:</p>';
            startDialogChallenge({
              topics: ['geometria', 'equacoes'],
              onSuccess: () => {
                state.player.gold -= swordCost;
                state.player.swordLevel += 1;
                state.player.atk += 2;
                audio.playSfx('metalHit', 0.55);
                updateHud();
                saveState();
                addFloatingText(state.player.x, state.player.y - 24, '+2 ATQ!', '#ff9b7d');
              },
            });
          },
        },
        {
          label: `Reforçar Escudo (${shieldCost} Ouro)`,
          onClick: () => {
            if (state.player.gold < shieldCost) {
              dialogBody.innerHTML = `<p>Você precisa de <strong>${shieldCost} Ouro</strong>.</p>`;
              return;
            }
            dialogBody.innerHTML = '<p>Calcule corretamente para reforçar o escudo:</p>';
            startDialogChallenge({
              topics: ['geometria', 'equacoes'],
              onSuccess: () => {
                state.player.gold -= shieldCost;
                state.player.shieldLevel += 1;
                state.player.def += 1;
                state.player.maxHp += 4;
                state.player.hp = Math.min(state.player.maxHp, state.player.hp + 4);
                grantRelic('steelArmor');
                audio.playSfx('metalHit', 0.55);
                updateHud();
                saveState();
                addFloatingText(state.player.x, state.player.y - 24, '+1 DEF / +4 HP!', '#7cc4ff');
              },
            });
          },
        },
        { label: 'Sair', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'station_furnace') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: null,
      bodyHtml: '<p>A <strong>Fornalha</strong> funde lingotes de ouro! Acerte uma expressão numérica ou equação para ganhar <strong>+15 Ouro</strong>.</p>',
      actions: [
        {
          label: 'Fundir Ouro (+15 Ouro)',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['expressoes', 'equacoes'],
              difficulty: 2,
              onSuccess: () => {
                state.furnaceDone = true;
                state.player.gold += 15;
                audio.playSfx('coin', 0.5);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Fechar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'station_sawmill') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: null,
      bodyHtml: '<p>Na <strong>Serraria e Bancada</strong> do Bosque, corte as tábuas com precisão geométrica para ganhar <strong>+15 Ouro</strong> e <strong>+1 Pergaminho da Dica</strong>!</p>',
      actions: [
        {
          label: 'Calcular Corte (+15 Ouro + Dica)',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['geometria'],
              onSuccess: () => {
                state.sawmillDone = true;
                state.player.gold += 15;
                state.player.items.scroll += 1;
                audio.playSfx('chop', 0.55);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Voltar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'npc_shop') {
    const shopActions = [
      {
        label: 'Poção Vermelha (10 Ouro)',
        primary: true,
        onClick: () => buyWithDiscount('potionRed', 10, 'Poção Vermelha'),
      },
      {
        label: 'Elixir da Razão +22 HP (18 Ouro)',
        onClick: () => buyWithDiscount('potionGreen', 18, 'Elixir da Razão'),
      },
      {
        label: 'Pergaminho da Dica (12 Ouro)',
        onClick: () => buyWithDiscount('scroll', 12, 'Pergaminho da Dica'),
      },
    ];
    if (state.player.ring !== 'diamondRing') {
      shopActions.push({
        label: '💍 Anel do Infinito [Lendário] (90 Ouro)',
        onClick: () => {
          if (state.player.gold < 90) {
            dialogBody.innerHTML = '<p>Você precisa de <strong>90 Ouro</strong> para comprar o lendário <strong>Anel do Infinito</strong>!</p>';
            return;
          }
          startDialogChallenge({
            topics: ['porcentagem', 'equacoes'],
            difficulty: 2,
            onSuccess: () => {
              state.player.gold -= 90;
              equipDiamondRing();
              audio.playSfx('powerUp', 0.6);
              updateHud();
              saveState();
              addFloatingText(state.player.x, state.player.y - 28, '💍 Anel Lendário!', '#ffd15c');
            },
          });
        },
      });
    }
    shopActions.push({ label: 'Sair', onClick: closeDialog });

    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: item.sprite,
      frameSize: 64,
      bodyHtml: '<p>Bem-vindo à <strong>Taverna O Número de Ouro</strong>! Acerte meu cálculo de <strong>porcentagem</strong> para comprar com desconto especial!</p>',
      actions: shopActions,
    });
    return;
  }

  if (item.type === 'station_cooking') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: item.sprite,
      frameSize: 64,
      bodyHtml: '<p>Ajude na <strong>Cozinha da Taverna</strong> acertando a proporção dos ingredientes! Você ganha <strong>+1 Pão (+8 HP)</strong> e, na primeira vez, <strong>+3 HP Máx permanente</strong>!</p>',
      actions: [
        {
          label: 'Cozinhar Receita',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['proporcao', 'fracoes'],
              onSuccess: () => {
                state.player.items.bread += 1;
                if (state.cookingDone === 0) {
                  state.player.maxHp += 3;
                  state.player.hp += 3;
                }
                state.cookingDone += 1;
                audio.playSfx('powerUp', 0.5);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Voltar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'tavern_rest') {
    state.player.hp = state.player.maxHp;
    audio.playSfx('powerUp', 0.5);
    updateHud();
    saveState();
    addFloatingText(state.player.x, state.player.y - 24, 'HP Total Restaurado!', '#74f096');
    return;
  }

  // Zone transitions
  if (item.type === 'door_to_tavern') { enterZone('tavern'); return; }
  if (item.type === 'exit_to_village_from_tavern') { enterZone('village', { x: 3.7, y: 4.3 }); return; }
  if (item.type === 'travel_forest') { enterZone('forest'); return; }
  if (item.type === 'travel_frost') { enterZone('frost'); return; }
  if (item.type === 'exit_to_forest_from_frost') { enterZone('forest', { x: 9.0, y: 1.6 }); return; }
  if (item.type === 'exit_to_village_from_forest') { enterZone('village', { x: 1.5, y: 5.8 }); return; }
  if (item.type === 'exit_to_village') { enterZone('village', { x: 10.0, y: 1.9 }); return; }
  if (item.type === 'exit_to_dungeon') { enterZone('dungeon', { x: 10.0, y: 1.9 }); return; }

  if (item.type === 'treasure_chest_frost') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: null,
      bodyHtml: '<p>O Baú de Cristal guarda a relíquia épica <strong>Prisma Congelado</strong>, <strong>+1 Elixir da Razão (+22 HP)</strong> e <strong>+30 Ouro</strong>!</p>',
      actions: [
        {
          label: 'Abrir Baú',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['fracoes', 'potencias', 'logaritmo', 'geo_analitica'],
              onSuccess: () => {
                state.frostChestOpened = true;
                state.player.items.potionGreen += 1;
                state.player.gold += 30;
                grantRelic('icePrism');
                audio.playSfx('coin', 0.6);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Depois', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'gate_to_dungeon') {
    if (state.gateUnlocked) { enterZone('dungeon'); return; }
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: null,
      bodyHtml: '<p>O Portão da Cripta exige o código de <strong>Múltiplos e Divisores</strong>. Resolva para abrir!</p>',
      actions: [
        {
          label: 'Decifrar Runa',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['multiplos'],
              onSuccess: () => {
                state.gateUnlocked = true;
                grantRelic('tomeEuler');
                audio.playSfx('door', 0.6);
                updateHud();
                saveState();
                const actionsEl = document.getElementById('dialog-actions');
                setTimeout(() => {
                  const goBtn = document.createElement('button');
                  goBtn.className = 'pixel-btn btn-primary';
                  goBtn.textContent = 'Entrar na Cripta';
                  goBtn.onclick = () => { closeDialog(); enterZone('dungeon'); };
                  actionsEl.prepend(goBtn);
                }, 40);
              },
            });
          },
        },
        { label: 'Voltar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'stairs_to_sanctum') {
    if (!state.seals[0] || !state.seals[1]) {
      openDialog({
        speaker: 'Escadaria Selada',
        role: 'Salão do Trono',
        sprite: null,
        bodyHtml: '<p>As runas da escadaria exigem os <strong>Selos 1 e 2</strong> (derrote o <strong>Esqueleto Sentinela</strong> e o <strong>Esqueleto Mago</strong> na Cripta primeiro)!</p>',
        actions: [{ label: 'Entendido', primary: true, onClick: closeDialog }],
      });
      return;
    }
    enterZone('sanctum');
    return;
  }

  if (item.type === 'treasure_chest') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: null,
      bodyHtml: '<p>Este Baú Rúnico guarda o <strong>Anel de Rubi (+2 ATQ)</strong>, <strong>+25 Ouro</strong> e <strong>+1 Pergaminho da Dica</strong>!</p>',
      actions: [
        {
          label: 'Abrir Baú',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['fracoes', 'expressoes', 'multiplos'],
              onSuccess: () => {
                state.chestOpened = true;
                state.player.gold += 25;
                state.player.items.scroll += 1;
                if (state.player.ring !== 'rubyRing' && state.player.ring !== 'diamondRing') {
                  if (state.player.ring === 'emeraldRing') {
                    state.player.atk += 2;
                  } else {
                    state.player.atk += 2;
                  }
                  state.player.ring = 'rubyRing';
                }
                audio.playSfx('coin', 0.6);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Depois', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'treasure_chest_forest') {
    openDialog({
      speaker: item.name,
      role: item.role,
      sprite: null,
      bodyHtml: '<p>O Baú do Bosque contém o <strong>Anel de Esmeralda (+1 DEF, +4 HP Máx)</strong> e <strong>+20 Ouro</strong>!</p>',
      actions: [
        {
          label: 'Abrir Baú',
          primary: true,
          onClick: () => {
            startDialogChallenge({
              topics: ['geometria', 'porcentagem'],
              onSuccess: () => {
                state.forestChestOpened = true;
                state.player.gold += 20;
                if (!state.player.ring) {
                  state.player.ring = 'emeraldRing';
                  state.player.def += 1;
                  state.player.maxHp += 4;
                  state.player.hp += 4;
                }
                audio.playSfx('coin', 0.6);
                updateHud();
                saveState();
              },
            });
          },
        },
        { label: 'Depois', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'arena_challenge') {
    openDialog({
      speaker: 'Cristal da Arena Infinita',
      role: 'Chefes Especiais (32rogues)',
      sprite: 'monsters32',
      sprite32: { col: 2, row: 4 },
      bodyHtml: '<p>Invoque chefes lendários de <strong>32rogues</strong> para treinar matemática avançada do 6º e 7º ano e ganhar +50 Ouro!</p>',
      actions: [
        {
          label: 'Desafiar Lich das Equações',
          primary: true,
          onClick: () => {
            closeDialog();
            startBattle({
              id: `arena_lich_${Date.now()}`,
              name: 'Lich das Equações',
              sprite: 'monsters32',
              sprite32: { col: 2, row: 4 },
              maxHp: 38,
              atk: 6,
              rewardGold: 50,
              isArena: true,
              topics: ['equacoes', 'inteiros'],
              topicLabel: 'Arena: Equações e Inteiros',
            });
          },
        },
        {
          label: 'Desafiar Minotauro das Frações',
          onClick: () => {
            closeDialog();
            startBattle({
              id: `arena_mino_${Date.now()}`,
              name: 'Minotauro das Frações',
              sprite: 'monsters32',
              sprite32: { col: 7, row: 7 },
              maxHp: 44,
              atk: 7,
              rewardGold: 55,
              isArena: true,
              topics: ['fracoes', 'proporcao', 'porcentagem'],
              topicLabel: 'Arena: Frações e Proporção',
            });
          },
        },
        {
          label: 'Desafiar Dragão de Arithmós',
          onClick: () => {
            closeDialog();
            startBattle({
              id: `arena_dragon_${Date.now()}`,
              name: 'Dragão de Arithmós',
              sprite: 'monsters32',
              sprite32: { col: 2, row: 8 },
              maxHp: 52,
              atk: 8,
              rewardGold: 75,
              isBoss: true,
              isArena: true,
              topics: ['equacoes', 'geometria', 'inteiros', 'expressoes', 'fracoes'],
              topicLabel: 'Arena Suprema: Desafio Geral',
            });
          },
        },
        { label: 'Voltar', onClick: closeDialog },
      ],
    });
    return;
  }

  if (item.type === 'enemy') {
    startBattle(item.enemyConfig);
  }
}

function buyWithDiscount(itemKey, cost, label) {
  if (state.player.gold < cost) {
    dialogBody.innerHTML = `<p>Você precisa de <strong>${cost} Ouro</strong> para comprar ${label}.</p>`;
    return;
  }
  dialogBody.innerHTML = `<p>Acerte a porcentagem para comprar <strong>${label}</strong> por ${cost} Ouro:</p>`;
  startDialogChallenge({
    topics: ['porcentagem'],
    onSuccess: () => {
      state.player.gold -= cost;
      state.player.items[itemKey] = (state.player.items[itemKey] || 0) + 1;
      audio.playSfx('coin', 0.55);
      updateHud();
      saveState();
    },
  });
}

function enterZone(zoneId, customSpawn = null) {
  state.zone = zoneId;
  const z = ZONES[zoneId];
  const sp = customSpawn || z.spawn;
  state.player.x = sp.x * DRAW_TILE;
  state.player.y = sp.y * DRAW_TILE;
  state.petPos.x = state.player.x - 24;
  state.petPos.y = state.player.y + 8;
  audio.playSfx('door', 0.5);
  audio.playBgm(z.bgm, 0.24);
  updateHud();
  saveState();
}

// --- TACTICAL BATTLE ---

const battleCardBox = document.getElementById('battle-card-box');
const battleEnemyName = document.getElementById('battle-enemy-name');
const battleEnemyTopic = document.getElementById('battle-enemy-topic');
const battleCombo = document.getElementById('battle-combo');
const battlePlayerCanvas = document.getElementById('battle-player-canvas');
const battleEnemyCanvas = document.getElementById('battle-enemy-canvas');
const battleVfxCanvas = document.getElementById('battle-vfx-canvas');
const battlePlayerHpBar = document.getElementById('battle-player-hp-bar');
const battleEnemyHpBar = document.getElementById('battle-enemy-hp-bar');
const battlePlayerHpText = document.getElementById('battle-player-hp-text');
const battleEnemyHpText = document.getElementById('battle-enemy-hp-text');
const battlePlayerShield = document.getElementById('battle-player-shield');
const battleEnemyShield = document.getElementById('battle-enemy-shield');
const battleLog = document.getElementById('battle-log');
const battleTactics = document.getElementById('battle-tactics');
const battlePotionCount = document.getElementById('battle-potion-count');
const btnBattlePotion = document.getElementById('btn-battle-potion');
const battleMathPanel = document.getElementById('battle-math-panel');
const battleMathGrade = document.getElementById('battle-math-grade');
const battleMathTopic = document.getElementById('battle-math-topic');
const battleTacticLabel = document.getElementById('battle-tactic-label');
const battleMathPrompt = document.getElementById('battle-math-prompt');
const battleMathExpression = document.getElementById('battle-math-expression');
const battleMathOptions = document.getElementById('battle-math-options');
const battleMathFeedback = document.getElementById('battle-math-feedback');
const btnBattleHint = document.getElementById('btn-battle-hint');

let currentBattle = null;
let activeBattleQuestion = null;
let vfxEffect = null;
let playerBattleAnim = 'idle'; // 'idle' | 'slice' | 'hit'

function totalConsumables() {
  const it = state.player.items;
  return (it.potionRed || 0) + (it.potionGreen || 0) + (it.bread || 0) + (it.apple || 0);
}

function startBattle(enemyConfig) {
  activeModal = 'battle';
  playerBattleAnim = 'idle';
  currentBattle = {
    enemy: { ...enemyConfig },
    enemyHp: enemyConfig.maxHp,
    combo: 1,
    guardActive: false,
  };
  if (enemyConfig.isBoss) audio.playBgm('bgmBoss', 0.25);
  battleEnemyName.textContent = enemyConfig.name;
  battleEnemyTopic.textContent = enemyConfig.topicLabel;
  battleLog.textContent = `${enemyConfig.name} surgiu! Escolha sua tática e acerte o cálculo!`;
  battleTactics.classList.remove('hidden');
  battleMathPanel.classList.add('hidden');
  refreshBattleUI();
  overlayBattle.classList.remove('hidden');
}

function refreshBattleUI() {
  if (!currentBattle) return;
  const p = state.player;
  const e = currentBattle.enemy;
  battlePlayerHpBar.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
  battleEnemyHpBar.style.width = `${Math.max(0, (currentBattle.enemyHp / e.maxHp) * 100)}%`;
  battlePlayerHpText.textContent = `HP ${p.hp}/${p.maxHp}`;
  battleEnemyHpText.textContent = `HP ${currentBattle.enemyHp}/${e.maxHp}`;
  battleCombo.textContent = `Combo x${currentBattle.combo}`;
  battlePlayerShield.textContent = currentBattle.guardActive ? '🛡️ Escudo Ativo' : '';
  battleEnemyShield.textContent = e.isBoss ? '⚡ Chefe' : '';
  const totalSup = totalConsumables();
  battlePotionCount.textContent = `Usar melhor item (${totalSup} disponíveis)`;
  btnBattlePotion.disabled = totalSup <= 0 || p.hp >= p.maxHp;
}

function triggerBattleVfx(kind) {
  vfxEffect = { kind, t: 0, duration: 0.48 };
}

function triggerScreenShake() {
  battleCardBox.classList.remove('shake');
  void battleCardBox.offsetWidth;
  battleCardBox.classList.add('shake');
}

function renderBattleSprites() {
  if (activeModal !== 'battle' || !currentBattle) return;
  const pctx = battlePlayerCanvas.getContext('2d');
  pctx.imageSmoothingEnabled = false;
  pctx.clearRect(0, 0, 96, 96);

  const cls = HERO_CLASSES[state.player.classId] || HERO_CLASSES.adventurer;
  const col = HERO_COLORS.find((c) => c.id === state.player.colorId) || HERO_COLORS[0];
  pctx.save();
  pctx.filter = col.tint;
  if (cls.id === 'adventurer') {
    const atkSheet = playerBattleAnim === 'slice' ? 'heroSliceSide'
      : playerBattleAnim === 'pierce' ? 'heroPierceSide'
      : playerBattleAnim === 'crush' ? 'heroCrushSide'
      : playerBattleAnim === 'death' ? 'heroDeathSide'
      : playerBattleAnim === 'hit' ? 'heroHitSide'
      : 'heroIdleSide';
    const maxF = (playerBattleAnim === 'idle' || playerBattleAnim === 'hit') ? 4 : 8;
    const f = Math.floor(animTime * (maxF === 8 ? 14 : 6)) % maxF;
    if (isImgReady(images[atkSheet])) {
      pctx.drawImage(images[atkSheet], f * 64, 0, 64, 64, -16, -10, 128, 128);
    }
  } else {
    const isLunge = ['slice', 'pierce', 'crush'].includes(playerBattleAnim);
    const f = Math.floor(animTime * 6) % 4;
    const lunge = isLunge ? 10 : 0;
    if (isImgReady(images[cls.spriteIdle])) {
      pctx.drawImage(images[cls.spriteIdle], f * 32, 0, 32, 32, 16 + lunge, 16, 64, 64);
    }
  }
  pctx.restore();

  // Enemy (supports Idle and Death animations!)
  const ectx = battleEnemyCanvas.getContext('2d');
  ectx.imageSmoothingEnabled = false;
  ectx.clearRect(0, 0, 96, 96);
  const dead = currentBattle.enemyHp <= 0;
  const eKey = dead && currentBattle.enemy.deathSprite ? currentBattle.enemy.deathSprite : currentBattle.enemy.sprite;
  const eImg = images[eKey];
  if (isImgReady(eImg)) {
    if (currentBattle.enemy.sprite32) {
      const s = currentBattle.enemy.sprite32;
      const bob = dead ? 10 : Math.sin(animTime * 4) * 3;
      ectx.globalAlpha = dead ? 0.5 : 1;
      ectx.drawImage(eImg, s.col * 32, s.row * 32, 32, 32, 8, 8 + bob, 80, 80);
      ectx.globalAlpha = 1;
    } else if (dead && currentBattle.enemy.deathSprite) {
      const fs = eImg.height >= 80 ? 80 : 64;
      const maxF = Math.max(1, Math.floor(eImg.width / fs));
      const ef = Math.min(maxF - 1, Math.floor(animTime * 8) % maxF);
      ectx.save();
      ectx.translate(96, 0);
      ectx.scale(-1, 1);
      ectx.drawImage(eImg, ef * fs, 0, fs, fs, 0, 0, 96, 96);
      ectx.restore();
    } else {
      const ef = Math.floor(animTime * 6) % 4;
      ectx.save();
      ectx.translate(96, 0);
      ectx.scale(-1, 1);
      ectx.drawImage(eImg, ef * 32, 0, 32, 32, 8, 8, 80, 80);
      ectx.restore();
    }
  }

  // Multi-frame VFX
  const vctx = battleVfxCanvas.getContext('2d');
  vctx.imageSmoothingEnabled = false;
  vctx.clearRect(0, 0, 128, 96);
  if (vfxEffect) {
    const progress = vfxEffect.t / vfxEffect.duration;
    if (vfxEffect.kind === 'explosion') {
      const idx = Math.min(8, Math.floor(progress * 9));
      const img = images[`exp${idx}`];
      if (isImgReady(img)) vctx.drawImage(img, 16, 0, 96, 96);
    } else if (vfxEffect.kind === 'slash') {
      const idx = Math.min(3, Math.floor(progress * 4));
      const img = images[`slash${idx}`];
      if (isImgReady(img)) vctx.drawImage(img, 24, 8, 80, 80);
    } else if (vfxEffect.kind === 'flame') {
      const idx = Math.min(4, Math.floor(progress * 5));
      const img = images[`flame${idx}`];
      if (isImgReady(img)) vctx.drawImage(img, 24, 8, 80, 80);
    } else if (vfxEffect.kind === 'magic') {
      const idx = Math.min(4, Math.floor(progress * 5));
      const img = images[`magic${idx}`];
      if (isImgReady(img)) vctx.drawImage(img, 24, 8, 80, 80);
    } else if (vfxEffect.kind === 'shield') {
      const img = images.shieldCircle;
      if (isImgReady(img)) {
        vctx.globalAlpha = 1 - progress;
        vctx.drawImage(img, 24, 8, 80, 80);
        vctx.globalAlpha = 1;
      }
    }
  }
}

document.querySelectorAll('.tactic-btn[data-tactic]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!currentBattle) return;
    audio.playSfx('click', 0.45);
    const tactic = btn.dataset.tactic;
    const difficulty = tactic === 'critical' ? 2 : 1;
    const q = generateMathQuestion({
      mode: state.gradeMode,
      preferredTopics: currentBattle.enemy.topics,
      focusTopic: state.focusTopic || 'all',
      difficulty,
    });
    activeBattleQuestion = q;

    battleTactics.classList.add('hidden');
    battleMathPanel.classList.remove('hidden');
    battleMathFeedback.classList.add('hidden');

    battleMathGrade.textContent = q.grade;
    battleMathTopic.textContent = q.topicLabel;
    battleTacticLabel.textContent =
      tactic === 'critical' ? '🔥 Golpe Crítico' : tactic === 'guard' ? '🛡️ Escudo' : '⚔️ Golpe Preciso';
    battleMathPrompt.textContent = q.prompt;
    battleMathExpression.textContent = q.mathDisplay;
    battleMathOptions.innerHTML = '';

    if (state.player.items.scroll > 0) {
      btnBattleHint.classList.remove('hidden');
      btnBattleHint.disabled = false;
      btnBattleHint.textContent = `📜 Usar Dica (${state.player.items.scroll})`;
    } else {
      btnBattleHint.classList.add('hidden');
    }

    q.options.forEach((opt, idx) => {
      const ob = document.createElement('button');
      ob.className = 'math-opt-btn';
      ob.textContent = opt;
      ob.onclick = () => resolveBattleAnswer(tactic, q, idx, ob);
      battleMathOptions.appendChild(ob);
    });
  });
});

btnBattleHint.addEventListener('click', () => {
  if (!activeBattleQuestion || state.player.items.scroll <= 0) return;
  state.player.items.scroll -= 1;
  btnBattleHint.disabled = true;
  btnBattleHint.textContent = '📜 Dica aplicada!';
  audio.playSfx('book', 0.5);
  const btns = [...battleMathOptions.querySelectorAll('button')];
  let removed = 0;
  btns.forEach((b, i) => {
    if (i !== activeBattleQuestion.correctIndex && removed < 2 && !b.disabled) {
      b.disabled = true;
      b.style.opacity = '0.28';
      removed++;
    }
  });
  saveState();
});

btnBattlePotion.addEventListener('click', () => {
  if (!currentBattle) return;
  const it = state.player.items;
  let heal = 0;
  let usedName = '';
  if (it.potionRed > 0) {
    it.potionRed -= 1;
    heal = 12;
    usedName = 'Poção Vermelha (+12 HP)';
  } else if (it.potionGreen > 0) {
    it.potionGreen -= 1;
    heal = 22;
    currentBattle.combo += 1;
    usedName = 'Elixir da Razão (+22 HP e +1 Combo!)';
  } else if (it.bread > 0) {
    it.bread -= 1;
    heal = 8;
    usedName = 'Pão da Taverna (+8 HP)';
  } else if (it.apple > 0) {
    it.apple -= 1;
    heal = 6;
    usedName = 'Maçã Dourada (+6 HP)';
  } else {
    return;
  }
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + heal);
  audio.playSfx('powerUp', 0.5);
  triggerBattleVfx('magic');
  battleLog.textContent = `🧪 Você usou ${usedName}!`;
  updateHud();
  saveState();
  enemyCounterTurn();
});

function resolveBattleAnswer(tactic, q, chosenIdx, clickedBtn) {
  btnBattleHint.classList.add('hidden');
  const btns = battleMathOptions.querySelectorAll('button');
  btns.forEach((b) => (b.disabled = true));
  const ok = chosenIdx === q.correctIndex;
  recordMathAnswer(q.topic, ok);
  btns[q.correctIndex].classList.add('is-correct');
  if (!ok) clickedBtn.classList.add('is-wrong');

  battleMathFeedback.classList.remove('hidden', 'ok', 'err');
  battleMathFeedback.classList.add(ok ? 'ok' : 'err');

  if (ok) {
    const p = state.player;
    const cls = HERO_CLASSES[p.classId] || HERO_CLASSES.adventurer;
    const classBonus = q.topic === cls.bonusTopic ? 2 : 0;
    const comboBonus = Math.min(4, currentBattle.combo - 1);
    playerBattleAnim = cls.id === 'knight' ? 'crush' : cls.id === 'rogue' ? 'pierce' : 'slice';

    if (tactic === 'strike') {
      const dmg = p.atk + comboBonus + classBonus;
      currentBattle.enemyHp = Math.max(0, currentBattle.enemyHp - dmg);
      audio.playSfx('sword', 0.55);
      triggerBattleVfx(cls.id === 'mage' ? 'flame' : 'slash');
      battleMathFeedback.innerHTML = `✅ <strong>Acertou!</strong> Causou <strong>${dmg} de dano</strong>${classBonus ? ' (+2 Classe!)' : ''}! ${q.explanation}`;
    } else if (tactic === 'critical') {
      const dmg = p.atk * 2 + comboBonus + classBonus;
      currentBattle.enemyHp = Math.max(0, currentBattle.enemyHp - dmg);
      audio.playSfx('explosion', 0.5);
      triggerBattleVfx('explosion');
      triggerScreenShake();
      battleMathFeedback.innerHTML = `🔥 <strong>CRÍTICO!</strong> Dano massivo de <strong>${dmg}</strong>! ${q.explanation}`;
    } else if (tactic === 'guard') {
      currentBattle.guardActive = true;
      const dmg = Math.max(2, Math.floor(p.atk * 0.75)) + classBonus;
      currentBattle.enemyHp = Math.max(0, currentBattle.enemyHp - dmg);
      audio.playSfx('metalHit', 0.5);
      triggerBattleVfx('shield');
      battleMathFeedback.innerHTML = `🛡️ <strong>Escudo erguido + ${dmg} de contra-ataque!</strong> ${q.explanation}`;
    }
    currentBattle.combo += 1;
  } else {
    currentBattle.combo = 1;
    playerBattleAnim = 'hit';
    audio.playSfx('hurt', 0.45);
    battleMathFeedback.innerHTML = `❌ <strong>Errou!</strong> O ataque falhou. ${q.explanation}`;
  }

  refreshBattleUI();

  setTimeout(() => {
    playerBattleAnim = 'idle';
    if (!currentBattle) return;
    if (currentBattle.enemyHp <= 0) {
      handleBattleVictory();
    } else {
      enemyCounterTurn();
    }
  }, 1500);
}

function enemyCounterTurn() {
  if (!currentBattle) return;
  const p = state.player;
  const e = currentBattle.enemy;
  const reduced = currentBattle.guardActive ? 0 : Math.max(1, e.atk - p.def);
  currentBattle.guardActive = false;

  if (reduced > 0) {
    p.hp = Math.max(0, p.hp - reduced);
    audio.playSfx('hurt', 0.45);
    triggerScreenShake();
    battleLog.textContent = `${e.name} atacou e causou ${reduced} de dano!`;
  } else {
    audio.playSfx('metalHit', 0.45);
    battleLog.textContent = `🛡️ Seu Escudo bloqueou todo o ataque de ${e.name}!`;
  }

  updateHud();
  refreshBattleUI();
  saveState();

  if (p.hp <= 0) {
    handleBattleDefeat();
  } else {
    battleMathPanel.classList.add('hidden');
    battleTactics.classList.remove('hidden');
  }
}

function handleBattleVictory() {
  const e = currentBattle.enemy;
  const extra = state.player.classId === 'adventurer' ? 5 : 0;
  const totalGold = e.rewardGold + extra;
  state.player.gold += totalGold;
  if (e.isArena) {
    state.arenaWins += 1;
    grantRelic('arenaTrophy');
  } else if (!state.defeatedEnemies.includes(e.id)) {
    state.defeatedEnemies.push(e.id);
    if (e.id === 'mob_golem') grantRelic('steelArmor');
  }
  if (e.sealIndex !== null && e.sealIndex !== undefined) {
    state.seals[e.sealIndex] = true;
    if (e.sealIndex === 2) grantRelic('solarAmulet');
  }
  if (state.seals.every(Boolean)) {
    grantRelic('crownSeal');
  }
  ensureDailyState();
  state.daily.battlesWonToday += 1;
  checkDailyQuestCompletion();
  evaluateHeroTitle();
  audio.playSfx('coin', 0.6);
  audio.playSfx('powerUp', 0.5);
  overlayBattle.classList.add('hidden');
  activeModal = null;
  const wasBoss = e.isBoss && !e.isArena;
  currentBattle = null;
  audio.playBgm(ZONES[state.zone].bgm, 0.24);
  updateHud();
  saveState();

  openDialog({
    speaker: 'Vitória!',
    role: 'Recompensa de Batalha',
    sprite: null,
    bodyHtml: wasBoss
      ? `<p>🎉 <strong>Parabéns, ${state.player.name}! Você derrotou ${e.name}!</strong></p>
         <p style="margin-top:8px">Você ganhou <strong>+${totalGold} Ouro</strong> e restaurou o <strong>3º Selo da Razão</strong>! A Arena Infinita agora está aberta para enfrentar o Lich, o Minotauro e o Dragão!</p>`
      : `<p>⚔️ Você derrotou <strong>${e.name}</strong> e ganhou <strong>+${totalGold} Ouro</strong>!</p>
         ${e.sealIndex !== null && e.sealIndex !== undefined ? '<p style="margin-top:6px">✨ Você recuperou um <strong>Selo da Razão</strong>!</p>' : ''}`,
    actions: [{ label: 'Continuar', primary: true, onClick: closeDialog }],
  });
}

function handleBattleDefeat() {
  overlayBattle.classList.add('hidden');
  activeModal = null;
  currentBattle = null;
  state.player.hp = state.player.maxHp;
  enterZone('village');
  openDialog({
    speaker: 'Mestre Arquimedes',
    role: 'Resgate na Vila',
    sprite: 'npcWizard',
    bodyHtml: '<p>Você ficou sem HP, mas sua equipe o trouxe de volta à Vila e restaurou toda sua energia!</p><p style="margin-top:8px">Dica: treine antes no <strong>Bosque das Medidas</strong> (oeste), faça poções na Alquimia e cozinhe na Taverna!</p>',
    actions: [{ label: 'Continuar!', primary: true, onClick: closeDialog }],
  });
}

// --- VISUAL INVENTORY & QUEST LOG ---

function openBag() {
  if (activeModal === 'battle') return;
  activeModal = 'bag';
  syncUnlockedRelics();
  const p = state.player;
  const cls = HERO_CLASSES[p.classId] || HERO_CLASSES.adventurer;
  const gear = CloudSync.getGearSummary(state);
  document.getElementById('bag-hero-summary').textContent = `${p.name} · ${cls.title} · ${p.gold} Ouro`;

  const powerBarEl = document.getElementById('bag-power-bar');
  if (powerBarEl) {
    powerBarEl.innerHTML = `
      <div>⚡ <strong>Poder Total dos Itens:</strong> <span style="color:#ffd15c;font-weight:800">${gear.gearPower} pts</span></div>
      <div>Maior Raridade: <span class="rarity-tag rarity-${gear.bestRarity.id}">${gear.bestRarity.label}</span></div>
    `;
  }

  const swordKey = CloudSync.getSwordKey(p.swordLevel);
  const shieldKey = CloudSync.getShieldKey(p.shieldLevel);
  const ringKey = p.ring || null;

  const equipEl = document.getElementById('bag-equip-row');
  equipEl.innerHTML = '';
  const slots = [
    { key: swordKey, title: `${ITEMS_META[swordKey].name} (Nv.${p.swordLevel})`, sub: `ATQ ${p.atk} · +${ITEMS_META[swordKey].power} Poder` },
    { key: shieldKey, title: `${ITEMS_META[shieldKey].name} (Nv.${p.shieldLevel})`, sub: `DEF ${p.def} · +${ITEMS_META[shieldKey].power} Poder` },
    ringKey
      ? { key: ringKey, title: ITEMS_META[ringKey].name, sub: `${ITEMS_META[ringKey].desc} · +${ITEMS_META[ringKey].power} Poder` }
      : { key: 'emeraldRing', locked: true, title: 'Sem Anel', sub: 'Ache em baús ou na Taverna!' },
  ];
  for (const sl of slots) {
    const meta = ITEMS_META[sl.key] || {};
    const rarity = RARITIES[meta.rarity] || RARITIES.comum;
    const div = document.createElement('div');
    div.className = 'equip-slot';
    if (!sl.locked) div.dataset.rarity = rarity.id;
    const c = document.createElement('canvas');
    c.width = 36;
    c.height = 36;
    if (!sl.locked) drawItemIconToCanvas(c, sl.key, 36);
    div.appendChild(c);
    const txt = document.createElement('div');
    const tag = sl.locked ? '' : `<span class="rarity-tag rarity-${rarity.id}">${rarity.label}</span>`;
    txt.innerHTML = `${tag}<strong>${sl.title}</strong><br><small style="color:#d6c8bc">${sl.sub}</small>`;
    div.appendChild(txt);
    equipEl.appendChild(div);
  }

  const relicsEl = document.getElementById('bag-relics-grid');
  const relicCountEl = document.getElementById('bag-relic-count');
  if (relicsEl) {
    const owned = p.relics || [];
    if (relicCountEl) relicCountEl.textContent = `${owned.length}/${RELIC_KEYS.length}`;
    relicsEl.innerHTML = '';
    for (const rKey of RELIC_KEYS) {
      const meta = ITEMS_META[rKey];
      const rarity = RARITIES[meta.rarity] || RARITIES.raro;
      const unlocked = owned.includes(rKey);
      const card = document.createElement('div');
      card.className = `relic-card ${unlocked ? '' : 'locked'}`;
      if (unlocked) card.dataset.rarity = rarity.id;
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      drawItemIconToCanvas(c, rKey, 32);
      card.appendChild(c);
      const info = document.createElement('div');
      info.innerHTML = `
        <div><span class="rarity-tag rarity-${rarity.id}">${rarity.label}</span><strong>${unlocked ? meta.name : '???'}</strong></div>
        <small style="color:#c7b8ac">${meta.desc} (${meta.power} pts)</small>
      `;
      card.appendChild(info);
      relicsEl.appendChild(card);
    }
  }

  const gridEl = document.getElementById('bag-items-grid');
  gridEl.innerHTML = '';
  const consumables = [
    { key: 'potionRed', heal: 12 },
    { key: 'potionGreen', heal: 22 },
    { key: 'bread', heal: 8 },
    { key: 'apple', heal: 6 },
    { key: 'scroll', heal: 0 },
  ];
  for (const cons of consumables) {
    const qty = p.items[cons.key] || 0;
    const meta = ITEMS_META[cons.key];
    const rarity = RARITIES[meta.rarity] || RARITIES.comum;
    const card = document.createElement('div');
    card.className = 'bag-item-card';
    if (qty > 0) card.dataset.rarity = rarity.id;
    const left = document.createElement('div');
    left.className = 'bag-item-info';
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    drawItemIconToCanvas(c, cons.key, 32);
    left.appendChild(c);
    const info = document.createElement('div');
    info.innerHTML = `<span class="rarity-tag rarity-${rarity.id}">${rarity.label}</span><strong>${meta.name} (x${qty})</strong><br><small style="color:#c7b8ac">${meta.desc}</small>`;
    left.appendChild(info);
    card.appendChild(left);

    if (cons.heal > 0) {
      const btn = document.createElement('button');
      btn.className = 'pixel-btn btn-small btn-primary';
      btn.textContent = 'Usar';
      btn.disabled = qty <= 0 || p.hp >= p.maxHp;
      btn.onclick = () => {
        p.items[cons.key] -= 1;
        p.hp = Math.min(p.maxHp, p.hp + cons.heal);
        audio.playSfx('powerUp', 0.5);
        updateHud();
        saveState();
        openBag();
      };
      card.appendChild(btn);
    }
    gridEl.appendChild(card);
  }
  overlayBag.classList.remove('hidden');
}

function openQuests() {
  activeModal = 'quests';
  ensureDailyState();
  const dqBox = document.getElementById('daily-quest-box');
  if (dqBox) {
    const dq = getDailyQuestSpec();
    const cur = Math.min(dq.goal, dq.progress(state));
    dqBox.className = `daily-quest-box ${state.daily.claimed ? 'done' : ''}`;
    dqBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <strong>🎯 Desafio de Hoje (${state.daily.dateKey})</strong>
        <span class="mini-badge">${state.daily.claimed ? '✅ Concluído!' : `${cur}/${dq.goal}`}</span>
      </div>
      <div>${dq.title} · <span style="color:#ffd15c">Prêmio: ${dq.rewardText}</span></div>
    `;
  }
  const quests = [
    { title: 'Cozinhar na Taverna "O Número de Ouro" (+3 HP Máx)', done: state.cookingDone > 0 },
    { title: 'Cortar tábuas na Serraria do Bosque (Oeste)', done: state.sawmillDone },
    { title: 'Abrir o Baú do Bosque e o Baú Rúnico da Cripta', done: state.forestChestOpened && state.chestOpened },
    { title: 'Decifrar o enigma e abrir o Portão da Cripta (Norte)', done: state.gateUnlocked },
    { title: 'Recuperar o Selo 1 (Esqueleto Sentinela)', done: state.seals[0] },
    { title: 'Recuperar o Selo 2 (Esqueleto Mago)', done: state.seals[1] },
    { title: 'Derrotar Grak no Salão do Trono (Selo 3)', done: state.seals[2] },
    { title: 'Vencer pelo menos 1 chefe da Arena Infinita (32rogues)', done: state.arenaWins > 0 },
  ];
  const listEl = document.getElementById('quests-list');
  listEl.innerHTML = '';
  for (const q of quests) {
    const row = document.createElement('div');
    row.className = `quest-item ${q.done ? 'done' : ''}`;
    row.innerHTML = `<span>${q.done ? '✅' : '⬜'} ${q.title}</span><strong>${q.done ? 'Concluída' : 'Pendente'}</strong>`;
    listEl.appendChild(row);
  }
  overlayQuests.classList.remove('hidden');
}

function openReport() {
  activeModal = 'report';
  const s = state.stats;
  const pct = s.answered > 0 ? Math.round((s.correct / s.answered) * 100) : 0;
  document.getElementById('report-summary').innerHTML = `
    <div class="report-kpi"><div class="val">${s.answered}</div><div class="lbl">Questões Respondidas</div></div>
    <div class="report-kpi"><div class="val">${s.correct}</div><div class="lbl">Acertos</div></div>
    <div class="report-kpi"><div class="val">${pct}%</div><div class="lbl">Aproveitamento</div></div>
  `;
  const topicsEl = document.getElementById('report-topics');
  topicsEl.innerHTML = '';
  for (const [key, meta] of Object.entries(TOPICS)) {
    const rec = s.byTopic[key] || { answered: 0, correct: 0 };
    if (rec.answered === 0 && !['expressoes', 'fracoes', 'porcentagem', 'geometria', 'inteiros', 'equacoes'].includes(key)) continue;
    const rate = rec.answered > 0 ? Math.round((rec.correct / rec.answered) * 100) : 0;
    const row = document.createElement('div');
    row.className = 'topic-row';
    row.innerHTML = `
      <div><strong>${meta.label}</strong> <small style="color:#bdaea2">(${meta.grade})</small></div>
      <div style="display:flex;align-items:center">
        <span>${rec.correct}/${rec.answered} (${rate}%)</span>
        <div class="topic-bar"><div style="width:${rate}%"></div></div>
      </div>
    `;
    topicsEl.appendChild(row);
  }
  overlayReport.classList.remove('hidden');
}

// --- LEADERBOARD & COLLEAGUE INSPECTION ---

let leaderboardTab = 'geral'; // 'geral' | 'itens' | 'turmas'

async function openLeaderboard() {
  activeModal = 'leaderboard';
  syncUnlockedRelics();
  const modeTag = document.getElementById('leaderboard-mode-tag');
  const listEl = document.getElementById('leaderboard-list');
  const filterEl = document.getElementById('leaderboard-filter');
  const inspectBox = document.getElementById('colleague-inspect-box');
  const tabGeral = document.getElementById('tab-rank-geral');
  const tabItens = document.getElementById('tab-rank-itens');
  const tabTurmas = document.getElementById('tab-rank-turmas');
  const syncTabsUI = () => {
    if (tabGeral) tabGeral.classList.toggle('active', leaderboardTab === 'geral');
    if (tabItens) tabItens.classList.toggle('active', leaderboardTab === 'itens');
    if (tabTurmas) tabTurmas.classList.toggle('active', leaderboardTab === 'turmas');
  };
  syncTabsUI();
  inspectBox.classList.add('hidden');
  listEl.innerHTML = '<div class="leader-row">Carregando Mural da Guilda...</div>';
  overlayLeaderboard.classList.remove('hidden');

  const { mode, rows } = await CloudSync.fetchLeaderboard();
  modeTag.textContent = mode === 'cloud'
    ? '☁️ Conectado à Nuvem (Supabase em tempo real)'
    : '💾 Modo Local (configure a nuvem para sincronizar toda a sala)';

  // Populate turma filter options
  const prevFilter = filterEl.value || 'all';
  const turmas = [...new Set(rows.map((r) => r.turma_label).filter(Boolean))];
  filterEl.innerHTML = '<option value="all">Todas as turmas</option>';
  for (const t of turmas) {
    const opt = document.createElement('option');
    opt.value = t;
    opt.textContent = t;
    filterEl.appendChild(opt);
  }
  filterEl.value = turmas.includes(prevFilter) ? prevFilter : 'all';

  const renderRows = () => {
    listEl.innerHTML = '';
    inspectBox.classList.add('hidden');

    if (leaderboardTab === 'turmas') {
      const cup = CloudSync.computeClassCup(rows);
      const myTurma = (state.player.turma || 'Geral').trim().toUpperCase();
      cup.forEach((c, idx) => {
        const isMine = c.turma.trim().toUpperCase() === myTurma;
        const row = document.createElement('div');
        row.className = `leader-row ${isMine ? 'is-me' : ''}`;
        row.innerHTML = `
          <div class="leader-left">
            <span class="leader-rank">#${idx + 1}</span>
            <div>
              <strong>🏫 ${c.turma}</strong> <small style="color:#d6b67d">(${c.members} ${c.members === 1 ? 'aluno' : 'alunos'})</small><br>
              <small style="color:#c7b8ac">Total: ${c.totalScore} pts · Relíquias: ${c.totalRelics} · Selos: ${c.totalSeals}</small>
            </div>
          </div>
          <div class="leader-badges">
            <span class="mini-badge" style="color:#ffe28a">⭐ ${c.avgScore} pts/aluno</span>
            <span class="mini-badge" style="color:#9be8ad">🎯 ${c.accuracy}%</span>
          </div>
        `;
        listEl.appendChild(row);
      });
      return;
    }

    const chosenTurma = filterEl.value;
    const filtered = (chosenTurma === 'all' ? rows : rows.filter((r) => r.turma_label === chosenTurma)).slice();
    if (leaderboardTab === 'itens') {
      filtered.sort((a, b) => CloudSync.computeGearPower(b) - CloudSync.computeGearPower(a));
    } else {
      filtered.sort((a, b) => CloudSync.computeScore(b) - CloudSync.computeScore(a));
    }
    const myCode = (state.player.studentCode || `${state.player.name}-${state.player.turma || 'GERAL'}`).toUpperCase().replace(/\s+/g, '-');

    filtered.forEach((r, idx) => {
      const acc = r.answered > 0 ? Math.round((r.correct / r.answered) * 100) : 0;
      const cls = HERO_CLASSES[r.class_id] || HERO_CLASSES.adventurer;
      const pet = PET_OPTIONS.find((p) => p.id === r.pet_id) || PET_OPTIONS[0];
      const gear = CloudSync.getGearSummary(r);
      const ringName = gear.ringKey && ITEMS_META[gear.ringKey] ? ITEMS_META[gear.ringKey].name : 'Sem Anel';
      const totalScore = CloudSync.computeScore(r);
      const titleTag = gear.heroTitle ? `<span class="title-badge">${gear.heroTitle}</span>` : '';

      const row = document.createElement('div');
      row.className = `leader-row ${r.student_code === myCode ? 'is-me' : ''}`;
      if (leaderboardTab === 'itens') row.dataset.rarity = gear.bestRarity.id;

      const badgesHtml = leaderboardTab === 'itens'
        ? `
          <span class="mini-badge power-badge">⚡ ${gear.gearPower} Poder</span>
          <span class="rarity-tag rarity-${gear.bestRarity.id}">${gear.bestRarity.label}</span>
          <span class="mini-badge">⚔️Nv.${gear.swordLevel} 🛡️Nv.${gear.shieldLevel}</span>
          <span class="mini-badge">🏺 ${gear.relics.length}/${RELIC_KEYS.length}</span>
          <span class="mini-badge" style="color:#ffd65c">🪙 ${gear.gold}</span>
        `
        : `
          <span class="mini-badge" style="color:#ffe28a">🏆 ${totalScore} pts</span>
          <span class="mini-badge">Selos ${r.seals_count}/3</span>
          ${gear.bestStreak >= 3 ? `<span class="mini-badge" style="color:#ffb86b">🔥 x${gear.bestStreak}</span>` : `<span class="mini-badge power-badge">⚡ ${gear.gearPower}</span>`}
          <span class="mini-badge" style="color:#9be8ad">${acc}%</span>
        `;

      row.innerHTML = `
        <div class="leader-left">
          <span class="leader-rank">#${idx + 1}</span>
          <div>
            <strong>${r.hero_name}</strong> <small style="color:#d6b67d">(${r.turma_label})</small>${titleTag}<br>
            <small style="color:#c7b8ac">${cls.name} · Pet: ${pet.name} · ${leaderboardTab === 'itens' ? ringName : r.current_zone}</small>
          </div>
        </div>
        <div class="leader-badges">${badgesHtml}</div>
      `;
      const inspBtn = document.createElement('button');
      inspBtn.className = 'pixel-btn btn-small';
      inspBtn.textContent = 'Ver';
      inspBtn.onclick = () => {
        const swordMeta = ITEMS_META[gear.swordKey];
        const shieldMeta = ITEMS_META[gear.shieldKey];
        const ringMeta = gear.ringKey ? ITEMS_META[gear.ringKey] : null;
        const relicLabels = gear.relics.length
          ? gear.relics.map((rk) => `<span class="rarity-tag rarity-${ITEMS_META[rk].rarity}">${ITEMS_META[rk].name}</span>`).join(' ')
          : '<span style="color:#9e8f84">Nenhuma ainda</span>';
        inspectBox.classList.remove('hidden');
        inspectBox.innerHTML = `
          <strong>🔎 Ficha de ${r.hero_name} (${r.turma_label}) · ⚡ ${gear.gearPower} Poder de Itens</strong>
          <div>Classe: <strong>${cls.title}</strong> · Pet: <strong>${pet.name}</strong> · Local: <strong>${r.current_zone}</strong>${gear.heroTitle ? ` · Título: <strong>${gear.heroTitle}</strong>` : ''}</div>
          <div>
            <span class="rarity-tag rarity-${swordMeta.rarity}">${RARITIES[swordMeta.rarity].label}</span> <strong>${swordMeta.name} (Nv.${gear.swordLevel})</strong> ·
            <span class="rarity-tag rarity-${shieldMeta.rarity}">${RARITIES[shieldMeta.rarity].label}</span> <strong>${shieldMeta.name} (Nv.${gear.shieldLevel})</strong> ·
            ${ringMeta ? `<span class="rarity-tag rarity-${ringMeta.rarity}">${RARITIES[ringMeta.rarity].label}</span> <strong>${ringMeta.name}</strong>` : '<strong>Sem Anel</strong>'} ·
            <strong>${gear.gold} Ouro</strong>
          </div>
          <div>Relíquias (${gear.relics.length}/${RELIC_KEYS.length}): ${relicLabels}</div>
          <div>Desempenho: <strong>${r.correct}/${r.answered}</strong> acertos (${acc}%) · Melhor Sequência: <strong>🔥 x${gear.bestStreak || 0}</strong> · Arena: <strong>${r.arena_wins || 0}</strong></div>
        `;
      };
      row.querySelector('.leader-badges').appendChild(inspBtn);
      listEl.appendChild(row);
    });
  };

  if (tabGeral && tabItens && tabTurmas) {
    tabGeral.onclick = () => {
      leaderboardTab = 'geral';
      syncTabsUI();
      audio.playSfx('tap', 0.35);
      renderRows();
    };
    tabItens.onclick = () => {
      leaderboardTab = 'itens';
      syncTabsUI();
      audio.playSfx('tap', 0.35);
      renderRows();
    };
    tabTurmas.onclick = () => {
      leaderboardTab = 'turmas';
      syncTabsUI();
      audio.playSfx('tap', 0.35);
      renderRows();
    };
  }

  filterEl.onchange = renderRows;
  renderRows();
}

// --- BUTTONS & EVENTS ---

document.getElementById('btn-bag').addEventListener('click', () => { audio.playSfx('click', 0.4); openBag(); });
document.getElementById('btn-close-bag').addEventListener('click', () => { overlayBag.classList.add('hidden'); activeModal = null; });
document.getElementById('btn-ok-bag').addEventListener('click', () => { overlayBag.classList.add('hidden'); activeModal = null; });

document.getElementById('btn-quests').addEventListener('click', () => { audio.playSfx('click', 0.4); openQuests(); });
document.getElementById('btn-close-quests').addEventListener('click', () => { overlayQuests.classList.add('hidden'); activeModal = null; });
document.getElementById('btn-ok-quests').addEventListener('click', () => { overlayQuests.classList.add('hidden'); activeModal = null; });

function closeLeaderboardModal() {
  overlayLeaderboard.classList.add('hidden');
  activeModal = leaderboardReturnModal;
  leaderboardReturnModal = null;
  if (activeModal === 'splash') {
    refreshSplashSaveState();
    overlaySplash.classList.remove('hidden');
  }
}

document.getElementById('btn-leaderboard').addEventListener('click', () => { audio.playSfx('click', 0.4); leaderboardReturnModal = null; openLeaderboard(); });
document.getElementById('btn-close-leaderboard').addEventListener('click', closeLeaderboardModal);
document.getElementById('btn-ok-leaderboard').addEventListener('click', closeLeaderboardModal);

document.getElementById('btn-cloud-config').addEventListener('click', () => {
  const box = document.getElementById('cloud-config-box');
  box.classList.toggle('hidden');
  const cfg = CloudSync.getCloudConfig();
  document.getElementById('cloud-url-input').value = cfg.url || '';
  document.getElementById('cloud-key-input').value = cfg.anonKey || '';
});

document.getElementById('btn-save-cloud').addEventListener('click', async () => {
  const url = document.getElementById('cloud-url-input').value;
  const key = document.getElementById('cloud-key-input').value;
  CloudSync.saveCloudConfig(url, key);
  await CloudSync.syncProgress(state, ZONES[state.zone].name);
  document.getElementById('cloud-config-box').classList.add('hidden');
  openLeaderboard();
});

document.getElementById('btn-export-save').addEventListener('click', () => {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  window.prompt('Copie o seu Código de Progresso para levar para outro computador:', code);
});

document.getElementById('btn-import-save').addEventListener('click', () => {
  const code = window.prompt('Cole aqui o Código de Progresso exportado:');
  if (!code) return;
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (parsed && parsed.player) {
      state = parsed;
      saveState();
      updateHud();
      openLeaderboard();
    }
  } catch {
    window.alert('Código inválido.');
  }
});

document.getElementById('btn-report').addEventListener('click', () => { audio.playSfx('click', 0.4); openReport(); });
document.getElementById('btn-close-report').addEventListener('click', () => { overlayReport.classList.add('hidden'); activeModal = null; });
document.getElementById('btn-ok-report').addEventListener('click', () => { overlayReport.classList.add('hidden'); activeModal = null; });

document.getElementById('btn-reset-save').addEventListener('click', () => {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
  state = defaultState();
  hasExistingSave = false;
  overlayReport.classList.add('hidden');
  buildCreatorUI();
  overlayTitle.classList.remove('hidden');
  activeModal = 'title';
  updateHud();
});

document.getElementById('btn-close-dialog').addEventListener('click', closeDialog);

document.getElementById('btn-start-game').addEventListener('click', () => {
  const cls = HERO_CLASSES[draftCreator.classId] || HERO_CLASSES.adventurer;
  state = defaultState();
  state.gradeMode = titleGradeSelect.value;
  state.player.name = (heroNameInput.value || '').trim() || 'Aprendiz';
  state.player.turma = (heroTurmaInput.value || '').trim() || 'Geral';
  state.player.studentCode = `${state.player.name}-${state.player.turma}`.toUpperCase().replace(/\s+/g, '-');
  state.player.classId = cls.id;
  state.player.colorId = draftCreator.colorId;
  state.player.petId = draftCreator.petId;
  state.player.hp = cls.hp;
  state.player.maxHp = cls.hp;
  state.player.atk = cls.atk;
  state.player.def = cls.def;
  state.player.gold = cls.gold;
  state.player.items.potionRed = cls.potions;
  saveState();
  updateHud();
  overlayTitle.classList.add('hidden');
  activeModal = null;
  audio.playSfx('powerUp', 0.5);
  audio.playBgm(ZONES[state.zone].bgm, 0.24);
});

btnContinueSave.addEventListener('click', () => {
  state.gradeMode = titleGradeSelect.value;
  saveState();
  updateHud();
  overlayTitle.classList.add('hidden');
  activeModal = null;
  audio.playSfx('click', 0.5);
  audio.playBgm(ZONES[state.zone].bgm, 0.24);
});

document.getElementById('btn-load-cloud').addEventListener('click', async () => {
  const name = (heroNameInput.value || '').trim();
  const turma = (heroTurmaInput.value || '').trim() || 'Geral';
  if (!name) {
    window.alert('Digite seu Nome e sua Turma para buscar na nuvem.');
    return;
  }
  const code = `${name}-${turma}`.toUpperCase().replace(/\s+/g, '-');
  const loaded = await CloudSync.loadCloudSave(code);
  if (!loaded || !loaded.player) {
    window.alert(`Nenhum save encontrado na nuvem para "${name} (${turma})". Clique em "Começar Aventura" para criar seu herói!`);
    return;
  }
  state = loaded;
  saveState();
  updateHud();
  overlayTitle.classList.add('hidden');
  activeModal = null;
  audio.playSfx('powerUp', 0.5);
  audio.playBgm(ZONES[state.zone].bgm, 0.24);
});

elGradeSelect.addEventListener('change', (e) => {
  state.gradeMode = e.target.value;
  saveState();
  audio.playSfx('tap', 0.4);
});

if (elFocusTopicSelect) {
  elFocusTopicSelect.addEventListener('change', (e) => {
    state.focusTopic = e.target.value;
    saveState();
    audio.playSfx('tap', 0.4);
  });
}

document.getElementById('btn-splash-play').addEventListener('click', () => {
  audio.playSfx('click', 0.5);
  overlaySplash.classList.add('hidden');
  buildCreatorUI();
  overlayTitle.classList.remove('hidden');
  activeModal = 'title';
});

if (btnSplashContinue) {
  btnSplashContinue.addEventListener('click', () => {
    overlaySplash.classList.add('hidden');
    overlayTitle.classList.add('hidden');
    activeModal = null;
    updateHud();
    audio.playSfx('powerUp', 0.5);
    audio.playBgm(ZONES[state.zone].bgm, 0.24);
  });
}

document.getElementById('btn-splash-ranking').addEventListener('click', () => {
  audio.playSfx('click', 0.4);
  leaderboardReturnModal = 'splash';
  overlaySplash.classList.add('hidden');
  openLeaderboard();
});

document.getElementById('btn-creator-back').addEventListener('click', () => {
  audio.playSfx('click', 0.4);
  overlayTitle.classList.add('hidden');
  refreshSplashSaveState();
  overlaySplash.classList.remove('hidden');
  activeModal = 'splash';
});

const btnAudio = document.getElementById('btn-audio');
const btnSplashAudio = document.getElementById('btn-splash-audio');
function toggleAudio() {
  const next = !audio.enabled;
  audio.setEnabled(next);
  btnAudio.innerHTML = next ? '🔊 <span class="btn-label">Som: ON</span>' : '🔇 <span class="btn-label">Som: OFF</span>';
  if (btnSplashAudio) btnSplashAudio.textContent = next ? '🔊 Som' : '🔇 Mudo';
}
btnAudio.addEventListener('click', toggleAudio);
if (btnSplashAudio) btnSplashAudio.addEventListener('click', toggleAudio);

const btnFullscreen = document.getElementById('btn-fullscreen');
const btnSplashFullscreen = document.getElementById('btn-splash-fullscreen');
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}
btnFullscreen.addEventListener('click', toggleFullscreen);
if (btnSplashFullscreen) btnSplashFullscreen.addEventListener('click', toggleFullscreen);
window.addEventListener('orientationchange', () => { setTimeout(resizeCanvas, 120); });

window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  keys[e.code] = true;
  if ((e.code === 'KeyE' || e.code === 'Space') && !activeModal && nearestInteractable) {
    e.preventDefault();
    interactWith(nearestInteractable);
  } else if (e.code === 'Escape') {
    if (activeModal === 'dialog') closeDialog();
    else if (activeModal === 'bag') { overlayBag.classList.add('hidden'); activeModal = null; }
    else if (activeModal === 'quests') { overlayQuests.classList.add('hidden'); activeModal = null; }
    else if (activeModal === 'leaderboard') closeLeaderboardModal();
    else if (activeModal === 'report') { overlayReport.classList.add('hidden'); activeModal = null; }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});
window.addEventListener('blur', clearMovementKeys);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearMovementKeys();
});

// Detect touch devices (including tablets reporting desktop UA)
function markTouchDevice(e) {
  if (!e || e.pointerType === 'touch' || e.type === 'touchstart') {
    document.body.classList.add('touch-active');
  }
}
window.addEventListener('pointerdown', markTouchDevice, { passive: true });
window.addEventListener('touchstart', markTouchDevice, { passive: true, once: true });

// Slide-capable 8-way touch D-pad
let activeDpadPointerId = null;
function applyDpadVector(clientX, clientY) {
  if (!touchDpad) return;
  const rect = touchDpad.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const dead = rect.width * 0.12;
  const up = dy < -dead;
  const down = dy > dead;
  const left = dx < -dead;
  const right = dx > dead;
  keys.ArrowUp = up;
  keys.ArrowDown = down;
  keys.ArrowLeft = left;
  keys.ArrowRight = right;
  touchDpad.querySelectorAll('.dpad-btn').forEach((btn) => {
    const d = btn.dataset.dir;
    const isOn = (d === 'up' && up) || (d === 'down' && down) || (d === 'left' && left) || (d === 'right' && right);
    btn.classList.toggle('active', isOn);
  });
}

if (touchDpad) {
  touchDpad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    activeDpadPointerId = e.pointerId;
    if (touchDpad.setPointerCapture) {
      try { touchDpad.setPointerCapture(e.pointerId); } catch {}
    }
    applyDpadVector(e.clientX, e.clientY);
  });
  touchDpad.addEventListener('pointermove', (e) => {
    if (activeDpadPointerId !== e.pointerId) return;
    e.preventDefault();
    applyDpadVector(e.clientX, e.clientY);
  });
  const endDpad = (e) => {
    if (activeDpadPointerId !== e.pointerId) return;
    e.preventDefault();
    activeDpadPointerId = null;
    clearMovementKeys();
  };
  touchDpad.addEventListener('pointerup', endDpad);
  touchDpad.addEventListener('pointercancel', endDpad);
  touchDpad.addEventListener('lostpointercapture', () => {
    activeDpadPointerId = null;
    clearMovementKeys();
  });
}

if (btnTouchAction) {
  btnTouchAction.addEventListener('click', () => {
    if (!activeModal && nearestInteractable) interactWith(nearestInteractable);
  });
}
if (elInteractHint) {
  elInteractHint.addEventListener('click', () => {
    if (!activeModal && nearestInteractable) interactWith(nearestInteractable);
  });
}

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  animTime += dt;
  syncModalBodyState();

  for (const lf of leaves) {
    lf.x = (lf.x + lf.vx * dt) % 960;
    lf.y = (lf.y + lf.vy * dt) % 576;
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    floatingTexts[i].y -= 28 * dt;
    floatingTexts[i].life -= dt;
    if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
  }

  if (vfxEffect) {
    vfxEffect.t += dt;
    if (vfxEffect.t >= vfxEffect.duration) vfxEffect = null;
  }

  if (playerWorldAnim) {
    playerWorldAnim.timer -= dt;
    if (playerWorldAnim.timer <= 0) playerWorldAnim = null;
  }

  updatePlayer(dt);
  renderZone();
  renderBattleSprites();
  renderCreatorPreview();
  renderSplashScene();
  requestAnimationFrame(gameLoop);
}

ensureDailyState();
populateFocusTopicSelect();
syncUnlockedRelics();
evaluateHeroTitle();
titleGradeSelect.value = state.gradeMode;
heroNameInput.value = state.player.name || 'Aprendiz';
heroTurmaInput.value = state.player.turma || '6º A';
resizeCanvas();
refreshSplashSaveState();
buildCreatorUI();
updateHud();
syncModalBodyState();
requestAnimationFrame(gameLoop);

// PWA Service Worker & Discreet Install Prompt
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

let deferredInstallPrompt = null;
const btnInstallApp = document.getElementById('btn-install-app');
const btnSplashInstall = document.getElementById('btn-splash-install');
const isStandalonePwa =
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
  window.navigator.standalone === true;
const isIosSafari =
  /iphone|ipad|ipod/i.test(window.navigator.userAgent || '') &&
  !window.MSStream;

function updateInstallButtons() {
  const show = !isStandalonePwa && (!!deferredInstallPrompt || isIosSafari);
  if (btnInstallApp) btnInstallApp.classList.toggle('hidden', !show);
  if (btnSplashInstall) btnSplashInstall.classList.toggle('hidden', !show);
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateInstallButtons();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (btnInstallApp) btnInstallApp.classList.add('hidden');
  if (btnSplashInstall) btnSplashInstall.classList.add('hidden');
});

async function handleInstallClick() {
  audio.playSfx('click', 0.4);
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    try {
      const choice = await deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        deferredInstallPrompt = null;
        updateInstallButtons();
      }
    } catch {}
    return;
  }
  if (isIosSafari) {
    const prevModal = activeModal;
    openDialog({
      speaker: 'Instalar como App',
      role: 'iPhone / iPad (Safari)',
      sprite: null,
      bodyHtml:
        '<p>Para abrir o <strong>Arithmós</strong> direto na tela inicial como um aplicativo:</p>' +
        '<p style="margin-top:8px">1. Toque no botão <strong>Compartilhar</strong> (ícone de quadrado com seta para cima).</p>' +
        '<p style="margin-top:4px">2. Role e toque em <strong>Adicionar à Tela de Início</strong>.</p>',
      actions: [
        {
          label: 'Entendi',
          primary: true,
          onClick: () => {
            closeDialog();
            if (prevModal === 'splash') activeModal = 'splash';
          },
        },
      ],
    });
  }
}

if (btnInstallApp) btnInstallApp.addEventListener('click', handleInstallClick);
if (btnSplashInstall) btnSplashInstall.addEventListener('click', handleInstallClick);
updateInstallButtons();

loadAllImages().then((loaded) => {
  images = loaded;
  refreshCreatorThumbnails();
  updateHud();
});
})();
