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

// ==================== RPG INVENTORY BAG & ITEM INSPECTOR ====================
const LOOT_BOX_INFO = {
  common: {
    rarity: 'common', sellPrice: 15,
    desc: 'กล่องไม้พื้นฐานจากกิลด์ ภายในบรรจุวัตถุดิบปรุงยาพื้นฐานและเหรียญทอง',
    contents: ['🌿/💧/🍄 วัตถุดิบ Common (รวม 3 ชิ้น)', '🪙 เหรียญทอง 15–30 G'],
    dropRates: [
      { label: '🌿/💧/🍄 วัตถุดิบ Common x2', rate: '100%', rarity: 'common' },
      { label: '🌿/💧/🍄 วัตถุดิบ Common x1', rate: '100%', rarity: 'common' },
      { label: '🪙 เหรียญทอง 15–30 G', rate: '100%', rarity: 'common' }
    ]
  },
  rare: {
    rarity: 'rare', sellPrice: 40,
    desc: 'กล่องเงินระดับหายาก มีโอกาสสูงที่จะได้ชุด/อุปกรณ์อวาตาร์ระดับ Rare หรือน้ำยาคูณ EXP',
    contents: ['💎/🍯/🐉 วัตถุดิบ Rare x2', '🌿/💧/🍄 วัตถุดิบ Common x2', '👑 อุปกรณ์อวาตาร์ Rare หรือ 🔮 น้ำยาปัญญา'],
    dropRates: [
      { label: '💎/🍯/🐉 วัตถุดิบ Rare x2', rate: '100%', rarity: 'rare' },
      { label: '🌿/💧/🍄 วัตถุดิบ Common x2', rate: '100%', rarity: 'common' },
      { label: '👑 ชุด/อุปกรณ์อวาตาร์ Rare (ซ้ำได้ +40G)', rate: '55%', rarity: 'rare' },
      { label: '🔮 น้ำยาปัญญา (EXP x1.5)', rate: '45%', rarity: 'rare' }
    ]
  },
  epic: {
    rarity: 'epic', sellPrice: 90,
    desc: 'กล่องทองล้ำค่า การันตีวัตถุดิบมายา ดอกไม้จันทรา ชุดอวาตาร์ระดับ Epic และน้ำยาปราชญ์ EXP x2',
    contents: ['🌙 ดอกไม้จันทรา x2', '👑 อุปกรณ์อวาตาร์ระดับ Epic (100%)', '🌌 น้ำยาปราชญ์ (EXP x2.0)'],
    dropRates: [
      { label: '🌙 ดอกไม้จันทรา (Epic) x2', rate: '100%', rarity: 'epic' },
      { label: '👑 ชุด/อุปกรณ์อวาตาร์ Epic (ซ้ำได้ +75G)', rate: '100%', rarity: 'epic' },
      { label: '🌌 น้ำยาปราชญ์ (EXP x2.0)', rate: '100%', rarity: 'epic' }
    ]
  },
  legendary: {
    rarity: 'legendary', sellPrice: 200,
    desc: 'กล่องสมบัติระดับตำนาน การันตีวัตถุดิบศักดิ์สิทธิ์ อุปกรณ์อวาตาร์ Legendary และใบยกเลิก Main ฟรี',
    contents: ['🪶 ขนนกฟีนิกซ์ หรือ ✨ เศษเสี้ยวดวงดาว x2', '👑 อุปกรณ์อวาตาร์ระดับ Legendary (100%)', '📜 ใบยกเลิก Main Quest ฟรี x1'],
    dropRates: [
      { label: '🪶 ขนนกฟีนิกซ์ x2', rate: '50%', rarity: 'legendary' },
      { label: '✨ เศษเสี้ยวดวงดาว x2', rate: '50%', rarity: 'legendary' },
      { label: '👑 ชุด/อุปกรณ์อวาตาร์ Legendary (ซ้ำได้ +120G)', rate: '100%', rarity: 'legendary' },
      { label: '📜 ใบยกเลิก Main Quest ฟรี x1', rate: '100%', rarity: 'epic' }
    ]
  }
};

const TICKET_META = {
  main: { name: 'ใบยกเลิก Main ฟรี', icon: '📜', rarity: 'epic', sellPrice: 35, desc: 'ใช้ยกเลิก Main Quest บนกระดานได้ฟรีโดยไม่เสีย Gold และไม่โดนหัก HP' },
  side: { name: 'ใบยกเลิก Side ฟรี', icon: '📄', rarity: 'rare', sellPrice: 15, desc: 'ใช้ยกเลิก Side Quest บนกระดานได้ฟรีโดยไม่เสีย Gold และไม่โดนหัก HP' },
  shield: { name: 'Streak Shield', icon: '🛡️', rarity: 'rare', sellPrice: 30, desc: 'ทำงานอัตโนมัติเมื่อปิดวันแล้วไม่ผ่าน MVD ช่วยปกป้องไม่ให้ Streak ขาด' },
  media: { name: 'ตั๋วดูสื่อฟรี', icon: '🎬', rarity: 'common', sellPrice: 20, desc: 'ตั๋วรางวัลพิเศษจาก Mastery Pass ใช้เป็นสิทธิ์พักผ่อนดูสื่อบันเทิงได้ 1 ครั้ง' }
};

let currentBagFilter = 'all';
let inspectedItem = null; // { kind, id }
let inspectShowRates = false;
let inspectConfirmAction = null; // null | 'open_box' | 'sell'

function getIngredientSellPrice(rarity) {
  return rarity === 'legendary' ? 45 : rarity === 'epic' ? 25 : rarity === 'rare' ? 12 : 5;
}

function getPotionSellPrice(id, meta) {
  if (id === 'mysterious_brew') return 5;
  if (meta.cost) return Math.max(5, Math.round(meta.cost * 0.5));
  return meta.rarity === 'legendary' ? 80 : meta.rarity === 'epic' ? 45 : meta.rarity === 'rare' ? 25 : 12;
}

function getBagItems(filter = 'all') {
  const items = [];
  if (filter === 'all' || filter === 'box') {
    Object.entries(LOOT_TIERS).forEach(([tier, info]) => {
      const qty = state.lootBoxes?.[tier] || 0;
      if (qty > 0) {
        const bi = LOOT_BOX_INFO[tier];
        items.push({ kind: 'box', id: tier, name: info.name, icon: info.icon, rarity: bi.rarity, qty, desc: bi.desc, sellPrice: bi.sellPrice, usable: true, useLabel: '🎁 เปิดกล่อง' });
      }
    });
  }
  if (filter === 'all' || filter === 'potion') {
    Object.entries(state.inventory?.potions || {}).forEach(([id, qty]) => {
      if (qty > 0 && POTION_META[id]) {
        const m = POTION_META[id];
        items.push({ kind: 'potion', id, name: m.name, icon: m.icon, rarity: m.rarity, qty, desc: m.desc, sellPrice: getPotionSellPrice(id, m), usable: true, useLabel: '🧪 ดื่ม / ใช้งาน' });
      }
    });
  }
  if (filter === 'all' || filter === 'ingredient') {
    Object.values(INGREDIENTS).forEach(ing => {
      const qty = state.ingredients?.[ing.id] || 0;
      if (qty > 0) {
        items.push({ kind: 'ingredient', id: ing.id, name: ing.name, icon: ing.icon, rarity: ing.rarity, qty, desc: `วัตถุดิบแปรธาตุหมวด "${ing.cat}" ใช้โยนลงหม้อปรุงยาเพื่อผสมเป็นยาและบัฟพิเศษ`, sellPrice: getIngredientSellPrice(ing.rarity), usable: true, useLabel: '⚗️ ไปโยนลงหม้อ' });
      }
    });
  }
  if (filter === 'all' || filter === 'ticket') {
    Object.entries(TICKET_META).forEach(([id, m]) => {
      const qty = state.inventory?.tickets?.[id] || 0;
      if (qty > 0) {
        items.push({ kind: 'ticket', id, name: m.name, icon: m.icon, rarity: m.rarity, qty, desc: m.desc, sellPrice: m.sellPrice, usable: id === 'media', useLabel: id === 'media' ? '🎬 ใช้ตั๋วพักผ่อน' : '' });
      }
    });
  }
  return items;
}

function setBagFilter(f) {
  playSfx('click');
  currentBagFilter = f;
  renderInventory();
}

function openItemInspector(kind, id) {
  playSfx('click');
  inspectedItem = { kind, id };
  inspectShowRates = false;
  inspectConfirmAction = null;
  document.getElementById('item-inspector-modal')?.classList.remove('hidden');
  renderItemInspector();
}

function toggleInspectorDropRates() {
  playSfx('click');
  inspectShowRates = !inspectShowRates;
  renderItemInspector();
}

function triggerInspectorUse() {
  if (!inspectedItem) return;
  const item = getBagItems('all').find(x => x.kind === inspectedItem.kind && x.id === inspectedItem.id);
  if (!item || item.qty <= 0) return;

  if (item.kind === 'box') {
    playSfx('click');
    inspectConfirmAction = 'open_box';
    renderItemInspector();
    return;
  }
  if (item.kind === 'potion') {
    usePotion(item.id);
    const updated = getBagItems('all').find(x => x.kind === item.kind && x.id === item.id);
    if (!updated) closeSheet('item-inspector-modal');
    else renderItemInspector();
    return;
  }
  if (item.kind === 'ingredient') {
    closeSheet('item-inspector-modal');
    switchMainTab('alchemy');
    switchAlchemySubTab('cauldron');
    addIngredientToCauldron(item.id);
    return;
  }
  if (item.kind === 'ticket' && item.id === 'media') {
    state.inventory.tickets.media -= 1;
    playSfx('complete');
    addLog('🎬 ใช้ตั๋วดูสื่อฟรี 1 ใบ — พักผ่อนให้เต็มที่!', 'gold');
    showToast('🎬 ใช้ตั๋วดูสื่อฟรีแล้ว! พักผ่อนได้เลย', 'gold');
    saveState();
    render();
    if ((state.inventory.tickets.media || 0) <= 0) closeSheet('item-inspector-modal');
    else renderItemInspector();
  }
}

function confirmInspectorUse() {
  if (!inspectedItem || inspectedItem.kind !== 'box') return;
  const tier = inspectedItem.id;
  inspectConfirmAction = null;
  closeSheet('item-inspector-modal');
  openLootBox(tier);
}

function triggerInspectorSell() {
  if (!inspectedItem) return;
  playSfx('click');
  inspectConfirmAction = 'sell';
  renderItemInspector();
}

function cancelInspectorConfirm() {
  playSfx('click');
  inspectConfirmAction = null;
  renderItemInspector();
}

function confirmInspectorSell() {
  if (!inspectedItem) return;
  const item = getBagItems('all').find(x => x.kind === inspectedItem.kind && x.id === inspectedItem.id);
  if (!item || item.qty <= 0) return;

  if (item.kind === 'box') state.lootBoxes[item.id] = Math.max(0, (state.lootBoxes[item.id] || 0) - 1);
  else if (item.kind === 'potion') state.inventory.potions[item.id] = Math.max(0, (state.inventory.potions[item.id] || 0) - 1);
  else if (item.kind === 'ingredient') state.ingredients[item.id] = Math.max(0, (state.ingredients[item.id] || 0) - 1);
  else if (item.kind === 'ticket') state.inventory.tickets[item.id] = Math.max(0, (state.inventory.tickets[item.id] || 0) - 1);

  state.gold += item.sellPrice;
  playSfx('gold');
  addLog(`💰 ขาย ${item.icon} ${item.name} x1 (+${item.sellPrice}G)`, 'gold');
  showToast(`💰 ขาย ${item.name} ได้ +${item.sellPrice}G!`, 'gold');
  inspectConfirmAction = null;
  saveState();
  render();

  const remaining = getBagItems('all').find(x => x.kind === item.kind && x.id === item.id);
  if (!remaining) closeSheet('item-inspector-modal');
  else renderItemInspector();
}

function renderItemInspector() {
  const body = document.getElementById('item-inspector-body');
  if (!body || !inspectedItem) return;
  const item = getBagItems('all').find(x => x.kind === inspectedItem.kind && x.id === inspectedItem.id);
  if (!item) {
    closeSheet('item-inspector-modal');
    return;
  }
  const st = RARITY_STYLES[item.rarity] || RARITY_STYLES.common;
  const boxInfo = item.kind === 'box' ? LOOT_BOX_INFO[item.id] : null;

  body.innerHTML = `
    <div class="flex items-start gap-3">
      <div class="w-16 h-16 rounded-2xl border-2 ${st.border} ${st.bg} flex items-center justify-center text-4xl shrink-0 shadow-lg">${item.icon}</div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold ${st.badge}">${st.label}</span>
          <span class="text-[10px] font-bold text-slate-400 tabular-nums">มีในคลัง: <strong class="text-amber-300">x${item.qty}</strong></span>
        </div>
        <h3 class="font-fantasy text-base font-extrabold ${st.text} mt-1 leading-tight">${escapeHtml(item.name)}</h3>
        <p class="text-[11px] text-slate-300 mt-1 leading-relaxed">${escapeHtml(item.desc)}</p>
      </div>
    </div>

    ${boxInfo ? `
      <div class="p-3 rounded-xl bg-obsidian/85 border border-amber-500/30 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold text-amber-200">📦 ของที่มีโอกาสออกในกล่องนี้</span>
          <button type="button" onclick="toggleInspectorDropRates()" class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold transition ${inspectShowRates ? 'bg-sky-500/30 border-sky-400 text-sky-200' : 'bg-slate-800 border-slate-600 text-slate-300 hover:text-white'}" title="ดูอัตราการออกของแต่ละอย่าง">ⓘ เรตดรอป</button>
        </div>
        <ul class="space-y-1 text-[11px] text-slate-300">
          ${boxInfo.contents.map(c => `<li class="flex items-center gap-1.5"><span class="text-amber-400">•</span><span>${escapeHtml(c)}</span></li>`).join('')}
        </ul>
        ${inspectShowRates ? `
          <div class="pt-2 mt-2 border-t border-slate-800 space-y-1.5 animate-burst">
            <div class="text-[10px] font-bold text-sky-300">📊 ตารางอัตราการออกของ (Drop Rate)</div>
            ${boxInfo.dropRates.map(r => {
              const rs = RARITY_STYLES[r.rarity] || RARITY_STYLES.common;
              return `
                <div class="flex items-center justify-between gap-2 text-[10px] px-2 py-1 rounded-lg bg-guild/90 border border-slate-800">
                  <span class="${rs.text} font-semibold truncate">${escapeHtml(r.label)}</span>
                  <span class="font-extrabold text-amber-300 tabular-nums shrink-0">${r.rate}</span>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    ` : ''}

    ${inspectConfirmAction === 'open_box' ? `
      <div class="p-3 rounded-xl bg-amber-950/55 border border-amber-400/60 space-y-2 text-center animate-burst">
        <div class="text-xs font-extrabold text-amber-200">⚠️ ยืนยันเปิด ${item.icon} ${escapeHtml(item.name)} x1 ไหม?</div>
        <p class="text-[10px] text-amber-100/80">กล่องจะถูกใช้ทันทีเพื่อสุ่มรับของรางวัล</p>
        <div class="flex gap-2">
          <button type="button" onclick="cancelInspectorConfirm()" class="rpg-btn rpg-btn-slate flex-1 py-2 text-xs">ยกเลิก</button>
          <button type="button" onclick="confirmInspectorUse()" class="rpg-btn rpg-btn-gold flex-1 py-2 text-xs">✨ ยืนยันเปิดกล่อง!</button>
        </div>
      </div>
    ` : inspectConfirmAction === 'sell' ? `
      <div class="p-3 rounded-xl bg-rose-950/55 border border-rose-400/60 space-y-2 text-center animate-burst">
        <div class="text-xs font-extrabold text-rose-200">💰 ยืนยันขาย ${item.icon} ${escapeHtml(item.name)} x1?</div>
        <p class="text-[10px] text-rose-100/85">จะได้รับ <strong class="text-amber-300">+${item.sellPrice} Gold</strong> เข้ากระเป๋า</p>
        <div class="flex gap-2">
          <button type="button" onclick="cancelInspectorConfirm()" class="rpg-btn rpg-btn-slate flex-1 py-2 text-xs">ยกเลิก</button>
          <button type="button" onclick="confirmInspectorSell()" class="rpg-btn rpg-btn-crimson flex-1 py-2 text-xs">💰 ยืนยันขาย</button>
        </div>
      </div>
    ` : `
      <div class="flex gap-2 pt-1">
        ${item.usable ? `<button type="button" onclick="triggerInspectorUse()" class="rpg-btn rpg-btn-emerald flex-1 touch-target text-xs">${item.useLabel || '✨ ใช้'}</button>` : `<div class="flex-1 flex items-center justify-center text-[10px] text-slate-400 bg-obsidian/70 rounded-xl border border-slate-800 px-2 text-center">ใช้จากกระดานเควสต์ / ปิดวัน</div>`}
        <button type="button" onclick="triggerInspectorSell()" class="rpg-btn rpg-btn-gold touch-target px-4 text-xs shrink-0">💰 ขาย +${item.sellPrice}G</button>
      </div>
    `}
  `;
}
