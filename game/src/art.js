// Original inline-SVG art: card icons, the keeper, and every creature in the tower.
// No image files, no network — the whole bestiary is drawn from these paths.

const ICON_PATHS = {
  flame: 'M50 8 C58 26 76 36 76 58 A26 26 0 1 1 24 58 C24 44 32 36 38 26 C40 34 44 38 48 40 C46 28 47 17 50 8 Z',
  shield: 'M50 6 L84 18 V48 C84 72 68 88 50 96 C32 88 16 72 16 48 V18 Z',
  hook: 'M62 6 V58 A20 20 0 1 1 24 52 L34 44 A9 9 0 1 0 50 58 V6 Z M62 6 L78 20 L62 26 Z',
  spark: 'M50 4 L58 38 L94 46 L58 56 L50 96 L42 56 L6 46 L42 38 Z',
  shard: 'M50 4 L78 40 L58 96 L34 62 L22 34 Z',
  rope: 'M14 78 C34 30 66 30 86 78 L74 84 C60 48 40 48 26 84 Z M20 20 a10 10 0 1 1 .1 0 M80 20 a10 10 0 1 1 .1 0',
  flask: 'M42 6 H58 V26 L78 66 A16 16 0 0 1 64 88 H36 A16 16 0 0 1 22 66 L42 26 Z',
  wave: 'M4 38 C20 20 34 20 50 38 C66 56 80 56 96 38 V54 C80 72 66 72 50 54 C34 36 20 36 4 54 Z M4 66 C20 50 34 50 50 66 C66 82 80 82 96 66 V80 C80 94 66 94 50 80 C34 64 20 64 4 80 Z',
  coat: 'M36 10 L14 26 L24 44 L30 40 V92 H70 V40 L76 44 L86 26 L64 10 C58 20 42 20 36 10 Z',
  drop: 'M50 4 C62 26 80 42 80 64 A30 30 0 1 1 20 64 C20 42 38 26 50 4 Z',
  chart: 'M10 16 L36 8 L64 18 L90 10 V84 L64 92 L36 82 L10 90 Z M36 8 V82 M64 18 V92',
  feather: 'M82 8 C50 12 24 40 16 84 L8 94 L20 92 C58 84 84 52 82 8 Z M24 76 C40 52 58 34 76 20',
  bellows: 'M20 84 L62 30 L78 42 L44 90 Z M62 30 L84 12 L92 22 L78 42 Z M18 84 L8 96 L30 92 Z',
  harpoon: 'M84 6 L60 34 L70 40 L44 76 L34 70 L58 32 L50 26 Z M30 78 L14 94 L24 96 L40 84 Z',
  net: 'M14 14 H86 V86 H14 Z M14 38 H86 M14 62 H86 M38 14 V86 M62 14 V86 M14 14 L86 86 M86 14 L14 86',
  anchor: 'M46 8 H54 V66 M30 22 H70 M50 66 C30 66 16 52 14 34 L26 44 L32 30 M50 66 C70 66 84 52 86 34 L74 44 L68 30 M50 8 a7 7 0 1 1 .1 0',
  lantern: 'M38 14 H62 L70 26 V78 L62 90 H38 L30 78 V26 Z M50 34 C58 46 62 52 62 62 A12 12 0 1 1 38 62 C38 52 42 46 50 34 Z M42 14 C42 4 58 4 58 14',
  bell: 'M50 10 C66 10 74 24 74 44 L74 68 L86 82 H14 L26 68 V44 C26 24 34 10 50 10 Z M42 88 a8 8 0 0 0 16 0',
  jar: 'M34 16 H66 V26 C78 34 84 46 84 62 A34 30 0 1 1 16 62 C16 46 22 34 34 26 Z M50 40 L56 56 L72 58 L59 68 L63 84 L50 74 L37 84 L41 68 L28 58 L44 56 Z',
};

export function icon(name, cls = 'icon') {
  const d = ICON_PATHS[name] || ICON_PATHS.spark;
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}"/></svg>`;
}

// The keeper, Wren: hooded coat, brass lantern held high. Drawn once, reused everywhere.
export function keeperSvg() {
  return `<svg class="creature-svg" viewBox="0 0 200 220" aria-hidden="true">
    <defs><radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="45%" stop-color="#ffb347" stop-opacity=".45"/>
      <stop offset="100%" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
    <circle cx="152" cy="72" r="58" fill="url(#lampGlow)"/>
    <path d="M62 208 L74 96 L126 96 L140 208 Z" fill="#1d4e5e"/>
    <path d="M74 96 L100 78 L126 96 L118 208 L84 208 Z" fill="#27677a"/>
    <path d="M84 208 L92 120 L108 120 L116 208 Z" fill="#173c49"/>
    <rect x="70" y="150" width="62" height="10" rx="4" fill="#8a5a2b"/>
    <rect x="95" y="148" width="12" height="14" rx="2" fill="#e8b34b"/>
    <path d="M100 26 C78 26 66 46 68 70 L132 70 C134 46 122 26 100 26 Z" fill="#e8b34b"/>
    <path d="M100 34 C84 34 76 48 77 68 L123 68 C124 48 116 34 100 34 Z" fill="#f4d9b0"/>
    <circle cx="90" cy="56" r="3.4" fill="#22303a"/><circle cx="110" cy="56" r="3.4" fill="#22303a"/>
    <path d="M92 66 Q100 71 108 66" stroke="#a3653f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="82" cy="63" r="4.5" fill="#f0a58a" opacity=".8"/><circle cx="118" cy="63" r="4.5" fill="#f0a58a" opacity=".8"/>
    <path d="M126 104 C142 96 148 84 150 74" stroke="#27677a" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M74 104 C60 118 56 136 58 152" stroke="#1d4e5e" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g><rect x="138" y="52" width="28" height="38" rx="5" fill="#3a2c1c"/>
    <rect x="143" y="57" width="18" height="28" rx="3" fill="#ffd97a"/>
    <path d="M152 62 C158 70 159 76 152 82 C145 76 146 70 152 62 Z" fill="#ff8a3d"/>
    <path d="M142 52 C142 40 162 40 162 52" stroke="#3a2c1c" stroke-width="4" fill="none"/></g>
    <path d="M78 208 h22 v8 H72 Z M104 208 h22 l6 8 h-28 Z" fill="#2b1d12"/>
  </svg>`;
}

const CREATURES = {
  crab: `<ellipse cx="100" cy="128" rx="58" ry="40" fill="#c4502e"/>
    <path d="M48 108 C20 92 12 62 30 44 C48 28 70 44 66 66 C63 82 48 86 40 78" fill="#e0683c"/>
    <path d="M152 108 C180 92 188 62 170 44 C152 28 130 44 134 66 C137 82 152 86 160 78" fill="#e0683c"/>
    <path d="M52 158 L22 186 M70 166 L52 196 M148 158 L178 186 M130 166 L148 196" stroke="#a03d20" stroke-width="9" stroke-linecap="round"/>
    <path d="M84 92 L78 64 M116 92 L122 64" stroke="#a03d20" stroke-width="7" stroke-linecap="round"/>
    <circle cx="78" cy="58" r="10" fill="#fff3d6"/><circle cx="122" cy="58" r="10" fill="#fff3d6"/>
    <circle cx="78" cy="60" r="4.5" fill="#241611"/><circle cx="122" cy="60" r="4.5" fill="#241611"/>
    <path d="M70 128 Q100 146 130 128" stroke="#7c2d14" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M100 84 C108 98 112 104 100 114 C88 104 92 98 100 84 Z" fill="#ffb347"/>`,
  gull: `<path d="M100 84 C60 40 26 34 8 52 C34 66 44 92 52 116 Z" fill="#5d7186"/>
    <path d="M100 84 C140 40 174 34 192 52 C166 66 156 92 148 116 Z" fill="#6d8299"/>
    <ellipse cx="100" cy="128" rx="40" ry="52" fill="#93a7ba"/>
    <ellipse cx="100" cy="142" rx="26" ry="36" fill="#c7d4e0"/>
    <circle cx="100" cy="66" r="27" fill="#aebfd0"/>
    <path d="M84 74 L100 104 L116 74 L104 70 L100 84 L96 70 Z" fill="#e8b34b"/>
    <circle cx="88" cy="60" r="4.5" fill="#16222e"/><circle cx="112" cy="60" r="4.5" fill="#16222e"/>
    <path d="M76 48 L94 54 M124 48 L106 54" stroke="#3d4f63" stroke-width="5" stroke-linecap="round"/>
    <path d="M88 180 L82 202 M112 180 L118 202" stroke="#e8b34b" stroke-width="6" stroke-linecap="round"/>`,
  husk: `<path d="M100 200 C84 150 78 96 88 44 C92 24 108 24 112 44 C122 96 116 150 100 200 Z" fill="#2e5d43"/>
    <path d="M88 90 C56 84 36 60 40 34 C64 44 82 62 88 90 Z M112 110 C144 104 164 80 160 54 C136 64 118 82 112 110 Z" fill="#3c7a56"/>
    <path d="M84 140 C52 142 30 124 28 98 C54 104 74 118 84 140 Z M116 150 C148 152 170 134 172 108 C146 114 126 128 116 150 Z" fill="#35704e"/>
    <circle cx="100" cy="52" r="24" fill="#24493a"/>
    <circle cx="91" cy="50" r="4" fill="#b8ffcf"/><circle cx="109" cy="50" r="4" fill="#b8ffcf"/>
    <path d="M88 66 Q100 58 112 66" stroke="#0f2c1e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M70 30 C66 14 78 6 86 14 M130 30 C134 14 122 6 114 14" stroke="#3c7a56" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  moth: `<path d="M96 92 C50 40 14 44 16 84 C18 118 58 124 94 112 Z" fill="#8a6bb8"/>
    <path d="M104 92 C150 40 186 44 184 84 C182 118 142 124 106 112 Z" fill="#9b7cc9"/>
    <path d="M94 122 C58 118 34 140 44 168 C54 192 86 178 96 150 Z M106 122 C142 118 166 140 156 168 C146 192 114 178 104 150 Z" fill="#7557a6"/>
    <circle cx="52" cy="82" r="13" fill="#ffd97a"/><circle cx="148" cy="82" r="13" fill="#ffd97a"/>
    <ellipse cx="100" cy="118" rx="17" ry="52" fill="#4a3566"/>
    <circle cx="100" cy="58" r="17" fill="#5d4480"/>
    <circle cx="93" cy="56" r="4" fill="#ffe9a8"/><circle cx="107" cy="56" r="4" fill="#ffe9a8"/>
    <path d="M90 44 C76 24 60 18 48 24 M110 44 C124 24 140 18 152 24" stroke="#4a3566" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="118" r="10" fill="#ffb347"/>`,
  eel: `<path d="M34 176 C20 110 70 96 92 128 C112 156 84 186 116 186 C152 186 168 140 150 104" stroke="#7fd4d9" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M34 176 C20 110 70 96 92 128 C112 156 84 186 116 186 C152 186 168 140 150 104" stroke="#b9f2f0" stroke-width="12" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M150 104 C142 70 160 44 184 40 C188 68 174 96 150 104 Z" fill="#a8e6e8"/>
    <circle cx="166" cy="62" r="5" fill="#0d2b33"/>
    <path d="M176 84 L186 78 L178 94 L188 90 L174 102" stroke="#fff" stroke-width="4" fill="none"/>
    <path d="M60 118 L44 92 M96 150 L84 122 M132 172 L126 142" stroke="#4fb3ba" stroke-width="7" stroke-linecap="round"/>`,
  revenant: `<path d="M64 204 L76 92 L124 92 L138 204 L118 188 L100 204 L82 188 Z" fill="#33475e"/>
    <path d="M76 92 L100 76 L124 92 L116 168 L84 168 Z" fill="#42597a"/>
    <circle cx="100" cy="52" r="27" fill="#cfd8c9"/>
    <circle cx="90" cy="50" r="5" fill="#101c26"/><circle cx="110" cy="50" r="5" fill="#101c26"/>
    <circle cx="90" cy="50" r="2" fill="#7fd4d9"/><circle cx="110" cy="50" r="2" fill="#7fd4d9"/>
    <path d="M86 68 H114 M92 68 V76 M100 68 V76 M108 68 V76" stroke="#5a6a58" stroke-width="3.4"/>
    <path d="M70 34 C84 16 116 16 130 34 L122 44 C110 32 90 32 78 44 Z" fill="#22364a"/>
    <path d="M124 104 L168 66 L176 76 L136 122 Z" fill="#b9c9d6"/>
    <rect x="118" y="116" width="22" height="8" rx="3" transform="rotate(-42 129 120)" fill="#8a5a2b"/>
    <path d="M76 108 C58 122 52 142 56 160" stroke="#33475e" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="118" r="9" fill="#7fd4d9" opacity=".85"/>`,
  wraith: `<path d="M100 16 C138 16 154 52 152 96 L160 196 L132 172 L112 198 L94 170 L72 196 L54 168 L42 192 L48 96 C46 52 62 16 100 16 Z" fill="#4b3a6e"/>
    <path d="M100 30 C126 30 138 58 137 94 L140 160 L118 140 L100 162 L82 140 L62 158 L64 94 C63 58 74 30 100 30 Z" fill="#5f4a8c"/>
    <circle cx="84" cy="76" r="7" fill="#ffe9a8"/><circle cx="116" cy="76" r="7" fill="#ffe9a8"/>
    <ellipse cx="100" cy="106" rx="11" ry="16" fill="#241739"/>
    <path d="M64 34 C78 12 122 12 136 34 L126 44 C112 30 88 30 74 44 Z" fill="#e8b34b"/>
    <path d="M52 118 C30 128 20 148 24 166 M148 118 C170 128 180 148 176 166" stroke="#4b3a6e" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="140" r="12" fill="#e8b34b"/><path d="M88 152 a12 10 0 0 0 24 0" fill="#c9932f"/>`,
  crown: `<path d="M28 190 C22 120 52 74 100 74 C148 74 178 120 172 190 Z" fill="#6e5a43"/>
    <path d="M44 96 L58 40 L78 84 L100 26 L122 84 L142 40 L156 96 C128 78 72 78 44 96 Z" fill="#8a7355"/>
    <circle cx="58" cy="46" r="11" fill="#d8c9a8"/><circle cx="100" cy="34" r="13" fill="#e6d9ba"/><circle cx="142" cy="46" r="11" fill="#d8c9a8"/>
    <circle cx="64" cy="130" r="16" fill="#a68f68"/><circle cx="136" cy="130" r="16" fill="#a68f68"/>
    <circle cx="100" cy="112" r="19" fill="#bfa87c"/>
    <circle cx="100" cy="112" r="8" fill="#241a10"/>
    <circle cx="64" cy="130" r="6" fill="#241a10"/><circle cx="136" cy="130" r="6" fill="#241a10"/>
    <path d="M64 172 Q100 152 136 172" stroke="#3d2f1e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M78 164 L84 178 L92 166 M108 166 L116 178 L122 164" fill="#e6d9ba"/>
    <path d="M36 150 C18 156 10 172 16 186 M164 150 C182 156 190 172 184 186" stroke="#5d4c36" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  bellkeeper: `<path d="M58 208 L70 104 L130 104 L144 208 L122 190 L100 208 L78 190 Z" fill="#1e3448"/>
    <path d="M70 104 L100 86 L130 104 L120 178 L80 178 Z" fill="#2a4a66"/>
    <path d="M100 18 C126 18 140 40 140 68 L146 86 H54 L60 68 C60 40 74 18 100 18 Z" fill="#b8862f"/>
    <path d="M100 28 C118 28 129 45 129 66 L132 78 H68 L71 66 C71 45 82 28 100 28 Z" fill="#d9a844"/>
    <circle cx="86" cy="60" r="5.5" fill="#ffe9a8"/><circle cx="114" cy="60" r="5.5" fill="#ffe9a8"/>
    <path d="M76 48 L94 54 M124 48 L106 54" stroke="#6e4f16" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="100" cy="94" rx="13" ry="9" fill="#8a6420"/>
    <path d="M130 112 C152 104 164 88 166 68" stroke="#2a4a66" stroke-width="15" fill="none" stroke-linecap="round"/>
    <g><rect x="152" y="30" width="34" height="42" rx="6" fill="#8a6420"/>
    <path d="M169 38 C180 50 182 60 169 68 C156 60 158 50 169 38 Z" fill="#7fd4d9"/>
    <path d="M156 30 C156 16 182 16 182 30" stroke="#8a6420" stroke-width="5" fill="none"/></g>
    <path d="M70 112 C48 124 40 146 44 166" stroke="#1e3448" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="134" r="11" fill="#7fd4d9"/>
    <path d="M82 160 Q100 150 118 160" stroke="#7fd4d9" stroke-width="4" fill="none" opacity=".7"/>`,
};

export function creatureSvg(art) {
  return `<svg class="creature-svg" viewBox="0 0 200 220" aria-hidden="true">${CREATURES[art] || CREATURES.crab}</svg>`;
}

// Tower backdrop: layered sea, a drowned lighthouse silhouette, drifting mist bands.
export function backdropSvg() {
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a1626"/><stop offset="55%" stop-color="#0e2a3d"/><stop offset="100%" stop-color="#123a4a"/>
      </linearGradient>
      <radialGradient id="moon" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fdf3d0"/><stop offset="70%" stop-color="#f2dfae"/><stop offset="100%" stop-color="#f2dfae" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <circle cx="1090" cy="118" r="86" fill="url(#moon)" opacity=".8"/>
    <circle cx="1090" cy="118" r="40" fill="#f7ead0"/>
    <g fill="#cfe6ef" opacity=".75">
      <circle cx="90" cy="70" r="2"/><circle cx="240" cy="130" r="1.6"/><circle cx="420" cy="60" r="2.2"/>
      <circle cx="610" cy="110" r="1.5"/><circle cx="760" cy="52" r="2"/><circle cx="900" cy="150" r="1.6"/>
      <circle cx="150" cy="210" r="1.5"/><circle cx="540" cy="180" r="1.8"/><circle cx="1180" cy="240" r="1.7"/>
      <circle cx="330" cy="240" r="1.4"/><circle cx="700" cy="220" r="1.4"/><circle cx="60" cy="320" r="1.6"/>
    </g>
    <g opacity=".55">
      <path d="M118 720 L150 300 L196 300 L214 720 Z" fill="#081420"/>
      <path d="M146 300 L152 238 L194 238 L200 300 Z" fill="#0b1e2e"/>
      <rect x="160" y="252" width="26" height="30" fill="#ffd97a" opacity=".85"/>
      <path d="M138 238 L173 206 L208 238 Z" fill="#081420"/>
      <path d="M186 258 L560 330 L560 392 L186 282 Z" fill="#ffe9a8" opacity=".10"/>
      <path d="M138 420 L206 420 L210 470 L134 470 Z" fill="#0e2a3d" opacity=".8"/>
      <path d="M132 540 L212 540 L216 592 L128 592 Z" fill="#0e2a3d" opacity=".8"/>
    </g>
    <path d="M0 596 C160 566 320 626 480 596 C640 566 800 626 960 596 C1120 566 1200 606 1280 590 L1280 720 L0 720 Z" fill="#0a2e40"/>
    <path d="M0 640 C180 612 340 664 520 640 C700 616 860 664 1040 640 C1160 624 1230 644 1280 634 L1280 720 L0 720 Z" fill="#082636"/>
    <g stroke="#9fd8e8" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round">
      <path d="M120 646 q26 -10 52 0"/><path d="M420 676 q26 -10 52 0"/><path d="M760 652 q26 -10 52 0"/>
      <path d="M1020 684 q26 -10 52 0"/><path d="M600 700 q26 -10 52 0"/>
    </g>
  </svg>`;
}
