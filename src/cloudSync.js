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

function computeScore(row) {
  return (row.seals_count || 0) * 100 + (row.arena_wins || 0) * 40 + (row.correct || 0) * 5;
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
        `${cfg.url}/rest/v1/rpg_students?select=student_code,hero_name,turma_label,grade_mode,class_id,pet_id,current_zone,sword_level,shield_level,ring,gold,seals_count,arena_wins,answered,correct,updated_at&limit=100`,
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
  syncProgress,
  fetchLeaderboard,
  loadCloudSave,
};
})(globalThis.Arithmos = globalThis.Arithmos || {});
