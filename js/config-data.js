// ==================== GAME DATA DEFINITIONS ====================
const RARITY_STYLES = {
  common: { label: 'Common', border: 'border-slate-600/60', text: 'text-slate-200', bg: 'bg-slate-800/70', badge: 'bg-slate-700 text-slate-200' },
  rare: { label: 'Rare', border: 'border-sky-400/60', text: 'text-sky-300', bg: 'bg-sky-950/50', badge: 'bg-sky-500/25 text-sky-300' },
  epic: { label: 'Epic', border: 'border-purple-400/70', text: 'text-purple-300', bg: 'bg-purple-950/50', badge: 'bg-purple-500/25 text-purple-200' },
  legendary: { label: 'Legendary', border: 'border-amber-400/80', text: 'text-amber-300', bg: 'bg-amber-950/50', badge: 'bg-amber-500/25 text-amber-200' }
};

const INGREDIENTS = {
  herb: { id: 'herb', name: 'สมุนไพรป่า', icon: '🌿', rarity: 'common', cat: 'พืช' },
  water: { id: 'water', name: 'น้ำแร่บริสุทธิ์', icon: '💧', rarity: 'common', cat: 'ของเหลว' },
  glowshroom: { id: 'glowshroom', name: 'เห็ดเรืองแสง', icon: '🍄', rarity: 'common', cat: 'พืชเรืองแสง' },
  mana_crystal: { id: 'mana_crystal', name: 'ผลึกมานา', icon: '💎', rarity: 'rare', cat: 'แร่ธาตุ' },
  golden_honey: { id: 'golden_honey', name: 'น้ำผึ้งทองคำ', icon: '🍯', rarity: 'rare', cat: 'ของหวาน' },
  dragon_scale: { id: 'dragon_scale', name: 'เกล็ดมังกร', icon: '🐉', rarity: 'rare', cat: 'มอนสเตอร์' },
  moonflower: { id: 'moonflower', name: 'ดอกไม้จันทรา', icon: '🌙', rarity: 'epic', cat: 'ดอกไม้มายา' },
  phoenix_feather: { id: 'phoenix_feather', name: 'ขนนกฟีนิกซ์', icon: '🪶', rarity: 'legendary', cat: 'ศักดิ์สิทธิ์' },
  stardust: { id: 'stardust', name: 'เศษเสี้ยวดวงดาว', icon: '✨', rarity: 'legendary', cat: 'ผงดารา' }
};

const RECIPES = [
  { id: 'heal_small', name: 'น้ำยาสมานแผล', icon: '🧪', rarity: 'common', type: 'Healing', ingredients: ['herb', 'water'], hint: '🌿 พืช + 💧 ของเหลว', desc: 'ฟื้นฟู +20 HP' },
  { id: 'heal_med', name: 'น้ำยาฟื้นพลังชั้นดี', icon: '⚗️', rarity: 'rare', type: 'Healing', ingredients: ['herb', 'golden_honey', 'water'], hint: '🌿 + 🍯 + 💧', desc: 'ฟื้นฟู +45 HP' },
  { id: 'exp_15', name: 'น้ำยาปัญญา', icon: '🔮', rarity: 'rare', type: 'EXP Buff', ingredients: ['glowshroom', 'mana_crystal'], hint: '🍄 เห็ดเรืองแสง + 💎 แร่ธาตุ', desc: 'EXP x1.5 ตลอดทั้งวัน' },
  { id: 'exp_20', name: 'น้ำยาปราชญ์', icon: '🌌', rarity: 'epic', type: 'EXP Buff', ingredients: ['mana_crystal', 'moonflower', 'stardust'], hint: '💎 + 🌙 + ✨', desc: 'EXP x2.0 ตลอดทั้งวัน' },
  { id: 'gold_15', name: 'น้ำยาไมดาส', icon: '🪙', rarity: 'rare', type: 'Gold Buff', ingredients: ['golden_honey', 'mana_crystal'], hint: '🍯 ของหวาน + 💎 แร่ธาตุ', desc: 'Gold x1.5 ตลอดทั้งวัน' },
  { id: 'iron_skin', name: 'ยาผิวเหล็กกล้า', icon: '🛡️', rarity: 'rare', type: 'Shield', ingredients: ['dragon_scale', 'water'], hint: '🐉 มอนสเตอร์ + 💧 ของเหลว', desc: 'ลดดาเมจ HP 50% ตอนปิดวัน' },
  { id: 'hourglass', name: 'น้ำยานาฬิกาทราย', icon: '⏳', rarity: 'epic', type: 'Utility', ingredients: ['glowshroom', 'moonflower'], hint: '🍄 + 🌙 ดอกไม้มายา', desc: 'Early Bird ทั้งวัน & ทะลุผนึก HP Lock' },
  { id: 'phoenix_elixir', name: 'น้ำอมฤตฟีนิกซ์', icon: '🔥', rarity: 'legendary', type: 'Healing', ingredients: ['phoenix_feather', 'moonflower', 'golden_honey'], hint: '🪶 + 🌙 + 🍯', desc: 'ฟื้น HP เต็ม 100% ทันที' },
  { id: 'star_omni', name: 'น้ำยาแห่งดวงดาว', icon: '🌟', rarity: 'legendary', type: 'Omni-Buff', ingredients: ['stardust', 'phoenix_feather', 'dragon_scale'], hint: '✨ + 🪶 + 🐉', desc: 'EXP x2.0 + Gold x1.5 + ลดดาเมจ 50%' }
];

const POTION_META = {
  shop_small: { name: 'Small Potion', icon: '🧪', rarity: 'common', desc: 'ฟื้นฟู +15 HP', cost: 30, heal: 15 },
  shop_medium: { name: 'Medium Potion', icon: '⚗️', rarity: 'rare', desc: 'ฟื้นฟู +35 HP', cost: 65, heal: 35 },
  shop_elixir: { name: 'Full Elixir', icon: '🍷', rarity: 'epic', desc: 'ฟื้นฟู HP เต็ม 100%', cost: 160, heal: 100 },
  mysterious_brew: { name: 'น้ำยาประหลาด', icon: '🫧', rarity: 'common', desc: 'ฟื้น +5 HP หรือขายคืนได้ 5 G' }
};
RECIPES.forEach(r => { POTION_META[r.id] = { name: r.name, icon: r.icon, rarity: r.rarity, desc: r.desc }; });

const AVATAR_CLASSES = [
  { id: 'novice', name: 'ชาวบ้านฝึกหัด', role: 'จุดเริ่มต้น', icon: '🧑', robe: '#334155', trim: '#cbd5e1', accent: '#94a3b8' },
  { id: 'knight', name: 'อัศวิน', role: 'เกราะทมิฬ', icon: '⚔️', robe: '#1e293b', trim: '#cbd5e1', accent: '#991b1b' },
  { id: 'mage', name: 'จอมเวท', role: 'มนตราโบราณ', icon: '🔮', robe: '#2e1065', trim: '#c084fc', accent: '#7c3aed' },
  { id: 'alchemist', name: 'นักแปรธาตุ', role: 'เพลิงมรกต', icon: '⚗️', robe: '#064e3b', trim: '#34d399', accent: '#10b981' },
  { id: 'archer', name: 'พรานเงา', role: 'พรานเงา', icon: '🏹', robe: '#1a2e05', trim: '#a3e635', accent: '#65a30d' },
  { id: 'grand_alchemist', name: 'มหาปราชญ์แปรธาตุ', role: 'ตำนาน 6 ธาตุ', icon: '👑', robe: '#451a03', trim: '#fde047', accent: '#f59e0b' }
];

const COSMETICS = {
  headgear: [
    { id: 'none', name: 'ผมปลิวอิสระ', rarity: 'common', free: true },
    { id: 'goggles', name: 'แว่นแปรธาตุ', rarity: 'common', free: true },
    { id: 'iron_helm', name: 'เกราะมังกรดำ', rarity: 'rare' },
    { id: 'wizard_hat', name: 'ผ้าคลุมมรณะ', rarity: 'rare' },
    { id: 'golden_crown', name: 'มงกุฎเกียรติยศ', rarity: 'epic' },
    { id: 'dragon_horns', name: 'เขามังกรดารา', rarity: 'legendary' }
  ],
  weapon: [
    { id: 'default', name: 'อาวุธประจำสาย', rarity: 'common', free: true },
    { id: 'broadsword', name: 'ดาบตัดวิญญาณ', rarity: 'rare' },
    { id: 'arcane_staff', name: 'ไม้เท้าเพลิงบาป', rarity: 'rare' },
    { id: 'glow_flask', name: 'ขวดวิญญาณมรกต', rarity: 'epic' },
    { id: 'starblade', name: 'ดาบดาราสายฟ้า', rarity: 'legendary' }
  ],
  frame: [
    { id: 'wood', name: 'กรอบรูนเหล็ก', rarity: 'common', free: true },
    { id: 'silver', name: 'กรอบเงินหนาม', rarity: 'rare' },
    { id: 'gold', name: 'กรอบทองราชันย์', rarity: 'epic' },
    { id: 'astral', name: 'กรอบเพลิงมังกร', rarity: 'legendary' }
  ],
  aura: [
    { id: 'none', name: 'ไม่มีออร่า', rarity: 'common', free: true },
    { id: 'emerald', name: 'เพลิงวิญญาณฟ้า', rarity: 'rare' },
    { id: 'gold_halo', name: 'เงาปีศาจแดง', rarity: 'epic' },
    { id: 'celestial', name: 'พายุสายฟ้าคราม', rarity: 'legendary' }
  ]
};

const LOOT_TIERS = {
  common: { name: 'กล่องไม้', icon: '📦', style: 'border-slate-500/60 bg-slate-800/60 text-slate-200' },
  rare: { name: 'กล่องเงิน', icon: '🧰', style: 'border-sky-400/60 bg-sky-950/50 text-sky-200' },
  epic: { name: 'กล่องทอง', icon: '👑', style: 'border-purple-400/70 bg-purple-950/50 text-purple-200' },
  legendary: { name: 'กล่องตำนาน', icon: '🌌', style: 'border-amber-400/80 bg-amber-950/50 text-amber-200' }
};

const LANG_CONFIG = {
  en: {
    id: 'en', name: 'อังกฤษ (CEFR)', flag: '🇬🇧', speechCode: 'en-US',
    ranks: ['A1', 'A2', 'B1', 'B2', 'C1'],
    links: [{ name: 'EF SET', url: 'https://www.efset.org/' }, { name: 'Cambridge', url: 'https://www.cambridgeenglish.org/test-your-english/' }],
    questions: [
      { skill: 'Listening', audio: 'The train to London leaves at quarter past nine from platform four.', q: 'รถไฟไปลอนดอนออกเวลาใด?', opts: ['09:00', '09:15', '09:45', '04:15'], ans: 1, exp: 'quarter past nine = 09:15 น.' },
      { skill: 'Reading', passage: 'Notice: The Guild Library will close at 6 PM this Friday for alchemy inventory checks.', q: 'ห้องสมุดปิดเร็ววันศุกร์เพราะอะไร?', opts: ['วันหยุด', 'ตรวจคลังแปรธาตุ', 'ซ่อมหลังคา', 'จัดงานเลี้ยง'], ans: 1, exp: 'for alchemy inventory checks' },
      { skill: 'Grammar', q: 'She _____ to the library every Tuesday since last year.', opts: ['go', 'has gone', 'went', 'going'], ans: 1, exp: 'since last year ใช้ Present Perfect (has gone)' },
      { skill: 'Vocabulary', q: 'The potion was so _____ that it healed the knight instantly.', opts: ['potent', 'fragile', 'dull', 'ordinary'], ans: 0, exp: 'potent = ทรงพลัง/ออกฤทธิ์แรง' }
    ]
  },
  es: {
    id: 'es', name: 'สเปน (DELE)', flag: '🇪🇸', speechCode: 'es-ES',
    ranks: ['A1', 'A2', 'B1', 'B2', 'C1'],
    links: [{ name: 'Cervantes DELE', url: 'https://examenes.cervantes.es/es/dele/preparar-prueba' }, { name: 'Kwiziq', url: 'https://spanish.kwiziq.com/' }],
    questions: [
      { skill: 'Listening', audio: 'Hola, me gustaría reservar una mesa para dos personas esta noche.', q: 'ผู้พูดต้องการจองโต๊ะสำหรับกี่คน?', opts: ['1 คน', '2 คน', '3 คน', '4 คน'], ans: 1, exp: 'para dos personas = สำหรับ 2 คน' },
      { skill: 'Reading', passage: 'La tienda abre de lunes a sábado. Los domingos está cerrada.', q: 'ร้านปิดวันใด?', opts: ['จันทร์', 'เสาร์', 'อาทิตย์', 'เปิดทุกวัน'], ans: 2, exp: 'Los domingos está cerrada = ปิดวันอาทิตย์' },
      { skill: 'Grammar', q: 'Nosotros _____ español todos los días.', opts: ['estudio', 'estudias', 'estudiamos', 'estudian'], ans: 2, exp: 'Nosotros ผันลงท้าย -amos' },
      { skill: 'Vocabulary', q: 'คำว่า "Biblioteca" แปลว่าอะไร?', opts: ['ร้านหนังสือ', 'ห้องสมุด', 'โรงพยาบาล', 'สถานีรถไฟ'], ans: 1, exp: 'Biblioteca = ห้องสมุด' }
    ]
  },
  jp: {
    id: 'jp', name: 'ญี่ปุ่น (JLPT)', flag: '🇯🇵', speechCode: 'ja-JP',
    ranks: ['N5', 'N4', 'N3', 'N2', 'N1'],
    links: [{ name: 'JLPT Official', url: 'https://www.jlpt.jp/e/samples/forlearners.html' }, { name: 'JLPT Sensei', url: 'https://jlptsensei.com/' }],
    questions: [
      { skill: 'Listening', audio: 'すみません、駅はどこですか。まっすぐ行って、右です。', q: 'สถานีรถไฟต้องเดินไปทางไหน?', opts: ['ตรงไปเลี้ยวซ้าย', 'ตรงไปเลี้ยวขวา', 'เดินย้อนกลับ', 'อยู่ข้างหลัง'], ans: 1, exp: 'まっすぐ行って、右です = ตรงไปแล้วเลี้ยวขวา' },
      { skill: 'Reading', passage: 'あしたは 雨が ふりますから、かさを もって いきます。', q: 'พรุ่งนี้จะพกอะไรไปด้วย?', opts: ['กระเป๋า', 'ร่ม', 'กล้อง', 'หนังสือ'], ans: 1, exp: 'かさ = ร่ม' },
      { skill: 'Grammar', q: 'まいにち 日本語 _____ べんきょうします。', opts: ['を', 'に', 'で', 'へ'], ans: 0, exp: 'を ชี้กรรมตรงของกริยา' },
      { skill: 'Vocabulary', q: 'คำว่า 「図書館」 แปลว่าอะไร?', opts: ['โรงเรียน', 'ห้องสมุด', 'โรงหนัง', 'พิพิธภัณฑ์'], ans: 1, exp: '図書館 = ห้องสมุด' }
    ]
  },
  zh: {
    id: 'zh', name: 'จีน (HSK)', flag: '🇨🇳', speechCode: 'zh-CN',
    ranks: ['HSK 1-2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6'],
    links: [{ name: 'Chinesetest', url: 'https://www.chinesetest.cn/' }, { name: 'Mandarin Bean', url: 'https://mandarinbean.com/' }],
    questions: [
      { skill: 'Listening', audio: '请问，去火车站怎么走？往前走两百米就到了。', q: 'ผู้พูดถามทางไปสถานที่ใด?', opts: ['สนามบิน', 'สถานีรถไฟ', 'โรงพยาบาล', 'โรงเรียน'], ans: 1, exp: '火车站 = สถานีรถไฟ' },
      { skill: 'Reading', passage: '今天天气很冷，我不想出去，想在家喝热茶。', q: 'วันนี้อากาศเป็นอย่างไร?', opts: ['ร้อนมาก', 'หนาว อยากดื่มชาร้อนอยู่บ้าน', 'ฝนตก', 'ลมแรง'], ans: 1, exp: '很冷 = หนาวมาก' },
      { skill: 'Grammar', q: '我昨天 _____ 了一本很有趣的书。', opts: ['看', '在', '是', '很'], ans: 0, exp: '看了一本书 = อ่านหนังสือไป 1 เล่ม' },
      { skill: 'Vocabulary', q: 'คำว่า 「准备」 หมายถึงข้อใด?', opts: ['ลืม', 'เตรียมพร้อม', 'เสร็จสิ้น', 'พักผ่อน'], ans: 1, exp: '准备 = เตรียมพร้อม' }
    ]
  }
};

const PASS_REWARDS = [
  { lv: 1, label: 'Small Potion x1', give: s => addPotion(s, 'shop_small', 1) },
  { lv: 2, label: '+20 Gold', give: s => { s.gold += 20; } },
  { lv: 3, label: 'ใบยกเลิก Side ฟรี x1', give: s => { s.inventory.tickets.side += 1; } },
  { lv: 4, label: '📦 กล่องไม้ + ฉายาภาษา', give: s => { s.lootBoxes.common += 1; } },
  { lv: 5, label: 'Medium Potion + ตั๋วดูสื่อ', give: s => { addPotion(s, 'shop_medium', 1); s.inventory.tickets.media += 1; } },
  { lv: 6, label: '🛡️ Streak Shield x1', give: s => { s.inventory.tickets.shield += 1; } },
  { lv: 7, label: '+30 Gold', give: s => { s.gold += 30; } },
  { lv: 8, label: '🎟️ Tavern Pass ฟรี x1', give: s => { s.tavernPassesFree += 1; } },
  { lv: 9, label: 'ใบยกเลิก Main ฟรี x1', give: s => { s.inventory.tickets.main += 1; } },
  { lv: 10, label: '👑 กล่องทอง + Full Elixir', give: s => { s.lootBoxes.epic += 1; addPotion(s, 'shop_elixir', 1); } }
];

// ==================== INITIAL STATE ====================
function getInitialState() {
  const todayYMD = computeCurrentGameDate(4);
  return {
    activeDate: todayYMD,
    dayCount: 1,
    settings: {
      resetHour: 4,
      autoUseTavernPass: true
    },
    level: 1,
    exp: 0,
    hp: 100,
    maxHp: 100,
    gold: 120,
    streak: 0,
    bestStreak: 0,
    focusMinutesToday: 0,
    totalFocusMinutes: 0,
    tavernPassesFree: 2,
    earlyBird: false,
    restMode: null,
    fixedWeekday: 0,
    lastWeekdayChangeDate: null,
    restHealUsedToday: false,
    wellRestedBuff: false,
    sideComboAwarded: false,

    activeBuffs: { expMult: 1.0, goldMult: 1.0, ironSkin: false, hourglass: false },

    avatar: {
      classId: 'novice',
      equipped: { headgear: 'goggles', weapon: 'default', frame: 'wood', aura: 'none' },
      unlocked: { headgear: ['none', 'goggles'], weapon: ['default'], frame: ['wood'], aura: ['none'] }
    },
    subClassId: null,
    stats: { str: 0, int: 0, arc: 0, dis: 0, agi: 0, luk: 0 },
    classLevels: { knight: 0, mage: 0, alchemist: 0, archer: 0, grand_alchemist: 0 },

    lootBoxes: { common: 1, rare: 1, epic: 0, legendary: 0 },
    ingredients: { herb: 3, water: 3, glowshroom: 2, mana_crystal: 2, golden_honey: 1, dragon_scale: 1, moonflower: 0, phoenix_feather: 0, stardust: 0 },
    discoveredRecipes: [],
    inventory: {
      potions: { shop_small: 1 },
      tickets: { main: 0, side: 1, shield: 1, media: 0 }
    },

    tasks: [
      { id: 't-m1', type: 'main', category: 'work', title: 'ทำภารกิจสำคัญที่สุดของวันนี้ให้สำเร็จ 1 อย่าง', completed: false, carryOver: 0, cursed: false, awardedExp: 0, awardedGold: 0, awardedStat: 0, createdAt: Date.now() - 600000 },
      { id: 't-s1', type: 'side', category: 'work', title: 'เคลียร์งานรองและอัปเดตความคืบหน้า', completed: false, carryOver: 0, cursed: false, awardedExp: 0, awardedGold: 0, awardedStat: 0, createdAt: Date.now() - 600000 },
      { id: 't-s2', type: 'side', category: 'study', title: 'ทบทวนเอกสารและวางแผนงานพรุ่งนี้', completed: false, carryOver: 2, cursed: false, awardedExp: 0, awardedGold: 0, awardedStat: 0, createdAt: Date.now() - 600000 },
      { id: 't-s3', type: 'side', category: 'work', title: 'สะสางงานดอง (ลองแตะ Cursed เพื่อทดสอบ x2 EXP)', completed: false, carryOver: 0, cursed: false, awardedExp: 0, awardedGold: 0, awardedStat: 0, createdAt: Date.now() - 600000 },
      { id: 't-e1', type: 'errand', category: 'work', title: 'ตอบข้อความสำคัญที่ค้างไว้', completed: false, carryOver: 0, cursed: false, awardedExp: 0, awardedGold: 0, awardedStat: 0, createdAt: Date.now() - 600000 },
      { id: 't-e2', type: 'errand', category: 'life', title: 'จัดโต๊ะทำงาน 5 นาที', completed: false, carryOver: 0, cursed: false, awardedExp: 0, awardedGold: 0, awardedStat: 0, createdAt: Date.now() - 600000 },
      { id: 't-h1', type: 'habit', category: 'health', title: 'ออกกำลังกายอย่างน้อย 20 นาที', completed: false, carryOver: 0, cursed: false, awardedExp: 0, awardedGold: 0, awardedStat: 0, createdAt: Date.now() - 600000 }
    ],

    ledger: {
      openingBalance: 2000,
      noSpendToday: false,
      entries: [
        { id: 'l-1', gameDate: todayYMD, dateStr: formatThaiShortDate(todayYMD), income: 0, expense: 65, note: 'ข้าวเที่ยง + น้ำดื่ม', sealed: false }
      ]
    },

    languages: {
      selected: 'en',
      daysUntilExam: 7,
      examDoneThisWeek: false,
      tracks: {
        en: { active: true, rankIdx: 0, xp: 40, claimed: [], skills: { Listening: 70, Reading: 80, Grammar: 65, Vocabulary: 75 }, history: [] },
        es: { active: true, rankIdx: 0, xp: 0, claimed: [], skills: { Listening: 55, Reading: 65, Grammar: 60, Vocabulary: 70 }, history: [] },
        jp: { active: false, rankIdx: 0, xp: 0, claimed: [], skills: { Listening: 50, Reading: 50, Grammar: 50, Vocabulary: 50 }, history: [] },
        zh: { active: false, rankIdx: 0, xp: 0, claimed: [], skills: { Listening: 50, Reading: 50, Grammar: 50, Vocabulary: 50 }, history: [] }
      }
    },

    rewards: [
      { id: 'r-1', name: 'สั่งชานม / ขนมที่อยากกิน', cost: 60, icon: '🧋' },
      { id: 'r-2', name: 'ดูซีรีส์หรืออนิเมะ 1 ตอน', cost: 70, icon: '🎬' },
      { id: 'r-3', name: 'พักเล่นเกม 1 ชั่วโมงเต็ม', cost: 80, icon: '🎮' },
      { id: 'r-4', name: 'กินมื้อพิเศษร้านโปรด', cost: 250, icon: '🍣' },
      { id: 'r-5', name: 'ซื้อของใน Wishlist', cost: 1000, icon: '🛍️' }
    ],

    logs: [
      { dateStr: formatThaiShortDate(todayYMD), time: getNowTime(), text: 'ยินดีต้อนรับสู่กิลด์ Grand Alchemist! ตั้งระบบตัดวันอัตโนมัติ 04:00 น. เรียบร้อย', type: 'level' }
    ],

    activityMemory: [],
    dailyHistory: {}
  };
}
