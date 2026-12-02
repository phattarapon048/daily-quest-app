// ==================== EMBEDDED LEDGER SHEET ====================
function openLedgerSheet() {
  document.getElementById('ledger-date-in').value = formatThaiShortDate(state.activeDate);
  document.getElementById('ledger-opening-input').value = state.ledger.openingBalance;
  document.getElementById('ledger-nospend-chk').checked = state.ledger.noSpendToday;
  document.getElementById('ledger-sheet').classList.remove('hidden');
  renderLedgerSheet();
}

function switchLedgerTab(t) {
  currentLedgerTab = t;
  document.getElementById('lpanel-statement').classList.toggle('hidden', t !== 'statement');
  document.getElementById('lpanel-dashboard').classList.toggle('hidden', t !== 'dashboard');
  document.getElementById('ltab-statement').className = t === 'statement' ? 'py-2.5 text-xs font-bold border-b-2 border-amber-400 text-amber-300' : 'py-2.5 text-xs font-bold border-b-2 border-transparent text-slate-400';
  document.getElementById('ltab-dashboard').className = t === 'dashboard' ? 'py-2.5 text-xs font-bold border-b-2 border-amber-400 text-amber-300' : 'py-2.5 text-xs font-bold border-b-2 border-transparent text-slate-400';
  renderLedgerSheet();
}

function saveOpeningBalance() {
  const v = parseFloat(document.getElementById('ledger-opening-input').value);
  if (isNaN(v)) return;
  state.ledger.openingBalance = v;
  saveState();
  renderLedgerSheet();
  render();
  showToast('บันทึกยอดยกมาแล้ว', 'success');
}

function toggleNoSpendToday() {
  state.ledger.noSpendToday = document.getElementById('ledger-nospend-chk').checked;
  saveState();
  render();
}

function addLedgerEntry(e) {
  e.preventDefault();
  const dateStr = document.getElementById('ledger-date-in').value.trim() || formatThaiShortDate(state.activeDate);
  const inc = parseFloat(document.getElementById('ledger-inc-in').value) || 0;
  const exp = parseFloat(document.getElementById('ledger-exp-in').value) || 0;
  const note = document.getElementById('ledger-note-in').value.trim();
  if (!note || (inc === 0 && exp === 0)) { showToast('กรุณากรอกรับ/จ่ายและรายละเอียด', 'danger'); return; }
  state.ledger.entries.push({ id: 'l-' + Date.now(), gameDate: state.activeDate, dateStr, income: inc, expense: exp, note, sealed: false });
  state.ledger.noSpendToday = false;
  document.getElementById('ledger-inc-in').value = '';
  document.getElementById('ledger-exp-in').value = '';
  document.getElementById('ledger-note-in').value = '';
  saveState();
  renderLedgerSheet();
  render();
}

function deleteLedgerEntry(id) {
  state.ledger.entries = state.ledger.entries.filter(x => x.id !== id);
  saveState();
  renderLedgerSheet();
  render();
}

function setLedgerRange(r) {
  ledgerRange = r;
  document.getElementById('lrange-week').className = r === 'week' ? 'px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700';
  document.getElementById('lrange-month').className = r === 'month' ? 'px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700';
  renderLedgerSheet();
}

function loadSampleLedgerData() {
  const base = state.activeDate;
  state.ledger.entries = [
    { id: 'ls-1', gameDate: addDaysYMD(base, -6), dateStr: formatThaiShortDate(addDaysYMD(base, -6)), income: 1500, expense: 0, note: 'โอนงบรายสัปดาห์', sealed: true },
    { id: 'ls-2', gameDate: addDaysYMD(base, -5), dateStr: formatThaiShortDate(addDaysYMD(base, -5)), income: 0, expense: 145, note: 'อาหาร + กาแฟ', sealed: true },
    { id: 'ls-3', gameDate: addDaysYMD(base, -4), dateStr: formatThaiShortDate(addDaysYMD(base, -4)), income: 0, expense: 210, note: 'เดินทาง + ข้าวเย็น', sealed: true },
    { id: 'ls-4', gameDate: addDaysYMD(base, -3), dateStr: formatThaiShortDate(addDaysYMD(base, -3)), income: 0, expense: 90, note: 'ข้าวเที่ยง', sealed: true },
    { id: 'ls-5', gameDate: addDaysYMD(base, -2), dateStr: formatThaiShortDate(addDaysYMD(base, -2)), income: 0, expense: 310, note: 'ซื้อหนังสือเรียนภาษา', sealed: true },
    { id: 'ls-6', gameDate: addDaysYMD(base, -1), dateStr: formatThaiShortDate(addDaysYMD(base, -1)), income: 500, expense: 175, note: 'งานเสริม & มื้อเย็น', sealed: true },
    { id: 'ls-7', gameDate: base, dateStr: formatThaiShortDate(base), income: 0, expense: 65, note: 'ข้าวเที่ยง + น้ำดื่ม', sealed: false }
  ];
  saveState();
  renderLedgerSheet();
  render();
  showToast('ใส่ข้อมูลตัวอย่าง 7 วันแล้ว', 'success');
}

function exportLedgerCSV() {
  let bal = state.ledger.openingBalance;
  const rows = [['ว/ด/ป', 'รับ (บาท)', 'จ่าย (บาท)', 'คงเหลือ (บาท)', 'รายละเอียด']];
  rows.push(['-', '-', '-', bal.toFixed(2), 'ยอดยกมาตั้งต้น']);
  state.ledger.entries.forEach(e => {
    bal += (e.income - e.expense);
    rows.push([e.dateStr, e.income > 0 ? e.income.toFixed(2) : '', e.expense > 0 ? e.expense.toFixed(2) : '', bal.toFixed(2), `"${String(e.note).replace(/"/g, '""')}"`]);
  });
  const csv = '\uFEFF' + rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'daily_ledger_statement.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('📥 ดาวน์โหลด daily_ledger_statement.csv แล้ว!', 'success');
}

function renderLedgerSheet() {
  const unlockPast = document.getElementById('ledger-unlock-past')?.checked;
  let run = state.ledger.openingBalance;
  let tIn = 0, tOut = 0;

  document.getElementById('ledger-tbody').innerHTML = state.ledger.entries.map(e => {
    run += (e.income - e.expense);
    if (e.gameDate === state.activeDate) { tIn += e.income; tOut += e.expense; }
    const canDel = !e.sealed || unlockPast;
    return `
      <tr>
        <td class="py-2 px-2 text-slate-300 whitespace-nowrap tabular-nums">${escapeHtml(e.dateStr)}</td>
        <td class="py-2 px-2 text-right text-emerald-400 tabular-nums">${e.income > 0 ? e.income.toFixed(0) : '-'}</td>
        <td class="py-2 px-2 text-right text-rose-400 tabular-nums">${e.expense > 0 ? e.expense.toFixed(0) : '-'}</td>
        <td class="py-2 px-2 text-right font-bold text-amber-200 tabular-nums">${run.toFixed(0)}</td>
        <td class="py-2 px-2 text-slate-200 flex items-center justify-between gap-1">
          <span class="truncate max-w-[100px]">${e.sealed ? '🔒 ' : ''}${escapeHtml(e.note)}</span>
          ${canDel ? `<button onclick="deleteLedgerEntry('${e.id}')" class="text-slate-500 hover:text-rose-400 px-1">✕</button>` : ''}
        </td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="5" class="py-5 text-center text-slate-500">ยังไม่มีรายการ</td></tr>`;

  document.getElementById('ledger-tfoot').innerHTML = `
    <tr>
      <td class="py-2 px-2">วันนี้</td>
      <td class="py-2 px-2 text-right text-emerald-300 tabular-nums">+${tIn.toFixed(0)}</td>
      <td class="py-2 px-2 text-right text-rose-300 tabular-nums">-${tOut.toFixed(0)}</td>
      <td class="py-2 px-2 text-right text-amber-300 tabular-nums">${run.toFixed(0)}</td>
      <td class="py-2 px-2 text-[10px]">จ่ายรวม ${tOut.toFixed(0)}฿</td>
    </tr>
  `;

  const totalIn = state.ledger.entries.reduce((s, e) => s + e.income, 0);
  const totalOut = state.ledger.entries.reduce((s, e) => s + e.expense, 0);
  const byDate = {};
  state.ledger.entries.forEach(e => { byDate[e.dateStr] = (byDate[e.dateStr] || 0) + e.expense; });
  const dCnt = Math.max(1, Object.keys(byDate).length);

  document.getElementById('ledger-kpi').innerHTML = `
    <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slate-800"><p class="text-[10px] text-slate-400">รับรวม</p><p class="text-sm font-bold text-emerald-400 tabular-nums">+${totalIn.toFixed(0)}฿</p></div>
    <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slate-800"><p class="text-[10px] text-slate-400">จ่ายรวม</p><p class="text-sm font-bold text-rose-400 tabular-nums">-${totalOut.toFixed(0)}฿</p></div>
    <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slate-800"><p class="text-[10px] text-slate-400">คงเหลือสุทธิ</p><p class="text-sm font-bold text-amber-300 tabular-nums">${run.toFixed(0)}฿</p></div>
    <div class="p-2.5 rounded-xl bg-obsidian/80 border border-slate-800"><p class="text-[10px] text-slate-400">เฉลี่ยจ่าย/วัน</p><p class="text-sm font-bold text-slate-200 tabular-nums">${(totalOut / dCnt).toFixed(0)}฿</p></div>
  `;

  const items = ledgerRange === 'week'
    ? Object.entries(byDate).slice(-7).map(([label, val]) => ({ label, val }))
    : [{ label: 'ส.1', val: totalOut * 0.35 }, { label: 'ส.2', val: totalOut * 0.25 }, { label: 'ส.3', val: totalOut * 0.22 }, { label: 'ส.4', val: totalOut * 0.18 }];
  const maxV = Math.max(100, ...items.map(i => i.val));
  document.getElementById('ledger-chart').innerHTML = items.length
    ? items.map(it => {
        const pct = Math.max(8, Math.round((it.val / maxV) * 100));
        return `<div class="flex flex-col items-center flex-1 h-full justify-end gap-1"><span class="text-[9px] text-amber-300 font-bold tabular-nums">${Math.round(it.val)}</span><div class="w-full max-w-[30px] bg-gradient-to-t from-amber-600 to-yellow-400 rounded-t-md" style="height:${pct}%"></div><span class="text-[9px] text-slate-400 truncate max-w-[42px]">${it.label}</span></div>`;
      }).join('')
    : `<div class="text-xs text-slate-500 m-auto">ยังไม่มีข้อมูล</div>`;
}
