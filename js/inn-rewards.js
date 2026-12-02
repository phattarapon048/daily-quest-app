// ==================== REWARDS & THE INN ====================
function buyReward(id) {
  if (state.hp < 50 && !state.activeBuffs.hourglass) { playSfx('error'); showToast('ตลาดถูกผนึก! ฟื้น HP ≥ 50 ก่อน', 'danger'); return; }
  const r = state.rewards.find(x => x.id === id);
  if (!r || state.gold < r.cost) { playSfx('error'); showToast(`Gold ไม่พอ (${r?.cost || 0}G)`, 'danger'); return; }
  state.gold -= r.cost;
  playSfx('coin');
  spawnFloatingText(`🎁 -${r.cost} G`, 'text-amber-300 text-base');
  addLog(`🎁 แลกรางวัล "${r.name}" (-${r.cost}G)`, 'gold');
  showToast(`🎁 แลก "${r.name}" สำเร็จ!`, 'gold');
  saveState();
  render();
}

function addCustomReward(e) {
  e.preventDefault();
  const name = document.getElementById('new-reward-name').value.trim();
  const cost = parseInt(document.getElementById('new-reward-cost').value, 10);
  if (!name || isNaN(cost) || cost <= 0) return;
  state.rewards.push({ id: 'r-' + Date.now(), name, cost, icon: '⭐' });
  document.getElementById('new-reward-name').value = '';
  document.getElementById('new-reward-cost').value = '';
  saveState();
  render();
}

function deleteReward(id) { state.rewards = state.rewards.filter(x => x.id !== id); saveState(); render(); }

function changeFixedWeekday() {
  const val = parseInt(document.getElementById('inn-weekday-select').value, 10);
  if (state.lastWeekdayChangeDate) {
    const diff = diffDaysYMD(state.lastWeekdayChangeDate, state.activeDate);
    if (diff < 14) {
      showToast(`ติด Cooldown 14 วัน (เปลี่ยนได้อีกใน ${14 - diff} วัน)`, 'danger');
      document.getElementById('inn-weekday-select').value = state.fixedWeekday;
      return;
    }
  }
  state.fixedWeekday = val;
  state.lastWeekdayChangeDate = state.activeDate;
  showToast('ตั้งวันพักประจำสัปดาห์ใหม่เรียบร้อย', 'success');
  saveState();
  render();
}

function toggleFixedRestDay() {
  if (state.restMode === 'fixed') { state.restMode = null; showToast('ปิด Fixed Rest Day แล้ว', 'info'); }
  else {
    state.restMode = 'fixed';
    if (state.hp > 80 && !state.restHealUsedToday) { state.hp = Math.min(state.maxHp, state.hp + 10); state.restHealUsedToday = true; }
    addLog('☕ เข้าพัก Fixed Rest Day (แช่แข็ง Streak, พรุ่งนี้รับ Well-Rested +15% EXP)', 'success');
    showToast('เปิด Fixed Rest Day แล้ว!', 'success');
  }
  saveState();
  render();
}

function activateTavernPass() {
  if (state.restMode === 'tavern') return;
  if (state.tavernPassesFree > 0) { state.tavernPassesFree -= 1; state.restMode = 'tavern'; showToast('เปิดใช้ Tavern Pass ฟรีแล้ว!', 'gold'); }
  else if (state.gold >= 40) { state.gold -= 40; state.restMode = 'tavern'; showToast('จ่าย 40G เปิดใช้ Tavern Pass!', 'gold'); }
  else { showToast('ใบฟรีหมดแล้วและ Gold ไม่พอ (40G)', 'danger'); return; }
  addLog('🎟️ เปิดใช้ Tavern Pass ป้องกันดาเมจสิ้นวัน', 'gold');
  saveState();
  render();
}

function toggleVacationMode() {
  if (state.restMode === 'vacation') { state.restMode = null; showToast('ปิด Vacation Mode แล้ว', 'info'); }
  else {
    if (state.hp < 50) { showToast('ห้ามเปิด Vacation Mode ขณะเลือดวิกฤต (<50 HP)', 'danger'); return; }
    state.restMode = 'vacation';
    addLog('🗺️ เปิด Vacation Mode หยุดเวลาทั้งระบบ', 'info');
    showToast('เปิด Vacation Mode แล้ว!', 'info');
  }
  saveState();
  render();
}
