// ==================== STATS, MONTHLY CALENDAR & MONTHLY SUMMARY ====================
let statsChartMetric = 'tasks'; // 'tasks' | 'focus' | 'expense'
let statsChartDays = 7; // 7 | 14
let statsSelectedYMD = null;
let statsCalYear = null;
let statsCalMonth = null; // 0-indexed (0..11)

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

function buildTodaySnapshot(preview = null) {
  const p = preview || calcDayClosePreview();
  const tasks = state.tasks || [];
  const doneTasks = tasks.filter(t => t.completed);
  const doneCount = doneTasks.length;
  const totalCount = tasks.length;
  const mainTasks = tasks.filter(t => t.type === 'main');
  const mainDone = mainTasks.length > 0 && mainTasks.every(t => t.completed);
  const mainProofs = mainTasks.filter(t => t.completed && t.proofNote).map(t => ({
    title: t.title,
    note: t.proofNote,
    verifiedPlus: !!t.verifiedPlus
  }));

  const categoryCounts = {};
  doneTasks.forEach(t => {
    const cat = t.category || 'general';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const todayEntries = (state.ledger?.entries || []).filter(e => e.gameDate === state.activeDate);
  const expense = todayEntries.reduce((sum, e) => sum + (Number(e.expense) || 0), 0);
  const income = todayEntries.reduce((sum, e) => sum + (Number(e.income) || 0), 0);

  return {
    date: state.activeDate,
    doneCount,
    totalCount,
    mainDone,
    mainProofs,
    categoryCounts,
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
  const dt = parseYMD(state.activeDate);
  statsCalYear = dt.getFullYear();
  statsCalMonth = dt.getMonth();
  document.getElementById('stats-sheet')?.classList.remove('hidden');
  renderStatsSheet();
}

function changeStatsCalMonth(delta) {
  playSfx('click');
  if (statsCalYear === null || statsCalMonth === null) {
    const dt = parseYMD(state.activeDate);
    statsCalYear = dt.getFullYear();
    statsCalMonth = dt.getMonth();
  }
  const d = new Date(statsCalYear, statsCalMonth + delta, 1, 12, 0, 0);
  statsCalYear = d.getFullYear();
  statsCalMonth = d.getMonth();
  renderStatsSheet();
}

function jumpStatsCalToday() {
  playSfx('click');
  const dt = parseYMD(state.activeDate);
  statsCalYear = dt.getFullYear();
  statsCalMonth = dt.getMonth();
  statsSelectedYMD = state.activeDate;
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

  if (statsCalYear === null || statsCalMonth === null) {
    const dt = parseYMD(state.activeDate);
    statsCalYear = dt.getFullYear();
    statsCalMonth = dt.getMonth();
  }

  // 1. All-Time KPI Cards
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

  // 2. Real Monthly Calendar
  const calTitleEl = document.getElementById('stats-cal-title');
  if (calTitleEl) {
    calTitleEl.textContent = `${THAI_MONTHS[statsCalMonth]} ${statsCalYear + 543}`;
  }

  const heatmapEl = document.getElementById('stats-heatmap-grid');
  const monthPrefix = `${statsCalYear}-${pad2(statsCalMonth + 1)}-`;
  if (heatmapEl) {
    const firstDayDow = new Date(statsCalYear, statsCalMonth, 1).getDay(); // 0=Sun..6=Sat
    const daysInMonth = new Date(statsCalYear, statsCalMonth + 1, 0).getDate();
    let cells = '';
    for (let b = 0; b < firstDayDow; b++) {
      cells += `<div class="aspect-square rounded-lg bg-transparent"></div>`;
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const ymd = `${monthPrefix}${pad2(day)}`;
      const d = historyMap[ymd];
      const isSelected = ymd === statsSelectedYMD;
      const isToday = ymd === state.activeDate;
      let cellColor = 'bg-slate-800/70 border-slate-700/60 text-slate-400';
      if (d) {
        if (d.perfectDay) cellColor = 'bg-amber-400 border-amber-200 text-obsidian shadow-[0_0_8px_rgba(250,204,21,0.55)]';
        else if (d.restMode) cellColor = 'bg-teal-600/80 border-teal-400/70 text-teal-100';
        else if (d.mvdMet) cellColor = 'bg-emerald-500/85 border-emerald-300/70 text-emerald-950';
        else if ((d.doneCount || 0) > 0 || (d.focusMinutes || 0) > 0) cellColor = 'bg-sky-600/70 border-sky-400/60 text-sky-100';
        else cellColor = 'bg-rose-950/75 border-rose-500/40 text-rose-300';
      }
      cells += `
        <button type="button" onclick="selectHeatmapDay('${ymd}')" class="aspect-square rounded-lg border text-[10px] font-extrabold tabular-nums flex flex-col items-center justify-center transition ${cellColor} ${isSelected ? 'ring-2 ring-white scale-105' : ''} ${isToday ? 'underline' : ''}" title="${formatThaiShortDate(ymd)}">
          <span>${day}</span>
        </button>
      `;
    }
    heatmapEl.innerHTML = cells;
  }

  // 3. Selected Day Detail Box (including Main Quest proof notes!)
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
      const proofsHtml = (d.mainProofs && d.mainProofs.length)
        ? `<div class="mt-2 pt-2 border-t border-slate-800 space-y-1">${d.mainProofs.map(pf => `
            <div class="text-[10px] text-emerald-200/95 bg-emerald-950/35 border border-emerald-500/30 rounded-lg px-2 py-1">
              <span class="font-bold">${pf.verifiedPlus ? '🏅' : '📝'} บันทึก Main:</span> ${escapeHtml(pf.note)}
            </div>
          `).join('')}</div>`
        : '';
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
        ${proofsHtml}
      `;
    }
  }

  // 4. Monthly Summary Card (for statsCalYear / statsCalMonth)
  const monthlyEl = document.getElementById('stats-monthly-summary');
  if (monthlyEl) {
    const monthDays = Object.entries(historyMap)
      .filter(([ymd]) => ymd.startsWith(monthPrefix))
      .map(([, d]) => d);
    const mPerfect = monthDays.filter(d => d.perfectDay).length;
    const mMvd = monthDays.filter(d => d.mvdMet).length;
    const mRest = monthDays.filter(d => d.restMode).length;
    const mDone = monthDays.reduce((s, d) => s + (d.doneCount || 0), 0);
    const mFocus = monthDays.reduce((s, d) => s + (d.focusMinutes || 0), 0);

    // Sum ledger entries directly for this month for exact accuracy
    const mLedger = (state.ledger?.entries || []).filter(e => String(e.gameDate || '').startsWith(monthPrefix));
    const mInc = mLedger.reduce((s, e) => s + (Number(e.income) || 0), 0);
    const mExp = mLedger.reduce((s, e) => s + (Number(e.expense) || 0), 0);
    const mNet = mInc - mExp;

    // Aggregate 6 categories for this month
    const catTotals = {};
    monthDays.forEach(d => {
      Object.entries(d.categoryCounts || {}).forEach(([k, v]) => {
        catTotals[k] = (catTotals[k] || 0) + v;
      });
    });
    const catRows = Object.entries(catTotals)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1]);

    monthlyEl.innerHTML = `
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-bold text-amber-200">📋 สรุปรายเดือน: ${THAI_MONTHS[statsCalMonth]} ${statsCalYear + 543}</h4>
        <span class="text-[10px] text-slate-400 tabular-nums">บันทึก ${monthDays.length} วัน</span>
      </div>
      <div class="grid grid-cols-3 gap-1.5 text-[10px] tabular-nums">
        <div class="p-2 rounded-xl bg-guild/90 border border-slate-800 text-center">
          <div class="text-slate-400">ผ่าน MVD</div>
          <div class="text-sm font-extrabold text-emerald-300">${mMvd} วัน</div>
          <div class="text-[9px] text-amber-300">🏆 ${mPerfect} • 🏕️ ${mRest}</div>
        </div>
        <div class="p-2 rounded-xl bg-guild/90 border border-slate-800 text-center">
          <div class="text-slate-400">งานเสร็จ</div>
          <div class="text-sm font-extrabold text-white">${mDone} งาน</div>
          <div class="text-[9px] text-emerald-300">⏱️ ${formatFocusDuration(mFocus)}</div>
        </div>
        <div class="p-2 rounded-xl bg-guild/90 border border-slate-800 text-center">
          <div class="text-slate-400">การเงินสุทธิ</div>
          <div class="text-sm font-extrabold ${mNet >= 0 ? 'text-emerald-300' : 'text-rose-300'}">${mNet >= 0 ? '+' : ''}${Math.round(mNet).toLocaleString('th-TH')}฿</div>
          <div class="text-[9px] text-slate-400">จ่าย ${Math.round(mExp).toLocaleString('th-TH')}฿</div>
        </div>
      </div>
      ${catRows.length ? `
        <div class="pt-1.5 border-t border-slate-800 space-y-1">
          <div class="text-[10px] font-bold text-slate-300">สัดส่วนเควสต์ตามหมวดในเดือนนี้:</div>
          <div class="flex flex-wrap gap-1">
            ${catRows.map(([cid, cnt]) => {
              const cm = typeof getCategoryMeta === 'function' ? getCategoryMeta(cid) : { icon: '📌', name: cid, badgeClass: 'bg-slate-800 text-slate-200 border-slate-700' };
              return `<span class="px-2 py-0.5 rounded-full border text-[9px] font-bold ${cm.badgeClass}">${cm.icon} ${cm.name}: ${cnt}</span>`;
            }).join('')}
          </div>
        </div>
      ` : `<div class="text-[10px] text-slate-500 text-center pt-1">ยังไม่มีเควสต์ที่ทำสำเร็จในเดือนนี้</div>`}
    `;
  }

  // 5. Metric & Range Buttons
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

  // 6. Bar Chart (7 or 14 days)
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

  // 7. Top 5 Frequent Activities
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
