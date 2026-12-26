// Cloud Sync & Class Leaderboard Adapter (Supabase REST + Local fallback)
(function (ns) {
const CLOUD_CFG_KEY = 'cronicas_arithmos_cloud_cfg_v1';
const LOCAL_ROSTER_KEY = 'cronicas_arithmos_roster_v1';

// Public publishable key for frontend clients (safe to ship in browser; RLS enforces constraints)
const DEFAULT_CLOUD_CONFIG = {
  url: 'https://yysfbzwdgijkiuhfnece.supabase.co',
  anonKey: 'sb_publishable_3GojZkX4Z4SLEGINpNl8PQ_9Rs7dAi1',
};

const DEMO_CLASSMATES = [
  {
    student_code: 'DEMO-ANA-7A',
    hero_name: 'Ana Clara',
    turma_label: '7º A',
    grade_mode: '7ano',
    class_id: 'mage',
    pet_id: 'owl',
    current_zone: 'Cripta dos Selos (Ala Sul)',
    sword_level: 2,
    shield_level: 2,
    ring: 'rubyRing',
    gold: 64,
    seals_count: 2,
    arena_wins: 0,
    answered: 24,
    correct: 21,
  },
];

function getCloudConfig() {
  try {
    const raw = localStorage.getItem(CLOUD_CFG_KEY);
    if (!raw) return { ...DEFAULT_CLOUD_CONFIG };
    const parsed = JSON.parse(raw);
    if (!parsed.url || !parsed.anonKey) return { ...DEFAULT_CLOUD_CONFIG };
    return parsed;
  } catch {
    return { ...DEFAULT_CLOUD_CONFIG };
  }
}

function saveCloudConfig(url, anonKey) {
  try {
    localStorage.setItem(
      CLOUD_CFG_KEY,
      JSON.stringify({ url: url.trim().replace(/\/$/, ''), anonKey: anonKey.trim() })
    );
  } catch {}
}

function isCloudConfigured() {
  const cfg = getCloudConfig();
  return !!(cfg.url && cfg.anonKey);
}

function buildHeaders(apiKey, extra = {}) {
  const headers = { apikey: apiKey, ...extra };
  if (!apiKey.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

function getSwordKey(level = 1) {
  return level >= 4 ? 'sword4' : level === 3 ? 'sword3' : level === 2 ? 'sword2' : 'sword1';
}

function getShieldKey(level = 1) {
  return level >= 4 ? 'shield4' : level === 3 ? 'shield3' : level === 2 ? 'shield2' : 'shield1';
}

function getGearSummary(row) {
  const ITEMS = ns.ITEMS_META || {};
  const RARITIES = ns.RARITIES || {
    comum: { id: 'comum', label: 'Comum', color: '#cfd6df', border: '#6c7785', bg: '#262b32', rank: 1 },
    raro: { id: 'raro', label: 'Raro', color: '#5cb8ff', border: '#2f7ed8', bg: '#182b42', rank: 2 },
    epico: { id: 'epico', label: 'Épico', color: '#d48cff', border: '#9542db', bg: '#2e1a42', rank: 3 },
    lendario: { id: 'lendario', label: 'Lendário', color: '#ffd15c', border: '#e09112', bg: '#3b2812', rank: 4 },
  };

  let parsed = null;
  if (row && row.save_json) {
    try {
      parsed = typeof row.save_json === 'string' ? JSON.parse(row.save_json) : row.save_json;
    } catch {
      parsed = null;
    }
  }

  const p = parsed && parsed.player ? parsed.player : null;
  const swordLevel = (p && p.swordLevel) || row.sword_level || 1;
  const shieldLevel = (p && p.shieldLevel) || row.shield_level || 1;
  const ringKey = (p && p.ring) || row.ring || null;
  const gold = (p && typeof p.gold === 'number' ? p.gold : row.gold) || 0;

  const swordKey = getSwordKey(swordLevel);
  const shieldKey = getShieldKey(shieldLevel);

  const rawRelics = p && Array.isArray(p.relics) ? p.relics : [];
  const relics = [...new Set(rawRelics.filter((k) => ITEMS[k]))];
  if (!p) {
    if ((row.seals_count || 0) >= 3 && !relics.includes('crownSeal')) relics.push('crownSeal');
    if ((row.arena_wins || 0) > 0 && !relics.includes('arenaTrophy')) relics.push('arenaTrophy');
  }

  let equipPower = 0;
  let bestRarity = RARITIES.comum;
  const checkItem = (key) => {
    const meta = ITEMS[key];
    if (!meta) return;
    equipPower += meta.power || 0;
    const r = RARITIES[meta.rarity];
    if (r && r.rank > bestRarity.rank) bestRarity = r;
  };

  checkItem(swordKey);
  checkItem(shieldKey);
  if (ringKey) checkItem(ringKey);
  relics.forEach(checkItem);

  let bagPower = 0;
  if (p && p.items) {
    for (const [k, qty] of Object.entries(p.items)) {
      const n = Number(qty) || 0;
      if (n > 0 && ITEMS[k]) bagPower += Math.min(n, 10) * (ITEMS[k].power || 4);
    }
  }
  bagPower = Math.min(120, bagPower);
  const goldPower = Math.min(60, Math.floor(gold / 10) * 2);
  const gearPower = equipPower + bagPower + goldPower;

  const bestStreak = (parsed && parsed.stats && parsed.stats.bestStreak) || 0;
  const heroTitle = (parsed && parsed.stats && parsed.stats.titleLabel) || null;

  return {
    swordKey,
    shieldKey,
    swordLevel,
    shieldLevel,
    ringKey,
    relics,
    gold,
    gearPower,
    bestRarity,
    bestStreak,
    heroTitle,
  };
}

function computeGearPower(row) {
  return getGearSummary(row).gearPower;
}

function computeScore(row) {
  const gp = computeGearPower(row);
  return (row.seals_count || 0) * 100 + (row.arena_wins || 0) * 40 + (row.correct || 0) * 5 + Math.round(gp * 0.3);
}

function computeClassCup(rows) {
  const groups = new Map();
  for (const row of rows || []) {
    const turma = (row.turma_label || 'Geral').trim() || 'Geral';
    if (!groups.has(turma)) {
      groups.set(turma, {
        turma,
        members: 0,
        totalScore: 0,
        totalSeals: 0,
        totalAnswered: 0,
        totalCorrect: 0,
        totalRelics: 0,
      });
    }
    const g = groups.get(turma);
    const gear = getGearSummary(row);
    g.members += 1;
    g.totalScore += computeScore(row);
    g.totalSeals += row.seals_count || 0;
    g.totalAnswered += row.answered || 0;
    g.totalCorrect += row.correct || 0;
    g.totalRelics += gear.relics.length;
  }
  const cup = [];
  for (const g of groups.values()) {
    const avgScore = g.members > 0 ? Math.round(g.totalScore / g.members) : 0;
    const accuracy = g.totalAnswered > 0 ? Math.round((g.totalCorrect / g.totalAnswered) * 100) : 0;
    cup.push({ ...g, avgScore, accuracy });
  }
  cup.sort((a, b) => (b.avgScore - a.avgScore) || (b.totalScore - a.totalScore));
  return cup;
}

function buildStudentPayload(state, zoneName) {
  const p = state.player;
  const code = (p.studentCode || `${p.name}-${p.turma || 'GERAL'}`).toUpperCase().replace(/\s+/g, '-');
  return {
    student_code: code,
    hero_name: p.name,
    turma_label: p.turma || 'Geral',
    grade_mode: state.gradeMode,
    class_id: p.classId,
    pet_id: p.petId,
    current_zone: zoneName,
    sword_level: p.swordLevel,
    shield_level: p.shieldLevel,
    ring: p.ring,
    gold: p.gold,
    seals_count: state.seals.filter(Boolean).length,
    arena_wins: state.arenaWins || 0,
    answered: state.stats.answered || 0,
    correct: state.stats.correct || 0,
    save_json: JSON.stringify(state),
    updated_at: new Date().toISOString(),
  };
}

function upsertLocalRoster(payload) {
  try {
    const raw = localStorage.getItem(LOCAL_ROSTER_KEY);
    const list = raw ? JSON.parse(raw) : [...DEMO_CLASSMATES];
    const idx = list.findIndex((r) => r.student_code === payload.student_code);
    if (idx >= 0) list[idx] = payload;
    else list.push(payload);
    localStorage.setItem(LOCAL_ROSTER_KEY, JSON.stringify(list));
    return list;
  } catch {
    return [payload, ...DEMO_CLASSMATES];
  }
}

async function syncProgress(state, zoneName) {
  const payload = buildStudentPayload(state, zoneName);
  upsertLocalRoster(payload);
  const cfg = getCloudConfig();
  if (!cfg.url || !cfg.anonKey) return { mode: 'local', ok: true };

  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpg_students?on_conflict=student_code`, {
      method: 'POST',
      headers: buildHeaders(cfg.anonKey, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      }),
      body: JSON.stringify(payload),
    });
    return { mode: 'cloud', ok: res.ok };
  } catch {
    return { mode: 'local', ok: false };
  }
}

async function fetchLeaderboard() {
  const cfg = getCloudConfig();
  if (cfg.url && cfg.anonKey) {
    try {
      const res = await fetch(
        `${cfg.url}/rest/v1/rpg_students?select=student_code,hero_name,turma_label,grade_mode,class_id,pet_id,current_zone,sword_level,shield_level,ring,gold,seals_count,arena_wins,answered,correct,save_json,updated_at&limit=500`,
        { headers: buildHeaders(cfg.anonKey) }
      );
      if (res.ok) {
        const rows = await res.json();
        rows.sort((a, b) => computeScore(b) - computeScore(a));
        return { mode: 'cloud', rows };
      }
    } catch {
      // fallback to local
    }
  }
  let rows = [...DEMO_CLASSMATES];
  try {
    const raw = localStorage.getItem(LOCAL_ROSTER_KEY);
    if (raw) rows = JSON.parse(raw);
  } catch {}
  rows.sort((a, b) => computeScore(b) - computeScore(a));
  return { mode: 'local', rows };
}

async function loadCloudSave(studentCode) {
  const cfg = getCloudConfig();
  if (!cfg.url || !cfg.anonKey || !studentCode) return null;
  try {
    const code = encodeURIComponent(studentCode.trim().toUpperCase().replace(/\s+/g, '-'));
    const res = await fetch(
      `${cfg.url}/rest/v1/rpg_students?student_code=eq.${code}&select=save_json`,
      { headers: buildHeaders(cfg.anonKey) }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (rows && rows[0] && rows[0].save_json) {
      return JSON.parse(rows[0].save_json);
    }
  } catch {}
  return null;
}

ns.CloudSync = {
  DEFAULT_CLOUD_CONFIG,
  getCloudConfig,
  saveCloudConfig,
  isCloudConfigured,
  computeScore,
  computeGearPower,
  computeClassCup,
  getGearSummary,
  getSwordKey,
  getShieldKey,
  syncProgress,
  fetchLeaderboard,
  loadCloudSave,
};
})(globalThis.Arithmos = globalThis.Arithmos || {});
