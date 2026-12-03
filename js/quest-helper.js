// ==================== QUEST CATEGORIES, SMART GUARD & WORDING HELPER ====================
const QUEST_CATEGORIES = {
  work: {
    id: 'work', name: 'การงาน', icon: '💼',
    badgeClass: 'bg-sky-950/85 text-sky-200 border-sky-400/50',
    keywords: [
      'งาน', 'ประชุม', 'ส่งงาน', 'รายงาน', 'เอกสาร', 'โปรเจกต์', 'โปรเจค', 'โค้ด', 'เขียนโปรแกรม',
      'แก้บั๊ก', 'ดีบัก', 'อีเมล', 'เมล', 'พรีเซนต์', 'นำเสนอ', 'สไลด์', 'ลูกค้า', 'วางแผน',
      'ออกแบบ', 'ดีไซน์', 'เดดไลน์', 'ประชุมทีม', 'เช็กงาน', 'ตรวจงาน', 'รีวิว', 'ตอบแชทงาน',
      'work', 'meeting', 'project', 'code', 'bug', 'email', 'slide', 'report', 'design', 'deploy', 'task'
    ],
    quickModifiers: ['ให้เสร็จ 1 ชิ้น', '30 นาที', 'ก่อนเที่ยง', 'ให้ครบตามแผน']
  },
  study: {
    id: 'study', name: 'การเรียน', icon: '📚',
    badgeClass: 'bg-purple-950/85 text-purple-200 border-purple-400/50',
    keywords: [
      'เรียน', 'อ่านหนังสือ', 'อ่านบท', 'ทบทวน', 'การบ้าน', 'สอบ', 'ข้อสอบ', 'คอร์ส', 'เลกเชอร์',
      'จดโน้ต', 'สรุปเนื้อหา', 'ท่องศัพท์', 'ฝึกภาษา', 'ภาษาอังกฤษ', 'ภาษาญี่ปุ่น', 'ภาษาจีน', 'ภาษาสเปน',
      'ไวยากรณ์', 'ฝึกฟัง', 'ฝึกพูด', 'ฝึกอ่าน', 'วิจัย', 'ทำแบบฝึกหัด', 'ติว', 'พอดแคสต์', 'ความรู้',
      'study', 'read', 'book', 'exam', 'quiz', 'course', 'vocab', 'grammar', 'english', 'japanese', 'spanish', 'chinese', 'homework'
    ],
    quickModifiers: ['1 บท', '30 นาที', '20 คำศัพท์', 'พร้อมจดสรุป']
  },
  health: {
    id: 'health', name: 'สุขภาพ', icon: '💪',
    badgeClass: 'bg-emerald-950/85 text-emerald-200 border-emerald-400/50',
    keywords: [
      'ดื่มน้ำ', 'กินน้ำ', 'น้ำเปล่า', 'ออกกำลังกาย', 'วิ่ง', 'เดิน', 'เวท', 'ฟิตเนส', 'ยิม', 'โยคะ',
      'ยืดเหยียด', 'วิดพื้น', 'ซิทอัพ', 'แพลงก์', 'ปั่นจักรยาน', 'ว่ายน้ำ', 'นอน', 'เข้านอน', 'ตื่นเช้า',
      'กินยา', 'วิตามิน', 'อาหารคลีน', 'กินผัก', 'กินผลไม้', 'งดน้ำตาล', 'งดหวาน', 'ลดน้ำหนัก',
      'ทำสมาธิ', 'นั่งสมาธิ', 'พักสายตา', 'หาหมอ', 'แปรงฟัน', 'สกินแคร์', 'ทาครีม',
      'water', 'drink', 'workout', 'exercise', 'run', 'walk', 'gym', 'yoga', 'sleep', 'meditate', 'vitamin', 'stretch'
    ],
    quickModifiers: ['20 นาที', '2 ลิตร', '3 เซต', 'ก่อน 23:00 น.']
  },
  life: {
    id: 'life', name: 'งานบ้าน/ชีวิต', icon: '🏠',
    badgeClass: 'bg-amber-950/85 text-amber-200 border-amber-400/50',
    keywords: [
      'จัดโต๊ะ', 'จัดห้อง', 'เก็บห้อง', 'เก็บของ', 'ซักผ้า', 'ตากผ้า', 'พับผ้า', 'รีดผ้า', 'ล้างจาน',
      'กวาดบ้าน', 'ถูบ้าน', 'ดูดฝุ่น', 'ทิ้งขยะ', 'ทำความสะอาด', 'ซื้อของ', 'จ่ายตลาด', 'ทำกับข้าว',
      'ทำอาหาร', 'รดน้ำต้นไม้', 'อาบน้ำ', 'สระผม', 'ตัดเล็บ', 'ซ่อม', 'ส่งพัสดุ', 'รับพัสดุ', 'ล้างรถ',
      'clean', 'laundry', 'dishes', 'grocery', 'cook', 'tidy', 'room', 'desk', 'trash'
    ],
    quickModifiers: ['5 นาที', '15 นาที', 'ให้เรียบร้อย', 'ก่อนนอน']
  },
  finance: {
    id: 'finance', name: 'การเงิน', icon: '💰',
    badgeClass: 'bg-yellow-950/85 text-yellow-200 border-yellow-400/50',
    keywords: [
      'บัญชี', 'รายรับ', 'รายจ่าย', 'จดบัญชี', 'ออมเงิน', 'เก็บเงิน', 'จ่ายบิล', 'ค่าน้ำ', 'ค่าไฟ',
      'ค่าเน็ต', 'ค่าเช่า', 'บัตรเครดิต', 'โอนเงิน', 'เช็กยอด', 'งบประมาณ', 'ลงทุน', 'หุ้น', 'กองทุน',
      'ภาษี', 'ใบเสร็จ', 'ธนาคาร', 'หนี้', 'budget', 'finance', 'save money', 'bill', 'tax', 'invest', 'ledger'
    ],
    quickModifiers: ['ประจำวัน', 'ให้ครบทุกรายการ', 'เช็กยอดคงเหลือ']
  },
  creative: {
    id: 'creative', name: 'สร้างสรรค์', icon: '🎨',
    badgeClass: 'bg-pink-950/85 text-pink-200 border-pink-400/50',
    keywords: [
      'วาดรูป', 'วาดภาพ', 'สเก็ตช์', 'เขียนนิยาย', 'เขียนบทความ', 'เขียนไดอารี่', 'บันทึกประจำวัน',
      'ถ่ายรูป', 'ตัดต่อ', 'ทำคลิป', 'อัดเสียง', 'แต่งเพลง', 'เล่นดนตรี', 'ซ้อมกีตาร์', 'ซ้อมเปียโน',
      'ร้องเพลง', 'ทำบล็อก', 'ครีเอท', 'ไอเดีย', 'งานอดิเรก', 'draw', 'paint', 'write', 'journal', 'video', 'music', 'guitar', 'photo'
    ],
    quickModifiers: ['1 ชิ้น', '30 นาที', 'ร่างไอเดีย 3 ข้อ', 'วันละ 1 หน้า']
  },
  general: {
    id: 'general', name: 'ไม่ทราบ', icon: '❓',
    badgeClass: 'bg-slate-800/90 text-slate-300 border-slate-500/60',
    keywords: [],
    quickModifiers: ['15 นาที', 'ให้เสร็จวันนี้', 'เริ่มทำ 5 นาทีแรก']
  }
};

const QUEST_IDEA_BANK = {
  work: {
    main: [
      'ปิดงานชิ้นสำคัญที่สุดของโปรเจกต์ให้เสร็จ 1 ชิ้น',
      'ทำเอกสาร/สไลด์นำเสนอหลักให้เสร็จสมบูรณ์',
      'เขียนและทดสอบฟีเจอร์หลักของงานให้พร้อมส่ง',
      'วางแผนงานประจำสัปดาห์และจัดลำดับความสำคัญทั้งหมด'
    ],
    side: [
      'เคลียร์อีเมลและข้อความงานที่ค้างอยู่ทั้งหมด',
      'ตรวจทานและแก้ไขงานย่อยให้เรียบร้อย 1 รายการ',
      'อัปเดตความคืบหน้างานและจดสิ่งที่ต้องทำพรุ่งนี้',
      'จัดระเบียบไฟล์งานในเครื่องให้หาง่าย'
    ],
    errand: [
      'ตอบข้อความสำคัญที่ค้างไว้',
      'เช็กตารางนัดหมายของพรุ่งนี้',
      'ส่งไฟล์หรือยืนยันรายละเอียดงานสั้น ๆ',
      'จดโน้ตไอเดียงานลงสมุด 3 ข้อ'
    ],
    habit: [
      'วางแผน 3 งานสำคัญก่อนเริ่มทำงานทุกเช้า',
      'เคลียร์ Inbox งานให้เป็นศูนย์ก่อนเลิกงาน',
      'ทบทวนความคืบหน้างานวันละ 5 นาที'
    ]
  },
  study: {
    main: [
      'เรียนคอร์สออนไลน์หรืออ่านตำราหลักให้จบ 1 บทพร้อมจดสรุป',
      'ทำข้อสอบจำลอง (Mock Test) 1 ชุดเต็มและตรวจคำตอบ',
      'เขียนสรุปเนื้อหาวิชาที่เรียนเป็นแผนภาพ Mind Map',
      'ฝึกทำโปรเจกต์หรือโจทย์ฝึกหัดเชิงลึก 60 นาที'
    ],
    side: [
      'อ่านหนังสือพัฒนาตัวเองหรือตำราเรียน 20 หน้า',
      'ฝึกภาษา (ฟัง + อ่าน + ไวยากรณ์) 30 นาที',
      'ทบทวนโน้ตที่จดไว้และทำ Flashcards 15 คำ',
      'ดูคลิปสอนหรือฟังพอดแคสต์ความรู้ 1 ตอนพร้อมจดประเด็น'
    ],
    errand: [
      'ท่องคำศัพท์ใหม่ 10 คำ',
      'อ่านบทความสั้น ๆ 1 เรื่อง',
      'เช็กตารางเรียนหรือวันส่งการบ้าน',
      'เปิดทบทวนโน้ตเก่า 5 นาที'
    ],
    habit: [
      'อ่านหนังสืออย่างน้อยวันละ 15 นาที',
      'ฝึกภาษาและท่องศัพท์วันละ 10 คำ',
      'ฟังพอดแคสต์ภาษาต่างประเทศวันละ 10 นาที'
    ]
  },
  health: {
    main: [
      'ออกกำลังกายแบบเต็มโปรแกรม (เวท/คาร์ดิโอ) 45 นาที',
      'ออกไปวิ่งหรือเดินเร็วให้ครบ 5 กิโลเมตร',
      'ทำอาหารสุขภาพเตรียมไว้สำหรับมื้อหลัก',
      'ตรวจเช็กสุขภาพหรือวางแผนตารางออกกำลังกายทั้งสัปดาห์'
    ],
    side: [
      'ออกกำลังกายเบา ๆ หรือโยคะยืดเหยียด 20 นาที',
      'เดินรับแดดและสูดอากาศนอกบ้าน 15 นาที',
      'เตรียมน้ำดื่มและอาหารว่างสุขภาพไว้ใกล้มือ',
      'ทำสมาธิและฝึกหายใจลึก 10 นาที'
    ],
    errand: [
      'ดื่มน้ำเปล่าให้ครบ 2 แก้วตอนนี้',
      'ลุกขึ้นยืดเส้นยืดสายพักสายตา 5 นาที',
      'ทานวิตามินหรือยาให้ครบตามเวลา',
      'เตรียมชุดออกกำลังกายไว้สำหรับพรุ่งนี้'
    ],
    habit: [
      'ดื่มน้ำเปล่าอย่างน้อยวันละ 2 ลิตร',
      'ออกกำลังกายอย่างน้อยวันละ 20 นาที',
      'เข้านอนก่อน 23:00 น. และงดจอก่อนนอน 30 นาที',
      'ยืดเหยียดร่างกายตอนเช้า 5 นาที'
    ]
  },
  life: {
    main: [
      'ทำความสะอาดใหญ่และจัดระเบียบห้องนอนให้เรียบร้อย',
      'ซักผ้า ตากผ้า และพับผ้าที่ค้างไว้ให้หมด',
      'ไปจ่ายตลาดซื้อของสดและของใช้เข้าบ้านให้ครบ',
      'เคลียร์ของที่ไม่ใช้แล้วเพื่อจัดพื้นที่บ้านใหม่'
    ],
    side: [
      'จัดโต๊ะทำงานและเช็ดทำความสะอาดอุปกรณ์ 15 นาที',
      'ล้างจานและเก็บครัวให้สะอาดเรียบร้อย',
      'กวาดพื้นและถูพื้นห้องหลัก',
      'เตรียมเสื้อผ้าและกระเป๋าสำหรับวันพรุ่งนี้'
    ],
    errand: [
      'นำขยะไปทิ้งและเปลี่ยนถุงขยะใหม่',
      'รดน้ำต้นไม้รอบบ้าน',
      'เช็กของใช้ในห้องน้ำที่ใกล้หมด',
      'เก็บของบนโต๊ะให้เข้าที่ 5 นาที'
    ],
    habit: [
      'จัดเตียงทันทีหลังตื่นนอน',
      'จัดโต๊ะทำงานให้โล่งก่อนนอน 5 นาที',
      'ล้างจานทันทีหลังทานอาหารเสร็จ'
    ]
  },
  finance: {
    main: [
      'สรุปรายรับ-รายจ่ายประจำสัปดาห์และวางงบประมาณใหม่',
      'ตรวจสอบบิลค่าใช้จ่ายรายเดือนทั้งหมดและชำระให้ครบ',
      'วางแผนเป้าหมายการออมและการลงทุนประจำเดือน',
      'เคลียร์ใบเสร็จและจัดหมวดหมู่ค่าใช้จ่ายย้อนหลัง'
    ],
    side: [
      'เช็กยอดเงินคงเหลือในทุกบัญชีให้ตรงกับสมุดบัญชี',
      'โอนเงินออมแยกเข้าบัญชีเก็บเงินทันที',
      'ตรวจสอบรายการหักอัตโนมัติ (Subscription) ที่ไม่ได้ใช้',
      'คำนวณงบค่าอาหารและค่าเดินทางสำหรับสัปดาห์นี้'
    ],
    errand: [
      'บันทึกรายรับ-รายจ่ายวันนี้ลงสมุดบัญชี',
      'เก็บรวบรวมใบเสร็จของวันนี้ให้ครบ',
      'เช็กวันครบกำหนดจ่ายค่าน้ำ/ค่าไฟ'
    ],
    habit: [
      'จดบันทึกรายรับ-รายจ่ายทุกวันก่อนนอน',
      'ออมเงินเล็กน้อยเข้ากระปุกทุกวัน',
      'เช็กงบก่อนกดสั่งซื้อของออนไลน์'
    ]
  },
  creative: {
    main: [
      'สร้างผลงานชิ้นหลัก (วาดรูป/เขียน/ตัดต่อคลิป) ให้เสร็จ 1 ชิ้น',
      'เขียนบทความหรือนิยายให้ได้ 500–1,000 คำ',
      'ซ้อมดนตรีหรือฝึกทักษะสร้างสรรค์แบบจริงจัง 45 นาที',
      'วางโครงเรื่องหรือ Storyboard โปรเจกต์สร้างสรรค์ใหม่'
    ],
    side: [
      'สเก็ตช์ภาพหรือร่างไอเดียสร้างสรรค์ 20 นาที',
      'เขียนไดอารี่สะท้อนความคิดประจำวัน 1 หน้า',
      'แต่งรูปหรือตัดต่อคลิปสั้น 1 ชิ้น',
      'หาแรงบันดาลใจและเก็บ Reference ใส่บอร์ด 5 ตัวอย่าง'
    ],
    errand: [
      'จดไอเดียใหม่ที่แวบเข้ามาลงสมุด 3 ข้อ',
      'ถ่ายรูปมุมสวย ๆ รอบตัววันนี้ 1 รูป',
      'ฝึกวาดเส้นหรือซ้อมคอร์ดสั้น ๆ 5 นาที'
    ],
    habit: [
      'เขียนไดอารี่สั้น ๆ วันละ 3 บรรทัดก่อนนอน',
      'ฝึกวาดรูปหรือซ้อมดนตรีวันละ 15 นาที',
      'จดสิ่งดี ๆ ที่เกิดขึ้นวันนี้ 3 อย่าง'
    ]
  }
};

let qeSelectedCategory = 'general';
let qeCategoryManuallyPicked = false;
let qeHelperCategory = 'work';
let qeHelperOpen = false;
let qeAllowMismatchOnce = false;

function getCategoryMeta(catId) {
  return QUEST_CATEGORIES[catId] || QUEST_CATEGORIES.general;
}

function detectQuestCategory(title) {
  const text = String(title || '').trim().toLowerCase();
  if (!text) return { category: null, confidence: 0, matchedKeyword: '' };

  let bestCat = null;
  let bestScore = 0;
  let bestKw = '';

  Object.values(QUEST_CATEGORIES).forEach(cat => {
    if (cat.id === 'general') return;
    let score = 0;
    let longestKw = '';
    cat.keywords.forEach(kw => {
      const k = kw.toLowerCase();
      if (text.includes(k)) {
        // Longer keyword matches carry stronger weight
        const weight = k.length >= 5 ? 3 : 2;
        score += weight;
        if (k.length > longestKw.length) longestKw = kw;
      }
    });
    if (score > bestScore) {
      bestScore = score;
      bestCat = cat.id;
      bestKw = longestKw;
    }
  });

  return { category: bestCat, confidence: bestScore, matchedKeyword: bestKw };
}

function validateQuestInput(title, selectedCat) {
  const clean = String(title || '').trim();
  if (clean.length < 2) {
    return { level: 'error', msg: 'ชื่อเควสต์สั้นเกินไป กรุณาพิมพ์อย่างน้อย 2 ตัวอักษร' };
  }
  // Detect obvious gibberish (only repeated same char or no letters at all — Unicode-safe for Thai!)
  if (/^(.)\1{2,}$/.test(clean) || !/[\p{L}]/u.test(clean)) {
    return { level: 'error', msg: 'ดูเหมือนจะพิมพ์ตัวอักษรซ้ำหรือไม่มีตัวอักษรเลย ลองตั้งชื่อเควสต์ที่อ่านรู้เรื่องหรือกด "💡 ช่วยคิดคำ" นะครับ' };
  }

  const detected = detectQuestCategory(clean);
  if (detected.category && selectedCat && selectedCat !== 'general' && detected.category !== selectedCat) {
    const detMeta = getCategoryMeta(detected.category);
    const selMeta = getCategoryMeta(selectedCat);
    return {
      level: 'mismatch',
      suggestedCat: detected.category,
      matchedKeyword: detected.matchedKeyword,
      msg: `คำว่า "${detected.matchedKeyword}" น่าจะอยู่ในหมวด ${detMeta.icon} ${detMeta.name} มากกว่า ${selMeta.icon} ${selMeta.name}`
    };
  }

  // If no category keywords matched at all and selected is 'general' (ไม่ทราบ), warn about 50% EXP/Gold penalty
  if (!detected.category && (!selectedCat || selectedCat === 'general')) {
    return {
      level: 'unknown',
      msg: `ระบบไม่ทราบว่า "${clean}" คือกิจกรรมหมวดใด — หากบันทึกในหมวด ❓ ไม่ทราบ จะไม่ได้ Stat และได้ EXP/Gold เหลือ 50% (ลองขยายความใส่คำกริยา หรือเลือกหมวดที่ตรง / กด 💡 ช่วยคิดคำ)`
    };
  }

  return { level: 'ok', detected };
}

function resetQuestEditorHelperState(existingTask = null) {
  qeAllowMismatchOnce = false;
  if (existingTask && existingTask.category && QUEST_CATEGORIES[existingTask.category]) {
    qeSelectedCategory = existingTask.category;
    qeCategoryManuallyPicked = true;
    qeHelperCategory = existingTask.category === 'general' ? 'work' : existingTask.category;
  } else {
    qeSelectedCategory = 'general';
    qeCategoryManuallyPicked = false;
    qeHelperCategory = 'work';
  }
  qeHelperOpen = false;
  updateQuestHelperUI();
}

function onQuestTitleInput() {
  const title = document.getElementById('qe-input')?.value || '';
  qeAllowMismatchOnce = false;

  const detected = detectQuestCategory(title);
  if (!qeCategoryManuallyPicked) {
    qeSelectedCategory = detected.category || 'general';
  }

  updateQuestHelperUI();
  if (typeof renderQuestMemorySuggestions === 'function') renderQuestMemorySuggestions();
}

function selectQuestCategory(catId, isManual = true) {
  playSfx('click');
  qeSelectedCategory = QUEST_CATEGORIES[catId] ? catId : 'general';
  qeCategoryManuallyPicked = isManual;
  qeAllowMismatchOnce = false;
  if (catId !== 'general') qeHelperCategory = catId;
  updateQuestHelperUI();
}

function acceptSuggestedCategory(catId) {
  playSfx('click');
  qeSelectedCategory = catId;
  qeCategoryManuallyPicked = false;
  qeAllowMismatchOnce = false;
  updateQuestHelperUI();
}

function confirmMismatchOverride() {
  qeAllowMismatchOnce = true;
  updateQuestHelperUI();
}

function toggleQuestIdeaHelper() {
  playSfx('click');
  qeHelperOpen = !qeHelperOpen;
  if (qeSelectedCategory !== 'general') qeHelperCategory = qeSelectedCategory;
  updateQuestHelperUI();
}

function setIdeaHelperCategory(catId) {
  playSfx('click');
  qeHelperCategory = catId;
  updateQuestHelperUI();
}

function shuffleIdeaHelper() {
  playSfx('click');
  updateQuestHelperUI(true);
}

function applyQuestIdea(ideaText, catId) {
  playSfx('click');
  const input = document.getElementById('qe-input');
  if (input) {
    input.value = ideaText;
    input.focus();
  }
  qeSelectedCategory = catId || 'general';
  qeCategoryManuallyPicked = false;
  qeAllowMismatchOnce = false;
  updateQuestHelperUI();
  if (typeof renderQuestMemorySuggestions === 'function') renderQuestMemorySuggestions();
}

function appendQuestModifier(modText) {
  playSfx('click');
  const input = document.getElementById('qe-input');
  if (!input) return;
  const cur = input.value.trim();
  if (!cur) return;
  if (cur.includes(modText)) return;
  input.value = `${cur} ${modText}`;
  input.focus();
  onQuestTitleInput();
}

function updateQuestHelperUI(forceShuffle = false) {
  const title = document.getElementById('qe-input')?.value || '';
  const catPillsEl = document.getElementById('qe-category-pills');
  const detectBadgeEl = document.getElementById('qe-detect-badge');
  const guardBoxEl = document.getElementById('qe-guard-box');
  const modBoxEl = document.getElementById('qe-modifier-chips');
  const helperPanel = document.getElementById('qe-idea-panel');
  const helperCatsEl = document.getElementById('qe-idea-cats');
  const helperListEl = document.getElementById('qe-idea-list');
  const helperBtn = document.getElementById('btn-qe-helper');

  const detected = detectQuestCategory(title);
  const validation = title.trim() ? validateQuestInput(title, qeSelectedCategory) : { level: 'ok', detected };

  // 1. Auto-detect status badge
  if (detectBadgeEl) {
    if (detected.category) {
      const m = getCategoryMeta(detected.category);
      detectBadgeEl.textContent = `✨ ตรวจพบ: ${m.icon} ${m.name}`;
      detectBadgeEl.className = 'text-[10px] font-bold text-emerald-300';
    } else if (title.trim()) {
      detectBadgeEl.textContent = qeSelectedCategory === 'general' ? '❓ ไม่ทราบ (EXP/Gold 50%, 0 Stat)' : `เลือกหมวดเอง: ${getCategoryMeta(qeSelectedCategory).icon} ${getCategoryMeta(qeSelectedCategory).name}`;
      detectBadgeEl.className = qeSelectedCategory === 'general' ? 'text-[10px] font-bold text-amber-300' : 'text-[10px] text-sky-300 font-bold';
    } else {
      detectBadgeEl.textContent = 'พิมพ์ชื่อเควสต์ ระบบจะเดาหมวดให้อัตโนมัติ';
      detectBadgeEl.className = 'text-[10px] text-slate-400';
    }
  }

  // 2. Category pills
  if (catPillsEl) {
    catPillsEl.innerHTML = Object.values(QUEST_CATEGORIES).map(cat => {
      const active = cat.id === qeSelectedCategory;
      return `
        <button type="button" onclick="selectQuestCategory('${cat.id}', true)" class="px-2 py-1 rounded-lg text-[10px] font-bold border transition shrink-0 ${active ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow' : 'bg-obsidian/80 border-slate-700 text-slate-400 hover:text-slate-200'}">
          ${cat.icon} ${cat.name}
        </button>
      `;
    }).join('');
  }

  // 3. Mismatch / Invalid Guard Warning Box
  if (guardBoxEl) {
    if (validation.level === 'error') {
      guardBoxEl.classList.remove('hidden');
      guardBoxEl.className = 'p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-[11px] text-rose-200 space-y-1';
      guardBoxEl.innerHTML = `<div class="font-bold">🚫 ${escapeHtml(validation.msg)}</div>`;
    } else if (validation.level === 'mismatch' && !qeAllowMismatchOnce) {
      const sug = getCategoryMeta(validation.suggestedCat);
      guardBoxEl.classList.remove('hidden');
      guardBoxEl.className = 'p-2.5 rounded-xl bg-amber-950/60 border border-amber-400/60 text-[11px] text-amber-100 space-y-2';
      guardBoxEl.innerHTML = `
        <div class="font-bold text-amber-200">⚠️ หมวดหมู่ดูไม่ตรงกับชื่อเควสต์</div>
        <div class="text-[10px] text-amber-100/90">${escapeHtml(validation.msg)}</div>
        <div class="flex gap-1.5">
          <button type="button" onclick="acceptSuggestedCategory('${sug.id}')" class="rpg-btn rpg-btn-emerald rpg-btn-xs flex-1">เปลี่ยนเป็น ${sug.icon} ${sug.name}</button>
          <button type="button" onclick="confirmMismatchOverride()" class="rpg-btn rpg-btn-slate rpg-btn-xs">ยืนยันหมวดเดิม</button>
        </div>
      `;
    } else if (validation.level === 'unknown') {
      guardBoxEl.classList.remove('hidden');
      guardBoxEl.className = 'p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/45 text-[10px] text-amber-200/95 space-y-1.5';
      guardBoxEl.innerHTML = `
        <div class="font-bold text-amber-300">❓ หมวดไม่ทราบ (ได้รางวัลลดลง 50% &amp; ไม่ได้ Stat)</div>
        <div class="text-slate-300 leading-relaxed">${escapeHtml(validation.msg)}</div>
      `;
    } else {
      guardBoxEl.classList.add('hidden');
    }
  }

  // 4. Quick Wording Enhancer Chips (when user typed a short title)
  if (modBoxEl) {
    const clean = title.trim();
    if (clean.length >= 2 && clean.length <= 24) {
      const catMeta = getCategoryMeta(detected.category || qeSelectedCategory);
      const mods = (catMeta.quickModifiers || []).filter(m => !clean.includes(m));
      if (mods.length) {
        modBoxEl.classList.remove('hidden');
        modBoxEl.innerHTML = `<span class="text-[9px] text-slate-400 shrink-0">เติมรายละเอียด:</span>` +
          mods.map(m => `<button type="button" onclick="appendQuestModifier('${escapeHtml(m)}')" class="px-2 py-0.5 rounded-full bg-purple-950/70 border border-purple-400/40 text-purple-200 text-[9px] font-bold hover:bg-purple-900 shrink-0">+ ${escapeHtml(m)}</button>`).join('');
      } else {
        modBoxEl.classList.add('hidden');
      }
    } else {
      modBoxEl.classList.add('hidden');
    }
  }

  // 5. Idea Helper Panel
  if (helperBtn) {
    helperBtn.className = qeHelperOpen
      ? 'rpg-btn rpg-btn-purple rpg-btn-xs shrink-0'
      : 'rpg-btn rpg-btn-wood rpg-btn-xs shrink-0';
  }
  if (helperPanel) {
    helperPanel.classList.toggle('hidden', !qeHelperOpen);
  }
  if (qeHelperOpen && helperCatsEl && helperListEl) {
    const helperCatKeys = Object.keys(QUEST_IDEA_BANK);
    helperCatsEl.innerHTML = helperCatKeys.map(cid => {
      const m = getCategoryMeta(cid);
      const act = cid === qeHelperCategory;
      return `<button type="button" onclick="setIdeaHelperCategory('${cid}')" class="px-2 py-1 rounded-lg text-[10px] font-bold border shrink-0 ${act ? 'bg-purple-500/30 border-purple-400 text-purple-100' : 'bg-obsidian border-slate-700 text-slate-400'}">${m.icon} ${m.name}</button>`;
    }).join('');

    const qType = questEditorCtx?.type || 'side';
    const bank = QUEST_IDEA_BANK[qeHelperCategory]?.[qType] || QUEST_IDEA_BANK.work.side;
    const displayList = forceShuffle ? [...bank].sort(() => Math.random() - 0.5) : bank;
    helperListEl.innerHTML = displayList.slice(0, 4).map(idea => `
      <button type="button" onclick="applyQuestIdea('${escapeHtml(idea)}', '${qeHelperCategory}')" class="w-full text-left px-2.5 py-2 rounded-xl bg-obsidian/90 hover:bg-purple-950/40 border border-slate-700/80 hover:border-purple-400/60 text-[11px] text-slate-200 font-medium transition flex items-center justify-between gap-2">
        <span class="leading-snug">${escapeHtml(idea)}</span>
        <span class="text-[9px] font-extrabold text-amber-300 shrink-0">ใช้คำนี้</span>
      </button>
    `).join('');
  }
}
