// ==================== 6 CHARACTER STATS & MULTI-CLASS MASTERY ENGINE ====================
const CHARACTER_STATS_META = [
  { id: 'str', name: 'พละกำลัง', code: 'STR', icon: '💪', cat: 'health', color: 'from-emerald-500 to-green-300', text: 'text-emerald-300' },
  { id: 'int', name: 'ปัญญา', code: 'INT', icon: '📚', cat: 'study', color: 'from-purple-500 to-violet-300', text: 'text-purple-300' },
  { id: 'arc', name: 'จินตนาการ', code: 'ARC', icon: '🎨', cat: 'creative', color: 'from-pink-500 to-fuchsia-300', text: 'text-pink-300' },
  { id: 'dis', name: 'วินัย', code: 'DIS', icon: '💼', cat: 'work', color: 'from-sky-500 to-cyan-300', text: 'text-sky-300' },
  { id: 'agi', name: 'ความคล่องตัว', code: 'AGI', icon: '🏠', cat: 'life', color: 'from-amber-500 to-yellow-300', text: 'text-amber-300' },
  { id: 'luk', name: 'มั่งคั่ง', code: 'LUK', icon: '💰', cat: 'finance', color: 'from-yellow-500 to-amber-200', text: 'text-yellow-300' }
];

const CATEGORY_TO_STAT = {
  health: 'str',
  study: 'int',
  creative: 'arc',
  work: 'dis',
  life: 'agi',
  finance: 'luk'
};

const QUEST_STAT_GAIN = { main: 5, side: 3, habit: 2, errand: 1 };

const CLASS_RULES = {
  novice: {
    id: 'novice', name: 'ชาวบ้านฝึกหัด', icon: '🧑',
    reqText: 'จุดเริ่มต้นของนักผจญภัยทุกคน',
    passiveDesc: 'ยังไม่มีบัฟพิเศษ — ปั้น Stat เพื่อปลดล็อกอาชีพแรก!',
    calcLevel: () => 1,
    nextReq: () => null,
    getRankName: () => 'ชาวบ้านฝึกหัด'
  },
  knight: {
    id: 'knight', name: 'อัศวิน', icon: '⚔️',
    reqText: 'STR 20 + DIS 10 (+15 STR, +8 DIS / Lv)',
    passiveDesc: lv => `Max HP +${10 + lv * 3}`,
    calcLevel: s => {
      if ((s.str || 0) < 20 || (s.dis || 0) < 10) return 0;
      const lvA = Math.floor(((s.str || 0) - 20) / 15) + 1;
      const lvB = Math.floor(((s.dis || 0) - 10) / 8) + 1;
      return Math.max(1, Math.min(lvA, lvB));
    },
    nextReq: lv => ({ str: 20 + lv * 15, dis: 10 + lv * 8 }),
    getRankName: lv => lv >= 8 ? 'ราชันย์อัศวิน' : lv >= 5 ? 'แม่ทัพอัศวิน' : lv >= 3 ? 'อัศวินเหล็กกล้า' : 'อัศวินฝึกหัด'
  },
  mage: {
    id: 'mage', name: 'จอมเวท', icon: '🔮',
    reqText: 'INT 20 + ARC 10 (+15 INT, +8 ARC / Lv)',
    passiveDesc: lv => `โบนัส EXP +${6 + lv * 2}%`,
    calcLevel: s => {
      if ((s.int || 0) < 20 || (s.arc || 0) < 10) return 0;
      const lvA = Math.floor(((s.int || 0) - 20) / 15) + 1;
      const lvB = Math.floor(((s.arc || 0) - 10) / 8) + 1;
      return Math.max(1, Math.min(lvA, lvB));
    },
    nextReq: lv => ({ int: 20 + lv * 15, arc: 10 + lv * 8 }),
    getRankName: lv => lv >= 8 ? 'มหาจอมเวทตำนาน' : lv >= 5 ? 'จอมปราชญ์มนตรา' : lv >= 3 ? 'จอมเวทผู้ชำนาญ' : 'จอมเวทฝึกหัด'
  },
  alchemist: {
    id: 'alchemist', name: 'นักแปรธาตุ', icon: '⚗️',
    reqText: 'INT 15 + LUK 15 (+12 INT, +12 LUK / Lv)',
    passiveDesc: lv => `โบนัส Gold +${6 + lv * 2}%`,
    calcLevel: s => {
      if ((s.int || 0) < 15 || (s.luk || 0) < 15) return 0;
      const lvA = Math.floor(((s.int || 0) - 15) / 12) + 1;
      const lvB = Math.floor(((s.luk || 0) - 15) / 12) + 1;
      return Math.max(1, Math.min(lvA, lvB));
    },
    nextReq: lv => ({ int: 15 + lv * 12, luk: 15 + lv * 12 }),
    getRankName: lv => lv >= 8 ? 'ราชันย์แปรธาตุ' : lv >= 5 ? 'ปรมาจารย์ปรุงยา' : lv >= 3 ? 'นักแปรธาตุหลวง' : 'นักแปรธาตุฝึกหัด'
  },
  archer: {
    id: 'archer', name: 'พรานเงา', icon: '🏹',
    reqText: 'AGI 20 + STR 10 (+15 AGI, +8 STR / Lv)',
    passiveDesc: lv => `ลดดาเมจสิ้นวัน -${Math.min(35, 8 + lv * 2)}%`,
    calcLevel: s => {
      if ((s.agi || 0) < 20 || (s.str || 0) < 10) return 0;
      const lvA = Math.floor(((s.agi || 0) - 20) / 15) + 1;
      const lvB = Math.floor(((s.str || 0) - 10) / 8) + 1;
      return Math.max(1, Math.min(lvA, lvB));
    },
    nextReq: lv => ({ agi: 20 + lv * 15, str: 10 + lv * 8 }),
    getRankName: lv => lv >= 8 ? 'เทพธนูไร้เงา' : lv >= 5 ? 'ยอดพรานแห่งป่า' : lv >= 3 ? 'พรานเงาชำนาญศึก' : 'พรานฝึกหัด'
  },
  grand_alchemist: {
    id: 'grand_alchemist', name: 'มหาปราชญ์แปรธาตุ', icon: '👑',
    reqText: 'ทุก Stat ≥ 35 & Lv.5 (+15 ทุก Stat / Lv)',
    passiveDesc: lv => `Max HP +${15 + lv * 3}, EXP +${10 + lv * 2}%, Gold +${10 + lv * 2}%`,
    calcLevel: (s, charLv = 1) => {
      const minStat = Math.min(s.str || 0, s.int || 0, s.arc || 0, s.dis || 0, s.agi || 0, s.luk || 0);
      if (minStat < 35 || charLv < 5) return 0;
      return Math.floor((minStat - 35) / 15) + 1;
    },
    nextReq: lv => ({ all: 35 + lv * 15 }),
    getRankName: lv => lv >= 5 ? 'มหาปราชญ์ตำนาน' : 'มหาปราชญ์แปรธาตุ'
  }
};

function ensureStatsAndClasses() {
  if (!state.stats || typeof state.stats !== 'object') {
    state.stats = { str: 0, int: 0, arc: 0, dis: 0, agi: 0, luk: 0 };
  }
  ['str', 'int', 'arc', 'dis', 'agi', 'luk'].forEach(k => {
    if (typeof state.stats[k] !== 'number') state.stats[k] = 0;
  });
  if (!state.classLevels || typeof state.classLevels !== 'object') {
    state.classLevels = { knight: 0, mage: 0, alchemist: 0, archer: 0, grand_alchemist: 0 };
  }
  if (!state.avatar) state.avatar = { classId: 'novice', equipped: { headgear: 'goggles', weapon: 'default', frame: 'wood', aura: 'none' }, unlocked: { headgear: ['none', 'goggles'], weapon: ['default'], frame: ['wood'], aura: ['none'] } };
  if (!CLASS_RULES[state.avatar.classId]) state.avatar.classId = 'novice';
  if (state.subClassId === undefined) state.subClassId = null;
}

function getAllClassProgress() {
  ensureStatsAndClasses();
  const s = state.stats;
  const charLv = state.level || 1;
  const ids = ['knight', 'mage', 'alchemist', 'archer', 'grand_alchemist'];
  return ids.map(id => {
    const rule = CLASS_RULES[id];
    const lv = rule.calcLevel(s, charLv);
    return { id, lv, rule };
  });
}

function getEffectiveClassBonuses() {
  ensureStatsAndClasses();
  const mainId = state.avatar.classId || 'novice';
  const subId = state.subClassId;
  const mainLv = mainId === 'novice' ? 0 : (state.classLevels[mainId] || CLASS_RULES[mainId]?.calcLevel(state.stats, state.level) || 0);
  const subLv = (subId && subId !== 'novice' && subId !== mainId)
    ? (state.classLevels[subId] || CLASS_RULES[subId]?.calcLevel(state.stats, state.level) || 0)
    : 0;

  let maxHpBonus = 0;
  let expPct = 0;
  let goldPct = 0;
  let dmgReducePct = 0;

  const applyClass = (cid, lv, weight) => {
    if (!lv || lv <= 0) return;
    if (cid === 'knight') maxHpBonus += Math.round((10 + lv * 3) * weight);
    else if (cid === 'mage') expPct += Math.round((6 + lv * 2) * weight);
    else if (cid === 'alchemist') goldPct += Math.round((6 + lv * 2) * weight);
    else if (cid === 'archer') dmgReducePct += Math.round(Math.min(35, 8 + lv * 2) * weight);
    else if (cid === 'grand_alchemist') {
      maxHpBonus += Math.round((15 + lv * 3) * weight);
      expPct += Math.round((10 + lv * 2) * weight);
      goldPct += Math.round((10 + lv * 2) * weight);
    }
  };

  applyClass(mainId, mainLv, 1.0);
  applyClass(subId, subLv, 0.5);
  dmgReducePct = Math.min(45, dmgReducePct);

  return { mainId, mainLv, subId, subLv, maxHpBonus, expPct, goldPct, dmgReducePct };
}

function syncClassProgression(silent = false) {
  ensureStatsAndClasses();
  const prevLevels = { ...state.classLevels };
  const prevMain = state.avatar.classId || 'novice';
  const prevMaxHp = state.maxHp || 100;

  const prog = getAllClassProgress();
  const newlyUnlocked = [];
  const leveledUp = [];

  prog.forEach(p => {
    const oldLv = prevLevels[p.id] || 0;
    state.classLevels[p.id] = p.lv;
    if (!silent) {
      if (oldLv === 0 && p.lv > 0) newlyUnlocked.push(p);
      else if (p.lv > oldLv) leveledUp.push(p);
    }
  });

  // Rank unlocked classes by level (highest = Main Class, 2nd highest = Sub-Class)
  const unlocked = prog.filter(p => p.lv > 0).sort((a, b) => {
    // Grand Alchemist wins ties at top; otherwise keep current Main Class on tie
    if (b.lv !== a.lv) return b.lv - a.lv;
    if (a.id === 'grand_alchemist') return -1;
    if (b.id === 'grand_alchemist') return 1;
    if (a.id === prevMain) return -1;
    if (b.id === prevMain) return 1;
    return 0;
  });

  let nextMain = 'novice';
  let nextSub = null;

  if (unlocked.length > 0) {
    const top = unlocked[0];
    const prevMainObj = unlocked.find(x => x.id === prevMain);
    // Keep existing main class until another class strictly surpasses its level
    if (prevMainObj && top.lv <= prevMainObj.lv) {
      nextMain = prevMain;
    } else {
      nextMain = top.id;
    }
    const others = unlocked.filter(x => x.id !== nextMain);
    nextSub = others.length > 0 ? others[0].id : null;
  }

  state.avatar.classId = nextMain;
  state.subClassId = nextSub;

  // Apply Max HP bonus dynamically
  const bonuses = getEffectiveClassBonuses();
  const newMaxHp = 100 + bonuses.maxHpBonus;
  state.maxHp = newMaxHp;
  if (newMaxHp > prevMaxHp) {
    state.hp = Math.min(newMaxHp, state.hp + (newMaxHp - prevMaxHp));
  } else {
    state.hp = Math.min(newMaxHp, state.hp);
  }

  if (!silent) {
    // Notify newly unlocked classes
    newlyUnlocked.forEach(p => {
      const roleNote = p.id === nextMain ? 'ขึ้นเป็นอาชีพหลัก!' : 'ปลดล็อกเป็นอาชีพรองได้แล้ว!';
      const msg = `✨ ท่านได้รับ ${p.rule.icon} ${p.rule.name} Lv.${p.lv}! (${roleNote})`;
      addLog(msg, 'level');
      showToast(msg, 'level');
      playSfx('levelup');
    });

    // Notify class level ups
    leveledUp.forEach(p => {
      const msg = `⬆️ ${p.rule.icon} ${p.rule.name} เลื่อนระดับเป็น Lv.${p.lv} (${p.rule.getRankName(p.lv)})!`;
      addLog(msg, 'level');
      showToast(msg, 'gold');
    });

    // Notify automatic Main Class promotion when surpassed
    if (nextMain !== prevMain && nextMain !== 'novice' && prevMain !== 'novice') {
      const mRule = CLASS_RULES[nextMain];
      const mLv = state.classLevels[nextMain] || 1;
      const sText = nextSub ? ` • อาชีพรอง: ${CLASS_RULES[nextSub].icon} ${CLASS_RULES[nextSub].name} Lv.${state.classLevels[nextSub]}` : '';
      const promoMsg = `🌟 เปลี่ยนอาชีพหลักอัตโนมัติ! สู่ ${mRule.icon} ${mRule.name} Lv.${mLv}${sText}`;
      addLog(promoMsg, 'level');
      spawnFloatingText(`🌟 ${mRule.icon} ${mRule.name} Lv.${mLv}!`, 'text-amber-300 text-lg');
      showToast(promoMsg, 'level');
    }
  }
}

function grantCategoryStat(category, amount, silent = false) {
  ensureStatsAndClasses();
  const statKey = CATEGORY_TO_STAT[category];
  if (!statKey || !amount) return null;
  state.stats[statKey] = Math.max(0, (state.stats[statKey] || 0) + amount);
  const meta = CHARACTER_STATS_META.find(m => m.id === statKey);
  syncClassProgression(silent);
  return meta ? { statKey, amount, meta } : null;
}
