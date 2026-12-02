// ==================== STATS, HEATMAP & ANALYTICS ====================
let statsChartMetric = 'tasks'; // 'tasks' | 'focus' | 'expense'
let statsChartDays = 7; // 7 | 14
let statsSelectedYMD = null;

function buildTodaySnapshot(preview = null) {
  const p = preview || calcDayClosePreview();
  const tasks = state.tasks || [];
  const doneCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const mainTasks = tasks.filter(t => t.type === 'main');
  const mainDone = mainTasks.length > 0 && mainTasks.every(t => t.completed);
  const todayEntries = (state.ledger?.entries || []).filter(e => e.gameDate === state.activeDate);
  const expense = todayEntries.reduce((sum, e) => sum + (Number(e.expense) || 0), 0);
  const income = todayEntries.reduce((sum, e) => sum + (Number(e.income) || 0), 0);

  return {
    date: state.activeDate,
    doneCount,
    totalCount,
    mainDone,
    mvdMet: !!p.mvdMet,
    perfectDay: !!p.perfectDay && !state.restMode,
    restMode: state.restMode || null,
    focusMinutes: state.focusMinutesToday || 0,
    expense,
    income,
    hpEnd: state.hp,
    streak: state.streak || 0
  };
}

function recordDaySnapshot(preview) {
  if (!state.dailyHistory || typeof state.dailyHistory !== 'object') state.dailyHistory = {};
  const snap = buildTodaySnapshot(preview);
  snap.hpEnd = preview.willExhaust ? 50 : Math.min(state.maxHp, preview.nextHp);
  snap.streak = preview.willExhaust ? Math.floor(preview.nextStreak / 2) : preview.nextStreak;
  state.dailyHistory[state.activeDate] = snap;
  state.bestStreak = Math.max(state.bestStreak || 0, state.streak || 0, snap.streak || 0);
}

function getMergedHistoryMap() {
  const map = { ...(state.dailyHistory || {}) };
  map[state.activeDate] = buildTodaySnapshot();
  return map;
}

function openStatsSheet() {
  playSfx('click');
  statsSelectedYMD = state.activeDate;
  document.getElementById('stats-sheet')?.classList.remove('hidden');
  renderStatsSheet();
}

function setStatsChartMetric(metric) {
  playSfx('click');
  statsChartMetric = metric;
  renderStatsSheet();
}

function setStatsChartRange(days) {
  playSfx('click');
  statsChartDays = days;
  renderStatsSheet();
}

function selectHeatmapDay(ymd) {
  playSfx('click');
  statsSelectedYMD = ymd;
  renderStatsSheet();
}

function formatFocusDuration(mins) {
  const m = Math.max(0, Math.round(mins || 0));
  if (m < 60) return `${m} น.`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r > 0 ? `${h} ชม. ${r} น.` : `${h} ชม.`;
}

function renderStatsSheet() {
  const historyMap = getMergedHistoryMap();
  const entries = Object.values(historyMap);
  const bestStreak = Math.max(state.bestStreak || 0, state.streak || 0);
  const perfectDays = entries.filter(d => d.perfectDay).length;
  const totalFocus = Math.max(state.totalFocusMinutes || 0, entries.reduce((s, d) => s + (d.focusMinutes || 0), 0));
  const totalDone = entries.reduce((s, d) => s + (d.doneCount || 0), 0);
  const totalTasks = entries.reduce((s, d) => s + (d.totalCount || 0), 0);
  const avgRate = totalTasks > 0 ? Math.round((totalDone / totalTasks) * 100) : 0;

  // 1. KPI Cards
  const kpiEl = document.getElementById('stats-kpi-grid');
  if (kpiEl) {
    kpiEl.innerHTML = `
      <div class="p-2.5 rounded-xl bg-obsidian/85 border border-orange-500/30">
        <div class="text-[10px] text-slate-400">🔥 Best Streak</div>
        <div class="text-base font-extrabold text-orange-300 tabular-nums mt-0.5">${bestStreak} วัน</div>
      </div>
      <div class="p-2.5 rounded-xl bg-obsidian/85 border border-amber-500/30">
        <div class="text-[10px] text-slate-400">🏆 Perfect Days</div>
        <div class="text-base font-extrabold text-amber-300 tabular-nums mt-0.5">${perfectDays} วัน</div>
      </div>
      <div class="p-2.5 rounded-xl bg-obsidian/85 border border-emerald-500/30">
        <div class="text-[10px] text-slate-400">⏱️ โฟกัสสะสม</div>
        <div class="text-base font-extrabold text-emerald-300 tabular-nums mt-0.5">${formatFocusDuration(totalFocus)}</div>
      </div>
      <div class="p-2.5 rounded-xl bg-obsidian/85 border border-purple-500/30">
        <div class="text-[10px] text-slate-400">✅ อัตราทำเควสต์สำเร็จ</div>
        <div class="text-base font-extrabold text-purple-300 tabular-nums mt-0.5">${avgRate}% <span class="text-[10px] font-normal text-slate-400">(${totalDone} งาน)</span></div>
      </div>
    `;
  }

  // 2. 35-Day Heatmap (5 weeks ending on activeDate)
  const heatmapEl = document.getElementById('stats-heatmap-grid');
  if (heatmapEl) {
    const days35 = [];
    for (let i = 34; i >= 0; i--) {
      days35.push(addDaysYMD(state.activeDate, -i));
    }
    heatmapEl.innerHTML = days35.map(ymd => {
      const d = historyMap[ymd];
      const isSelected = ymd === statsSelectedYMD;
      const isToday = ymd === state.activeDate;
      let cellColor = 'bg-slate-800/75 border-slate-700/60 text-slate-500';
      if (d) {
        if (d.perfectDay) cellColor = 'bg-amber-400 border-amber-200 text-obsidian shadow-[0_0_8px_rgba(250,204,21,0.55)]';
        else if (d.restMode) cellColor = 'bg-teal-600/80 border-teal-400/70 text-teal-100';
        else if (d.mvdMet) cellColor = 'bg-emerald-500/85 border-emerald-300/70 text-emerald-950';
        else if ((d.doneCount || 0) > 0 || (d.focusMinutes || 0) > 0) cellColor = 'bg-sky-600/70 border-sky-400/60 text-sky-100';
        else cellColor = 'bg-rose-950/75 border-rose-500/40 text-rose-300';
      }
      const dayNum = parseYMD(ymd).getDate();
      return `
        <button type="button" onclick="selectHeatmapDay('${ymd}')" class="aspect-square rounded-lg border text-[10px] font-extrabold tabular-nums flex items-center justify-center transition ${cellColor} ${isSelected ? 'ring-2 ring-white scale-105' : ''} ${isToday ? 'underline' : ''}" title="${formatThaiShortDate(ymd)}">
          ${dayNum}
        </button>
      `;
    }).join('');
  }

  // 3. Selected Day Detail Box
  const detailEl = document.getElementById('stats-day-detail');
  if (detailEl) {
    const ymd = statsSelectedYMD || state.activeDate;
    const d = historyMap[ymd];
    const isToday = ymd === state.activeDate;
    if (!d) {
      detailEl.innerHTML = `<div class="text-[11px] text-slate-400">📅 <strong class="text-slate-200">${formatThaiShortDate(ymd)}</strong> — ยังไม่มีประวัติบันทึกในวันนี้</div>`;
    } else {
      const badge = d.perfectDay
        ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-200 text-[9px] font-bold">🏆 Perfect Day</span>'
        : d.restMode
          ? `<span class="px-1.5 py-0.5 rounded bg-teal-500/25 text-teal-200 text-[9px] font-bold">🏕️ พักผ่อน (${d.restMode})</span>`
          : d.mvdMet
            ? '<span class="px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-200 text-[9px] font-bold">✅ ผ่าน MVD</span>'
            : '<span class="px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 text-[9px] font-bold">กำลังดำเนินการ</span>';
      detailEl.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold text-amber-200">📅 ${formatThaiShortDate(ymd)}${isToday ? ' (วันนี้)' : ''}</span>
          ${badge}
        </div>
        <div class="grid grid-cols-3 gap-1.5 mt-2 text-[10px] tabular-nums">
          <div class="p-1.5 rounded-lg bg-guild/90 text-center"><div class="text-slate-400">เควสต์</div><div class="font-extrabold text-white">${d.doneCount}/${d.totalCount}</div></div>
          <div class="p-1.5 rounded-lg bg-guild/90 text-center"><div class="text-slate-400">โฟกัส</div><div class="font-extrabold text-emerald-300">${d.focusMinutes || 0} น.</div></div>
          <div class="p-1.5 rounded-lg bg-guild/90 text-center"><div class="text-slate-400">รายจ่าย</div><div class="font-extrabold text-rose-300">${Math.round(d.expense || 0).toLocaleString('th-TH')}฿</div></div>
        </div>
      `;
    }
  }

  // 4. Metric & Range Buttons
  ['tasks', 'focus', 'expense'].forEach(m => {
    const b = document.getElementById(`stats-m-${m}`);
    if (!b) return;
    b.className = m === statsChartMetric
      ? 'px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500/25 text-amber-200 border border-amber-400/50'
      : 'px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700';
  });
  [7, 14].forEach(r => {
    const b = document.getElementById(`stats-r-${r}`);
    if (!b) return;
    b.className = r === statsChartDays
      ? 'px-2 py-1 rounded-lg text-[10px] font-bold bg-purple-500/25 text-purple-200 border border-purple-400/50'
      : 'px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700';
  });

  // 5. Bar Chart (7 or 14 days)
  const chartEl = document.getElementById('stats-bar-chart');
  if (chartEl) {
    const series = [];
    for (let i = statsChartDays - 1; i >= 0; i--) {
      const ymd = addDaysYMD(state.activeDate, -i);
      const d = historyMap[ymd];
      let val = 0;
      if (d) {
        if (statsChartMetric === 'tasks') val = d.doneCount || 0;
        else if (statsChartMetric === 'focus') val = d.focusMinutes || 0;
        else val = Math.round(d.expense || 0);
      }
      series.push({ ymd, label: `${parseYMD(ymd).getDate()}/${parseYMD(ymd).getMonth() + 1}`, val });
    }
    const maxVal = Math.max(1, ...series.map(s => s.val));
    const barGrad = statsChartMetric === 'tasks'
      ? 'from-amber-500 to-yellow-300'
      : statsChartMetric === 'focus'
        ? 'from-emerald-600 to-teal-300'
        : 'from-rose-600 to-amber-400';

    chartEl.innerHTML = series.map(s => {
      const h = Math.max(4, Math.round((s.val / maxVal) * 100));
      return `
        <div class="flex-1 flex flex-col items-center justify-end gap-1 h-full min-w-0">
          <span class="text-[8px] text-slate-300 font-bold tabular-nums truncate">${s.val > 0 ? s.val : ''}</span>
          <div class="w-full max-w-[26px] rounded-t-md bg-gradient-to-t ${barGrad} transition-all" style="height:${s.val > 0 ? h : 3}%"></div>
          <span class="text-[8px] text-slate-400 tabular-nums">${s.label}</span>
        </div>
      `;
    }).join('');
  }

  // 6. Top 5 Frequent Activities
  const topEl = document.getElementById('stats-top-activities');
  if (topEl) {
    const topItems = typeof getSortedActivityMemory === 'function' ? getSortedActivityMemory(null, '').slice(0, 5) : [];
    const typeEmoji = { main: '⚔️', side: '🛡️', errand: '🪙', habit: '🌿' };
    topEl.innerHTML = topItems.length
      ? topItems.map((item, idx) => `
          <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-obsidian/80 border border-slate-800 text-[11px]">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-amber-300 font-extrabold tabular-nums w-4">#${idx + 1}</span>
              <span class="shrink-0">${typeEmoji[item.type] || '📌'}</span>
              <span class="text-slate-200 font-semibold truncate">${escapeHtml(item.title)}</span>
            </div>
            <span class="text-[10px] font-bold text-emerald-300 tabular-nums shrink-0">สำเร็จ ${item.completedCount || 0}</span>
          </div>
        `).join('')
      : `<div class="text-[11px] text-slate-500 text-center py-3">ยังไม่มีประวัติกิจกรรม — เมื่อทำเควสต์สำเร็จจะปรากฏที่นี่</div>`;
  }
}
