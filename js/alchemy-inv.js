// ==================== ALCHEMY & APOTHECARY ====================
function addIngredientToCauldron(ingId) {
  if ((state.ingredients[ingId] || 0) <= 0) { showToast('วัตถุดิบนี้หมดแล้ว!', 'danger'); return; }
  const used = cauldronSlots.filter(x => x === ingId).length;
  if (used >= state.ingredients[ingId]) { showToast('จำนวนในถุงไม่พอใส่ซ้ำเพิ่ม', 'danger'); return; }
  const idx = cauldronSlots.indexOf(null);
  if (idx === -1) { showToast('หม้อเต็ม 3 ช่องแล้ว', 'info'); return; }
  cauldronSlots[idx] = ingId;
  renderAlchemy();
}

function removeCauldronSlot(idx) { cauldronSlots[idx] = null; renderAlchemy(); }
function clearCauldron() { cauldronSlots = [null, null, null]; document.getElementById('brew-result-box').classList.add('hidden'); renderAlchemy(); }

function brewPotion() {
  const chosen = cauldronSlots.filter(Boolean);
  if (chosen.length < 2) { showToast('ใส่วัตถุดิบอย่างน้อย 2 ชิ้น', 'danger'); return; }
  chosen.forEach(id => { state.ingredients[id] = Math.max(0, (state.ingredients[id] || 0) - 1); });

  const key = [...chosen].sort().join('+');
  const matched = RECIPES.find(r => [...r.ingredients].sort().join('+') === key);
  const resBox = document.getElementById('brew-result-box');

  if (matched) {
    addPotion(state, matched.id, 1);
    const isNew = !state.discoveredRecipes.includes(matched.id);
    if (isNew) {
      state.discoveredRecipes.push(matched.id);
      addLog(`📖 ปลดล็อกสูตรลับ: ${matched.icon} ${matched.name}!`, 'level');
      showToast(`📖 สูตรลับใหม่: ${matched.name}!`, 'level');
    } else {
      showToast(`⚗️ ปรุง ${matched.name} สำเร็จ!`, 'success');
    }
    const st = RARITY_STYLES[matched.rarity];
    resBox.className = `p-3 rounded-xl border text-xs text-left animate-burst ${st.bg} ${st.border} ${st.text}`;
    resBox.innerHTML = `<div class="font-bold">${matched.icon} ${matched.name} ${isNew ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-amber-400 text-obsidian text-[9px]">NEW</span>' : ''}</div><p class="mt-0.5 text-[11px] opacity-90">${matched.desc} (เก็บเข้าคลังแล้ว)</p>`;
  } else {
    addPotion(state, 'mysterious_brew', 1);
    resBox.className = 'p-3 rounded-xl border text-xs text-left animate-burst bg-slate-800/80 border-slate-600 text-slate-200';
    resBox.innerHTML = `<div class="font-bold">🫧 น้ำยาประหลาด</div><p class="text-[11px] text-slate-300 mt-0.5">ยังไม่ตรงสูตรลับ แต่ดื่มฟื้น +5 HP หรือขายได้ 5G ในคลัง</p>`;
    showToast('🫧 ได้น้ำยาประหลาดเก็บเข้าคลัง', 'info');
  }
  cauldronSlots = [null, null, null];
  saveState();
  render();
}

function quickBrew(recipeId) {
  const r = RECIPES.find(x => x.id === recipeId);
  if (!r) return;
  const need = {};
  r.ingredients.forEach(i => { need[i] = (need[i] || 0) + 1; });
  for (const [ing, cnt] of Object.entries(need)) {
    if ((state.ingredients[ing] || 0) < cnt) { showToast(`วัตถุดิบ ${INGREDIENTS[ing].name} ไม่พอ`, 'danger'); return; }
  }
  r.ingredients.forEach(i => { state.ingredients[i] -= 1; });
  addPotion(state, r.id, 1);
  showToast(`⚗️ ปรุง ${r.name} เก็บเข้าคลังแล้ว`, 'success');
  saveState();
  render();
}

function buyShopPotion(id, drinkNow) {
  const m = POTION_META[id];
  if (!m || state.gold < m.cost) { showToast(`Gold ไม่พอ! ต้องใช้ ${m?.cost || 0}G`, 'danger'); return; }
  if (drinkNow && state.hp >= state.maxHp) { showToast('HP เต็ม 100 แล้ว กดเก็บเข้าคลังแทนได้เลย', 'info'); return; }
  state.gold -= m.cost;
  if (drinkNow) {
    const wasLock = state.hp < 50;
    const old = state.hp;
    state.hp = id === 'shop_elixir' ? state.maxHp : Math.min(state.maxHp, state.hp + m.heal);
    addLog(`🧪 ดื่ม ${m.name} (-${m.cost}G, +${state.hp - old} HP)`, 'success');
    showToast(`+${state.hp - old} HP!`, 'success');
    if (wasLock && state.hp >= 50) showToast('🔓 ปลดล็อกตลาดรางวัลแล้ว!', 'level');
  } else {
    addPotion(state, id, 1);
    showToast(`เก็บ ${m.name} เข้าคลังแล้ว`, 'gold');
  }
  saveState();
  render();
}

function usePotion(id) {
  if ((state.inventory.potions[id] || 0) <= 0) return;
  const m = POTION_META[id];
  const wasLock = state.hp < 50;
  if (id === 'shop_small') state.hp = Math.min(state.maxHp, state.hp + 15);
  else if (id === 'shop_medium') state.hp = Math.min(state.maxHp, state.hp + 35);
  else if (id === 'shop_elixir' || id === 'phoenix_elixir') state.hp = state.maxHp;
  else if (id === 'heal_small') state.hp = Math.min(state.maxHp, state.hp + 20);
  else if (id === 'heal_med') state.hp = Math.min(state.maxHp, state.hp + 45);
  else if (id === 'mysterious_brew') state.hp = Math.min(state.maxHp, state.hp + 5);
  else if (id === 'exp_15') state.activeBuffs.expMult = Math.max(state.activeBuffs.expMult, 1.5);
  else if (id === 'exp_20') state.activeBuffs.expMult = 2.0;
  else if (id === 'gold_15') state.activeBuffs.goldMult = Math.max(state.activeBuffs.goldMult, 1.5);
  else if (id === 'iron_skin') state.activeBuffs.ironSkin = true;
  else if (id === 'hourglass') { state.activeBuffs.hourglass = true; state.earlyBird = true; }
  else if (id === 'star_omni') { state.activeBuffs.expMult = 2.0; state.activeBuffs.goldMult = 1.5; state.activeBuffs.ironSkin = true; }

  state.inventory.potions[id] -= 1;
  if (state.inventory.potions[id] <= 0) delete state.inventory.potions[id];
  playSfx('potion');
  spawnFloatingText(`${m.icon} ${m.name}!`, 'text-emerald-300 text-base');
  addLog(`✨ ดื่ม ${m.icon} ${m.name} (${m.desc})`, 'level');
  showToast(`✨ ดื่ม ${m.name} แล้ว!`, 'success');
  if (wasLock && state.hp >= 50) showToast('🔓 ปลดล็อกตลาดรางวัลแล้ว!', 'level');
  saveState();
  render();
}

function sellMysteriousBrew() {
  if ((state.inventory.potions.mysterious_brew || 0) <= 0) return;
  state.inventory.potions.mysterious_brew -= 1;
  if (state.inventory.potions.mysterious_brew <= 0) delete state.inventory.potions.mysterious_brew;
  state.gold += 5;
  showToast('ขายน้ำยาประหลาด +5G', 'gold');
  saveState();
  render();
}

// ==================== LOOT BOX & AVATAR ====================
function openLootBox(tier) {
  if ((state.lootBoxes[tier] || 0) <= 0) return;
  pendingLootTier = tier;
  document.getElementById('lb-title').textContent = LOOT_TIERS[tier].name;
  document.getElementById('lb-icon').textContent = LOOT_TIERS[tier].icon;
  document.getElementById('lb-closed').classList.remove('hidden');
  document.getElementById('lb-opened').classList.add('hidden');
  document.getElementById('lootbox-modal').classList.remove('hidden');
}

function pickRand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function revealLootBox() {
  if (!pendingLootTier || (state.lootBoxes[pendingLootTier] || 0) <= 0) return;
  const tier = pendingLootTier;
  state.lootBoxes[tier] -= 1;
  const res = [];
  const commonI = ['herb', 'water', 'glowshroom'];
  const rareI = ['mana_crystal', 'golden_honey', 'dragon_scale'];
  const legI = ['phoenix_feather', 'stardust'];

  function rollCosm(rarity) {
    const pool = [];
    Object.entries(COSMETICS).forEach(([slot, items]) => items.filter(i => i.rarity === rarity && !i.free).forEach(i => pool.push({ slot, item: i })));
    if (!pool.length) return null;
    const p = pickRand(pool);
    if (state.avatar.unlocked[p.slot].includes(p.item.id)) {
      const g = rarity === 'legendary' ? 120 : rarity === 'epic' ? 75 : 40;
      state.gold += g;
      return { icon: '🪙', title: `+${g}G`, sub: 'ของแต่งซ้ำ', rarity };
    }
    state.avatar.unlocked[p.slot].push(p.item.id);
    return { icon: '👑', title: p.item.name, sub: 'ของแต่งใหม่!', rarity };
  }

  if (tier === 'common') {
    const a = pickRand(commonI); state.ingredients[a] = (state.ingredients[a] || 0) + 2;
    res.push({ icon: INGREDIENTS[a].icon, title: `${INGREDIENTS[a].name} x2`, sub: 'วัตถุดิบ', rarity: 'common' });
    const b = pickRand(commonI); state.ingredients[b] = (state.ingredients[b] || 0) + 1;
    res.push({ icon: INGREDIENTS[b].icon, title: `${INGREDIENTS[b].name} x1`, sub: 'วัตถุดิบ', rarity: 'common' });
    const g = 15 + Math.floor(Math.random() * 16); state.gold += g;
    res.push({ icon: '🪙', title: `+${g}G`, sub: 'Gold', rarity: 'common' });
  } else if (tier === 'rare') {
    const a = pickRand(rareI); state.ingredients[a] = (state.ingredients[a] || 0) + 2;
    res.push({ icon: INGREDIENTS[a].icon, title: `${INGREDIENTS[a].name} x2`, sub: 'วัตถุดิบ Rare', rarity: 'rare' });
    const b = pickRand(commonI); state.ingredients[b] = (state.ingredients[b] || 0) + 2;
    res.push({ icon: INGREDIENTS[b].icon, title: `${INGREDIENTS[b].name} x2`, sub: 'วัตถุดิบ', rarity: 'common' });
    const c = Math.random() < 0.55 ? rollCosm('rare') : null;
    if (c) res.push(c); else { addPotion(state, 'exp_15', 1); res.push({ icon: '🔮', title: 'น้ำยาปัญญา', sub: 'EXP x1.5', rarity: 'rare' }); }
  } else if (tier === 'epic') {
    state.ingredients.moonflower = (state.ingredients.moonflower || 0) + 2;
    res.push({ icon: '🌙', title: 'ดอกไม้จันทรา x2', sub: 'Epic', rarity: 'epic' });
    const c = rollCosm('epic'); if (c) res.push(c);
    addPotion(state, 'exp_20', 1); res.push({ icon: '🌌', title: 'น้ำยาปราชญ์', sub: 'EXP x2.0', rarity: 'epic' });
  } else {
    const a = pickRand(legI); state.ingredients[a] = (state.ingredients[a] || 0) + 2;
    res.push({ icon: INGREDIENTS[a].icon, title: `${INGREDIENTS[a].name} x2`, sub: 'Legendary', rarity: 'legendary' });
    const c = rollCosm('legendary'); if (c) res.push(c);
    state.inventory.tickets.main += 1; res.push({ icon: '📜', title: 'ใบยกเลิก Main', sub: 'ฟรี 1 ครั้ง', rarity: 'epic' });
  }

  document.getElementById('lb-closed').classList.add('hidden');
  document.getElementById('lb-opened').classList.remove('hidden');
  document.getElementById('lb-rewards').innerHTML = res.map(r => {
    const st = RARITY_STYLES[r.rarity];
    return `<div class="p-2.5 rounded-xl border ${st.bg} ${st.border} animate-burst flex flex-col items-center gap-1"><div class="text-2xl">${r.icon}</div><div class="text-[10px] font-bold ${st.text} leading-tight">${r.title}</div><div class="text-[9px] text-slate-400">${r.sub}</div></div>`;
  }).join('');
  addLog(`🎁 เปิด ${LOOT_TIERS[tier].name} ได้: ${res.map(x => x.title).join(', ')}`, 'gold');
  saveState();
  render();
}

function selectAvatarClass(cid) {
  ensureStatsAndClasses();
  if (cid === 'novice') {
    showToast('🧑 ชาวบ้านฝึกหัด คือจุดเริ่มต้น — เมื่อปลดล็อกอาชีพแล้วระบบจะเลื่อนขั้นให้อัตโนมัติ', 'info');
    return;
  }
  const lv = state.classLevels[cid] || 0;
  const rule = CLASS_RULES[cid];
  if (!rule) return;
  if (lv <= 0) {
    showToast(`🔒 ยังไม่ปลดล็อก ${rule.icon} ${rule.name} (เงื่อนไข: ${rule.reqText})`, 'danger');
    return;
  }
  const mainId = state.avatar.classId || 'novice';
  const mainLv = mainId === 'novice' ? 0 : (state.classLevels[mainId] || 0);
  if (cid === mainId) {
    showToast(`👑 ${rule.icon} ${rule.name} Lv.${lv} เป็นอาชีพหลักของคุณอยู่แล้ว`, 'info');
    return;
  }
  if (lv >= mainLv) {
    state.avatar.classId = cid;
    syncClassProgression(true);
    playSfx('click');
    saveState();
    render();
    showToast(`✨ สลับอาชีพหลักเป็น ${rule.icon} ${rule.name} Lv.${lv}!`, 'gold');
  } else {
    showToast(`⚔️ ปั้น ${rule.icon} ${rule.name} ให้เกิน Lv.${mainLv} เพื่อเลื่อนขึ้นเป็นอาชีพหลักแทนที่!`, 'info');
  }
}
function equipCosmetic(slot, id) {
  if (!state.avatar.unlocked[slot].includes(id)) { showToast('ยังไม่ปลดล็อก! เปิดกล่องสุ่มเพื่อหาเพิ่ม', 'danger'); return; }
  state.avatar.equipped[slot] = id;
  saveState();
  render();
}
