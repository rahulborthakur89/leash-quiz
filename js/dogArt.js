/* Leash — Playful flat-vector storybook dog mascots (Finch / cozy app style)
   Crisp inline SVGs with mood support ('waiting' | 'happy' | 'sleepy')
   and direct SVG-to-Image conversion for the 1200x675 X share card canvas. */

const SHADOW = `<ellipse cx="110" cy="186" rx="54" ry="9" fill="#EFE4CC"/>`;

function eyesMarkup(mood, leftX = 95, rightX = 125, y = 84, r = 5.6, dark = "#231F20") {
  if (mood === "sleepy") {
    return `
      <path d="M${leftX - 6} ${y + 1} Q${leftX} ${y + 6} ${leftX + 6} ${y + 1}" stroke="${dark}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      <path d="M${rightX - 6} ${y + 1} Q${rightX} ${y + 6} ${rightX + 6} ${y + 1}" stroke="${dark}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      <g class="dog-zzz" fill="#B59B72" font-family="Nunito, sans-serif" font-weight="800">
        <text x="148" y="54" font-size="16">z</text>
        <text x="161" y="42" font-size="12" opacity="0.75">z</text>
      </g>
    `;
  }
  if (mood === "happy") {
    return `
      <path d="M${leftX - 6} ${y + 2} Q${leftX} ${y - 6} ${leftX + 6} ${y + 2}" stroke="${dark}" stroke-width="3.4" stroke-linecap="round" fill="none"/>
      <path d="M${rightX - 6} ${y + 2} Q${rightX} ${y - 6} ${rightX + 6} ${y + 2}" stroke="${dark}" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    `;
  }
  return `
    <circle cx="${leftX}" cy="${y}" r="${r}" fill="${dark}"/>
    <circle cx="${leftX - 1.8}" cy="${y - 2}" r="1.9" fill="#FFFFFF"/>
    <circle cx="${rightX}" cy="${y}" r="${r}" fill="${dark}"/>
    <circle cx="${rightX - 1.8}" cy="${y - 2}" r="1.9" fill="#FFFFFF"/>
  `;
}

function renderBarnaby(mood) {
  return `
    ${SHADOW}
    <!-- Wagging tail -->
    <g class="dog-tail" style="transform-origin: 140px 158px;">
      <path d="M138 156 Q168 148 166 118" stroke="#C58246" stroke-width="11" stroke-linecap="round" fill="none"/>
      <path d="M164 130 Q167 123 166 117" stroke="#FFF9F0" stroke-width="9" stroke-linecap="round" fill="none"/>
    </g>
    <!-- Body -->
    <ellipse cx="110" cy="148" rx="41" ry="38" fill="#C9884B"/>
    <ellipse cx="110" cy="153" rx="25" ry="27" fill="#FFF8EE"/>
    <!-- Dark saddle patch -->
    <path d="M74 134 C68 148 73 168 85 170 C90 156 87 140 83 130 Z" fill="#8C6B53"/>
    <path d="M146 134 C152 148 147 168 135 170 C130 156 133 140 137 130 Z" fill="#8C6B53"/>
    <!-- Paws -->
    <ellipse cx="89" cy="180" rx="14" ry="8" fill="#FFF8EE"/>
    <ellipse cx="131" cy="180" rx="14" ry="8" fill="#FFF8EE"/>
    <rect x="82" y="158" width="16" height="23" rx="8" fill="#FFF8EE"/>
    <rect x="122" y="158" width="16" height="23" rx="8" fill="#FFF8EE"/>
    <!-- Collar -->
    <path d="M78 117 Q110 130 142 117 L139 127 Q110 139 81 127 Z" fill="#E15F4E"/>
    <circle cx="110" cy="134" r="7" fill="#F2B84B"/>
    <circle cx="110" cy="134" r="3" fill="#FFF3D6" opacity="0.5"/>
    <!-- Floppy ears -->
    <g class="dog-ears" style="transform-origin: 110px 66px;">
      <path d="M76 62 C52 66 44 98 54 119 C60 130 74 126 78 106 Z" fill="#9E5E32"/>
      <path d="M144 62 C168 66 176 98 166 119 C160 130 146 126 142 106 Z" fill="#9E5E32"/>
    </g>
    <!-- Head -->
    <ellipse cx="110" cy="84" rx="41" ry="37" fill="#D59656"/>
    <!-- White blaze + muzzle -->
    <path d="M104 49 Q110 47 116 49 L118 82 C132 82 141 90 141 101 C141 114 127 121 110 121 C93 121 79 114 79 101 C79 90 88 82 102 82 Z" fill="#FFF8EE"/>
    <!-- Rosy cheeks -->
    <ellipse cx="83" cy="95" rx="7" ry="4.5" fill="#F29E99" opacity="0.7"/>
    <ellipse cx="137" cy="95" rx="7" ry="4.5" fill="#F29E99" opacity="0.7"/>
    <!-- Senior frosted brows -->
    <rect x="85" y="70" width="14" height="5" rx="2.5" fill="#E6DFD3" transform="rotate(-8 92 72)"/>
    <rect x="121" y="70" width="14" height="5" rx="2.5" fill="#E6DFD3" transform="rotate(8 128 72)"/>
    ${eyesMarkup(mood, 95, 125, 84)}
    <!-- Nose & smile -->
    <ellipse cx="110" cy="96" rx="7.5" ry="5.5" fill="#3D2E28"/>
    <ellipse cx="107.8" cy="94.2" rx="2.4" ry="1.4" fill="#FFFFFF" opacity="0.45"/>
    <path d="M110 101.5 L110 105 M100 106 Q105 112 110 105 Q115 112 120 106" stroke="#3D2E28" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  `;
}

function renderWaffles(mood) {
  return `
    ${SHADOW}
    <!-- Curly cinnamon-roll tail -->
    <g class="dog-tail" style="transform-origin: 148px 148px;">
      <path d="M144 150 C166 150 173 130 160 123 C149 117 142 129 151 135 C156 138 161 133 158 130" stroke="#D9B88C" stroke-width="10" stroke-linecap="round" fill="none"/>
    </g>
    <!-- Plump body -->
    <ellipse cx="110" cy="149" rx="46" ry="37" fill="#E6CA9F"/>
    <ellipse cx="110" cy="154" rx="26" ry="26" fill="#F4E3C3"/>
    <!-- Chubby paws -->
    <ellipse cx="88" cy="180" rx="14" ry="8.5" fill="#634B42"/>
    <ellipse cx="132" cy="180" rx="14" ry="8.5" fill="#634B42"/>
    <rect x="81" y="156" width="16" height="24" rx="8" fill="#E6CA9F"/>
    <rect x="123" y="156" width="16" height="24" rx="8" fill="#E6CA9F"/>
    <!-- Coral bandana collar -->
    <path d="M74 118 Q110 132 146 118 L143 128 Q110 142 77 128 Z" fill="#D96B4A"/>
    <path d="M90 125 L110 156 L130 125 Z" fill="#E47A58"/>
    <circle cx="110" cy="133" r="4.5" fill="#F6C86B"/>
    <!-- Folded ears -->
    <g class="dog-ears" style="transform-origin: 110px 62px;">
      <path d="M75 62 C55 60 47 80 57 96 C62 103 73 99 76 88 Z" fill="#4A3832"/>
      <path d="M145 62 C165 60 173 80 163 96 C158 103 147 99 144 88 Z" fill="#4A3832"/>
    </g>
    <!-- Round head -->
    <ellipse cx="110" cy="87" rx="44" ry="38" fill="#ECD3AC"/>
    <!-- Subtle brow wrinkles -->
    <path d="M96 62 Q110 57 124 62" stroke="#C5A375" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M100 68 Q110 64 120 68" stroke="#C5A375" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <!-- Velvety dark pug mask -->
    <ellipse cx="110" cy="103" rx="23" ry="17" fill="#4A3832"/>
    <!-- Rosy cheeks -->
    <ellipse cx="79" cy="98" rx="7" ry="4.5" fill="#F29E99" opacity="0.65"/>
    <ellipse cx="141" cy="98" rx="7" ry="4.5" fill="#F29E99" opacity="0.65"/>
    <!-- Dramatic brows -->
    <path d="M84 74 Q94 69 101 74" stroke="#4A3832" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M119 74 Q126 69 136 74" stroke="#4A3832" stroke-width="3" stroke-linecap="round" fill="none"/>
    ${eyesMarkup(mood, 93, 127, 86, 6.2, "#241A17")}
    <!-- Nose & pout/smile -->
    <ellipse cx="110" cy="98" rx="7.5" ry="5" fill="#231917"/>
    <ellipse cx="107.8" cy="96.2" rx="2.2" ry="1.2" fill="#FFFFFF" opacity="0.38"/>
    <path d="M99 111 Q110 105 121 111" stroke="#231917" stroke-width="2.7" stroke-linecap="round" fill="none"/>
  `;
}

function renderKip(mood) {
  return `
    ${SHADOW}
    <!-- Fluffy wagging tail -->
    <g class="dog-tail" style="transform-origin: 142px 158px;">
      <path d="M138 156 Q171 148 168 118" stroke="#2E3538" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M167 128 Q169 122 168 117" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" fill="none"/>
    </g>
    <!-- Body -->
    <ellipse cx="110" cy="148" rx="39" ry="38" fill="#2E3538"/>
    <!-- Fluffy white chest ruff -->
    <path d="M86 122 C78 138 80 166 95 178 L125 178 C140 166 142 138 134 122 Z" fill="#FFFFFF"/>
    <path d="M98 118 L110 138 L122 118" fill="#FFFFFF"/>
    <!-- Paws -->
    <ellipse cx="90" cy="180" rx="13" ry="8" fill="#FFFFFF"/>
    <ellipse cx="130" cy="180" rx="13" ry="8" fill="#FFFFFF"/>
    <rect x="83" y="156" width="14" height="24" rx="7" fill="#FFFFFF"/>
    <rect x="123" y="156" width="14" height="24" rx="7" fill="#FFFFFF"/>
    <!-- Sky-blue trail collar -->
    <path d="M80 116 Q110 128 140 116 L138 126 Q110 138 82 126 Z" fill="#4D90C4"/>
    <circle cx="110" cy="133" r="6.8" fill="#F2B84B"/>
    <!-- Perked ears (one cute tipped!) -->
    <g class="dog-ears" style="transform-origin: 110px 58px;">
      <path d="M74 72 L64 34 Q82 32 95 56 Z" fill="#2E3538"/>
      <path d="M76 66 L71 44 Q82 44 89 58 Z" fill="#E8B7AE"/>
      <!-- Right tipped ear -->
      <path d="M125 56 Q142 34 157 42 L160 56 Q150 56 146 72 Z" fill="#2E3538"/>
    </g>
    <!-- Head -->
    <ellipse cx="110" cy="84" rx="39" ry="36" fill="#2E3538"/>
    <!-- White blaze & muzzle -->
    <path d="M105 49 Q110 47 115 49 L118 82 C133 83 142 91 141 102 C140 115 126 121 110 121 C94 121 80 115 79 102 C78 91 87 83 102 82 Z" fill="#FFFFFF"/>
    <!-- Bright brown dot cheeks & rosy blush -->
    <ellipse cx="83" cy="96" rx="6.8" ry="4.4" fill="#F29E99" opacity="0.68"/>
    <ellipse cx="137" cy="96" rx="6.8" ry="4.4" fill="#F29E99" opacity="0.68"/>
    ${eyesMarkup(mood, 95, 125, 84, 5.5, "#1E2326")}
    <!-- Nose & keen smile -->
    <ellipse cx="110" cy="97" rx="7" ry="5" fill="#1E2326"/>
    <ellipse cx="108" cy="95.4" rx="2.1" ry="1.3" fill="#FFFFFF" opacity="0.45"/>
    <path d="M110 102 L110 105 M100 106 Q105 113 110 105 Q115 113 120 106" stroke="#1E2326" stroke-width="2.5" stroke-linecap="round" fill="none"/>
  `;
}

function renderSunny(mood) {
  return `
    ${SHADOW}
    <!-- Fluffy golden wagging tail -->
    <g class="dog-tail" style="transform-origin: 144px 158px;">
      <path d="M140 154 Q176 146 173 114" stroke="#E8AE4C" stroke-width="15" stroke-linecap="round" fill="none"/>
    </g>
    <!-- Body -->
    <ellipse cx="110" cy="148" rx="42" ry="38" fill="#F0B956"/>
    <ellipse cx="110" cy="154" rx="26" ry="27" fill="#F9DA8F"/>
    <!-- Paws -->
    <ellipse cx="89" cy="180" rx="14" ry="8" fill="#F0B956"/>
    <ellipse cx="131" cy="180" rx="14" ry="8" fill="#F0B956"/>
    <rect x="82" y="156" width="16" height="24" rx="8" fill="#F7D079"/>
    <rect x="122" y="156" width="16" height="24" rx="8" fill="#F7D079"/>
    <!-- Sage green collar -->
    <path d="M77 116 Q110 129 143 116 L140 126 Q110 139 80 126 Z" fill="#5D8C5B"/>
    <circle cx="110" cy="133" r="7" fill="#F5C758"/>
    <!-- Soft feathered ears -->
    <g class="dog-ears" style="transform-origin: 110px 66px;">
      <path d="M76 62 C52 68 45 98 55 117 C62 128 75 122 79 102 Z" fill="#D99B3B"/>
      <path d="M144 62 C168 68 175 98 165 117 C158 128 145 122 141 102 Z" fill="#D99B3B"/>
    </g>
    <!-- Head -->
    <ellipse cx="110" cy="84" rx="41" ry="37" fill="#F3C161"/>
    <!-- Warm cream muzzle -->
    <ellipse cx="110" cy="101" rx="24" ry="18" fill="#FCE5AD"/>
    <!-- Rosy cheeks -->
    <ellipse cx="82" cy="95" rx="7.2" ry="4.5" fill="#F2958B" opacity="0.7"/>
    <ellipse cx="138" cy="95" rx="7.2" ry="4.5" fill="#F2958B" opacity="0.7"/>
    ${eyesMarkup(mood, 94, 126, 82, 5.6, "#362619")}
    <!-- Cute happy tongue -->
    <path d="M105 107 L115 107 L114 116 Q110 120 106 116 Z" fill="#EF7D78"/>
    <!-- Nose & big grin -->
    <ellipse cx="110" cy="95" rx="7.6" ry="5.5" fill="#3B281B"/>
    <ellipse cx="107.8" cy="93.2" rx="2.3" ry="1.4" fill="#FFFFFF" opacity="0.4"/>
    <path d="M97 104 Q110 115 123 104" stroke="#3B281B" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  `;
}

function renderMochi(mood) {
  return `
    ${SHADOW}
    <!-- Plush curled shiba tail -->
    <g class="dog-tail" style="transform-origin: 146px 148px;">
      <path d="M142 152 C168 150 176 126 158 117 C144 110 137 125 147 132" stroke="#D97C3A" stroke-width="16" stroke-linecap="round" fill="none"/>
      <path d="M147 132 C152 126 159 124 162 128" stroke="#FFF8EE" stroke-width="8" stroke-linecap="round" fill="none"/>
    </g>
    <!-- Body -->
    <ellipse cx="110" cy="148" rx="40" ry="38" fill="#DE8340"/>
    <ellipse cx="110" cy="154" rx="26" ry="26" fill="#FFF8EE"/>
    <!-- Neat front paws -->
    <ellipse cx="94" cy="180" rx="12" ry="7.8" fill="#FFF8EE"/>
    <ellipse cx="126" cy="180" rx="12" ry="7.8" fill="#FFF8EE"/>
    <rect x="88" y="156" width="13" height="24" rx="6.5" fill="#FFF8EE"/>
    <rect x="119" y="156" width="13" height="24" rx="6.5" fill="#FFF8EE"/>
    <!-- Charcoal-navy collar -->
    <path d="M78 116 Q110 128 142 116 L139 126 Q110 138 81 126 Z" fill="#32465E"/>
    <circle cx="110" cy="133" r="6.8" fill="#F2B84B"/>
    <!-- Sharp fox ears -->
    <g class="dog-ears" style="transform-origin: 110px 56px;">
      <path d="M72 72 L68 35 Q85 38 97 56 Z" fill="#DE8340"/>
      <path d="M77 65 L74 44 Q84 46 91 58 Z" fill="#FCE5D2"/>
      <path d="M148 72 L152 35 Q135 38 123 56 Z" fill="#DE8340"/>
      <path d="M143 65 L146 44 Q136 46 129 58 Z" fill="#FCE5D2"/>
    </g>
    <!-- Fluffy round shiba head -->
    <ellipse cx="110" cy="86" rx="43" ry="36" fill="#DE8340"/>
    <!-- Cream urajiro mask -->
    <path d="M69 92 C69 112 87 122 110 122 C133 122 151 112 151 92 C143 85 130 85 122 92 C116 97 104 97 98 92 C90 85 77 85 69 92 Z" fill="#FFF8EE"/>
    <!-- Cream oval eyebrows -->
    <ellipse cx="95" cy="72" rx="6.5" ry="3.8" fill="#FFF8EE"/>
    <ellipse cx="125" cy="72" rx="6.5" ry="3.8" fill="#FFF8EE"/>
    <!-- Rosy cheeks -->
    <ellipse cx="81" cy="98" rx="6.8" ry="4.2" fill="#F29E99" opacity="0.65"/>
    <ellipse cx="139" cy="98" rx="6.8" ry="4.2" fill="#F29E99" opacity="0.65"/>
    ${
      mood === "waiting"
        ? `<!-- Charming subtle side-eye -->
           <circle cx="94" cy="84" r="5.1" fill="#231D1A"/>
           <circle cx="95.8" cy="82.5" r="1.7" fill="#FFFFFF"/>
           <circle cx="126" cy="84" r="5.1" fill="#231D1A"/>
           <circle cx="127.8" cy="82.5" r="1.7" fill="#FFFFFF"/>`
        : eyesMarkup(mood, 94, 126, 84, 5.2, "#231D1A")
    }
    <!-- Nose & tiny smug smirk -->
    <ellipse cx="110" cy="96" rx="6.8" ry="4.8" fill="#231D1A"/>
    <path d="M101 107 Q110 112 119 105" stroke="#231D1A" stroke-width="2.5" stroke-linecap="round" fill="none"/>
  `;
}

function renderSable(mood) {
  return `
    ${SHADOW}
    <!-- Slender graceful curled tail -->
    <g class="dog-tail" style="transform-origin: 138px 166px;">
      <path d="M135 168 Q170 164 166 136" stroke="#BA9872" stroke-width="7.5" stroke-linecap="round" fill="none"/>
    </g>
    <!-- Slender tall greyhound body -->
    <ellipse cx="110" cy="148" rx="31" ry="38" fill="#C4A076"/>
    <!-- Brindle stripes -->
    <path d="M84 140 L94 146 M82 152 L93 157 M136 140 L126 146 M138 152 L127 157" stroke="#8C6A47" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
    <ellipse cx="110" cy="152" rx="17" ry="28" fill="#FAF0E0"/>
    <!-- Elegant long legs & paws -->
    <rect x="91" y="138" width="11" height="44" rx="5.5" fill="#FAF0E0"/>
    <rect x="118" y="138" width="11" height="44" rx="5.5" fill="#FAF0E0"/>
    <ellipse cx="96" cy="182" rx="11" ry="6.5" fill="#FAF0E0"/>
    <ellipse cx="124" cy="182" rx="11" ry="6.5" fill="#FAF0E0"/>
    <!-- Graceful neck -->
    <rect x="97" y="92" width="26" height="38" rx="12" fill="#C4A076"/>
    <!-- Wide eucalyptus martingale collar -->
    <path d="M90 112 Q110 120 130 112 L131 128 Q110 136 89 128 Z" fill="#4E8573"/>
    <circle cx="110" cy="132" r="6" fill="none" stroke="#F2B84B" stroke-width="3"/>
    <!-- Rose-petal folded ears -->
    <g class="dog-ears" style="transform-origin: 110px 58px;">
      <path d="M86 58 C65 52 58 68 68 82 C74 74 82 72 88 70 Z" fill="#9E7952"/>
      <path d="M134 58 C155 52 162 68 152 82 C146 74 138 72 132 70 Z" fill="#9E7952"/>
    </g>
    <!-- Slender sweet head -->
    <ellipse cx="110" cy="74" rx="28" ry="30" fill="#CEAB82"/>
    <!-- Long soft cream snout -->
    <ellipse cx="110" cy="95" rx="15" ry="20" fill="#FAF0E0"/>
    <!-- Rosy cheeks -->
    <ellipse cx="89" cy="84" rx="5.8" ry="3.8" fill="#F29E99" opacity="0.6"/>
    <ellipse cx="131" cy="84" rx="5.8" ry="3.8" fill="#F29E99" opacity="0.6"/>
    ${eyesMarkup(mood, 97, 123, 73, 5.2, "#2E2219")}
    <!-- Gentle oval nose & serene smile -->
    <ellipse cx="110" cy="100" rx="7" ry="5" fill="#2E2219"/>
    <ellipse cx="108" cy="98.3" rx="2" ry="1.2" fill="#FFFFFF" opacity="0.4"/>
    <path d="M102 108 Q110 113 118 108" stroke="#2E2219" stroke-width="2.2" stroke-linecap="round" fill="none"/>
  `;
}

const RENDERERS = {
  barnaby: renderBarnaby,
  waffles: renderWaffles,
  kip: renderKip,
  sunny: renderSunny,
  mochi: renderMochi,
  sable: renderSable
};

/**
 * Return standalone inline SVG string for a given dog id and mood.
 */
export function getDogSvg(dogId, mood = "waiting", extraClass = "") {
  const fn = RENDERERS[dogId] || RENDERERS.barnaby;
  return `<svg class="dog-svg dog-mood-${mood} ${extraClass}" viewBox="0 0 220 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${dogId} illustration">${fn(mood)}</svg>`;
}

/**
 * Load dog SVG directly as an Image suitable for HTML5 Canvas drawing.
 */
export function loadDogSvgImage(dogId, mood = "waiting") {
  const svgStr = getDogSvg(dogId, mood);
  const encoded = encodeURIComponent(svgStr);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encoded}`;
  });
}
