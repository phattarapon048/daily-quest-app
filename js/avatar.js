// ==================== HIGH-DETAIL DARK FANTASY SVG AVATAR RENDERER ====================
let avatarSvgCounter = 0;

function renderAvatarSVG(isLarge = false) {
  avatarSvgCounter += 1;
  const uid = 'av' + avatarSvgCounter;
  const cls = AVATAR_CLASSES.find(c => c.id === state.avatar.classId) || AVATAR_CLASSES[0];
  const eq = state.avatar.equipped;
  const injured = state.hp < 50;
  const radiant = state.hp >= 80;

  let ringOuter = '#64748b', ringInner = '#1e293b', runeColor = '#eab308', showSpikes = false, frameGlow = 'rgba(234,179,8,0.25)';
  if (eq.frame === 'wood') { ringOuter = '#8c6239'; ringInner = '#2b1b12'; runeColor = '#f59e0b'; }
  if (eq.frame === 'silver') { ringOuter = '#cbd5e1'; ringInner = '#334155'; runeColor = '#38bdf8'; showSpikes = true; frameGlow = 'rgba(56,189,248,0.35)'; }
  if (eq.frame === 'gold') { ringOuter = '#facc15'; ringInner = '#78350f'; runeColor = '#fef08a'; showSpikes = true; frameGlow = 'rgba(250,204,21,0.45)'; }
  if (eq.frame === 'astral') { ringOuter = '#f97316'; ringInner = '#450a0a'; runeColor = '#fde047'; showSpikes = true; frameGlow = 'rgba(249,115,22,0.55)'; }

  let auraSvg = '';
  if (eq.aura === 'emerald') {
    auraSvg = `
      <g class="aura-pulse">
        <circle cx="80" cy="78" r="56" fill="url(#${uid}-auraBlue)" opacity="0.7"/>
        <path d="M40 120 Q30 84 48 52 Q42 78 56 90 Q46 58 68 32 Q66 64 80 76 Q92 48 102 36 Q104 68 118 86 Q128 104 120 124 Z" fill="url(#${uid}-auraBlue)" opacity="0.55"/>
      </g>`;
  } else if (eq.aura === 'gold_halo') {
    auraSvg = `
      <g class="aura-pulse">
        <circle cx="80" cy="78" r="58" fill="url(#${uid}-auraRed)" opacity="0.75"/>
        <path d="M36 122 Q28 76 52 44 Q48 72 64 82 Q72 42 84 28 Q94 60 112 52 Q124 80 124 122 Z" fill="url(#${uid}-auraRed)" opacity="0.6"/>
      </g>`;
  } else if (eq.aura === 'celestial') {
    auraSvg = `
      <g class="aura-pulse">
        <circle cx="80" cy="78" r="58" fill="url(#${uid}-auraStorm)" opacity="0.75"/>
        <path d="M34 46 L50 64 L42 68 L56 88" fill="none" stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M126 44 L110 62 L118 66 L104 86" fill="none" stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M80 18 L74 34 L84 36 L76 52" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/>
      </g>`;
  }

  const wType = eq.weapon === 'default' ? cls.id : eq.weapon;
  let weaponSvg = '';
  if (wType === 'knight' || wType === 'broadsword') {
    const isSoul = wType === 'broadsword';
    weaponSvg = `
      <g transform="rotate(26 112 68)">
        <polygon points="112,10 120,24 118,98 106,98 104,24" fill="url(#${uid}-steel)" stroke="${isSoul ? '#38bdf8' : '#e2e8f0'}" stroke-width="1.3"/>
        <line x1="112" y1="22" x2="112" y2="92" stroke="${isSoul ? '#7dd3fc' : '#475569'}" stroke-width="2"/>
        <rect x="98" y="95" width="28" height="6" rx="2" fill="#d4af37" stroke="#78350f" stroke-width="1"/>
        <rect x="108" y="101" width="8" height="16" rx="1.5" fill="#451a03"/>
        <circle cx="112" cy="119" r="4.5" fill="#facc15" stroke="#78350f" stroke-width="1"/>
      </g>`;
  } else if (wType === 'mage' || wType === 'arcane_staff') {
    const isFire = wType === 'arcane_staff';
    weaponSvg = `
      <g transform="rotate(20 116 68)">
        <path d="M114 34 L114 128" stroke="#451a03" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M103 36 C102 20, 126 20, 125 36" fill="none" stroke="#d4af37" stroke-width="3"/>
        <circle cx="114" cy="27" r="9.5" fill="${isFire ? '#f97316' : '#a855f7'}" stroke="${isFire ? '#fef08a' : '#f0abfc'}" stroke-width="1.6"/>
        <circle cx="111" cy="24" r="3" fill="#ffffff" opacity="0.8"/>
      </g>`;
  } else if (wType === 'alchemist' || wType === 'glow_flask') {
    weaponSvg = `
      <g transform="rotate(-14 122 92)">
        <rect x="118" y="66" width="8" height="6" rx="1" fill="#92400e"/>
        <path d="M118 72 H126 V78 L135 94 A6 6 0 0 1 130 103 H114 A6 6 0 0 1 109 94 L118 78 Z" fill="#065f46" stroke="#6ee7b7" stroke-width="1.5"/>
        <path d="M113 88 H131 L134 94 A5 5 0 0 1 130 101 H114 A5 5 0 0 1 110 94 Z" fill="#34d399"/>
        <circle cx="120" cy="94" r="2" fill="#d1fae5"/>
        <circle cx="126" cy="91" r="1.5" fill="#d1fae5"/>
      </g>`;
  } else if (wType === 'archer') {
    weaponSvg = `
      <g transform="rotate(14 114 66)">
        <path d="M108 18 Q134 68 108 118" fill="none" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M108 18 Q128 68 108 118" fill="none" stroke="#eab308" stroke-width="1.2"/>
        <line x1="108" y1="18" x2="108" y2="118" stroke="#e2e8f0" stroke-width="1.2" opacity="0.85"/>
      </g>`;
  } else if (wType === 'starblade') {
    weaponSvg = `
      <g transform="rotate(25 112 68)">
        <polygon points="112,8 122,26 119,98 105,98 102,26" fill="url(#${uid}-star)" stroke="#fef08a" stroke-width="1.5"/>
        <path d="M112 18 L108 42 L116 56 L109 84" fill="none" stroke="#ffffff" stroke-width="1.8"/>
        <polygon points="94,96 130,96 122,104 102,104" fill="#eab308" stroke="#78350f" stroke-width="1"/>
        <rect x="108" y="104" width="8" height="16" fill="#312e81"/>
      </g>`;
  }

  let armorSvg = `
    <path d="M22 148 C24 106, 46 96, 80 96 C114 96, 136 106, 138 148 Z" fill="${cls.robe}" stroke="#0f172a" stroke-width="2"/>
    <path d="M40 108 Q52 94 64 102 Q80 92 96 102 Q108 94 120 108 Q106 118 80 118 Q54 118 40 108 Z" fill="#574a3e" stroke="#292018" stroke-width="1.5"/>
    <path d="M24 134 C22 106, 42 98, 60 108 L54 138 Z" fill="url(#${uid}-armor)" stroke="${cls.trim}" stroke-width="1.6"/>
    <path d="M136 134 C138 106, 118 98, 100 108 L106 138 Z" fill="url(#${uid}-armor)" stroke="${cls.trim}" stroke-width="1.6"/>
    <circle cx="38" cy="115" r="2.2" fill="#facc15"/>
    <circle cx="48" cy="122" r="2" fill="#facc15"/>
    <circle cx="122" cy="115" r="2.2" fill="#facc15"/>
    <circle cx="112" cy="122" r="2" fill="#facc15"/>
    <path d="M58 112 L80 120 L102 112 L106 148 L54 148 Z" fill="url(#${uid}-armor)" stroke="#64748b" stroke-width="1.4"/>
    <polygon points="80,122 87,132 80,142 73,132" fill="${cls.accent}" stroke="#facc15" stroke-width="1.2"/>
  `;

  const isFullHelm = eq.headgear === 'iron_helm';
  let faceAndHairSvg = '';
  if (!isFullHelm) {
    const eyeGlow = eq.headgear === 'wizard_hat' ? '#38bdf8' : (injured ? '#94a3b8' : '#e2e8f0');
    const pupilColor = eq.headgear === 'wizard_hat' ? '#e0f2fe' : (cls.id === 'mage' ? '#c084fc' : cls.id === 'alchemist' ? '#34d399' : '#f59e0b');
    faceAndHairSvg = `
      <path d="M68 92 L68 110 Q80 116 92 110 L92 92 Z" fill="#c68f65"/>
      <path d="M68 92 Q80 104 92 92 L92 102 Q80 110 68 102 Z" fill="#7c4a2d" opacity="0.65"/>
      <path d="M56 58 C56 40, 104 40, 104 58 L102 78 C100 90, 88 99, 80 100 C72 99, 60 90, 58 78 Z" fill="url(#${uid}-skin)" stroke="#8c5838" stroke-width="1.2"/>
      <path d="M58 74 L66 84 L62 88 Z" fill="#a1623b" opacity="0.32"/>
      <path d="M102 74 L94 84 L98 88 Z" fill="#a1623b" opacity="0.32"/>
      <path d="M80 68 L77 80 L83 80" fill="none" stroke="#8c5838" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M60 80 C62 92, 72 99, 80 100 C88 99, 98 92, 100 80 C95 88, 88 93, 80 93 C72 93, 65 88, 60 80 Z" fill="#2c1e16" opacity="0.35"/>
      <path d="M63 65 L75 68" stroke="#1e140e" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M97 65 L85 68" stroke="#1e140e" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M64 70 Q70 67 75 71 Q70 73 64 70 Z" fill="${eyeGlow}"/>
      <circle cx="70" cy="70.5" r="2" fill="${pupilColor}"/>
      <circle cx="70.6" cy="70" r="0.7" fill="#ffffff"/>
      <path d="M96 70 Q90 67 85 71 Q90 73 96 70 Z" fill="${eyeGlow}"/>
      <circle cx="90" cy="70.5" r="2" fill="${pupilColor}"/>
      <circle cx="90.6" cy="70" r="0.7" fill="#ffffff"/>
      ${injured
        ? `<path d="M72 88 Q80 84 88 88" fill="none" stroke="#451a03" stroke-width="2" stroke-linecap="round"/>
           <path d="M88 64 L95 77" stroke="#dc2626" stroke-width="1.8" stroke-linecap="round"/>
           <rect x="61" y="75" width="10" height="4.5" rx="1" transform="rotate(-14 66 77)" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.8"/>`
        : radiant
          ? `<path d="M72 86 Q80 90 89 85" fill="none" stroke="#4a2511" stroke-width="2" stroke-linecap="round"/>
             <path d="M91 65 L95 75" stroke="#9a3412" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>`
          : `<path d="M73 87 L87 87" fill="none" stroke="#4a2511" stroke-width="2" stroke-linecap="round"/>`
      }
      <path d="M52 68 C48 44, 62 32, 80 32 C98 32, 112 44, 108 68 C104 56, 98 52, 92 50 L88 58 L82 48 L74 60 L70 49 L60 58 Z" fill="url(#${uid}-hair)" stroke="#0f0b08" stroke-width="1.2"/>
    `;
  }

  let headSvg = '';
  if (eq.headgear === 'goggles') {
    headSvg = `
      <path d="M54 54 Q80 48 106 54" fill="none" stroke="#78350f" stroke-width="5"/>
      <circle cx="69" cy="54" r="8" fill="#064e3b" stroke="#d4af37" stroke-width="2.2"/>
      <circle cx="69" cy="54" r="5" fill="#34d399" opacity="0.85"/>
      <circle cx="67" cy="52" r="1.8" fill="#ffffff"/>
      <circle cx="91" cy="54" r="8" fill="#064e3b" stroke="#d4af37" stroke-width="2.2"/>
      <circle cx="91" cy="54" r="5" fill="#34d399" opacity="0.85"/>
      <circle cx="89" cy="52" r="1.8" fill="#ffffff"/>
    `;
  } else if (eq.headgear === 'iron_helm') {
    headSvg = `
      <path d="M68 94 L68 112 L92 112 L92 94 Z" fill="#1e293b"/>
      <path d="M53 70 C52 38, 66 30, 80 30 C94 30, 108 38, 107 70 L102 92 L80 103 L58 92 Z" fill="url(#${uid}-armor)" stroke="#64748b" stroke-width="1.6"/>
      <path d="M57 52 Q36 34 42 18 Q50 32 63 42 Z" fill="#1e293b" stroke="#dc2626" stroke-width="1.2"/>
      <path d="M103 52 Q124 34 118 18 Q110 32 97 42 Z" fill="#1e293b" stroke="#dc2626" stroke-width="1.2"/>
      <path d="M61 68 L76 72 L76 76 L62 73 Z" fill="#ef4444"/>
      <path d="M99 68 L84 72 L84 76 L98 73 Z" fill="#ef4444"/>
      <line x1="80" y1="32" x2="80" y2="101" stroke="#94a3b8" stroke-width="2"/>
      <path d="M68 85 L80 91 L92 85" fill="none" stroke="#475569" stroke-width="2"/>
    `;
  } else if (eq.headgear === 'wizard_hat') {
    headSvg = `
      <path d="M40 108 C38 66, 50 28, 80 22 C110 28, 122 66, 120 108 C110 88, 106 60, 98 48 C88 42, 72 42, 62 48 C54 60, 50 88, 40 108 Z" fill="#18181b" stroke="#52525b" stroke-width="1.6"/>
      <path d="M56 54 Q80 44 104 54 L100 66 Q80 58 60 66 Z" fill="#09090b" opacity="0.82"/>
    `;
  } else if (eq.headgear === 'golden_crown') {
    headSvg = `
      <polygon points="55,48 58,26 68,38 80,20 92,38 102,26 105,48" fill="url(#${uid}-gold)" stroke="#78350f" stroke-width="1.5"/>
      <polygon points="80,31 84,38 80,44 76,38" fill="#dc2626" stroke="#fef08a" stroke-width="1"/>
    `;
  } else if (eq.headgear === 'dragon_horns') {
    headSvg = `
      <path d="M58 46 Q34 26 42 10 Q52 24 65 38 Z" fill="url(#${uid}-gold)" stroke="#9a3412" stroke-width="1.3"/>
      <path d="M102 46 Q126 26 118 10 Q108 24 95 38 Z" fill="url(#${uid}-gold)" stroke="#9a3412" stroke-width="1.3"/>
    `;
  }

  const spikesSvg = showSpikes || isLarge ? `
    <g fill="url(#${uid}-steel)" stroke="#0f172a" stroke-width="1">
      <polygon points="80,1 85,12 75,12"/>
      <polygon points="80,159 85,148 75,148"/>
      <polygon points="1,80 12,75 12,85"/>
      <polygon points="159,80 148,75 148,85"/>
      <polygon points="22,22 33,26 26,33"/>
      <polygon points="138,22 127,26 134,33"/>
      <polygon points="22,138 33,134 26,127"/>
      <polygon points="138,138 127,134 134,127"/>
    </g>` : '';

  return `
    <svg viewBox="0 0 160 160" class="w-full h-full">
      <defs>
        <clipPath id="${uid}-clip"><circle cx="80" cy="80" r="64"/></clipPath>
        <radialGradient id="${uid}-bg" cx="50%" cy="38%" r="65%">
          <stop offset="0%" stop-color="#28354d"/>
          <stop offset="65%" stop-color="#111622"/>
          <stop offset="100%" stop-color="#07090e"/>
        </radialGradient>
        <linearGradient id="${uid}-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f3c6a5"/>
          <stop offset="60%" stop-color="#d89d75"/>
          <stop offset="100%" stop-color="#a86d48"/>
        </linearGradient>
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b2c26"/>
          <stop offset="55%" stop-color="#1f1714"/>
          <stop offset="100%" stop-color="#0f0b0a"/>
        </linearGradient>
        <linearGradient id="${uid}-armor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#64748b"/>
          <stop offset="45%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <linearGradient id="${uid}-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="50%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#334155"/>
        </linearGradient>
        <linearGradient id="${uid}-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="55%" stop-color="#eab308"/>
          <stop offset="100%" stop-color="#92400e"/>
        </linearGradient>
        <linearGradient id="${uid}-star" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="50%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#4338ca"/>
        </linearGradient>
        <radialGradient id="${uid}-auraBlue" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.85"/>
          <stop offset="60%" stop-color="#0284c7" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}-auraRed" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#dc2626" stop-opacity="0.85"/>
          <stop offset="60%" stop-color="#7f1d1d" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#450a0a" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}-auraStorm" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#818cf8" stop-opacity="0.85"/>
          <stop offset="60%" stop-color="#3730a3" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <circle cx="80" cy="80" r="72" fill="${frameGlow}" />
      ${spikesSvg}
      <circle cx="80" cy="80" r="71" fill="${ringInner}" stroke="${ringOuter}" stroke-width="3.5"/>
      <circle cx="80" cy="80" r="67" fill="none" stroke="${runeColor}" stroke-width="1.4" stroke-dasharray="3 5" opacity="0.8"/>

      <g clip-path="url(#${uid}-clip)">
        <circle cx="80" cy="80" r="64" fill="url(#${uid}-bg)"/>
        ${auraSvg}
        ${weaponSvg}
        ${armorSvg}
        ${faceAndHairSvg}
        ${headSvg}
        ${injured ? `<circle cx="80" cy="80" r="64" fill="rgba(220,38,38,0.18)" stroke="#ef4444" stroke-width="4"/>` : ''}
      </g>

      <circle cx="80" cy="80" r="64" fill="none" stroke="${ringOuter}" stroke-width="2.5"/>
    </svg>
  `;
}

function renderCosmeticIconSVG(slot, id) {
  if (slot === 'headgear') {
    if (id === 'iron_helm') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M9 28 V16 C9 8, 27 8, 27 16 V28 L18 32 Z" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/><path d="M10 14 Q3 7 6 3 Q10 8 13 11 Z M26 14 Q33 7 30 3 Q26 8 23 11 Z" fill="#1e293b" stroke="#ef4444"/><line x1="12" y1="19" x2="17" y2="20.5" stroke="#ef4444" stroke-width="2"/><line x1="24" y1="19" x2="19" y2="20.5" stroke="#ef4444" stroke-width="2"/></svg>`;
    if (id === 'wizard_hat') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M6 30 C7 14, 12 6, 18 5 C24 6, 29 14, 30 30 L24 26 C22 18, 14 18, 12 26 Z" fill="#18181b" stroke="#71717a" stroke-width="1.5"/><circle cx="15" cy="18" r="1.5" fill="#38bdf8"/><circle cx="21" cy="18" r="1.5" fill="#38bdf8"/></svg>`;
    if (id === 'golden_crown') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><polygon points="5,26 8,11 14,19 18,8 22,19 28,11 31,26" fill="#facc15" stroke="#92400e" stroke-width="1.5"/><circle cx="18" cy="20" r="2.2" fill="#dc2626"/></svg>`;
    if (id === 'dragon_horns') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M13 26 Q4 17 8 6 Q13 15 16 21 Z M23 26 Q32 17 28 6 Q23 15 20 21 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/></svg>`;
    if (id === 'goggles') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><line x1="4" y1="18" x2="32" y2="18" stroke="#78350f" stroke-width="3"/><circle cx="13" cy="18" r="5.5" fill="#10b981" stroke="#facc15" stroke-width="1.8"/><circle cx="23" cy="18" r="5.5" fill="#10b981" stroke="#facc15" stroke-width="1.8"/></svg>`;
    return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M8 24 C8 12, 14 8, 18 8 C22 8, 28 12, 28 24 L24 18 L18 22 L12 18 Z" fill="#475569" stroke="#94a3b8" stroke-width="1.2"/></svg>`;
  }
  if (slot === 'weapon') {
    if (id === 'broadsword') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M9 27 L25 11 L29 7 L25 11 L21 15" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/><line x1="8" y1="22" x2="14" y2="28" stroke="#facc15" stroke-width="3" stroke-linecap="round"/><line x1="7" y1="29" x2="11" y2="25" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></svg>`;
    if (id === 'arcane_staff') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><line x1="9" y1="29" x2="22" y2="16" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/><circle cx="25" cy="12" r="6" fill="#f97316" stroke="#fef08a" stroke-width="1.5"/></svg>`;
    if (id === 'glow_flask') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><rect x="15" y="6" width="6" height="4" fill="#92400e"/><path d="M15 10 H21 V14 L27 25 A4 4 0 0 1 23.5 30 H12.5 A4 4 0 0 1 9 25 L15 14 Z" fill="#10b981" stroke="#a7f3d0" stroke-width="1.5"/></svg>`;
    if (id === 'starblade') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M8 28 L28 8" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/><path d="M15 10 L21 15 L17 19 L25 24" fill="none" stroke="#fef08a" stroke-width="1.8"/><line x1="8" y1="21" x2="15" y2="28" stroke="#facc15" stroke-width="3"/></svg>`;
    return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M9 27 L27 9 M27 27 L9 9" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/><circle cx="18" cy="18" r="3" fill="#eab308"/></svg>`;
  }
  if (slot === 'aura') {
    if (id === 'emerald') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M18 4 C24 12, 28 18, 25 26 C22 31, 14 31, 11 26 C8 18, 12 12, 18 4 Z" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.5"/></svg>`;
    if (id === 'gold_halo') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><path d="M18 4 C25 12, 28 18, 25 27 C21 31, 15 31, 11 27 C8 18, 11 12, 18 4 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1.5"/></svg>`;
    if (id === 'celestial') return `<svg viewBox="0 0 36 36" class="w-8 h-8"><polygon points="20,4 9,19 17,19 14,32 27,15 19,15" fill="#7dd3fc" stroke="#e0f2fe" stroke-width="1.2"/></svg>`;
    return `<svg viewBox="0 0 36 36" class="w-8 h-8"><circle cx="18" cy="18" r="10" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="3 3"/></svg>`;
  }
  const fColors = { wood: '#8c6239', silver: '#cbd5e1', gold: '#facc15', astral: '#f97316' };
  return `<svg viewBox="0 0 36 36" class="w-8 h-8"><circle cx="18" cy="18" r="11" fill="none" stroke="${fColors[id] || '#94a3b8'}" stroke-width="3.5"/><circle cx="18" cy="18" r="7" fill="none" stroke="#fef08a" stroke-width="1" stroke-dasharray="2 2"/></svg>`;
}
