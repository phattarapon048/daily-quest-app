// ==================== LOG SHEET, SETTINGS & DEMO TOOLS ====================
function openLogSheet() {
  document.getElementById('setting-reset-hour').value = String(state.settings.resetHour ?? 4);
  document.getElementById('setting-auto-pass').checked = !!state.settings.autoUseTavernPass;
  document.getElementById('log-sheet').classList.remove('hidden');
  renderLogList();
}

function updateResetHour() {
  const hr = parseInt(document.getElementById('setting-reset-hour').value, 10);
  state.settings.resetHour = isNaN(hr) ? 4 : hr;
  saveState();
  render();
  showToast(`ตั้งเวลาตัดวันใหม่เป็น ${pad2(state.settings.resetHour)}:00 น. แล้ว`, 'success');
}

function updateAutoPass() {
  state.settings.autoUseTavernPass = !!document.getElementById('setting-auto-pass').checked;
  saveState();
  showToast(state.settings.autoUseTavernPass ? 'เปิดใช้ Tavern Pass อัตโนมัติแล้ว' : 'ปิดใช้ Tavern Pass อัตโนมัติแล้ว', 'info');
}

function demoGrantExp() {
  gainExp(250);
  saveState();
  render();
  showToast('✨ เพิ่ม +250 EXP แล้ว!', 'level');
}

function demoGrantBoxes() {
  state.lootBoxes.common = (state.lootBoxes.common || 0) + 1;
  state.lootBoxes.rare = (state.lootBoxes.rare || 0) + 1;
  state.lootBoxes.epic = (state.lootBoxes.epic || 0) + 1;
  state.lootBoxes.legendary = (state.lootBoxes.legendary || 0) + 1;
  addLog('🧪 [ทดสอบ] เสกกล่องสุ่มครบทั้ง 4 ระดับอย่างละ 1 กล่อง', 'gold');
  saveState();
  render();
  showToast('🎁 เสกกล่องสุ่มครบ 4 ระดับเข้าคลังแล้ว!', 'gold');
}

function demoGrantIngredients() {
  Object.keys(INGREDIENTS).forEach(id => {
    state.ingredients[id] = (state.ingredients[id] || 0) + 3;
  });
  addLog('🧪 [ทดสอบ] เสกวัตถุดิบปรุงยาครบทั้ง 9 ชนิด (+3)', 'success');
  saveState();
  render();
  showToast('🌿 เสกวัตถุดิบครบ 9 ชนิด (+3) แล้ว!', 'success');
}

function demoSetLowHp() {
  state.hp = 40;
  addLog('🧪 [ทดสอบ] ลด HP เหลือ 40 เพื่อทดสอบ Critical HP Lock', 'danger');
  saveState();
  render();
  showToast('⚠️ HP เหลือ 40 — ติด Critical HP Lock!', 'danger');
}

function demoGrantGold() {
  state.gold += 500;
  playSfx('gold');
  addLog('🧪 [ทดสอบ] เสก +500 Gold', 'gold');
  saveState();
  render();
  showToast('🪙 เสก +500 Gold แล้ว!', 'gold');
}

function demoAddSingleStat(statKey, amount = 10) {
  ensureStatsAndClasses();
  if (typeof state.stats[statKey] !== 'number') state.stats[statKey] = 0;
  state.stats[statKey] = Math.max(0, state.stats[statKey] + amount);
  const meta = CHARACTER_STATS_META.find(m => m.id === statKey);
  playSfx('click');
  syncClassProgression(false);
  saveState();
  render();
  if (meta) showToast(`${meta.icon} ${meta.code} +${amount} (รวม ${state.stats[statKey]})`, 'gold');
}

function demoResetStatsOnly() {
  ensureStatsAndClasses();
  state.stats = { str: 0, int: 0, arc: 0, dis: 0, agi: 0, luk: 0 };
  state.classLevels = { knight: 0, mage: 0, alchemist: 0, archer: 0, grand_alchemist: 0 };
  state.avatar.classId = 'novice';
  state.subClassId = null;
  syncClassProgression(true);
  saveState();
  render();
  showToast('↩️ รีเซ็ต Stat กลับเป็น 0 (ชาวบ้านฝึกหัด) แล้ว', 'info');
}

function demoBoostClassStats(clsId) {
  ensureStatsAndClasses();
  const map = {
    knight: { str: 20, dis: 12 },
    mage: { int: 20, arc: 12 },
    archer: { agi: 20, str: 12 },
    alchemist: { int: 18, luk: 18 }
  };
  const boost = map[clsId];
  if (!boost) return;
  Object.entries(boost).forEach(([k, v]) => {
    state.stats[k] = (state.stats[k] || 0) + v;
  });
  syncClassProgression(false);
  saveState();
  render();
}

function demoBoostAllStats() {
  ensureStatsAndClasses();
  ['str', 'int', 'arc', 'dis', 'agi', 'luk'].forEach(k => {
    state.stats[k] = (state.stats[k] || 0) + 15;
  });
  syncClassProgression(false);
  saveState();
  render();
  showToast('📊 เสก +15 ทุก Stat ทั้ง 6 ค่าแล้ว!', 'level');
}

function demoUnlockAllCosmetics() {
  Object.entries(COSMETICS).forEach(([slot, items]) => {
    state.avatar.unlocked[slot] = items.map(it => it.id);
  });
  playSfx('levelup');
  addLog('🧪 [ทดสอบ] ปลดล็อกชุดและอุปกรณ์แต่งตัวอวาตาร์ครบทุกชิ้น', 'gold');
  saveState();
  render();
  showToast('🛡️ ปลดล็อกชุดอวาตาร์ครบทุกชิ้นแล้ว!', 'gold');
}

function demoFinishFocus() {
  state.focusMinutesToday = (state.focusMinutesToday || 0) + 25;
  state.totalFocusMinutes = (state.totalFocusMinutes || 0) + 25;
  state.gold += 10;
  gainExp(25);
  const mainT = state.tasks.find(t => t.type === 'main' && !t.completed);
  if (mainT) mainT.focusVerified = true;
  addLog('🧪 [ทดสอบ] จำลองโฟกัสครบ 25 นาที (+25 EXP, +10G)', 'level');
  saveState();
  render();
  showToast('⏱️ จำลองโฟกัส 25 น. สำเร็จ! (Main Quest ได้ตรา Focus Verified)', 'gold');
}

function demoSeedCalendarHistory() {
  if (!state.dailyHistory || typeof state.dailyHistory !== 'object') state.dailyHistory = {};
  const sampleCats = ['work', 'study', 'health', 'life', 'finance', 'creative'];
  const sampleNotes = [
    'ปิดงานหลักประจำวันได้ตามเป้า 100%',
    'อ่านหนังสือและจดสรุปครบ 1 บทเต็ม',
    'วิ่ง 5 กม. และยืดเหยียดครบตามโปรแกรม',
    'จัดระเบียบห้องและเคลียร์งานค้างทั้งหมด',
    'สรุปบัญชีรายสัปดาห์และโอนเงินออมเรียบร้อย'
  ];
  for (let i = 1; i <= 20; i++) {
    const ymd = addDaysYMD(state.activeDate, -i);
    const mode = i % 7 === 0 ? 'fixed' : null;
    const perfect = !mode && (i % 4 === 1);
    const mvd = !mode && (perfect || i % 3 !== 0);
    const done = mode ? 1 : (perfect ? 9 : mvd ? 5 : 2);
    const catCounts = {};
    catCounts[sampleCats[i % sampleCats.length]] = Math.max(1, Math.ceil(done / 2));
    catCounts[sampleCats[(i + 2) % sampleCats.length]] = Math.floor(done / 2);
    const expAmt = mode ? 80 : (120 + (i % 5) * 65);
    state.dailyHistory[ymd] = {
      date: ymd,
      doneCount: done,
      totalCount: 9,
      mainDone: perfect || mvd,
      mainProofs: (perfect || mvd) ? [{ title: 'Main Quest', note: sampleNotes[i % sampleNotes.length], verifiedPlus: perfect }] : [],
      categoryCounts: catCounts,
      mvdMet: mvd,
      perfectDay: perfect,
      restMode: mode,
      focusMinutes: mode ? 0 : (25 * ((i % 3) + 1)),
      expense: expAmt,
      income: i % 10 === 0 ? 1500 : 0,
      hpEnd: 85 + (i % 15),
      streak: Math.max(1, 14 - Math.floor(i / 2))
    };
  }
  state.bestStreak = Math.max(state.bestStreak || 0, 14);
  state.totalFocusMinutes = Math.max(state.totalFocusMinutes || 0, 625);
  addLog('🧪 [ทดสอบ] เสกประวัติปฏิทินย้อนหลัง 20 วันเรียบร้อย', 'info');
  saveState();
  render();
  showToast('🗓️ เสกประวัติปฏิทิน 20 วันแล้ว! ลองกดปุ่ม 📊 สถิติ ดูได้เลย', 'success');
}

function demoGodMode() {
  state.gold += 1000;
  gainExp(1200);
  ['common', 'rare', 'epic', 'legendary'].forEach(t => { state.lootBoxes[t] = (state.lootBoxes[t] || 0) + 2; });
  Object.keys(INGREDIENTS).forEach(id => { state.ingredients[id] = (state.ingredients[id] || 0) + 5; });
  Object.entries(COSMETICS).forEach(([slot, items]) => { state.avatar.unlocked[slot] = items.map(it => it.id); });
  ensureStatsAndClasses();
  state.stats = { str: 42, int: 38, arc: 36, dis: 40, agi: 37, luk: 39 };
  syncClassProgression(false);
  demoSeedCalendarHistory();
  addLog('👑 [ทดสอบ] เปิด God Mode เสกทรัพยากร/Stat/ชุด/ปฏิทินครบทุกอย่าง!', 'level');
  saveState();
  render();
  showToast('👑 เสกครบชุด (God Mode) เรียบร้อย! ลองดูทุกแท็บได้เลย', 'level');
}

function openResetSheet() {
  document.getElementById('reset-sheet').classList.remove('hidden');
}

function confirmResetAll() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { console.error(e); }
  state = getInitialState();
  cauldronSlots = [null, null, null];
  pendingLootTier = null;
  pendingCatchupTargetYMD = null;
  isCatchupOpen = false;
  resetExamUI();
  ['reset-sheet', 'log-sheet', 'ledger-sheet', 'language-sheet', 'catchup-modal', 'end-day-sheet', 'lootbox-modal', 'quest-editor-sheet'].forEach(closeSheet);
  saveState();
  render();
  showToast('🔄 รีเซ็ตข้อมูลทั้งหมดเรียบร้อยแล้ว', 'info');
}

function clearLogs() {
  state.logs = [];
  saveState();
  renderLogList();
  showToast('ล้างบันทึกการผจญภัยแล้ว', 'info');
}

// ==================== MASTER RENDER ====================
function render() {
  // 1. Sticky Armored Hero HUD
  const hudAvatar = document.getElementById('hud-avatar');
  if (hudAvatar) hudAvatar.innerHTML = renderAvatarSVG(false);
  document.getElementById('hud-lv-badge').textContent = `Lv.${state.level}`;
  const mainClsId = state.avatar?.classId || 'novice';
  const mainClsRule = typeof CLASS_RULES !== 'undefined' ? (CLASS_RULES[mainClsId] || CLASS_RULES.novice) : null;
  const mainClsLv = mainClsId === 'novice' ? 0 : (state.classLevels?.[mainClsId] || 1);
  document.getElementById('hud-rank-title').textContent = mainClsRule
    ? (mainClsId === 'novice' ? `${mainClsRule.icon} ${mainClsRule.name}` : `${mainClsRule.icon} ${mainClsRule.name} Lv.${mainClsLv}`)
    : getGuildRankTitle(state.level);
  const subClsEl = document.getElementById('hud-subclass-line');
  if (subClsEl) {
    const subId = state.subClassId;
    if (subId && typeof CLASS_RULES !== 'undefined' && CLASS_RULES[subId] && (state.classLevels?.[subId] || 0) > 0) {
      const subRule = CLASS_RULES[subId];
      subClsEl.textContent = `อาชีพรอง : ${subRule.icon} ${subRule.name} Lv.${state.classLevels[subId]}`;
      subClsEl.classList.remove('hidden');
    } else {
      subClsEl.classList.add('hidden');
    }
  }
  document.getElementById('hud-date-pill').textContent = formatThaiShortDate(state.activeDate);
  document.getElementById('hud-reset-pill').textContent = `ตัดวัน ${pad2(state.settings.resetHour ?? 4)}:00`;

  const restPill = document.getElementById('hud-rest-pill');
  if (state.restMode) {
    const restLabels = { fixed: '☕ วันพัก', tavern: '🎟️ ลาพัก', vacation: '🗺️ หยุดยาว' };
    restPill.textContent = restLabels[state.restMode] || 'Safe Zone';
    restPill.classList.remove('hidden');
  } else {
    restPill.classList.add('hidden');
  }

  const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
  document.getElementById('hud-hp-bar').style.width = `${hpPct}%`;
  document.getElementById('hud-hp-text').textContent = `${state.hp}/${state.maxHp}`;
  document.getElementById('hud-hp-wrap').classList.toggle('critical-pulse', state.hp < 50);

  const nextExp = getNextLevelExp(state.level);
  const expPct = Math.max(0, Math.min(100, (state.exp / nextExp) * 100));
  document.getElementById('hud-exp-bar').style.width = `${expPct}%`;
  document.getElementById('hud-exp-text').textContent = `${state.exp}/${nextExp}`;

  document.getElementById('hud-gold').textContent = state.gold.toLocaleString('th-TH');
  document.getElementById('hud-streak').textContent = state.streak;
  document.getElementById('hud-streak-pct').textContent = `+${getStreakBonusPct()}% EXP`;

  // Active Potion & Rest Buffs Strip
  const buffs = [];
  if (state.wellRestedBuff) buffs.push({ label: '☕ Well-Rested +15% EXP', cls: 'bg-teal-950/80 border-teal-400/50 text-teal-200' });
  if ((state.activeBuffs.expMult || 1) > 1) buffs.push({ label: `🔮 EXP x${state.activeBuffs.expMult}`, cls: 'bg-purple-950/80 border-purple-400/50 text-purple-200' });
  if ((state.activeBuffs.goldMult || 1) > 1) buffs.push({ label: `🪙 Gold x${state.activeBuffs.goldMult}`, cls: 'bg-amber-950/80 border-amber-400/50 text-amber-200' });
  if (state.activeBuffs.ironSkin) buffs.push({ label: '🛡️ ลดดาเมจ 50%', cls: 'bg-sky-950/80 border-sky-400/50 text-sky-200' });
  if (state.activeBuffs.hourglass) buffs.push({ label: '⏳ นาฬิกาทราย', cls: 'bg-fuchsia-950/80 border-fuchsia-400/50 text-fuchsia-200' });
  document.getElementById('hud-buffs').innerHTML = buffs.map(b =>
    `<span class="px-2 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap ${b.cls}">${b.label}</span>`
  ).join('');

  // 2. Bottom Navigation Badges
  const totalBoxes = Object.values(state.lootBoxes || {}).reduce((s, n) => s + (n || 0), 0);
  const boxBadge = document.getElementById('bnav-box-badge');
  if (totalBoxes > 0) {
    boxBadge.textContent = totalBoxes;
    boxBadge.classList.remove('hidden');
  } else {
    boxBadge.classList.add('hidden');
  }
  const isCritLock = state.hp < 50 && !state.activeBuffs.hourglass;
  document.getElementById('bnav-lock-badge').classList.toggle('hidden', !isCritLock);

  // 3. Quest Board
  const preview = calcDayClosePreview();
  document.getElementById('mvd-status-text').textContent = preview.mvdMet
    ? '✅ ผ่านเกณฑ์ MVD วันนี้แล้ว! Streak ปลอดภัย'
    : 'MVD รักษา Streak: ทำ 1 Main หรือ ≥ 3 งาน';
  document.getElementById('early-bird-chk').checked = !!(state.earlyBird || state.activeBuffs.hourglass);
  document.getElementById('side-combo-badge').classList.toggle('hidden', !state.sideComboAwarded);

  renderQuestGroup('main', 1);
  renderQuestGroup('side', 3);
  renderQuestGroup('errand', 5);
  renderQuestGroup('habit', 10);

  // Embedded Ledger Card Summary
  const todayLedger = state.ledger.entries.filter(e => e.gameDate === state.activeDate);
  const runBal = state.ledger.entries.reduce((bal, e) => bal + (e.income - e.expense), state.ledger.openingBalance);
  const ledgerBadge = document.getElementById('ledger-quest-badge');
  if (preview.ledgerDone) {
    ledgerBadge.textContent = 'พร้อมปิดยอด ✓';
    ledgerBadge.className = 'px-1.5 py-0.5 rounded bg-emerald-900 text-emerald-200 text-[8px] font-bold';
  } else {
    ledgerBadge.textContent = 'รอปิดยอด';
    ledgerBadge.className = 'px-1.5 py-0.5 rounded bg-[#4a311e] text-amber-200 text-[8px] font-bold';
  }
  document.getElementById('ledger-quest-sub').textContent = state.ledger.noSpendToday
    ? 'ยืนยันไม่ใช้เงินวันนี้'
    : `วันนี้บันทึก ${todayLedger.length} รายการ`;
  document.getElementById('ledger-bal-mini').textContent = `คงเหลือ: ${runBal.toLocaleString('th-TH', { maximumFractionDigits: 0 })}฿`;

  // Embedded Language Hall Card Summary
  document.getElementById('lang-countdown-pill').textContent = state.languages.examDoneThisWeek
    ? 'สอบแล้ว ✓'
    : `เหลือ ${Math.max(0, state.languages.daysUntilExam)} วัน`;
  const activeLangs = Object.values(LANG_CONFIG)
    .filter(c => state.languages.tracks[c.id]?.active)
    .map(c => `${c.id.toUpperCase()} ${c.ranks[state.languages.tracks[c.id].rankIdx]}`);
  document.getElementById('lang-active-summary').textContent = activeLangs.length ? activeLangs.join(' • ') : 'ปิดทุกภาษาอยู่';

  // 4. Other Tabs & Lists
  renderAlchemy();
  renderInventory();
  renderRewards();
  renderInn();
  renderLogList();
}

function renderRewards() {
  const isCritLock = state.hp < 50 && !state.activeBuffs.hourglass;
  document.getElementById('reward-lock-overlay').classList.toggle('hidden', !isCritLock);
  document.getElementById('reward-bypass-pill').classList.toggle('hidden', !(state.hp < 50 && state.activeBuffs.hourglass));

  document.getElementById('rewards-list').innerHTML = state.rewards.length
    ? state.rewards.map(r => {
        const canBuy = state.gold >= r.cost && !isCritLock;
        return `
          <div class="p-3 rounded-2xl bg-obsidian/80 border border-amber-500/25 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="text-2xl shrink-0">${r.icon || '⭐'}</span>
              <div class="min-w-0">
                <div class="text-xs font-bold text-white truncate">${escapeHtml(r.name)}</div>
                <div class="text-[11px] font-bold text-amber-300 tabular-nums">${r.cost} Gold</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button onclick="buyReward('${r.id}')" class="rpg-btn ${canBuy ? 'rpg-btn-gold' : 'rpg-btn-slate opacity-60'} touch-target px-3.5 text-xs">แลก</button>
              <button onclick="deleteReward('${r.id}')" class="rpg-btn rpg-btn-crimson rpg-btn-xs px-2.5 py-2" title="ลบรางวัล">✕</button>
            </div>
          </div>
        `;
      }).join('')
    : `<div class="text-xs text-slate-500 text-center py-4">ยังไม่มีรายการรางวัล</div>`;
}

function renderQuestGroup(type, quota) {
  const list = state.tasks.filter(t => t.type === type);
  const qEl = document.getElementById(`quota-${type}`);
  if (qEl) qEl.textContent = `${list.filter(t => t.completed).length}/${quota}`;
  const el = document.getElementById(`list-${type}`);
  if (!list.length) {
    el.innerHTML = `<div class="col-span-2 text-[11px] text-amber-200/55 italic text-center py-2.5 rounded-xl bg-black/40 border border-dashed border-amber-500/25">ยังไม่มีเควสต์ กดปุ่ม "+ เพิ่ม" ด้านบน</div>`;
    return;
  }

  const checkSvg = `<svg viewBox="0 0 20 20" class="w-4 h-4 drop-shadow"><defs><linearGradient id="chkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#86efac"/><stop offset="55%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/></linearGradient></defs><path d="M4 10.5 L8 14.5 L16 5.5" fill="none" stroke="url(#chkG)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const waxSealSvg = `<svg viewBox="0 0 22 26" class="w-5 h-6 shrink-0 drop-shadow"><path d="M8 14 L6 24 L11 21 L16 24 L14 14 Z" fill="#991b1b"/><circle cx="11" cy="10" r="7" fill="#dc2626" stroke="#fca5a5" stroke-width="1"/><circle cx="11" cy="10" r="4" fill="none" stroke="#fecaca" stroke-width="0.9" stroke-dasharray="1.5 1"/></svg>`;

  el.innerHTML = list.map(t => {
    const freeKey = type === 'main' ? 'main' : 'side';
    const hasFree = (type === 'main' || type === 'side') && (state.inventory.tickets[freeKey] || 0) > 0;
    const cost = t.cursed ? 50 : (type === 'main' ? 35 : 15);
    const cardClass = t.completed
      ? 'parchment-quest-done'
      : t.cursed
        ? 'parchment-quest-cursed'
        : 'parchment-quest';
    const isCompact = type === 'side' || type === 'errand';

    return `
      <div class="${cardClass} rounded-xl p-2.5 flex flex-col justify-between gap-2 transition">
        <div class="flex items-start justify-between gap-2">
          <button type="button" onclick="toggleTask('${t.id}')" class="flex items-start gap-2 flex-1 text-left min-w-0 focus:outline-none group">
            <span class="sculpted-chk mt-0.5">${t.completed ? checkSvg : ''}</span>
            <div class="min-w-0">
              <div class="${isCompact ? 'text-[11px]' : 'text-xs'} font-bold leading-snug ${t.completed ? 'line-through opacity-70' : 'text-[#2b1a0e] group-hover:text-black'}">
                ${escapeHtml(t.title)}
              </div>
              <div class="flex items-center gap-1 flex-wrap mt-1">
                ${t.category && typeof getCategoryMeta === 'function' ? (() => { const cm = getCategoryMeta(t.category); return `<span class="inline-block px-1.5 py-0.5 rounded-full border text-[8px] font-bold ${cm.badgeClass}">${cm.icon} ${cm.name}</span>`; })() : ''}
                ${t.cursed && !t.completed ? '<span class="inline-block px-1.5 py-0.5 rounded-full bg-purple-950/90 border border-purple-400/50 text-purple-100 text-[8px] font-bold">CURSED x2 EXP</span>' : ''}
                ${t.completed && t.verifiedPlus ? '<span class="inline-block px-1.5 py-0.5 rounded-full bg-amber-950/90 border border-amber-400/60 text-amber-200 text-[8px] font-bold">🏅 Verified+</span>' : ''}
              </div>
            </div>
          </button>
          ${!t.completed ? `
            <div class="flex items-center gap-1 shrink-0">
              <button onclick="openFocusTimerSheet('${t.id}')" class="rpg-btn rpg-btn-emerald !px-2 !py-1 text-[10px]" title="จับเวลาโฟกัสเควสต์นี้">⏱️</button>
              <button onclick="openQuestEditor('${type}', '${t.id}')" class="rpg-btn rpg-btn-wood !px-2 !py-1 text-[10px]" title="แก้ไขเควสต์">✎</button>
            </div>
          ` : waxSealSvg}
        </div>

        <div class="flex items-center justify-between gap-1.5 pt-2 border-t border-[#8b6234]/35 flex-wrap">
          ${type === 'side' && !t.completed ? waxSealSvg : ''}
          <div class="flex items-center justify-end gap-1.5 flex-wrap ml-auto">
            ${t.completed
              ? `<span class="px-2 py-0.5 rounded-full bg-emerald-950/20 border border-emerald-900/30 text-[9px] font-extrabold text-emerald-950 tabular-nums">+${t.awardedExp} EXP • +${t.awardedGold}G</span>`
              : (type === 'main' || type === 'side')
                ? `
                  ${type === 'side' ? `<button onclick="toggleCursed('${t.id}')" class="rpg-btn rpg-btn-purple rpg-btn-xs">😈 Cursed</button>` : ''}
                  ${hasFree ? `<button onclick="cancelQuest('${t.id}', true)" class="rpg-btn rpg-btn-emerald rpg-btn-xs">📜 ยกเลิกฟรี</button>` : ''}
                  <button onclick="cancelQuest('${t.id}', false)" class="rpg-btn rpg-btn-wood rpg-btn-xs">ยกเลิก ${cost}G</button>
                `
                : `<button onclick="deleteTaskFree('${t.id}')" class="rpg-btn rpg-btn-crimson rpg-btn-xs">✕ ลบ</button>`
            }
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderAlchemy() {
  document.getElementById('grimoire-count').textContent = `${state.discoveredRecipes.length} / ${RECIPES.length} สูตร`;
  document.getElementById('cauldron-slots').innerHTML = cauldronSlots.map((id, i) => {
    if (!id) return `<div class="h-16 rounded-xl border-2 border-dashed border-emerald-500/30 bg-obsidian/60 flex items-center justify-center text-[10px] text-slate-500">ช่อง ${i + 1}</div>`;
    const ing = INGREDIENTS[id]; const st = RARITY_STYLES[ing.rarity];
    return `<button onclick="removeCauldronSlot(${i})" class="rpg-btn rpg-btn-slate h-16 flex-col !gap-0.5 p-1 ${st.border}"><span class="text-xl">${ing.icon}</span><span class="text-[9px] font-bold ${st.text} truncate w-full text-center">${ing.name}</span></button>`;
  }).join('');

  document.getElementById('ingredient-grid').innerHTML = Object.values(INGREDIENTS).map(ing => {
    const q = state.ingredients[ing.id] || 0; const st = RARITY_STYLES[ing.rarity];
    return `<button onclick="addIngredientToCauldron('${ing.id}')" class="rpg-btn rpg-btn-slate flex-col !gap-0.5 p-2 text-center ${st.border} ${q === 0 ? 'opacity-40' : ''}"><span class="text-xl">${ing.icon}</span><span class="text-[10px] font-bold ${st.text} truncate w-full">${ing.name}</span><span class="text-[10px] font-extrabold text-amber-300 tabular-nums">x${q}</span></button>`;
  }).join('');

  document.getElementById('grimoire-list').innerHTML = RECIPES.map(r => {
    const unl = state.discoveredRecipes.includes(r.id); const st = RARITY_STYLES[r.rarity];
    if (!unl) return `<div class="p-3 rounded-xl bg-obsidian/70 border border-slate-800 flex items-center justify-between gap-2"><div><div class="text-xs font-bold text-slate-500">🔒 ???</div><div class="text-[10px] text-emerald-300/80">ใบ้: ${r.hint}</div></div><span class="status-plaque ${st.text}">${st.label}</span></div>`;
    return `<div class="p-3 rounded-xl border ${st.border} ${st.bg} flex items-center justify-between gap-2"><div class="min-w-0"><div class="text-xs font-bold ${st.text}">${r.icon} ${r.name}</div><div class="text-[10px] text-slate-300">${r.desc}</div><div class="text-[9px] text-slate-400 mt-0.5">${r.ingredients.map(i => INGREDIENTS[i].icon).join(' + ')}</div></div><button onclick="quickBrew('${r.id}')" class="rpg-btn rpg-btn-emerald touch-target px-3 text-[11px] shrink-0">🔥 ปรุงซ้ำ</button></div>`;
  }).join('');

  // Basic Shop Potions
  document.getElementById('shop-potions-list').innerHTML = ['shop_small', 'shop_medium', 'shop_elixir'].map(id => {
    const m = POTION_META[id];
    return `
      <div class="guild-panel rounded-2xl p-3.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5"><span class="text-2xl">${m.icon}</span><div><div class="text-xs font-bold text-white">${m.name}</div><div class="text-[11px] text-emerald-400">${m.desc}</div><div class="text-[10px] text-amber-400 font-bold">${m.cost} Gold</div></div></div>
        <div class="flex gap-1.5 shrink-0">
          <button onclick="buyShopPotion('${id}', true)" class="rpg-btn rpg-btn-emerald touch-target px-3 text-[11px]">ดื่มเลย</button>
          <button onclick="buyShopPotion('${id}', false)" class="rpg-btn rpg-btn-wood touch-target px-2.5 text-[11px]">เก็บคลัง</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderInventory() {
  document.getElementById('wardrobe-avatar').innerHTML = renderAvatarSVG(true);
  const lvBadge = document.getElementById('wardrobe-lv-badge');
  if (lvBadge) lvBadge.textContent = `LV ${state.level}`;
  const heroTitle = document.getElementById('wardrobe-hero-title');
  const mainClsIdW = state.avatar?.classId || 'novice';
  const mainRuleW = typeof CLASS_RULES !== 'undefined' ? (CLASS_RULES[mainClsIdW] || CLASS_RULES.novice) : null;
  const mainLvW = mainClsIdW === 'novice' ? 0 : (state.classLevels?.[mainClsIdW] || 1);
  if (heroTitle) {
    heroTitle.textContent = mainRuleW
      ? (mainClsIdW === 'novice' ? `${mainRuleW.icon} ${mainRuleW.name}` : `${mainRuleW.icon} ${mainRuleW.getRankName(mainLvW)} (${mainRuleW.name} Lv.${mainLvW})`)
      : getGuildRankTitle(state.level);
  }
  const subTitleEl = document.getElementById('wardrobe-subclass-text');
  if (subTitleEl) {
    const subIdW = state.subClassId;
    if (subIdW && typeof CLASS_RULES !== 'undefined' && CLASS_RULES[subIdW] && (state.classLevels?.[subIdW] || 0) > 0) {
      const sr = CLASS_RULES[subIdW];
      subTitleEl.textContent = `อาชีพรอง : ${sr.icon} ${sr.name} Lv.${state.classLevels[subIdW]} (รับบัฟเสริม 50%)`;
      subTitleEl.classList.remove('hidden');
    } else {
      subTitleEl.textContent = 'อาชีพรอง : ยังไม่มี (ปั้น Stat สายอื่นเพื่อปลดล็อก)';
      subTitleEl.classList.remove('hidden');
    }
  }
  const hpStatus = document.getElementById('wardrobe-hp-status');
  if (hpStatus) {
    hpStatus.textContent = state.hp < 50 ? '🩸 บาดเจ็บ (HP < 50)' : '✨ สภาพสมบูรณ์';
    hpStatus.className = state.hp < 50
      ? 'px-2 py-0.5 rounded-full bg-rose-950/85 border border-rose-500/50 text-rose-300 font-bold'
      : 'px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold';
  }

  document.getElementById('lootbox-grid').innerHTML = Object.entries(LOOT_TIERS).map(([tier, info]) => {
    const q = state.lootBoxes[tier] || 0;
    return `<div class="p-3 rounded-xl border ${info.style} flex flex-col items-center text-center gap-1.5 ${q === 0 ? 'opacity-45' : ''}"><span class="text-3xl">${info.icon}</span><div class="text-xs font-bold">${info.name}</div><div class="text-[11px] font-extrabold">มี ${q} กล่อง</div><button onclick="openLootBox('${tier}')" ${q === 0 ? 'disabled' : ''} class="rpg-btn ${q > 0 ? 'rpg-btn-gold' : 'rpg-btn-slate'} w-full py-2 text-[11px]">${q > 0 ? '✨ เปิดกล่อง!' : 'ว่าง'}</button></div>`;
  }).join('');

  const pots = Object.entries(state.inventory.potions).filter(([, q]) => q > 0);
  document.getElementById('inv-potions-list').innerHTML = pots.length
    ? pots.map(([id, q]) => {
        const m = POTION_META[id]; const st = RARITY_STYLES[m.rarity];
        return `<div class="p-2.5 rounded-xl border ${st.border} ${st.bg} flex items-center justify-between gap-2"><div class="min-w-0"><div class="text-xs font-bold ${st.text}">${m.icon} ${m.name} <span class="text-amber-300">x${q}</span></div><div class="text-[10px] text-slate-300">${m.desc}</div></div><div class="flex gap-1.5 shrink-0"><button onclick="usePotion('${id}')" class="rpg-btn rpg-btn-emerald touch-target px-3.5 text-[11px]">ดื่ม/ใช้</button>${id === 'mysterious_brew' ? `<button onclick="sellMysteriousBrew()" class="rpg-btn rpg-btn-gold rpg-btn-xs">ขาย 5G</button>` : ''}</div></div>`;
      }).join('')
    : `<div class="text-xs text-slate-500 text-center py-3">ยังไม่มีขวดยาในคลัง</div>`;

  const tk = state.inventory.tickets;
  document.getElementById('inv-tickets-grid').innerHTML = `
    <div class="p-2.5 rounded-xl bg-obsidian/75 border border-slate-800 text-center"><div class="text-lg">📜</div><div class="text-[10px] text-slate-300">ยกเลิก Main ฟรี</div><div class="text-xs font-bold text-amber-300">x${tk.main}</div></div>
    <div class="p-2.5 rounded-xl bg-obsidian/75 border border-slate-800 text-center"><div class="text-lg">📄</div><div class="text-[10px] text-slate-300">ยกเลิก Side ฟรี</div><div class="text-xs font-bold text-amber-300">x${tk.side}</div></div>
    <div class="p-2.5 rounded-xl bg-obsidian/75 border border-slate-800 text-center"><div class="text-lg">🛡️</div><div class="text-[10px] text-slate-300">Streak Shield</div><div class="text-xs font-bold text-sky-300">x${tk.shield}</div></div>
    <div class="p-2.5 rounded-xl bg-obsidian/75 border border-slate-800 text-center"><div class="text-lg">🎬</div><div class="text-[10px] text-slate-300">ตั๋วดูสื่อฟรี</div><div class="text-xs font-bold text-purple-300">x${tk.media}</div></div>
  `;

  // 6 Character Stats Bars
  const statsGridEl = document.getElementById('wardrobe-stats-grid');
  if (statsGridEl && typeof CHARACTER_STATS_META !== 'undefined') {
    const s = state.stats || {};
    const maxS = Math.max(20, ...CHARACTER_STATS_META.map(m => s[m.id] || 0));
    statsGridEl.innerHTML = CHARACTER_STATS_META.map(m => {
      const val = s[m.id] || 0;
      const pct = Math.min(100, Math.round((val / maxS) * 100));
      return `
        <div class="p-2 rounded-xl bg-obsidian/80 border border-slate-800 space-y-1">
          <div class="flex items-center justify-between text-[10px]">
            <span class="font-bold ${m.text}">${m.icon} ${m.code} <span class="text-slate-400 font-normal">${m.name}</span></span>
            <span class="font-extrabold text-white tabular-nums">${val}</span>
          </div>
          <div class="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r ${m.color} rounded-full transition-all" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  document.getElementById('wardrobe-classes').innerHTML = AVATAR_CLASSES.map(c => {
    const rule = typeof CLASS_RULES !== 'undefined' ? CLASS_RULES[c.id] : null;
    const isMain = state.avatar.classId === c.id;
    const isSub = state.subClassId === c.id;
    const lv = c.id === 'novice' ? 1 : (state.classLevels?.[c.id] || 0);
    const unlocked = c.id === 'novice' || lv > 0;
    const passive = rule ? (typeof rule.passiveDesc === 'function' ? rule.passiveDesc(Math.max(1, lv)) : rule.passiveDesc) : c.role;
    const nextReq = rule && rule.nextReq ? rule.nextReq(lv) : null;
    const nextText = nextReq
      ? (nextReq.all ? `Lv.${lv + 1}: ทุก Stat ≥ ${nextReq.all}` : `Lv.${lv + 1}: ` + Object.entries(nextReq).map(([k, v]) => `${k.toUpperCase()} ${state.stats?.[k] || 0}/${v}`).join(', '))
      : 'จุดเริ่มต้น';
    const badge = isMain
      ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400/50 text-amber-200 text-[8px] font-extrabold">👑 หลัก</span>'
      : isSub
        ? '<span class="px-1.5 py-0.5 rounded bg-purple-500/25 border border-purple-400/50 text-purple-200 text-[8px] font-extrabold">⭐ รอง</span>'
        : unlocked
          ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[8px] font-bold">Lv.${lv}</span>`
          : '<span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[8px] font-bold">🔒 ล็อก</span>';

    return `
      <button onclick="selectAvatarClass('${c.id}')" class="p-2.5 rounded-xl border text-left flex flex-col gap-1.5 transition active:scale-95 ${isMain ? 'equip-slot-active text-amber-200' : unlocked ? 'equip-slot text-slate-200' : 'equip-slot opacity-55 text-slate-400'}">
        <div class="flex items-center justify-between gap-1 w-full">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0" style="background:${c.robe}; border:1.5px solid ${c.trim}">${c.icon}</div>
            <div class="min-w-0">
              <div class="text-[11px] font-extrabold truncate">${c.name}${c.id !== 'novice' && unlocked ? ` Lv.${lv}` : ''}</div>
              <div class="text-[9px] text-emerald-300/90 truncate">${passive}</div>
            </div>
          </div>
          ${badge}
        </div>
        <div class="text-[9px] text-slate-400 tabular-nums truncate w-full">${nextText}</div>
      </button>
    `;
  }).join('');

  const slotNames = { headgear: 'หมวก / เครื่องประดับศีรษะ', weapon: 'อาวุธประจำกาย', aura: 'ออร่าพลัง', frame: 'กรอบรูนตัวละคร' };
  document.getElementById('wardrobe-cosmetics').innerHTML = Object.entries(COSMETICS).map(([slot, items]) => `
    <div class="space-y-1.5">
      <p class="text-[11px] font-bold text-amber-300/90">${slotNames[slot]}</p>
      <div class="grid grid-cols-3 gap-2">
        ${items.map(it => {
          const unl = state.avatar.unlocked[slot].includes(it.id);
          const eq = state.avatar.equipped[slot] === it.id;
          const st = RARITY_STYLES[it.rarity];
          return `
            <button onclick="equipCosmetic('${slot}', '${it.id}')" class="p-2 rounded-xl flex flex-col items-center justify-between gap-1 text-center transition active:scale-95 relative ${eq ? 'equip-slot-active' : unl ? 'equip-slot hover:border-amber-500/50' : 'equip-slot opacity-45'}">
              ${!unl ? '<span class="absolute top-1 right-1 text-[9px] text-slate-400">🔒</span>' : eq ? '<span class="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#facc15]"></span>' : ''}
              ${renderCosmeticIconSVG(slot, it.id)}
              <span class="text-[10px] font-bold leading-tight line-clamp-2 ${eq ? 'text-amber-200' : unl ? st.text : 'text-slate-500'}">${it.name}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');
}

function renderInn() {
  const b = document.getElementById('inn-active-banner');
  if (state.restMode) {
    b.classList.remove('hidden');
    b.textContent = `🛡️ Safe Zone (${state.restMode}) ทำงานอยู่ — วันนี้ไม่โดนหัก HP และ Streak ถูกแช่แข็ง`;
  } else b.classList.add('hidden');
  document.getElementById('inn-weekday-select').value = String(state.fixedWeekday ?? 0);
  document.getElementById('inn-tavern-pill').textContent = state.tavernPassesFree > 0 ? `ฟรี ${state.tavernPassesFree}/2 ใบ` : '40 Gold/ใบ';
  document.getElementById('btn-inn-fixed').textContent = state.restMode === 'fixed' ? 'กำลังพัก (กดเพื่อปิด)' : 'เปิด Fixed Rest Day วันนี้';
  document.getElementById('btn-inn-vacation').textContent = state.restMode === 'vacation' ? 'ปิด Vacation Mode' : 'เปิด Vacation Mode';
}

function renderLogList() {
  const colors = {
    success: 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200',
    gold: 'bg-amber-950/30 border-amber-500/30 text-amber-200',
    danger: 'bg-rose-950/30 border-rose-500/35 text-rose-200',
    level: 'bg-purple-950/35 border-purple-400/40 text-purple-200',
    info: 'bg-obsidian/80 border-slate-800 text-slate-300'
  };
  document.getElementById('adventure-log-list').innerHTML = state.logs.length
    ? state.logs.map(l => `<div class="p-2.5 rounded-xl border ${colors[l.type] || colors.info}"><div class="flex justify-between text-[9px] opacity-65 mb-0.5 tabular-nums"><span>${l.dateStr}</span><span>${l.time}</span></div><div>${escapeHtml(l.text)}</div></div>`).join('')
    : `<div class="text-center text-slate-500 py-4">ยังไม่มีบันทึก</div>`;
}

// ==================== BOOT & FOCUS DETECTION ====================
window.addEventListener('DOMContentLoaded', () => {
  if (typeof syncClassProgression === 'function') syncClassProgression(true);
  if (typeof seedActivityMemoryFromTasks === 'function') seedActivityMemoryFromTasks();
  switchMainTab('quests');
  switchAlchemySubTab('cauldron');
  switchInvSubTab('bag');
  checkAutoNewDay();
  if (typeof renderFocusTimerUI === 'function') renderFocusTimerUI();

  // Register PWA Service Worker when served over HTTP(S)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});

window.addEventListener('focus', () => {
  checkAutoNewDay();
  if (typeof syncFocusTimerTick === 'function') syncFocusTimerTick();
});
