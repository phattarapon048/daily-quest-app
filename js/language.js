// ==================== HYBRID LANGUAGE HALL ====================
function openLanguageSheet() {
  resetExamUI();
  document.getElementById('language-sheet').classList.remove('hidden');
  renderLanguageSheet();
}

function resetExamUI() {
  activeExam = null;
  const intro = document.getElementById('exam-intro-box');
  const act = document.getElementById('exam-active-box');
  const res = document.getElementById('exam-result-box');
  if (intro) intro.classList.remove('hidden');
  if (act) { act.classList.add('hidden'); act.innerHTML = ''; }
  if (res) { res.classList.add('hidden'); res.innerHTML = ''; }
}

function selectLanguage(id) {
  state.languages.selected = id;
  resetExamUI();
  saveState();
  renderLanguageSheet();
}

function toggleSelectedLangActive() {
  const id = state.languages.selected;
  state.languages.tracks[id].active = !state.languages.tracks[id].active;
  saveState();
  renderLanguageSheet();
  render();
}

function postponeLangExam() {
  state.languages.daysUntilExam += 3;
  addLog('⏳ ขอเลื่อนรอบสอบภาษา +3 วัน (ฟรี)', 'info');
  showToast('เลื่อนรอบสอบภาษา +3 วันแล้ว', 'info');
  saveState();
  render();
}

function switchLangTab(t) {
  currentLangTab = t;
  ['dash', 'exam', 'pass'].forEach(k => {
    document.getElementById(`langpanel-${k}`).classList.toggle('hidden', k !== t);
    document.getElementById(`langtab-${k}`).className = k === t
      ? 'py-2.5 text-[11px] font-bold border-b-2 border-purple-400 text-purple-200'
      : 'py-2.5 text-[11px] font-bold border-b-2 border-transparent text-slate-400';
  });
  renderLanguageSheet();
}

function logLangStudy(kind) {
  const id = state.languages.selected;
  const track = state.languages.tracks[id];
  const base = kind === 'study' ? 25 : 15;
  const xp = Math.round(base * (state.activeBuffs.expMult || 1));
  track.xp += xp;
  addLog(`📚 ฝึก${LANG_CONFIG[id].name} (+${xp} Lang XP)`, 'level');
  showToast(`+${xp} Lang XP (${LANG_CONFIG[id].flag})`, 'level');
  saveState();
  renderLanguageSheet();
  render();
}

function claimPassReward(lv) {
  const id = state.languages.selected;
  const track = state.languages.tracks[id];
  if (Math.floor(track.xp / 100) < lv || track.claimed.includes(lv)) return;
  const rew = PASS_REWARDS.find(r => r.lv === lv);
  if (!rew) return;
  rew.give(state);
  track.claimed.push(lv);
  addLog(`🎖️ รับรางวัล ${LANG_CONFIG[id].name} Pass Lv.${lv}: ${rew.label}`, 'gold');
  showToast(`🎖️ รับ ${rew.label}!`, 'gold');
  saveState();
  renderLanguageSheet();
  render();
}

function toggleJsonImportBox() {
  document.getElementById('exam-json-box').classList.toggle('hidden');
}

function importCustomExamJson() {
  const raw = document.getElementById('exam-json-input')?.value.trim();
  if (!raw) {
    showToast('กรุณาวาง JSON ชุดข้อสอบก่อน', 'danger');
    return;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) throw new Error('Invalid format');
    startMiniExam(parsed);
    showToast(`นำเข้าข้อสอบ ${parsed.length} ข้อเรียบร้อย!`, 'success');
  } catch (err) {
    showToast('รูปแบบ JSON ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง', 'danger');
  }
}

function startMiniExam(customQuestions = null) {
  const id = state.languages.selected;
  const cfg = LANG_CONFIG[id];
  const questions = customQuestions || cfg.questions;
  activeExam = { langId: id, questions, idx: 0, score: 0, skillHits: {}, skillTotals: {}, answers: [] };
  document.getElementById('exam-intro-box').classList.add('hidden');
  document.getElementById('exam-result-box').classList.add('hidden');
  document.getElementById('exam-active-box').classList.remove('hidden');
  renderActiveExamQ();
}

function speakExamText(text, code) {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = code;
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } else showToast('ไม่รองรับเสียงอ่าน กรุณาดูสคริปต์สำรอง', 'info');
  } catch (e) { showToast('เล่นเสียงไม่สำเร็จ กรุณาดูสคริปต์สำรอง', 'info'); }
}

function renderActiveExamQ() {
  if (!activeExam || !activeExam.questions || activeExam.idx >= activeExam.questions.length) return;
  const cfg = LANG_CONFIG[activeExam.langId];
  const q = activeExam.questions[activeExam.idx];
  document.getElementById('exam-active-box').innerHTML = `
    <div class="p-3.5 rounded-xl bg-obsidian/85 border border-purple-500/40 space-y-3">
      <div class="flex justify-between text-[11px]">
        <span class="px-2 py-0.5 rounded bg-purple-500/25 text-purple-200 font-bold">${escapeHtml(q.skill || 'General')}</span>
        <span class="text-slate-400">ข้อ ${activeExam.idx + 1}/${activeExam.questions.length}</span>
      </div>
      ${q.audio ? `
        <div class="p-2.5 rounded-xl bg-guild border border-indigo-500/30 space-y-1.5">
          <button onclick="speakExamText('${String(q.audio).replace(/'/g, "\\'")}', '${cfg.speechCode}')" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">🔊 ฟังเสียงเจ้าของภาษา</button>
          <details class="text-[10px] text-slate-400"><summary class="cursor-pointer">ดูสคริปต์สำรอง</summary><p class="mt-1 text-slate-200 italic">"${escapeHtml(q.audio)}"</p></details>
        </div>
      ` : ''}
      ${q.passage ? `<div class="p-2.5 rounded-xl bg-guild border border-slate-700 text-xs text-amber-100">${escapeHtml(q.passage)}</div>` : ''}
      <p class="text-xs font-bold text-white leading-relaxed">${escapeHtml(q.q)}</p>
      <div class="space-y-2">
        ${(q.opts || []).map((opt, idx) => `
          <button onclick="answerExamQ(${idx})" class="w-full text-left touch-target px-3 rounded-xl bg-guild hover:bg-purple-900/40 border border-slate-700 text-xs text-slate-100 active:scale-[0.99] transition">${idx + 1}. ${escapeHtml(opt)}</button>
        `).join('')}
      </div>
    </div>
  `;
}

function answerExamQ(choice) {
  if (!activeExam) return;
  const q = activeExam.questions[activeExam.idx];
  if (!q) return;
  const ok = choice === q.ans;
  if (ok) activeExam.score += 1;
  const sk = q.skill || 'Grammar';
  activeExam.skillTotals[sk] = (activeExam.skillTotals[sk] || 0) + 1;
  if (ok) activeExam.skillHits[sk] = (activeExam.skillHits[sk] || 0) + 1;
  activeExam.answers.push({ skill: sk, ok, exp: q.exp || '' });
  activeExam.idx += 1;
  if (activeExam.idx >= activeExam.questions.length) finishMiniExam();
  else renderActiveExamQ();
}

function finishMiniExam() {
  if (!activeExam) return;
  const exam = activeExam;
  activeExam = null;

  const cfg = LANG_CONFIG[exam.langId];
  const track = state.languages.tracks[exam.langId];
  const pct = Math.round((exam.score / exam.questions.length) * 100);

  ['Listening', 'Reading', 'Grammar', 'Vocabulary'].forEach(sk => {
    if (exam.skillTotals[sk]) {
      const skPct = Math.round(((exam.skillHits[sk] || 0) / exam.skillTotals[sk]) * 100);
      track.skills[sk] = Math.round((track.skills[sk] * 0.5) + (skPct * 0.5));
    }
  });

  const langXp = Math.round((pct >= 80 ? 100 : 80) * (state.activeBuffs.expMult || 1));
  const gExp = Math.round(60 * getTotalExpMult(false));
  const gold = Math.round(30 * (state.activeBuffs.goldMult || 1));
  track.xp += langXp;
  state.gold += gold;
  state.languages.examDoneThisWeek = true;
  gainExp(gExp);
  let boxNote = '';
  if (pct >= 80) { state.lootBoxes.rare += 1; boxNote = ' + 🧰 กล่องเงิน!'; }

  track.history.unshift({ dateStr: formatThaiShortDate(state.activeDate), mode: 'Weekly', score: pct });
  if (track.history.length > 8) track.history.pop();

  addLog(`🎓 จบสอบ ${cfg.name} ได้ ${pct}% (+${gExp} EXP, +${gold}G, +${langXp} Lang XP${boxNote})`, 'level');
  showToast(`จบสอบได้ ${pct}%!${boxNote}`, 'level');

  const actBox = document.getElementById('exam-active-box');
  actBox.classList.add('hidden');
  actBox.innerHTML = '';

  const resBox = document.getElementById('exam-result-box');
  resBox.classList.remove('hidden');
  resBox.innerHTML = `
    <div class="p-3.5 rounded-xl bg-obsidian/85 border border-emerald-500/40 space-y-2.5">
      <div class="flex items-center justify-between">
        <h4 class="text-sm font-bold text-emerald-300">คะแนน: ${exam.score}/${exam.questions.length} (${pct}%)</h4>
        <button onclick="resetExamUI()" class="px-2.5 py-1 rounded-lg bg-purple-600/30 text-purple-200 text-[11px] font-bold">ทำใหม่</button>
      </div>
      <p class="text-[11px] text-amber-200">+${gExp} EXP | +${gold}G | +${langXp} Lang XP${boxNote}</p>
      <div class="space-y-1 text-[11px]">
        ${exam.answers.map(a => `<div class="p-1.5 rounded ${a.ok ? 'bg-emerald-950/40 text-emerald-200' : 'bg-rose-950/40 text-rose-200'}">${a.ok ? '✅' : '❌'} <strong>${a.skill}:</strong> ${escapeHtml(a.exp)}</div>`).join('')}
      </div>
    </div>
  `;
  saveState();
  render();
}

function submitExternalRankUp(e) {
  e.preventDefault();
  const l = parseInt(document.getElementById('ext-l').value, 10) || 0;
  const r = parseInt(document.getElementById('ext-r').value, 10) || 0;
  const g = parseInt(document.getElementById('ext-g').value, 10) || 0;
  const v = parseInt(document.getElementById('ext-v').value, 10) || 0;
  const avg = Math.round((l + r + g + v) / 4);
  const minS = Math.min(l, r, g, v);
  const id = state.languages.selected;
  const track = state.languages.tracks[id];
  const cfg = LANG_CONFIG[id];
  const req = track.rankIdx >= 2 ? 80 : 75;

  track.skills = { Listening: l, Reading: r, Grammar: g, Vocabulary: v };
  track.history.unshift({ dateStr: formatThaiShortDate(state.activeDate), mode: 'Rank-Up', score: avg });

  if (avg >= req && minS >= 50) {
    if (track.rankIdx < cfg.ranks.length - 1) { track.rankIdx += 1; track.xp = 0; track.claimed = []; }
    state.lootBoxes.legendary += 1;
    state.gold += 100;
    gainExp(200);
    addLog(`🏆 ผ่าน Dual Gate (${avg}%)! เลื่อนระดับ ${cfg.name} เป็น ${cfg.ranks[track.rankIdx]} รับ 🌌 กล่องตำนาน!`, 'level');
    showToast(`🏆 เลื่อนระดับเป็น ${cfg.ranks[track.rankIdx]}! รับ 🌌 กล่องตำนาน`, 'level');
  } else {
    showToast(`ยังไม่ผ่าน Dual Gate (ต้องเฉลี่ย ≥${req}% และทุกทักษะ ≥50%)`, 'danger');
  }
  saveState();
  renderLanguageSheet();
  render();
}

function renderLanguageSheet() {
  const sel = state.languages.selected;
  const cfg = LANG_CONFIG[sel];
  const track = state.languages.tracks[sel];

  document.getElementById('lang-pills').innerHTML = Object.values(LANG_CONFIG).map(c => {
    const t = state.languages.tracks[c.id];
    return `<button onclick="selectLanguage('${c.id}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border whitespace-nowrap ${c.id === sel ? 'bg-purple-500/30 border-purple-400 text-white' : 'bg-guild border-slate-700 text-slate-400'} ${!t.active ? 'opacity-50' : ''}">${c.flag} ${c.ranks[t.rankIdx]}</button>`;
  }).join('');

  const ab = document.getElementById('btn-lang-active');
  ab.textContent = track.active ? '🟢 Active' : '⚪ Paused';
  ab.className = track.active ? 'px-2.5 py-1 rounded-lg text-[10px] font-bold border bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shrink-0' : 'px-2.5 py-1 rounded-lg text-[10px] font-bold border bg-slate-800 border-slate-700 text-slate-400 shrink-0';

  const skEntries = Object.entries(track.skills || { Listening: 60, Reading: 60, Grammar: 60, Vocabulary: 60 });
  const avgSk = Math.round(skEntries.reduce((s, [, v]) => s + v, 0) / 4);
  const minEntry = skEntries.reduce((a, b) => (b[1] < a[1] ? b : a));
  const ready = avgSk >= 75 && minEntry[1] >= 60;

  document.getElementById('lang-dash-title').textContent = `${cfg.flag} ${cfg.name} — ${cfg.ranks[track.rankIdx]}`;
  const rPill = document.getElementById('lang-readiness-pill');
  rPill.textContent = ready ? '✅ พร้อมสอบ Rank-Up!' : `เฉลี่ย ${avgSk}% (สะสมพลัง)`;
  rPill.className = `px-2 py-0.5 rounded-full text-[10px] font-bold ${ready ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50' : 'bg-amber-500/20 text-amber-300'}`;
  document.getElementById('lang-weakest-warn').textContent = `⚠️ จุดอ่อน: ${minEntry[0]} (${minEntry[1]}%)`;

  document.getElementById('lang-skills-bars').innerHTML = skEntries.map(([k, v]) => `
    <div>
      <div class="flex justify-between text-[10px] mb-0.5"><span class="text-slate-300">${k}</span><span class="font-bold ${v < 60 ? 'text-rose-400' : 'text-emerald-300'} tabular-nums">${v}%</span></div>
      <div class="w-full h-2 bg-slate-900 rounded-full overflow-hidden"><div class="h-full ${v < 60 ? 'bg-rose-500' : 'bg-purple-500'} rounded-full" style="width:${v}%"></div></div>
    </div>
  `).join('');

  document.getElementById('lang-history-list').innerHTML = (track.history || []).length
    ? track.history.map(h => `<div class="flex justify-between p-1.5 rounded bg-guild border border-slate-800"><span class="text-slate-400">${h.dateStr} (${h.mode})</span><span class="font-bold text-amber-300">${h.score}%</span></div>`).join('')
    : `<div class="text-slate-500 text-center py-2">ยังไม่มีประวัติการสอบ</div>`;

  // External links
  document.getElementById('lang-external-links').innerHTML = cfg.links.map(l => `<a href="${l.url}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg bg-guild border border-purple-500/35 text-purple-200 text-[11px] font-semibold">↗ ${l.name}</a>`).join('');

  // Mastery Pass
  const pLv = Math.min(10, Math.floor(track.xp / 100));
  const rem = pLv >= 10 ? 100 : (track.xp % 100);
  document.getElementById('pass-header-title').textContent = `${cfg.flag} Pass Lv.${pLv} / 10`;
  document.getElementById('pass-header-xp').textContent = `${rem} / 100 XP`;
  document.getElementById('pass-xp-bar').style.width = `${rem}%`;

  document.getElementById('lang-pass-list').innerHTML = PASS_REWARDS.map(r => {
    const unl = pLv >= r.lv;
    const clm = track.claimed.includes(r.lv);
    return `
      <div class="p-2.5 rounded-xl border ${clm ? 'bg-emerald-950/25 border-emerald-500/30 opacity-75' : unl ? 'bg-purple-950/45 border-amber-400/60' : 'bg-obsidian/70 border-slate-800'} flex items-center justify-between gap-2">
        <div><span class="text-[9px] font-bold ${unl ? 'text-amber-300' : 'text-slate-500'}">LV.${r.lv} (${r.lv * 100} XP)</span><p class="text-xs font-semibold text-white">${r.label}</p></div>
        ${clm ? `<span class="text-[10px] font-bold text-emerald-400">✓ รับแล้ว</span>` : unl ? `<button onclick="claimPassReward(${r.lv})" class="px-3 py-1.5 rounded-lg bg-amber-500 text-obsidian text-[11px] font-extrabold shrink-0">รับของ</button>` : `<span class="text-[10px] text-slate-500">🔒</span>`}
      </div>
    `;
  }).join('');

  ['dash', 'exam', 'pass'].forEach(k => {
    document.getElementById(`langtab-${k}`).className = k === currentLangTab
      ? 'py-2.5 text-[11px] font-bold border-b-2 border-purple-400 text-purple-200'
      : 'py-2.5 text-[11px] font-bold border-b-2 border-transparent text-slate-400';
  });
}
