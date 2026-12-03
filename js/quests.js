// ==================== NAVIGATION ====================
function switchMainTab(tab) {
  playSfx('click');
  currentMainTab = tab;
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  document.getElementById(`tab-${tab}`)?.classList.remove('hidden');

  document.querySelectorAll('.bnav-btn').forEach(b => {
    b.className = 'bnav-btn stone-slot touch-target rounded-xl py-1 flex flex-col items-center justify-center gap-0.5 transition text-slate-400 hover:text-amber-200 relative';
  });
  const active = document.getElementById(`bnav-${tab}`);
  if (active) active.className = 'bnav-btn stone-slot-active touch-target rounded-xl py-1 flex flex-col items-center justify-center gap-0.5 transition text-amber-200 relative';
  render();
}

function switchAlchemySubTab(sub) {
  playSfx('click');
  currentAlchemySub = sub;
  document.getElementById('alch-panel-cauldron').classList.toggle('hidden', sub !== 'cauldron');
  document.getElementById('alch-panel-shop').classList.toggle('hidden', sub !== 'shop');
  document.getElementById('alch-seg-cauldron').className = sub === 'cauldron' ? 'rpg-btn rpg-btn-emerald touch-target text-xs' : 'touch-target rounded-lg text-xs font-bold transition text-slate-400';
  document.getElementById('alch-seg-shop').className = sub === 'shop' ? 'rpg-btn rpg-btn-emerald touch-target text-xs' : 'touch-target rounded-lg text-xs font-bold transition text-slate-400';
  renderAlchemy();
}

function switchInvSubTab(sub) {
  // Legacy helper kept for compatibility — avatar now has its own main tab
  if (sub === 'avatar') switchMainTab('avatar');
  else switchMainTab('inventory');
}

let currentTownSub = 'rewards';
function switchTownSubTab(sub) {
  playSfx('click');
  currentTownSub = sub;
  document.getElementById('town-panel-rewards')?.classList.toggle('hidden', sub !== 'rewards');
  document.getElementById('town-panel-inn')?.classList.toggle('hidden', sub !== 'inn');
  const btnR = document.getElementById('town-seg-rewards');
  const btnI = document.getElementById('town-seg-inn');
  if (btnR) btnR.className = sub === 'rewards' ? 'rpg-btn rpg-btn-gold touch-target text-xs' : 'touch-target rounded-lg text-xs font-bold transition text-slate-400';
  if (btnI) btnI.className = sub === 'inn' ? 'rpg-btn rpg-btn-emerald touch-target text-xs' : 'touch-target rounded-lg text-xs font-bold transition text-slate-400';
  renderRewards();
  renderInn();
}

// ==================== QUEST ACTIONS ====================
function openQuestEditor(type, editId = null) {
  const quotas = { main: 1, side: 3, errand: 5, habit: 10 };
  if (!editId && state.tasks.filter(t => t.type === type).length >= quotas[type]) {
    showToast(`เต็มโควตา 1-3-5 แล้ว (สูงสุด ${quotas[type]} งาน)`, 'danger');
    return;
  }
  questEditorCtx = { mode: editId ? 'edit' : 'add', type, id: editId };
  const labels = { main: 'Main Quest', side: 'Side Quest', errand: 'Small Errand', habit: 'Daily Habit' };
  document.getElementById('qe-title').textContent = editId ? `แก้ไข ${labels[type]}` : `เพิ่ม ${labels[type]}`;
  const existing = editId ? state.tasks.find(t => t.id === editId) : null;
  document.getElementById('qe-input').value = existing ? existing.title : '';
  document.getElementById('quest-editor-sheet').classList.remove('hidden');
  if (typeof resetQuestEditorHelperState === 'function') resetQuestEditorHelperState(existing);
  if (typeof renderQuestMemorySuggestions === 'function') renderQuestMemorySuggestions();
  setTimeout(() => document.getElementById('qe-input').focus(), 100);
}

function saveQuestEditor(e) {
  e.preventDefault();
  const title = document.getElementById('qe-input').value.trim();
  if (!title) return;
  const cat = typeof qeSelectedCategory !== 'undefined' ? qeSelectedCategory : 'general';

  if (typeof validateQuestInput === 'function') {
    const check = validateQuestInput(title, cat);
    if (check.level === 'error') {
      showToast(check.msg, 'danger');
      if (typeof updateQuestHelperUI === 'function') updateQuestHelperUI();
      return;
    }
    if (check.level === 'mismatch' && !qeAllowMismatchOnce) {
      showToast('⚠️ หมวดหมู่ไม่ตรงกับชื่อเควสต์ กรุณาเปลี่ยนหมวดหรือกดยืนยันก่อน', 'danger');
      if (typeof updateQuestHelperUI === 'function') updateQuestHelperUI();
      return;
    }
  }

  if (questEditorCtx.mode === 'edit') {
    const t = state.tasks.find(x => x.id === questEditorCtx.id);
    if (t) {
      t.title = title;
      t.category = cat;
    }
  } else {
    state.tasks.push({
      id: 't-' + Date.now(),
      type: questEditorCtx.type,
      category: cat,
      title,
      completed: false,
      carryOver: 0,
      cursed: false,
      awardedExp: 0,
      awardedGold: 0,
      awardedStat: 0,
      createdAt: Date.now()
    });
  }
  if (typeof recordActivityMemory === 'function') recordActivityMemory(title, questEditorCtx.type, 0, cat);
  closeSheet('quest-editor-sheet');
  saveState();
  render();
}

let pendingVerifyTaskId = null;
let pendingVerifyPhotoData = null;

function openQuestVerifySheet(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || task.completed) return;
  pendingVerifyTaskId = taskId;
  pendingVerifyPhotoData = null;
  playSfx('click');

  const titleEl = document.getElementById('qv-task-title');
  const noteEl = document.getElementById('qv-note-input');
  const photoPreview = document.getElementById('qv-photo-preview');
  const photoInput = document.getElementById('qv-photo-input');
  const focusBadge = document.getElementById('qv-focus-badge');

  if (titleEl) titleEl.textContent = task.title;
  if (noteEl) noteEl.value = '';
  if (photoInput) photoInput.value = '';
  if (photoPreview) {
    photoPreview.src = '';
    photoPreview.classList.add('hidden');
  }
  if (focusBadge) {
    const hasFocus = !!task.focusVerified;
    focusBadge.classList.toggle('hidden', !hasFocus);
  }
  document.getElementById('quest-verify-sheet')?.classList.remove('hidden');
  setTimeout(() => noteEl?.focus(), 100);
}

function handleVerifyPhotoUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      // Compress thumbnail to keep localStorage tiny
      const maxDim = 320;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      pendingVerifyPhotoData = canvas.toDataURL('image/jpeg', 0.6);
      const preview = document.getElementById('qv-photo-preview');
      if (preview) {
        preview.src = pendingVerifyPhotoData;
        preview.classList.remove('hidden');
      }
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function submitQuestVerify(e) {
  e.preventDefault();
  if (!pendingVerifyTaskId) return;
  const note = (document.getElementById('qv-note-input')?.value || '').trim();
  if (note.length < 8) {
    showToast('กรุณาพิมพ์สรุปผลอย่างน้อย 8 ตัวอักษรเพื่อยืนยันความสำเร็จ', 'danger');
    return;
  }
  const taskId = pendingVerifyTaskId;
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  const hasBonus = !!task.focusVerified || !!pendingVerifyPhotoData;
  task.proofNote = note;
  task.proofPhoto = pendingVerifyPhotoData || null;
  task.verifiedPlus = hasBonus;
  pendingVerifyTaskId = null;
  pendingVerifyPhotoData = null;
  closeSheet('quest-verify-sheet');
  completeTaskCore(taskId, hasBonus);
}

function toggleTask(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;

  if (!task.completed) {
    if (task.type === 'main') {
      openQuestVerifySheet(taskId);
      return;
    }
    if (task.createdAt && (Date.now() - task.createdAt) < 45000) {
      showToast('⏳ เพิ่งสร้างเควสต์เมื่อกี้ — แน่ใจนะว่าทำเสร็จจริงแล้ว!', 'info');
    }
    completeTaskCore(taskId, false);
  } else {
    const baseMap = { main: { exp: 100, gold: 50 }, side: { exp: 40, gold: 20 }, errand: { exp: 15, gold: 5 }, habit: { exp: 10, gold: 5 } };
    const base = baseMap[task.type];
    playSfx('click');
    task.completed = false;
    state.gold = Math.max(0, state.gold - (task.awardedGold || base.gold));
    state.exp = Math.max(0, state.exp - (task.awardedExp || base.exp));
    if (task.awardedStat && task.category && typeof grantCategoryStat === 'function') {
      grantCategoryStat(task.category, -task.awardedStat, true);
    }
    task.awardedExp = 0;
    task.awardedGold = 0;
    task.awardedStat = 0;
    saveState();
    render();
  }
}

function completeTaskCore(taskId, verifiedBonus = false) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || task.completed) return;
  const baseMap = { main: { exp: 100, gold: 50 }, side: { exp: 40, gold: 20 }, errand: { exp: 15, gold: 5 }, habit: { exp: 10, gold: 5 } };
  const base = baseMap[task.type];

  const cat = task.category || (typeof detectQuestCategory === 'function' ? (detectQuestCategory(task.title).category || 'general') : 'general');
  task.category = cat;
  const isUnknownCat = cat === 'general';
  const unknownMult = isUnknownCat ? 0.5 : 1.0;

  const baseExp = task.cursed ? base.exp * 2 : base.exp;
  const verifyMult = verifiedBonus ? 1.1 : 1.0;
  const earnedExp = Math.round(baseExp * getTotalExpMult(task.type === 'main') * verifyMult * unknownMult);
  const goldMult = typeof getTotalGoldMult === 'function' ? getTotalGoldMult() : (state.activeBuffs.goldMult || 1);
  const earnedGold = Math.round(base.gold * goldMult * unknownMult);

  task.completed = true;
  task.awardedExp = earnedExp;
  task.awardedGold = earnedGold;
  state.gold += earnedGold;

  // Grant Category Stat (0 if unknown category)
  const statAmt = !isUnknownCat && typeof QUEST_STAT_GAIN !== 'undefined' ? (QUEST_STAT_GAIN[task.type] || 1) : 0;
  let statToast = isUnknownCat ? ' (หมวดไม่ทราบ 50%)' : '';
  if (statAmt > 0 && typeof grantCategoryStat === 'function') {
    const res = grantCategoryStat(cat, statAmt, false);
    if (res) {
      task.awardedStat = statAmt;
      statToast = ` | +${statAmt} ${res.meta.code}`;
    }
  }

  playSfx('complete');
  spawnFloatingText(`+${earnedExp} EXP  +${earnedGold} G${statToast ? ' ' + statToast.replace(' | ', '') : ''}`, 'text-amber-300 text-base');
  gainExp(earnedExp);
  if (typeof recordActivityMemory === 'function') recordActivityMemory(task.title, task.type, 1, cat);
  const proofSuffix = task.proofNote ? ` — "${task.proofNote}"` : '';
  addLog(`✅ สำเร็จ "${task.title}" (+${earnedExp} EXP, +${earnedGold}G${statToast})${proofSuffix}`, 'success');
  showToast(`+${earnedExp} EXP | +${earnedGold}G${statToast}${verifiedBonus ? ' 🏅' : ''}`, 'gold');

  const doneSides = state.tasks.filter(t => t.type === 'side' && t.completed).length;
  if (doneSides >= 3 && !state.sideComboAwarded) {
    state.sideComboAwarded = true;
    gainExp(30);
    addLog('✨ คอมโบ Side Quest ครบ 3/3! (+30 EXP)', 'level');
    showToast('✨ คอมโบ 3/3! +30 EXP', 'level');
  }

  saveState();
  render();
}

function toggleEarlyBird() {
  state.earlyBird = document.getElementById('early-bird-chk').checked;
  saveState();
  render();
}

function cancelQuest(taskId, useFree = false) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || task.completed) return;
  if (useFree) {
    const key = task.type === 'main' ? 'main' : 'side';
    if ((state.inventory.tickets[key] || 0) <= 0) return;
    state.inventory.tickets[key] -= 1;
    state.tasks = state.tasks.filter(t => t.id !== taskId);
    addLog(`📜 ใช้ใบยกเลิกฟรี ตัด "${task.title}" (0G, ไม่เสีย HP)`, 'gold');
    showToast('ใช้ใบยกเลิกฟรีสำเร็จ!', 'gold');
  } else {
    const cost = task.cursed ? 50 : (task.type === 'main' ? 35 : 15);
    if (state.gold < cost) { showToast(`Gold ไม่พอ! ต้องใช้ ${cost}G`, 'danger'); return; }
    state.gold -= cost;
    state.tasks = state.tasks.filter(t => t.id !== taskId);
    addLog(`💸 จ่าย ${cost}G ยกเลิก "${task.title}" (ไม่เสีย HP)`, 'gold');
    showToast(`จ่าย ${cost}G ตัดเควสต์ออกแล้ว`, 'gold');
  }
  saveState();
  render();
}

function toggleCursed(taskId) {
  const t = state.tasks.find(x => x.id === taskId);
  if (!t || t.completed) return;
  t.cursed = !t.cursed;
  t.carryOver = t.cursed ? 3 : 0;
  saveState();
  render();
}

function deleteTaskFree(taskId) {
  state.tasks = state.tasks.filter(t => t.id !== taskId);
  saveState();
  render();
}
