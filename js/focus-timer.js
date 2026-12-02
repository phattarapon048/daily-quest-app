// ==================== FOCUS TIMER / POMODORO ENGINE ====================
const FOCUS_PRESETS = [
  { minutes: 15, label: '15 นาที', sub: 'สั้น', exp: 15, gold: 5, isBreak: false },
  { minutes: 25, label: '25 นาที', sub: 'Pomodoro', exp: 25, gold: 10, isBreak: false },
  { minutes: 45, label: '45 นาที', sub: 'Deep Work', exp: 45, gold: 20, isBreak: false },
  { minutes: 5, label: 'พัก 5 นาที', sub: 'Break', exp: 0, gold: 0, isBreak: true }
];

let focusTimer = {
  presetMinutes: 25,
  isBreak: false,
  totalSec: 25 * 60,
  remainingSec: 25 * 60,
  running: false,
  endAt: null,
  taskId: '',
  intervalId: null,
  completedJustNow: false
};

function formatTimerClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function getActiveFocusPreset() {
  return FOCUS_PRESETS.find(p => p.minutes === focusTimer.presetMinutes && p.isBreak === focusTimer.isBreak) || FOCUS_PRESETS[1];
}

function openFocusTimerSheet(taskId = null) {
  playSfx('click');
  if (taskId) {
    focusTimer.taskId = taskId;
  } else if (focusTimer.taskId && !state.tasks.some(t => t.id === focusTimer.taskId && !t.completed)) {
    focusTimer.taskId = '';
  }
  focusTimer.completedJustNow = false;
  document.getElementById('focus-timer-sheet')?.classList.remove('hidden');
  renderFocusTimerUI();
}

function setFocusPreset(minutes, isBreak = false) {
  if (focusTimer.running) {
    showToast('กรุณากดหยุดเวลาก่อนเปลี่ยนโหมด', 'info');
    return;
  }
  playSfx('click');
  focusTimer.presetMinutes = minutes;
  focusTimer.isBreak = !!isBreak;
  focusTimer.totalSec = minutes * 60;
  focusTimer.remainingSec = minutes * 60;
  focusTimer.endAt = null;
  focusTimer.completedJustNow = false;
  renderFocusTimerUI();
}

function selectFocusTask() {
  const sel = document.getElementById('focus-task-select');
  if (sel) focusTimer.taskId = sel.value;
  renderFocusTimerUI();
}

function toggleFocusTimer() {
  playSfx('click');
  if (focusTimer.running) {
    // Pause
    syncFocusTimerTick();
    focusTimer.running = false;
    focusTimer.endAt = null;
    if (focusTimer.intervalId) {
      clearInterval(focusTimer.intervalId);
      focusTimer.intervalId = null;
    }
  } else {
    // Start or Resume
    if (focusTimer.remainingSec <= 0) {
      focusTimer.remainingSec = focusTimer.totalSec;
    }
    focusTimer.completedJustNow = false;
    focusTimer.running = true;
    focusTimer.endAt = Date.now() + focusTimer.remainingSec * 1000;
    if (focusTimer.intervalId) clearInterval(focusTimer.intervalId);
    focusTimer.intervalId = setInterval(syncFocusTimerTick, 500);
  }
  renderFocusTimerUI();
}

function resetFocusTimer() {
  playSfx('click');
  if (focusTimer.intervalId) {
    clearInterval(focusTimer.intervalId);
    focusTimer.intervalId = null;
  }
  focusTimer.running = false;
  focusTimer.endAt = null;
  focusTimer.remainingSec = focusTimer.totalSec;
  focusTimer.completedJustNow = false;
  renderFocusTimerUI();
}

function syncFocusTimerTick() {
  if (!focusTimer.running || !focusTimer.endAt) return;
  const diffSec = Math.ceil((focusTimer.endAt - Date.now()) / 1000);
  if (diffSec <= 0) {
    focusTimer.remainingSec = 0;
    focusTimer.running = false;
    focusTimer.endAt = null;
    if (focusTimer.intervalId) {
      clearInterval(focusTimer.intervalId);
      focusTimer.intervalId = null;
    }
    completeFocusSession();
  } else {
    focusTimer.remainingSec = diffSec;
    renderFocusTimerUI();
  }
}

function completeFocusSession() {
  const preset = getActiveFocusPreset();
  focusTimer.completedJustNow = true;

  if (preset.isBreak) {
    playSfx('complete');
    showToast('☕ หมดเวลาพักแล้ว! พร้อมลุยเควสต์ต่อ', 'info');
  } else {
    const earnedExp = Math.round(preset.exp * getTotalExpMult(false));
    const earnedGold = Math.round(preset.gold * (state.activeBuffs.goldMult || 1));
    state.focusMinutesToday = (state.focusMinutesToday || 0) + preset.minutes;
    state.totalFocusMinutes = (state.totalFocusMinutes || 0) + preset.minutes;
    state.gold += earnedGold;
    gainExp(earnedExp);
    const linked = state.tasks.find(t => t.id === focusTimer.taskId);
    if (linked) linked.focusVerified = true;
    const label = linked ? ` (${linked.title})` : '';
    addLog(`⏱️ โฟกัสครบ ${preset.minutes} นาที${label} (+${earnedExp} EXP, +${earnedGold}G)`, 'level');
    playSfx('levelup');
    spawnFloatingText(`⏱️ +${earnedExp} EXP  +${earnedGold} G`, 'text-emerald-300 text-base');
    showToast(`🎉 โฟกัสครบ ${preset.minutes} นาที! +${earnedExp} EXP | +${earnedGold}G`, 'gold');
    saveState();
    render();
  }

  // Re-open focus sheet so user can see completion & optionally tick off task
  document.getElementById('focus-timer-sheet')?.classList.remove('hidden');
  renderFocusTimerUI();
}

function completeLinkedFocusTask() {
  if (!focusTimer.taskId) return;
  const task = state.tasks.find(t => t.id === focusTimer.taskId);
  if (task && !task.completed) {
    toggleTask(task.id);
  }
  focusTimer.completedJustNow = false;
  closeSheet('focus-timer-sheet');
}

function renderFocusTimerUI() {
  const clockEl = document.getElementById('focus-clock-text');
  const ringEl = document.getElementById('focus-ring-progress');
  const btnToggle = document.getElementById('btn-focus-toggle');
  const rewardHint = document.getElementById('focus-reward-hint');
  const todayMinEl = document.getElementById('focus-today-min');
  const taskSel = document.getElementById('focus-task-select');
  const presetBox = document.getElementById('focus-presets-grid');
  const doneBox = document.getElementById('focus-done-box');
  const miniPill = document.getElementById('focus-mini-pill');
  const miniText = document.getElementById('focus-mini-text');

  const preset = getActiveFocusPreset();
  const clockStr = formatTimerClock(focusTimer.remainingSec);

  if (clockEl) clockEl.textContent = clockStr;
  if (todayMinEl) todayMinEl.textContent = `วันนี้โฟกัสแล้ว ${state.focusMinutesToday || 0} นาที`;

  if (ringEl) {
    const circumference = 2 * Math.PI * 58; // r=58
    const progress = focusTimer.totalSec > 0 ? Math.max(0, Math.min(1, focusTimer.remainingSec / focusTimer.totalSec)) : 1;
    ringEl.style.strokeDasharray = `${circumference}`;
    ringEl.style.strokeDashoffset = `${circumference * (1 - progress)}`;
    ringEl.setAttribute('stroke', focusTimer.isBreak ? '#38bdf8' : (focusTimer.running ? '#34d399' : '#facc15'));
  }

  if (rewardHint) {
    rewardHint.textContent = preset.isBreak
      ? '☕ โหมดพักสายตา — ครบเวลาแล้วจะส่งเสียงแจ้งเตือน'
      : `🎁 จับเวลาครบรับ +${preset.exp} EXP และ +${preset.gold} Gold (คูณบัฟได้)`;
  }

  if (btnToggle) {
    if (focusTimer.running) {
      btnToggle.textContent = '⏸️ พักชั่วคราว';
      btnToggle.className = 'rpg-btn rpg-btn-wood flex-1 touch-target text-xs';
    } else {
      btnToggle.textContent = focusTimer.remainingSec < focusTimer.totalSec && focusTimer.remainingSec > 0 ? '▶️ ทำต่อ' : '▶️ เริ่มจับเวลา';
      btnToggle.className = 'rpg-btn rpg-btn-emerald flex-1 touch-target text-xs';
    }
  }

  if (presetBox) {
    presetBox.innerHTML = FOCUS_PRESETS.map(p => {
      const active = p.minutes === focusTimer.presetMinutes && p.isBreak === focusTimer.isBreak;
      return `
        <button type="button" onclick="setFocusPreset(${p.minutes}, ${p.isBreak})" class="rounded-xl py-2 px-1.5 text-center border transition ${active ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-extrabold' : 'bg-obsidian/80 border-slate-700 text-slate-300 font-semibold'}">
          <div class="text-[11px]">${p.label}</div>
          <div class="text-[9px] opacity-75">${p.sub}</div>
        </button>
      `;
    }).join('');
  }

  if (taskSel) {
    const incomplete = state.tasks.filter(t => !t.completed);
    taskSel.innerHTML = `<option value="">— โฟกัสอิสระ (ไม่ผูกเควสต์) —</option>` +
      incomplete.map(t => `<option value="${t.id}" ${t.id === focusTimer.taskId ? 'selected' : ''}>[${t.type.toUpperCase()}] ${escapeHtml(t.title)}</option>`).join('');
  }

  if (doneBox) {
    if (focusTimer.completedJustNow) {
      const linked = state.tasks.find(t => t.id === focusTimer.taskId && !t.completed);
      doneBox.classList.remove('hidden');
      doneBox.innerHTML = `
        <div class="text-xs font-extrabold text-emerald-200">${preset.isBreak ? '☕ หมดเวลาพักแล้ว!' : `🎉 โฟกัสครบ ${preset.minutes} นาทีสำเร็จ!`}</div>
        ${linked ? `
          <div class="text-[11px] text-slate-300 mt-1">เควสต์: ${escapeHtml(linked.title)}</div>
          <button type="button" onclick="completeLinkedFocusTask()" class="rpg-btn rpg-btn-gold w-full touch-target text-xs mt-2">✅ ติ๊กทำเควสต์นี้เสร็จเลย!</button>
        ` : ''}
      `;
    } else {
      doneBox.classList.add('hidden');
    }
  }

  // Floating Mini-Timer Pill when running & sheet is closed
  const sheetHidden = document.getElementById('focus-timer-sheet')?.classList.contains('hidden');
  if (miniPill && miniText) {
    const showMini = focusTimer.running && sheetHidden;
    miniPill.classList.toggle('hidden', !showMini);
    if (showMini) {
      miniText.textContent = `${focusTimer.isBreak ? '☕' : '⏱️'} ${clockStr}`;
    }
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) syncFocusTimerTick();
});
