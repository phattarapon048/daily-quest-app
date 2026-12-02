// ==================== ACTIVITY MEMORY & TEMPLATES ====================
function ensureActivityMemory() {
  if (!Array.isArray(state.activityMemory)) state.activityMemory = [];
}

function seedActivityMemoryFromTasks() {
  ensureActivityMemory();
  if (state.activityMemory.length > 0) return;
  (state.tasks || []).forEach(t => {
    if (!t.title) return;
    state.activityMemory.push({
      id: 'am-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      title: t.title.trim(),
      type: t.type,
      usedCount: 1,
      completedCount: t.completed ? 1 : 0,
      lastUsedDate: state.activeDate,
      pinned: t.type === 'habit'
    });
  });
}

function recordActivityMemory(title, type, completedDelta = 0, category = null) {
  ensureActivityMemory();
  const clean = String(title || '').trim();
  if (!clean) return;
  const key = clean.toLowerCase();
  const resolvedCat = category || (typeof detectQuestCategory === 'function' ? (detectQuestCategory(clean).category || 'general') : 'general');
  let item = state.activityMemory.find(x => x.type === type && x.title.toLowerCase() === key);
  if (!item) {
    item = {
      id: 'am-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      title: clean,
      type,
      category: resolvedCat,
      usedCount: 0,
      completedCount: 0,
      lastUsedDate: state.activeDate,
      pinned: false
    };
    state.activityMemory.unshift(item);
  }
  item.title = clean;
  if (resolvedCat) item.category = resolvedCat;
  if (completedDelta > 0) {
    item.completedCount = (item.completedCount || 0) + completedDelta;
    if ((item.usedCount || 0) === 0) item.usedCount = 1;
  } else {
    item.usedCount = (item.usedCount || 0) + 1;
  }
  item.lastUsedDate = state.activeDate;

  // Keep memory lean (max 80 entries, never prune pinned first)
  if (state.activityMemory.length > 80) {
    const pinned = state.activityMemory.filter(x => x.pinned);
    const others = state.activityMemory
      .filter(x => !x.pinned)
      .sort((a, b) => (b.completedCount + b.usedCount) - (a.completedCount + a.usedCount) || String(b.lastUsedDate).localeCompare(String(a.lastUsedDate)))
      .slice(0, Math.max(20, 80 - pinned.length));
    state.activityMemory = [...pinned, ...others];
  }
}

function getSortedActivityMemory(type = null, query = '') {
  ensureActivityMemory();
  const q = String(query || '').trim().toLowerCase();
  return state.activityMemory
    .filter(x => (!type || x.type === type) && (!q || x.title.toLowerCase().includes(q)))
    .sort((a, b) => {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      const scoreB = (b.completedCount || 0) * 2 + (b.usedCount || 0);
      const scoreA = (a.completedCount || 0) * 2 + (a.usedCount || 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return String(b.lastUsedDate || '').localeCompare(String(a.lastUsedDate || ''));
    });
}

function renderQuestMemorySuggestions() {
  const wrap = document.getElementById('qe-memory-wrap');
  const listEl = document.getElementById('qe-memory-list');
  const countEl = document.getElementById('qe-memory-count');
  if (!wrap || !listEl) return;

  const query = document.getElementById('qe-input')?.value || '';
  const type = questEditorCtx?.type || 'main';
  const items = getSortedActivityMemory(type, query);
  const activeTitles = new Set(state.tasks.filter(t => t.type === type).map(t => t.title.trim().toLowerCase()));

  if (countEl) countEl.textContent = `${items.length} รายการ`;

  if (!items.length) {
    listEl.innerHTML = `<div class="text-[10px] text-slate-500 text-center py-2">${query ? 'ไม่พบกิจกรรมที่ตรงกับคำค้นหา' : 'ยังไม่มีประวัติในหมวดนี้ — เมื่อเพิ่มหรือทำเควสต์ระบบจะจำไว้ให้อัตโนมัติ'}</div>`;
    return;
  }

  listEl.innerHTML = items.slice(0, 12).map(item => {
    const alreadyOnBoard = activeTitles.has(item.title.trim().toLowerCase());
    return `
      <div class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl bg-obsidian/90 border ${item.pinned ? 'border-amber-400/50' : 'border-slate-700/80'}">
        <button type="button" onclick="pickActivityMemory('${item.id}', false)" class="flex-1 text-left min-w-0 group">
          <div class="text-[11px] font-semibold text-slate-100 group-hover:text-amber-200 truncate">${item.pinned ? '⭐ ' : ''}${escapeHtml(item.title)}</div>
          <div class="text-[9px] text-slate-400 tabular-nums">เคยใช้ ${item.usedCount || 0} ครั้ง • สำเร็จ ${item.completedCount || 0} ครั้ง${alreadyOnBoard ? ' • <span class="text-emerald-400">อยู่บนกระดานแล้ว</span>' : ''}</div>
        </button>
        <div class="flex items-center gap-1 shrink-0">
          ${questEditorCtx.mode === 'add' && !alreadyOnBoard
            ? `<button type="button" onclick="pickActivityMemory('${item.id}', true)" class="rpg-btn rpg-btn-emerald !px-2 !py-1 text-[9px]" title="เพิ่มลงกระดานทันที">+ เพิ่ม</button>`
            : ''}
          <button type="button" onclick="togglePinActivityMemory('${item.id}')" class="px-1.5 py-1 rounded-lg text-[10px] ${item.pinned ? 'bg-amber-500/25 text-amber-300' : 'bg-slate-800 text-slate-400'}" title="ปักหมุดเป็นรายการประจำ">⭐</button>
          <button type="button" onclick="deleteActivityMemory('${item.id}')" class="px-1.5 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-300 text-[10px]" title="ลบออกจากความจำ">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

function pickActivityMemory(id, quickAdd = false) {
  ensureActivityMemory();
  const item = state.activityMemory.find(x => x.id === id);
  if (!item) return;
  playSfx('click');
  const input = document.getElementById('qe-input');
  if (input) input.value = item.title;
  if (item.category && typeof selectQuestCategory === 'function') {
    qeSelectedCategory = item.category;
    qeCategoryManuallyPicked = false;
    qeAllowMismatchOnce = false;
  }
  if (quickAdd && questEditorCtx.mode === 'add') {
    saveQuestEditor({ preventDefault() {} });
  } else {
    if (typeof updateQuestHelperUI === 'function') updateQuestHelperUI();
    renderQuestMemorySuggestions();
    input?.focus();
  }
}

function togglePinActivityMemory(id) {
  ensureActivityMemory();
  const item = state.activityMemory.find(x => x.id === id);
  if (!item) return;
  item.pinned = !item.pinned;
  playSfx('click');
  saveState();
  renderQuestMemorySuggestions();
}

function deleteActivityMemory(id) {
  ensureActivityMemory();
  state.activityMemory = state.activityMemory.filter(x => x.id !== id);
  playSfx('click');
  saveState();
  renderQuestMemorySuggestions();
}
