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
  playSfx('click');
  currentInvSub = sub;
  document.getElementById('inv-panel-bag').classList.toggle('hidden', sub !== 'bag');
  document.getElementById('inv-panel-avatar').classList.toggle('hidden', sub !== 'avatar');
  document.getElementById('inv-seg-bag').className = sub === 'bag' ? 'rpg-btn rpg-btn-gold touch-target text-xs' : 'touch-target rounded-lg text-xs font-bold transition text-slate-400';
  document.getElementById('inv-seg-avatar').className = sub === 'avatar' ? 'rpg-btn rpg-btn-gold touch-target text-xs' : 'touch-target rounded-lg text-xs font-bold transition text-slate-400';
  renderInventory();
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
  if (typeof renderQuestMemorySuggestions === 'function') renderQuestMemorySuggestions();
  setTimeout(() => document.getElementById('qe-input').focus(), 100);
}

function saveQuestEditor(e) {
  e.preventDefault();
  const title = document.getElementById('qe-input').value.trim();
  if (!title) return;
  if (questEditorCtx.mode === 'edit') {
    const t = state.tasks.find(x => x.id === questEditorCtx.id);
    if (t) t.title = title;
  } else {
    state.tasks.push({ id: 't-' + Date.now(), type: questEditorCtx.type, title, completed: false, carryOver: 0, cursed: false, awardedExp: 0, awardedGold: 0 });
  }
  if (typeof recordActivityMemory === 'function') recordActivityMemory(title, questEditorCtx.type, 0);
  closeSheet('quest-editor-sheet');
  saveState();
  render();
}

function toggleTask(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  const baseMap = { main: { exp: 100, gold: 50 }, side: { exp: 40, gold: 20 }, errand: { exp: 15, gold: 5 }, habit: { exp: 10, gold: 5 } };
  const base = baseMap[task.type];

  if (!task.completed) {
    const baseExp = task.cursed ? base.exp * 2 : base.exp;
    const earnedExp = Math.round(baseExp * getTotalExpMult(task.type === 'main'));
    const earnedGold = Math.round(base.gold * (state.activeBuffs.goldMult || 1));
    task.completed = true;
    task.awardedExp = earnedExp;
    task.awardedGold = earnedGold;
    state.gold += earnedGold;
    playSfx('complete');
    spawnFloatingText(`+${earnedExp} EXP  +${earnedGold} G`, 'text-amber-300 text-base');
    gainExp(earnedExp);
    if (typeof recordActivityMemory === 'function') recordActivityMemory(task.title, task.type, 1);
    addLog(`✅ สำเร็จ "${task.title}" (+${earnedExp} EXP, +${earnedGold}G)`, 'success');
    showToast(`+${earnedExp} EXP | +${earnedGold}G`, 'gold');

    const doneSides = state.tasks.filter(t => t.type === 'side' && t.completed).length;
    if (doneSides >= 3 && !state.sideComboAwarded) {
      state.sideComboAwarded = true;
      gainExp(30);
      addLog('✨ คอมโบ Side Quest ครบ 3/3! (+30 EXP)', 'level');
      showToast('✨ คอมโบ 3/3! +30 EXP', 'level');
    }
  } else {
    playSfx('click');
    task.completed = false;
    state.gold = Math.max(0, state.gold - (task.awardedGold || base.gold));
    state.exp = Math.max(0, state.exp - (task.awardedExp || base.exp));
    task.awardedExp = 0;
    task.awardedGold = 0;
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
