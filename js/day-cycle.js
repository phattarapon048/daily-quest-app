// ==================== MORNING CATCH-UP (AUTO 04:00 RESET) ====================
let pendingCatchupTargetYMD = null;

function checkAutoNewDay() {
  const realDateYMD = computeCurrentGameDate(state.settings.resetHour ?? 4);
  const gap = diffDaysYMD(state.activeDate, realDateYMD);
  if (gap >= 1 && !isCatchupOpen) {
    openMorningCatchup(realDateYMD);
  }
}

function simulateMorningCatchup() {
  closeSheet('log-sheet');
  const simulatedNext = addDaysYMD(state.activeDate, 1);
  openMorningCatchup(simulatedNext);
}

function openMorningCatchup(targetYMD) {
  pendingCatchupTargetYMD = targetYMD;
  isCatchupOpen = true;
  const passChk = document.getElementById('catchup-use-pass-chk');
  if (passChk) passChk.checked = !!state.settings.autoUseTavernPass;
  document.getElementById('catchup-modal').classList.remove('hidden');
  renderMorningCatchup();
}

function toggleCatchupTask(taskId) {
  toggleTask(taskId);
  renderMorningCatchup();
}

function addCatchupLedgerEntry(e) {
  e.preventDefault();
  const inc = parseFloat(document.getElementById('cu-income').value) || 0;
  const exp = parseFloat(document.getElementById('cu-expense').value) || 0;
  const note = document.getElementById('cu-note').value.trim();
  if (!note || (inc === 0 && exp === 0)) {
    showToast('กรุณากรอกรับ/จ่ายและรายละเอียด', 'danger');
    return;
  }
  state.ledger.entries.push({
    id: 'l-' + Date.now(),
    gameDate: state.activeDate,
    dateStr: formatThaiShortDate(state.activeDate),
    income: inc,
    expense: exp,
    note,
    sealed: false
  });
  state.ledger.noSpendToday = false;
  document.getElementById('cu-income').value = '';
  document.getElementById('cu-expense').value = '';
  document.getElementById('cu-note').value = '';
  saveState();
  renderMorningCatchup();
  render();
}

function toggleCatchupNoSpend() {
  state.ledger.noSpendToday = document.getElementById('catchup-nospend-chk').checked;
  saveState();
  renderMorningCatchup();
  render();
}

function renderMorningCatchup() {
  if (!pendingCatchupTargetYMD) return;
  const gap = Math.max(1, diffDaysYMD(state.activeDate, pendingCatchupTargetYMD));
  document.getElementById('catchup-gap-pill').textContent = `ข้ามมา ${gap} วัน`;
  document.getElementById('catchup-date-subtitle').textContent = `วันที่ยังไม่ได้ปิดยอด: ${formatThaiShortDate(state.activeDate)} → วันนี้: ${formatThaiShortDate(pendingCatchupTargetYMD)}`;

  const multiBox = document.getElementById('catchup-multiday-box');
  if (gap > 1) {
    multiBox.classList.remove('hidden');
    document.getElementById('catchup-multiday-text').textContent = `ตรวจพบว่าไม่ได้เข้าแอปเพิ่มอีก ${gap - 1} วัน (คุณมี Tavern Pass ฟรี ${state.tavernPassesFree} ใบ)`;
  } else {
    multiBox.classList.add('hidden');
  }

  const unfinished = state.tasks.filter(t => !t.completed);
  document.getElementById('catchup-quest-count').textContent = `ค้าง ${unfinished.length} งาน`;
  document.getElementById('catchup-quests-list').innerHTML = state.tasks.length
    ? state.tasks.map(t => `
        <label class="p-2.5 rounded-xl bg-obsidian/80 border ${t.completed ? 'border-emerald-500/40 opacity-75' : 'border-slate-700'} flex items-center justify-between gap-2 cursor-pointer">
          <div class="flex items-center gap-2 min-w-0">
            <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleCatchupTask('${t.id}')" class="accent-emerald-500 w-4 h-4 shrink-0" />
            <span class="text-xs ${t.completed ? 'line-through text-slate-400' : 'text-white'} truncate">${escapeHtml(t.title)}</span>
          </div>
          <span class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0">${t.type}</span>
        </label>
      `).join('')
    : `<div class="text-xs text-slate-500 text-center py-2">ไม่มีเควสต์ค้าง</div>`;

  const yEntries = state.ledger.entries.filter(e => e.gameDate === state.activeDate);
  const yOut = yEntries.reduce((s, e) => s + e.expense, 0);
  const yIn = yEntries.reduce((s, e) => s + e.income, 0);
  const p = calcDayClosePreview();

  document.getElementById('catchup-ledger-status').textContent = p.ledgerDone ? '✅ พร้อมปิดยอด' : '❌ ยังไม่จด (-10 HP)';
  document.getElementById('catchup-ledger-status').className = `text-[10px] font-bold ${p.ledgerDone ? 'text-emerald-400' : 'text-rose-400'}`;
  document.getElementById('catchup-ledger-summary').textContent = state.ledger.noSpendToday
    ? 'ยืนยันแล้ว: เมื่อวานไม่ได้ใช้เงิน (No-Spend Day)'
    : `บันทึกไว้ ${yEntries.length} รายการ (รับ +${yIn.toFixed(0)}฿ / จ่าย -${yOut.toFixed(0)}฿)`;
  document.getElementById('catchup-nospend-chk').checked = state.ledger.noSpendToday;

  document.getElementById('catchup-preview-box').innerHTML = `
    <div class="flex justify-between"><span class="text-slate-400">ดาเมจ HP สิ้นวัน:</span><span class="font-bold ${p.finalDamage > 0 ? 'text-rose-400' : 'text-emerald-400'}">${p.finalDamage > 0 ? '-' + p.finalDamage + ' HP' : '0 HP (ปลอดภัย)'}</span></div>
    <div class="flex justify-between"><span class="text-slate-400">HP คงเหลือหลังปิดวัน:</span><span class="font-bold text-white tabular-nums">${Math.max(0, p.nextHp)} / ${state.maxHp}</span></div>
    <div class="flex justify-between"><span class="text-slate-400">Streak วันใหม่:</span><span class="font-bold text-orange-300 tabular-nums">${p.nextStreak} วัน ${p.usedShield ? '(🛡️ Shield)' : ''}</span></div>
    ${p.nextHp < 50 ? `<div class="text-[11px] text-rose-300 font-bold pt-1">⚠️ HP ต่ำกว่า 50 จะติดสถานะ Critical HP Lock</div>` : ''}
  `;
}

function confirmMorningCatchup() {
  if (!pendingCatchupTargetYMD) return;
  const gap = Math.max(1, diffDaysYMD(state.activeDate, pendingCatchupTargetYMD));
  const usePass = !!document.getElementById('catchup-use-pass-chk')?.checked;
  executeDayClose(pendingCatchupTargetYMD, gap, usePass);
  pendingCatchupTargetYMD = null;
  isCatchupOpen = false;
  closeSheet('catchup-modal');
  showToast(`🌅 ปิดยอดเรียบร้อย! เริ่มวันใหม่ ${formatThaiShortDate(state.activeDate)}`, 'success');
}

// ==================== DAY CLOSE ENGINE (SHARED BY MANUAL & MORNING CATCH-UP) ====================
function calcDayClosePreview() {
  const doneAll = state.tasks.filter(t => t.completed);
  const doneMain = state.tasks.filter(t => t.type === 'main' && t.completed).length;
  const doneSide = state.tasks.filter(t => t.type === 'side' && t.completed).length;
  const doneErr = state.tasks.filter(t => t.type === 'errand' && t.completed).length;

  const todayLedger = state.ledger.entries.filter(e => e.gameDate === state.activeDate);
  const ledgerDone = todayLedger.length > 0 || state.ledger.noSpendToday;
  const totalCompleted = doneAll.length + (ledgerDone ? 1 : 0);

  const mvdMet = doneMain >= 1 || totalCompleted >= 3;
  const perfectDay = doneMain >= 1 && doneSide >= 3 && doneErr >= 5;

  let rawDamage = 0;
  const dmgLines = [];
  if (!state.restMode) {
    const mM = state.tasks.filter(t => t.type === 'main' && !t.completed).length;
    const mS = state.tasks.filter(t => t.type === 'side' && !t.completed).length;
    const mH = state.tasks.filter(t => t.type === 'habit' && !t.completed).length;
    if (mM > 0) { rawDamage += mM * 25; dmgLines.push(`พลาด Main Quest (${mM}): -${mM * 25} HP`); }
    if (mS > 0) { rawDamage += mS * 10; dmgLines.push(`พลาด Side Quest (${mS}): -${mS * 10} HP`); }
    if (mH > 0) { rawDamage += mH * 10; dmgLines.push(`พลาด Habit (${mH}): -${mH * 10} HP`); }
    if (!ledgerDone) { rawDamage += 10; dmgLines.push('ลืมจดสมุดบัญชี: -10 HP'); }
  }

  let finalDamage = state.activeBuffs.ironSkin ? Math.round(rawDamage * 0.5) : rawDamage;
  if (typeof getEffectiveClassBonuses === 'function') {
    const red = getEffectiveClassBonuses().dmgReducePct || 0;
    if (red > 0 && finalDamage > 0) finalDamage = Math.round(finalDamage * (1 - red / 100));
  }
  let nextHp = state.hp - finalDamage;
  if (perfectDay && !state.restMode) nextHp = Math.min(state.maxHp, nextHp + 10);

  let nextStreak = state.streak;
  let usedShield = false;
  if (!state.restMode) {
    if (mvdMet) nextStreak += 1;
    else if ((state.inventory.tickets.shield || 0) > 0 && state.streak > 0) usedShield = true;
    else nextStreak = 0;
  }

  return { totalCompleted, ledgerDone, mvdMet, perfectDay, rawDamage, finalDamage, dmgLines, nextHp, nextStreak, usedShield, willExhaust: nextHp <= 0 };
}

function executeDayClose(targetNextDateYMD, gapDays = 1, useAutoPassForSkipped = false) {
  const p = calcDayClosePreview();

  // 1. Seal activeDate ledger entries
  state.ledger.entries.forEach(e => { if (e.gameDate === state.activeDate) e.sealed = true; });
  if (p.ledgerDone) {
    const exp = Math.round(10 * getTotalExpMult(false));
    const g = Math.round(5 * (typeof getTotalGoldMult === 'function' ? getTotalGoldMult() : (state.activeBuffs.goldMult || 1)));
    state.gold += g;
    gainExp(exp);
    if (typeof grantCategoryStat === 'function') grantCategoryStat('finance', 1, false);
    addLog(`📖 ปิดยอดสมุดบัญชี ${formatThaiShortDate(state.activeDate)} (+${exp} EXP, +${g}G, +1 LUK)`, 'success');
  }

  if (p.perfectDay && !state.restMode) {
    state.lootBoxes.common += 1;
    addLog('🏆 Perfect Day! รับ 📦 กล่องไม้ x1 + 10 HP', 'gold');
  }

  if (p.usedShield) {
    state.inventory.tickets.shield -= 1;
    addLog('🛡️ Streak Shield ปกป้อง Streak ของคุณไว้!', 'gold');
  }

  if (p.willExhaust) {
    const lost = Math.floor(state.gold * 0.5);
    state.gold -= lost;
    state.hp = 50;
    state.streak = Math.floor(p.nextStreak / 2);
    addLog(`🚑 EXHAUSTED! ค่ารักษา -${lost}G ฟื้นที่ 50 HP`, 'danger');
  } else {
    state.hp = Math.min(state.maxHp, p.nextHp);
    state.streak = p.nextStreak;
  }

  // Record Daily History Snapshot before advancing date
  if (typeof recordDaySnapshot === 'function') recordDaySnapshot(p);

  // Handle multi-day skipped days if gapDays > 1
  if (gapDays > 1 && state.restMode !== 'vacation') {
    const skipped = gapDays - 1;
    if (useAutoPassForSkipped && state.tavernPassesFree > 0) {
      const used = Math.min(skipped, state.tavernPassesFree);
      state.tavernPassesFree -= used;
      addLog(`🎟️ ใช้ Tavern Pass อัตโนมัติ ${used} ใบ ป้องกันวันที่หายไป`, 'gold');
    } else if (!useAutoPassForSkipped) {
      addLog(`⏳ ข้ามมาทั้งหมด ${skipped} วันโดยไม่ได้เข้าแอป`, 'info');
    }
  }

  // Advance Date & Reset Daily State
  const wasFixed = state.restMode === 'fixed';
  const keepVac = state.restMode === 'vacation';
  state.activeDate = targetNextDateYMD;
  state.dayCount += gapDays;
  state.focusMinutesToday = 0;
  state.wellRestedBuff = wasFixed;
  state.restMode = keepVac ? 'vacation' : null;
  state.restHealUsedToday = false;
  state.earlyBird = false;
  state.sideComboAwarded = false;
  state.ledger.noSpendToday = false;
  state.activeBuffs = { expMult: 1.0, goldMult: 1.0, ironSkin: false, hourglass: false };

  // Language weekly countdown
  if (!keepVac) {
    state.languages.daysUntilExam -= gapDays;
    if (state.languages.daysUntilExam <= 0) {
      if (!state.languages.examDoneThisWeek && Object.values(state.languages.tracks).some(t => t.active)) {
        state.hp = Math.max(0, state.hp - 15);
        addLog('📉 ครบกำหนดรอบสอบภาษาโดยไม่ได้เข้าสอบ (-15 HP)', 'danger');
      }
      state.languages.daysUntilExam = 7;
      state.languages.examDoneThisWeek = false;
    }
  }

  // Carry-over unfinished tasks
  const nextTasks = [];
  state.tasks.forEach(t => {
    if (t.type === 'habit') nextTasks.push({ ...t, completed: false, awardedExp: 0, awardedGold: 0 });
    else if (!t.completed) {
      const nc = (t.carryOver || 0) + 1;
      const cursed = t.cursed || (nc >= 3 && (t.type === 'main' || t.type === 'side'));
      nextTasks.push({ ...t, carryOver: nc, cursed, awardedExp: 0, awardedGold: 0 });
    }
  });
  state.tasks = nextTasks;

  saveState();
  render();
}

function openEndDaySheet() {
  const p = calcDayClosePreview();
  document.getElementById('end-day-title').textContent = `🌙 สรุปปิดยอด ${formatThaiShortDate(state.activeDate)}`;
  document.getElementById('end-day-body').innerHTML = `
    ${state.restMode ? `<div class="p-2.5 rounded-xl bg-teal-950/50 border border-teal-500/40 text-teal-200">🛡️ Safe Zone (${state.restMode}) ทำงานอยู่ — ไม่เสีย HP</div>` : ''}
    <div class="p-3 rounded-xl bg-obsidian/80 border border-slate-800 space-y-1.5">
      <div class="flex justify-between"><span class="text-slate-400">สมุดบัญชีวันนี้:</span><span class="font-bold ${p.ledgerDone ? 'text-emerald-400' : 'text-rose-400'}">${p.ledgerDone ? '✅ ปิดยอด (+10 EXP, +5G)' : '❌ ยังไม่จด (-10 HP)'}</span></div>
      <div class="flex justify-between"><span class="text-slate-400">Streak พรุ่งนี้:</span><span class="font-bold text-orange-300">${p.nextStreak} วัน</span></div>
      ${p.perfectDay && !state.restMode ? `<div class="text-amber-300 font-bold">🏆 Perfect Day! รับ 📦 กล่องไม้ +10 HP</div>` : ''}
    </div>
    ${p.finalDamage > 0 ? `
      <div class="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-1">
        <div class="font-bold text-rose-300 flex justify-between"><span>⚔️ ดาเมจ HP:</span><span>-${p.finalDamage} HP</span></div>
        <ul class="list-disc list-inside text-[11px] text-rose-200/85">${p.dmgLines.map(l => `<li>${l}</li>`).join('')}</ul>
      </div>
    ` : `<div class="p-2.5 rounded-xl bg-emerald-950/35 border border-emerald-500/35 text-emerald-300 font-semibold">💚 ไม่มีดาเมจ HP ในวันนี้!</div>`}
  `;
  document.getElementById('end-day-sheet').classList.remove('hidden');
}

function confirmManualEndDay() {
  const nextYMD = addDaysYMD(state.activeDate, 1);
  executeDayClose(nextYMD, 1, false);
  closeSheet('end-day-sheet');
  showToast(`🌅 ขึ้นวันใหม่ ${formatThaiShortDate(state.activeDate)} แล้ว!`, 'info');
}
