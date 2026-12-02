const STORAGE_KEY = 'dq135_grand_alchemist_mobile_v2';

// ==================== DATE & 04:00 AM RESET HELPERS ====================
function pad2(n) { return String(n).padStart(2, '0'); }

function formatYMD(dateObj) {
  return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}`;
}

function parseYMD(ymd) {
  if (!ymd || typeof ymd !== 'string') return new Date();
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

function addDaysYMD(ymd, deltaDays) {
  const dt = parseYMD(ymd);
  dt.setDate(dt.getDate() + deltaDays);
  return formatYMD(dt);
}

function diffDaysYMD(olderYMD, newerYMD) {
  const a = parseYMD(olderYMD);
  const b = parseYMD(newerYMD);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

function formatThaiShortDate(ymd) {
  const dt = parseYMD(ymd);
  const dd = pad2(dt.getDate());
  const mm = pad2(dt.getMonth() + 1);
  const yy = pad2((dt.getFullYear() + 543) % 100);
  return `${dd}/${mm}/${yy}`;
}

function computeCurrentGameDate(resetHour = 4) {
  const now = new Date();
  const shifted = new Date(now.getTime());
  if (shifted.getHours() < resetHour) {
    shifted.setDate(shifted.getDate() - 1);
  }
  return formatYMD(shifted);
}

// ==================== GAME SFX & FLOATING COMBAT TEXT ====================
function playSfx(type = 'click') {
  if (!sfxEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    const playTone = (freq, dur, wave = 'triangle', vol = 0.08, delay = 0) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur);
    };

    if (type === 'click') {
      playTone(420, 0.05, 'triangle', 0.06);
    } else if (type === 'complete') {
      playTone(523.25, 0.1, 'triangle', 0.09, 0);
      playTone(659.25, 0.12, 'triangle', 0.09, 0.06);
      playTone(783.99, 0.18, 'sine', 0.1, 0.12);
    } else if (type === 'coin') {
      playTone(987.77, 0.08, 'sine', 0.08, 0);
      playTone(1318.5, 0.16, 'sine', 0.09, 0.07);
    } else if (type === 'levelup') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.22, 'triangle', 0.11, i * 0.09));
    } else if (type === 'potion') {
      playTone(330, 0.08, 'sine', 0.08, 0);
      playTone(494, 0.1, 'sine', 0.08, 0.07);
      playTone(660, 0.16, 'sine', 0.09, 0.14);
    } else if (type === 'error') {
      playTone(190, 0.14, 'sawtooth', 0.07, 0);
      playTone(150, 0.16, 'sawtooth', 0.06, 0.08);
    }
  } catch (e) { /* ignore audio restrictions */ }
}

function toggleSfx() {
  sfxEnabled = !sfxEnabled;
  const btn = document.getElementById('btn-sfx-toggle');
  if (btn) btn.textContent = sfxEnabled ? '🔊 SFX' : '🔇 ปิดเสียง';
  if (sfxEnabled) playSfx('click');
  showToast(sfxEnabled ? '🔊 เปิดเสียงเอฟเฟกต์เกมแล้ว' : '🔇 ปิดเสียงเอฟเฟกต์เกมแล้ว', 'info');
}

function spawnFloatingText(text, colorClass = 'text-amber-300 text-lg') {
  const el = document.createElement('div');
  el.className = `rpg-float-text ${colorClass}`;
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

// ==================== PERSISTENCE & UTILS ====================
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw);
    const base = getInitialState();
    return {
      ...base,
      ...parsed,
      bestStreak: Math.max(parsed.bestStreak || 0, parsed.streak || 0),
      focusMinutesToday: parsed.focusMinutesToday || 0,
      totalFocusMinutes: parsed.totalFocusMinutes || 0,
      activityMemory: Array.isArray(parsed.activityMemory) ? parsed.activityMemory : [],
      dailyHistory: (parsed.dailyHistory && typeof parsed.dailyHistory === 'object') ? parsed.dailyHistory : {},
      stats: { ...base.stats, ...(parsed.stats || {}) },
      classLevels: { ...base.classLevels, ...(parsed.classLevels || {}) },
      subClassId: parsed.subClassId !== undefined ? parsed.subClassId : null,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      activeBuffs: { ...base.activeBuffs, ...(parsed.activeBuffs || {}) },
      ledger: { ...base.ledger, ...(parsed.ledger || {}) },
      languages: { ...base.languages, ...(parsed.languages || {}) }
    };
  } catch (e) {
    return getInitialState();
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.error(e); }
}

function getNowTime() {
  return new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
}

function addLog(text, type = 'info') {
  state.logs.unshift({ dateStr: formatThaiShortDate(state.activeDate), time: getNowTime(), text, type });
  if (state.logs.length > 60) state.logs.pop();
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function closeSheet(id) {
  document.getElementById(id)?.classList.add('hidden');
  if (id === 'catchup-modal') isCatchupOpen = false;
  if (id === 'focus-timer-sheet' && typeof renderFocusTimerUI === 'function') renderFocusTimerUI();
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const styles = {
    success: 'bg-emerald-950/95 border-emerald-400/70 text-emerald-200',
    gold: 'bg-amber-950/95 border-amber-400/70 text-amber-200',
    danger: 'bg-rose-950/95 border-rose-500/80 text-rose-200',
    level: 'bg-purple-950/95 border-purple-400/80 text-purple-100',
    info: 'bg-slate-900/95 border-slate-500/70 text-slate-100'
  };
  const el = document.createElement('div');
  el.className = `toast-enter px-3.5 py-2.5 rounded-xl border text-xs font-bold text-center shadow-xl backdrop-blur-md ${styles[type] || styles.info}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 0.25s ease';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

function addPotion(targetState, id, qty = 1) {
  if (!targetState.inventory) targetState.inventory = { potions: {}, tickets: { main: 0, side: 0, shield: 0, media: 0 } };
  if (!targetState.inventory.potions) targetState.inventory.potions = {};
  targetState.inventory.potions[id] = (targetState.inventory.potions[id] || 0) + qty;
}

function getNextLevelExp(level) {
  return Math.round(100 * Math.pow(Math.max(1, level), 1.4));
}

function getGuildRankTitle(level) {
  if (level >= 11) return 'มหาจอมเวทตำนาน';
  if (level >= 8) return 'จอมปราชญ์รูน';
  if (level >= 5) return 'อัศวินแปรธาตุ';
  if (level >= 3) return 'ผู้กล้าแห่งกิลด์';
  return 'นักผจญภัยฝึกหัด';
}

function getStreakBonusPct() {
  return Math.min(50, (state.streak || 0) * 5);
}

function getTotalExpMult(isMain = false) {
  let addPct = getStreakBonusPct() / 100;
  if (isMain && (state.earlyBird || state.activeBuffs.hourglass)) addPct += 0.25;
  if (state.wellRestedBuff) addPct += 0.15;
  if (typeof getEffectiveClassBonuses === 'function') {
    addPct += (getEffectiveClassBonuses().expPct || 0) / 100;
  }
  return (1 + addPct) * (state.activeBuffs.expMult || 1);
}

function getTotalGoldMult() {
  let addPct = 0;
  if (typeof getEffectiveClassBonuses === 'function') {
    addPct += (getEffectiveClassBonuses().goldPct || 0) / 100;
  }
  return (1 + addPct) * (state.activeBuffs.goldMult || 1);
}

function gainExp(amount) {
  state.exp += Math.max(0, Math.round(amount));
  let leveled = false;
  while (state.exp >= getNextLevelExp(state.level)) {
    state.exp -= getNextLevelExp(state.level);
    state.level += 1;
    state.hp = Math.min(state.maxHp, state.hp + 10);
    leveled = true;
    let boxTier = 'common';
    if (state.level % 10 === 0) boxTier = 'legendary';
    else if (state.level % 5 === 0) boxTier = 'epic';
    else if (state.level % 3 === 0) boxTier = 'rare';
    state.lootBoxes[boxTier] = (state.lootBoxes[boxTier] || 0) + 1;
    addLog(`🎉 LEVEL UP! ขึ้นเลเวล ${state.level} (+10 HP & รับ ${LOOT_TIERS[boxTier].icon} ${LOOT_TIERS[boxTier].name})`, 'level');
  }
  if (leveled) {
    playSfx('levelup');
    spawnFloatingText(`⭐ LEVEL UP! Lv.${state.level} ⭐`, 'text-amber-300 text-xl');
    showToast(`🎉 LEVEL UP! เลเวล ${state.level} แล้ว!`, 'level');
  }
}

let state = loadState();
let currentMainTab = 'quests';
let currentAlchemySub = 'cauldron';
let currentInvSub = 'bag';
let currentLedgerTab = 'statement';
let ledgerRange = 'week';
let currentLangTab = 'dash';
let cauldronSlots = [null, null, null];
let pendingLootTier = null;
let activeExam = null;
let questEditorCtx = { mode: 'add', type: 'main', id: null };
let isCatchupOpen = false;
let sfxEnabled = true;
let audioCtx = null;
