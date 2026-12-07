/**
 * Poppin' Kawaii SVG Mascot Engine
 * Menghasilkan ilustrasi vektor imut dengan mata yang mengikuti kursor mouse secara real-time.
 */
(function (global) {
  const PALETTES = {
    pink: { bg: '#FFD6E6', bg2: '#FFF0F6', body: '#FFF7FA', accent: '#EF8DB5', cheek: '#FF9EC4', shade: '#E8B6CA' },
    rose: { bg: '#FFC9DF', bg2: '#FFEAF2', body: '#FFF6F9', accent: '#F075AA', cheek: '#FF8DBA', shade: '#E6ACC5' },
    lavender: { bg: '#E6D6F5', bg2: '#F6EEFF', body: '#FBF7FF', accent: '#C59CE0', cheek: '#F5A5C8', shade: '#CDBAE0' },
    blue: { bg: '#CDEAF6', bg2: '#EDF9FF', body: '#F7FCFF', accent: '#8CCAE3', cheek: '#FFA8C9', shade: '#B2D6E6' },
    yellow: { bg: '#FFF0B8', bg2: '#FFFBE6', body: '#FFFDF2', accent: '#F4C95D', cheek: '#FFA7B8', shade: '#E8D590' },
    mint: { bg: '#CCF0E8', bg2: '#EDFCF9', body: '#F7FFFD', accent: '#7ECBB9', cheek: '#FFA6C4', shade: '#ACDDD2' },
    green: { bg: '#DCF4B8', bg2: '#F3FCE4', body: '#FAFFF2', accent: '#9ECF65', cheek: '#FFA7BE', shade: '#C0DF99' },
  };

  function getPalette(colorKey) {
    return PALETTES[colorKey] || PALETTES.lavender;
  }

  function eyeGroup(lx, rx, y, size = 1) {
    const r = 6.2 * size;
    const pr = 3.6 * size;
    return `
      <g class="mascot-eyes">
        <g class="eye-blink">
          <ellipse cx="${lx}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="#FFFFFF"/>
          <circle class="mascot-pupil" data-cx="${lx}" data-cy="${y}" data-range="2.6" cx="${lx}" cy="${y}" r="${pr * 1.35}" fill="#42344A"/>
          <circle class="mascot-pupil" data-cx="${lx - 1.5}" data-cy="${y - 2}" data-range="2.2" cx="${lx - 1.5}" cy="${y - 2}" r="${1.9 * size}" fill="#FFFFFF"/>
          <circle cx="${lx + 1.8}" cy="${y + 2}" r="${0.9 * size}" fill="#FFFFFF" opacity="0.8"/>

          <ellipse cx="${rx}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="#FFFFFF"/>
          <circle class="mascot-pupil" data-cx="${rx}" data-cy="${y}" data-range="2.6" cx="${rx}" cy="${y}" r="${pr * 1.35}" fill="#42344A"/>
          <circle class="mascot-pupil" data-cx="${rx - 1.5}" data-cy="${y - 2}" data-range="2.2" cx="${rx - 1.5}" cy="${y - 2}" r="${1.9 * size}" fill="#FFFFFF"/>
          <circle cx="${rx + 1.8}" cy="${y + 2}" r="${0.9 * size}" fill="#FFFFFF" opacity="0.8"/>
        </g>
      </g>
    `;
  }

  function mouthAndCheeks(cx, y, p, style = 'smile') {
    const cheeks = `
      <ellipse class="mascot-cheek" cx="${cx - 24}" cy="${y + 2}" rx="8.5" ry="4.5" fill="${p.cheek}" opacity="0.72"/>
      <ellipse class="mascot-cheek" cx="${cx + 24}" cy="${y + 2}" rx="8.5" ry="4.5" fill="${p.cheek}" opacity="0.72"/>
    `;
    let mouth = `<path d="M${cx - 6} ${y} Q${cx} ${y + 7} ${cx + 6} ${y}" fill="none" stroke="#42344A" stroke-width="2.6" stroke-linecap="round"/>`;
    if (style === 'cat') {
      mouth = `<path d="M${cx - 8} ${y + 1} Q${cx - 4} ${y + 6} ${cx} ${y + 1} Q${cx + 4} ${y + 6} ${cx + 8} ${y + 1}" fill="none" stroke="#42344A" stroke-width="2.4" stroke-linecap="round"/>`;
    } else if (style === 'cheeky') {
      mouth = `
        <path d="M${cx - 12} ${y - 1} Q${cx} ${y + 9} ${cx + 12} ${y - 1}" fill="none" stroke="#42344A" stroke-width="2.4" stroke-linecap="round"/>
        <polygon points="${cx - 7},${y + 2} ${cx - 4},${y + 6} ${cx - 1},${y + 3}" fill="#FFFFFF"/>
        <polygon points="${cx + 1},${y + 3} ${cx + 4},${y + 6} ${cx + 7},${y + 2}" fill="#FFFFFF"/>
      `;
    } else if (style === 'beak') {
      mouth = `<ellipse cx="${cx}" cy="${y + 2}" rx="12" ry="6.2" fill="#FFB25B" stroke="#42344A" stroke-width="2"/>`;
    } else if (style === 'sleepy') {
      mouth = `<circle cx="${cx}" cy="${y + 3}" r="3.2" fill="#F08CB4"/>`;
    }
    return cheeks + mouth;
  }

  function renderCharacter(name, p) {
    const k = (name || '').toLowerCase();

    // 1. Star Charm
    if (k.includes('star') || k.includes('charm') && !k.includes('pocket')) {
      return `
        <g class="mascot-character">
          <circle cx="110" cy="24" r="10" fill="none" stroke="#42344A" stroke-width="4.5"/>
          <line x1="110" y1="34" x2="110" y2="52" stroke="#42344A" stroke-width="4" stroke-linecap="round"/>
          <path d="M110 46 L124 76 L158 80 L133 103 L139 137 L110 120 L81 137 L87 103 L62 80 L96 76 Z"
                fill="${p.accent}" stroke="#42344A" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M110 56 L120 79 L145 82 L127 99 L131 124 L110 112 L89 124 L93 99 L75 82 L100 79 Z"
                fill="#FFF8DC" opacity="0.55"/>
          ${eyeGroup(95, 125, 92, 0.92)}
          ${mouthAndCheeks(110, 102, p, 'smile')}
        </g>
      `;
    }

    // 2. Cherry Bow Keychain
    if (k.includes('cherry') || k.includes('bow') || k.includes('keychain')) {
      return `
        <g class="mascot-character">
          <circle cx="110" cy="22" r="9" fill="none" stroke="#42344A" stroke-width="4"/>
          <line x1="110" y1="31" x2="110" y2="49" stroke="#42344A" stroke-width="3.5"/>
          <path d="M110 58 C82 38, 60 55, 72 78 C80 88, 100 74, 110 64 C120 74, 140 88, 148 78 C160 55, 138 38, 110 58 Z"
                fill="${p.accent}" stroke="#42344A" stroke-width="3"/>
          <circle cx="110" cy="61" r="9" fill="#FFF7FA" stroke="#42344A" stroke-width="3"/>
          <path d="M104 68 Q90 95 85 112" fill="none" stroke="#79B465" stroke-width="4" stroke-linecap="round"/>
          <path d="M116 68 Q130 95 135 112" fill="none" stroke="#79B465" stroke-width="4" stroke-linecap="round"/>
          <circle cx="84" cy="122" r="22" fill="#FF7EA8" stroke="#42344A" stroke-width="3"/>
          <circle cx="136" cy="122" r="22" fill="#FF7EA8" stroke="#42344A" stroke-width="3"/>
          <circle cx="77" cy="114" r="5" fill="#FFFFFF" opacity="0.65"/>
          <circle cx="129" cy="114" r="5" fill="#FFFFFF" opacity="0.65"/>
          ${eyeGroup(77, 91, 122, 0.72)}
          ${eyeGroup(129, 143, 122, 0.72)}
        </g>
      `;
    }

    // 3. Pastel Pocket Charm (Beads)
    if (k.includes('pocket') || k.includes('bead')) {
      return `
        <g class="mascot-character">
          <path d="M74 62 Q110 26 146 62" fill="none" stroke="#42344A" stroke-width="3.5" stroke-dasharray="5 5"/>
          <circle cx="68" cy="84" r="18" fill="#FFD6E6" stroke="#42344A" stroke-width="2.8"/>
          <circle cx="152" cy="84" r="18" fill="#CDEAF6" stroke="#42344A" stroke-width="2.8"/>
          <circle cx="86" cy="122" r="20" fill="#FFF0B8" stroke="#42344A" stroke-width="2.8"/>
          <circle cx="134" cy="122" r="20" fill="#E6D6F5" stroke="#42344A" stroke-width="2.8"/>
          <circle cx="110" cy="96" r="28" fill="${p.accent}" stroke="#42344A" stroke-width="3"/>
          ${eyeGroup(97, 123, 93, 0.85)}
          ${mouthAndCheeks(110, 102, p, 'smile')}
        </g>
      `;
    }

    // 4. Little Moon
    if (k.includes('moon')) {
      return `
        <g class="mascot-character">
          <path d="M124 28 A52 52 0 1 0 156 122 A42 42 0 1 1 124 28 Z"
                fill="#FCEEA8" stroke="#42344A" stroke-width="3.2" stroke-linejoin="round"/>
          ${eyeGroup(82, 107, 86, 0.88)}
          ${mouthAndCheeks(94, 96, p, 'sleepy')}
          <path d="M148 48 L151 56 L159 59 L151 62 L148 70 L145 62 L137 59 L145 56 Z" fill="#FFFFFF"/>
        </g>
      `;
    }

    // 5. Bunny / Labubu / Plush / Sonny / Hirono / Smiski / Bear / Cat / Duck
    const isBunny = k.includes('bunny') || k.includes('labubu');
    const isCat = k.includes('cat');
    const isDuck = k.includes('duck');
    const isBear = k.includes('bear');
    const isSmiski = k.includes('smiski');
    const isSonny = k.includes('sonny');
    const isHirono = k.includes('hirono');
    const isBlind = k.includes('blind') || isHirono || isSonny || k.includes('labubu') || isSmiski;

    let ears = '';
    if (isBunny) {
      ears = `
        <rect x="76" y="10" width="24" height="54" rx="12" fill="${p.body}" stroke="#42344A" stroke-width="3"/>
        <rect x="120" y="10" width="24" height="54" rx="12" fill="${p.body}" stroke="#42344A" stroke-width="3"/>
        <rect x="83" y="18" width="10" height="32" rx="5" fill="${p.accent}"/>
        <rect x="127" y="18" width="10" height="32" rx="5" fill="${p.accent}"/>
      `;
    } else if (isCat) {
      ears = `
        <polygon points="66,62 79,18 103,48" fill="${p.body}" stroke="#42344A" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="154,62 141,18 117,48" fill="${p.body}" stroke="#42344A" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="73,54 81,28 96,47" fill="${p.accent}"/>
        <polygon points="147,54 139,28 124,47" fill="${p.accent}"/>
      `;
    } else if (isSonny) {
      ears = `
        <path d="M56 96 Q38 82 52 72 Q65 78 65 92 Z" fill="#FFFFFF" stroke="#42344A" stroke-width="2.5"/>
        <path d="M164 96 Q182 82 168 72 Q155 78 155 92 Z" fill="#FFFFFF" stroke="#42344A" stroke-width="2.5"/>
        <circle cx="72" cy="34" r="14" fill="${p.accent}" stroke="#42344A" stroke-width="3"/>
        <circle cx="148" cy="34" r="14" fill="${p.accent}" stroke="#42344A" stroke-width="3"/>
      `;
    } else if (isHirono) {
      ears = `
        <path d="M60 66 Q110 14 160 66 Z" fill="${p.accent}" stroke="#42344A" stroke-width="3"/>
        <circle cx="110" cy="24" r="10" fill="${p.body}" stroke="#42344A" stroke-width="3"/>
      `;
    } else if (isSmiski) {
      ears = `
        <circle cx="110" cy="74" r="56" fill="#DCF4B8" opacity="0.38"/>
        <path d="M105 38 Q110 26 116 38" fill="none" stroke="#42344A" stroke-width="2.8" stroke-linecap="round"/>
      `;
    } else if (isDuck) {
      ears = `
        <path d="M104 38 Q108 20 116 32 Q122 20 120 38" fill="${p.accent}" stroke="#42344A" stroke-width="2.8" stroke-linecap="round"/>
      `;
    } else {
      ears = `
        <circle cx="72" cy="38" r="17" fill="${p.body}" stroke="#42344A" stroke-width="3"/>
        <circle cx="148" cy="38" r="17" fill="${p.body}" stroke="#42344A" stroke-width="3"/>
        <circle cx="72" cy="38" r="8.5" fill="${p.accent}"/>
        <circle cx="148" cy="38" r="8.5" fill="${p.accent}"/>
      `;
    }

    const berryHat = (isBear || k.includes('berry')) ? `
      <ellipse cx="110" cy="39" rx="12" ry="8" fill="#FF7CA8" stroke="#42344A" stroke-width="2.2"/>
      <path d="M104 32 Q110 25 116 32" fill="#8CD468" stroke="#42344A" stroke-width="2"/>
    ` : '';

    const blindBoxProp = isBlind ? `
      <g transform="translate(152, 86) rotate(7)">
        <rect x="0" y="0" width="38" height="48" rx="8" fill="${p.accent}" stroke="#42344A" stroke-width="2.6"/>
        <rect x="0" y="10" width="38" height="8" fill="#FFFFFF" opacity="0.55"/>
        <text x="19" y="36" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#42344A">?</text>
      </g>
    ` : '';

    const headFill = isSmiski ? '#D9F5B0' : p.body;
    const bodyFill = isSmiski ? '#D9F5B0' : p.body;
    const mouthStyle = isDuck ? 'beak' : (k.includes('labubu') ? 'cheeky' : (isCat ? 'cat' : 'smile'));

    return `
      <g class="mascot-character">
        ${blindBoxProp}
        ${ears}
        <!-- Body -->
        <rect x="75" y="96" width="70" height="46" rx="26" fill="${bodyFill}" stroke="#42344A" stroke-width="3"/>
        <ellipse cx="110" cy="118" rx="16" ry="12" fill="${p.accent}" opacity="0.35"/>
        <!-- Feet -->
        <ellipse cx="87" cy="139" rx="14" ry="9" fill="${bodyFill}" stroke="#42344A" stroke-width="3"/>
        <ellipse cx="133" cy="139" rx="14" ry="9" fill="${bodyFill}" stroke="#42344A" stroke-width="3"/>
        <!-- Head -->
        <rect x="59" y="37" width="102" height="72" rx="46" fill="${headFill}" stroke="#42344A" stroke-width="3"/>
        ${berryHat}
        ${eyeGroup(90, 130, 71, 1)}
        ${mouthAndCheeks(110, 81, p, mouthStyle)}
      </g>
    `;
  }

  function renderMascotSVG(name, colorKey, options = {}) {
    const p = getPalette(colorKey);
    const idSuffix = Math.random().toString(36).slice(2, 8);
    const compact = !!options.compact;
    return `
      <svg class="mascot-svg ${compact ? 'is-compact' : ''}" viewBox="0 0 220 166" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}">
        <defs>
          <linearGradient id="bg-${idSuffix}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.bg}"/>
            <stop offset="100%" stop-color="${p.bg2}"/>
          </linearGradient>
        </defs>
        ${compact ? '' : `<rect x="0" y="0" width="220" height="166" rx="22" fill="url(#bg-${idSuffix})"/>`}
        ${compact ? '' : `
          <g fill="#FFFFFF" opacity="0.6">
            <circle cx="24" cy="24" r="3"/><circle cx="64" cy="24" r="2"/><circle cx="156" cy="24" r="2.5"/><circle cx="196" cy="24" r="3"/>
            <circle cx="24" cy="142" r="2.5"/><circle cx="196" cy="142" r="2.5"/>
          </g>
        `}
        <!-- Ground Shadow -->
        <ellipse cx="110" cy="146" rx="48" ry="8" fill="#42344A" opacity="0.1"/>
        ${renderCharacter(name, p)}
        <!-- Twinkles -->
        <path class="mascot-twinkle" d="M32 38 L34.5 45 L41.5 47.5 L34.5 50 L32 57 L29.5 50 L22.5 47.5 L29.5 45 Z" fill="#FFFFFF"/>
        <path class="mascot-twinkle delay" d="M188 30 L191 38 L199 41 L191 44 L188 52 L185 44 L177 41 L185 38 Z" fill="#FFF6C9"/>
      </svg>
    `;
  }

  function updateMascotEyes(mouseX, mouseY) {
    const pupils = document.querySelectorAll('.mascot-pupil');
    if (!pupils.length) return;
    pupils.forEach((el) => {
      const svg = el.closest('svg');
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const baseCx = parseFloat(el.dataset.cx);
      const baseCy = parseFloat(el.dataset.cy);
      const maxRange = parseFloat(el.dataset.range || '2.5');

      const eyeScreenX = rect.left + (baseCx / 220) * rect.width;
      const eyeScreenY = rect.top + (baseCy / 166) * rect.height;

      const dx = mouseX - eyeScreenX;
      const dy = mouseY - eyeScreenY;
      const dist = Math.hypot(dx, dy) || 1;
      const factor = Math.min(1, dist / 140) * maxRange;

      el.setAttribute('cx', (baseCx + (dx / dist) * factor).toFixed(2));
      el.setAttribute('cy', (baseCy + (dy / dist) * factor).toFixed(2));
    });
  }

  global.PoppinMascots = {
    renderMascotSVG,
    updateMascotEyes,
    getPalette,
  };
})(window);
