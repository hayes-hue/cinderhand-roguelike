// All art in Cinderhand is drawn in code as inline SVG: the hero, the
// enemies, card illustrations and icons. No images, no network.

const ICONS = {
  sword: '<path d="M4 20 L16 8 M14 4 l6 6 -3 1 -4-4z M13 11 l2 2 M5 15 l4 4" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  shield: '<path d="M12 3 l7 2 v6 c0 5-3 8-7 10 C8 19 5 16 5 11 V5z"/><path d="M12 6 v12" stroke="#0006" stroke-width="1.6"/>',
  flame: '<path d="M12 2 c1 5-4 7-4 12 a4.5 4.5 0 0 0 9 0 c0-2-1-3-2-5 3 1 5 4 5 7 a8 8 0 0 1-16 0 C4 9 10 6 12 2z"/>',
  hammer: '<path d="M13 4 h7 v6 h-7z M15 10 L6 21 l-3-2 8-11z"/>',
  fangs: '<path d="M5 4 c0 7 1 11 3 14 1-5 2-9 2-14zM14 4 c0 5 1 9 2 14 2-3 3-7 3-14z"/>',
  wave: '<path d="M2 15 c4-6 8-6 10 0 2-6 6-6 10 0 v5 H2z"/>',
  wall: '<path d="M3 8 h18 v12 H3z M3 14 h18 M9 8 v6 M15 14 v6 M12 8 v6" stroke="#0007" stroke-width="1.4"/>',
  smoke: '<circle cx="9" cy="15" r="5"/><circle cx="15" cy="11" r="6"/><circle cx="10" cy="8" r="4" opacity=".7"/>',
  dart: '<path d="M3 21 L17 7 M14 3 l7 1-1 7-3-4z"/>',
  bellows: '<path d="M5 5 h12 l-3 7 3 7 H5 l4-7z M17 12 h5"/>',
  boot: '<path d="M7 3 h7 v10 l7 4 v4 H7z"/>',
  axe: '<path d="M6 21 L15 8 M13 3 c5 0 8 3 8 8-4-1-7-3-8-6z"/>',
  cloak: '<path d="M12 3 c5 4 7 10 6 18 H6 C5 13 7 7 12 3z"/>',
  dagger: '<path d="M5 19 L16 8 M15 3 l6 6-5 1-3-3z M7 13 l4 4"/>',
  fireball: '<circle cx="10" cy="14" r="7"/><path d="M14 8 c3-4 6-5 8-5-1 3-2 6-5 8z"/>',
  drop: '<path d="M12 3 c4 6 7 9 7 13 a7 7 0 0 1-14 0 c0-4 3-7 7-13z"/>',
  tower: '<path d="M7 21 V8 H5 V4 h4 v3 h6 V4 h4 v4 h-2 v13z M11 21 v-5 a1 1 0 0 1 2 0 v5"/>',
  eye: '<path d="M2 12 c3-5 7-7 10-7 s7 2 10 7 c-3 5-7 7-10 7S5 17 2 12z"/><circle cx="12" cy="12" r="3.4" fill="#201409"/>',
  blades: '<path d="M5 20 L15 6 M10 21 L20 8 M4 12 L12 4" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  thorns: '<path d="M12 21 V8 M12 13 L6 8 M12 11 l6-5 M12 8 L8 3 M12 8 l4-5" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  banner: '<path d="M6 22 V3 M6 4 h12 l-3 4 3 4 H6"/>',
  wind: '<path d="M3 9 h11 a3 3 0 1 0-3-3 M2 14 h15 a3 3 0 1 1-3 3" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  cloud: '<path d="M7 19 a5 5 0 1 1 1-9.8 A6 6 0 0 1 19 12 a4 4 0 0 1-1 7z"/>',
  parry: '<path d="M5 4 l9 9 M19 4 L10 13 M8 16 l-3 5 M16 16 l3 5" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  guillotine: '<path d="M4 22 V2 h3 v20 M17 22 V2 h3 v20 M7 4 l10 6 v3 L7 8z M7 18 h10 v3 H7z"/>',
  phoenix: '<path d="M12 22 c-1-4 0-7 2-10-3 1-6 0-8-2 3 0 5-1 6-3-3-1-5-3-6-6 3 2 6 2 8 1-1-1 0-2 1-3 1 3 3 5 6 6-2 1-4 1-5 3 2 2 3 5 3 8-2-2-4-3-6-3 1 3 0 6-1 9z"/>',
  meteor: '<circle cx="9" cy="15" r="6"/><path d="M13 11 L21 3 M16 13 L22 8 M11 8 L16 2" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  loop: '<path d="M6 12 a6 6 0 1 1 2 4.5 M6 21 v-5 h5" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  aegis: '<circle cx="12" cy="12" r="9"/><path d="M12 5 l2 5 5 .6-3.8 3.4 1.2 5-4.4-2.8L7.6 19 8.8 14 5 10.6 10 10z" fill="#201409"/>',
  dragon: '<path d="M4 20 c6 0 9-3 10-8 l6-6-2 7 c2 0 3 1 4 2-4 4-10 6-18 5z"/><circle cx="17" cy="8" r="1.4" fill="#201409"/>',
  heart: '<path d="M12 21 C5 15 3 11 3 8 a5 5 0 0 1 9-3 5 5 0 0 1 9 3 c0 3-2 7-9 13z"/>',
  lantern: '<path d="M9 3 h6 M12 3 v3 M7 21 l2-13 h6 l2 13z"/><circle cx="12" cy="14" r="2.6" fill="#ffd98a"/>',
  stone: '<path d="M4 16 L8 6 h9 l3 10-5 4 H9z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 6 v12 M15 8.5 c-.6-1-1.7-1.5-3-1.5-1.8 0-3 1-3 2.4 0 3.4 6 1.8 6 5 0 1.5-1.3 2.6-3 2.6-1.4 0-2.6-.6-3.2-1.7" stroke="#7a5410" stroke-width="1.7" fill="none"/>',
  vial: '<path d="M10 3 h4 M11 3 v6 l-4 8 a3 3 0 0 0 3 4 h4 a3 3 0 0 0 3-4 l-4-8 V3"/>',
  crown: '<path d="M3 18 L4 8 l6 5 2-8 2 8 6-5 1 10z"/>',
  core: '<circle cx="12" cy="12" r="4"/><path d="M12 2 v4 M12 18 v4 M2 12 h4 M18 12 h4 M5 5 l3 3 M16 16 l3 3 M19 5 l-3 3 M8 16 l-3 3" stroke-width="2" fill="none" stroke-linecap="round"/>',
  drum: '<ellipse cx="12" cy="7" rx="8" ry="3"/><path d="M4 7 v9 c0 1.7 3.6 3 8 3 s8-1.3 8-3 V7 M6 3 l5 4 M18 3 l-5 4"/>',
  jar: '<path d="M8 4 h8 M9 4 c0 3-3 4-3 8 a6 6 0 0 0 12 0 c0-4-3-5-3-8"/>',
  flask: '<path d="M10 3 h4 M11 3 v5 l-5 9 a3 3 0 0 0 2.6 4.5 h6.8 A3 3 0 0 0 18 17 l-5-9 V3"/><path d="M8 15 h8" stroke="#fff8" stroke-width="2"/>',
  arrowUp: '<path d="M12 20 V6 M6 11 l6-6 6 6" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  hex: '<path d="M12 3 l8 5 v8 l-8 5-8-5 V8z"/><circle cx="12" cy="12" r="2.6" fill="#201409"/>',
  camp: '<path d="M12 4 c1 4-3 5-3 9 a3.4 3.4 0 0 0 7 0 c0-1.5-.7-2.4-1.5-3.6C17 10.6 19 13 19 16 a7 7 0 0 1-14 0 C5 10 10 8 12 4z M4 21 l16-3 M20 21 L4 18" stroke-width="1.6"/>',
  shop: '<path d="M5 8 h14 l-1.5 12 h-11z M9 8 a3 3 0 0 1 6 0"/>',
  event: '<path d="M9.5 9 a2.8 2.8 0 1 1 4 2.5 c-.9.4-1.5 1-1.5 2.5" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="12" cy="18.6" r="1.7"/>',
  skull: '<path d="M12 3 a8 8 0 0 1 8 8 c0 3-1.5 4.5-3 5.5 V20 H7 v-3.5 C5.5 15.5 4 14 4 11 a8 8 0 0 1 8-8z"/><circle cx="8.6" cy="12" r="1.9" fill="#201409"/><circle cx="15.4" cy="12" r="1.9" fill="#201409"/>',
  treasure: '<path d="M3 10 a9 5 0 0 1 18 0z M3 10 h18 v10 H3z M10 10 h4 v5 h-4z"/>',
  deck: '<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 8 h6" stroke="#0007" stroke-width="1.6"/>',
  map: '<path d="M4 5 l5-2 6 2 5-2 v15 l-5 2-6-2-5 2z M9 3 v15 M15 5 v15" stroke="#0007" stroke-width="1.2"/>',
  sound: '<path d="M4 10 v4 h4 l6 5 V5 L8 10z M17 9 a4.5 4.5 0 0 1 0 6" stroke-width="1.8" fill="none"/>',
  gold: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="#7a5410" stroke-width="1.6"/>',
  energy: '<path d="M13 2 L5 13 h5 l-2 9 9-12 h-5z"/>',
  poison: '<circle cx="9" cy="10" r="5"/><circle cx="16" cy="15" r="4" opacity=".75"/><circle cx="7" cy="17" r="3" opacity=".6"/>',
  weak: '<path d="M6 4 v9 M6 13 l-3-3 M6 13 l3-3 M18 20 v-9 M18 11 l-3 3 M18 11 l3 3" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  vuln: '<path d="M12 3 l3 7 7 1-5 5 1.4 7L12 19.6 5.6 23 7 16 2 11l7-1z" transform="scale(.92)"/>',
};

export function icon(name, size = 20, color = 'currentColor') {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" stroke="${color}" aria-hidden="true">${ICONS[name] || ICONS.sword}</svg>`;
}

// ---- characters (viewBox 0 0 200 220) ----
const EYES = (x1, x2, y, c = '#ffd98a') =>
  `<circle cx="${x1}" cy="${y}" r="4" fill="${c}"/><circle cx="${x2}" cy="${y}" r="4" fill="${c}"/>`;

export function heroArt() {
  return `<svg viewBox="0 0 200 220" class="char-svg" aria-label="The Cinderhand">
    <defs><linearGradient id="cloakG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3a5e"/><stop offset="1" stop-color="#241a33"/></linearGradient>
      <radialGradient id="lampG"><stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#ff9a3c" stop-opacity=".15"/></radialGradient></defs>
    <ellipse cx="100" cy="208" rx="52" ry="9" fill="#000" opacity=".45"/>
    <path d="M100 26 C66 44 52 96 48 206 L78 196 L92 208 L106 194 L124 208 L140 196 L152 206 C148 96 134 44 100 26Z" fill="url(#cloakG)"/>
    <path d="M100 26 C78 40 70 66 72 92 L128 92 C130 66 122 40 100 26Z" fill="#171021"/>
    <path d="M100 38 C86 50 82 68 84 86 L116 86 C118 68 114 50 100 38Z" fill="#0d0916"/>
    ${EYES(93, 107, 66, '#ffb84d')}
    <path d="M72 92 L128 92 L122 118 L78 118Z" fill="#5d4a7a"/>
    <path d="M78 118 L122 118 L118 132 L82 132Z" fill="#8a5a2b"/>
    <rect x="94" y="119" width="12" height="12" fill="#e8b84b"/>
    <path d="M128 96 C146 84 158 66 164 44 L174 48 C168 76 154 98 136 112Z" fill="#3c2d52"/>
    <path d="M164 44 L186 6 L192 10 L176 52Z" fill="#d9dee8"/>
    <path d="M164 44 L186 6 L189 8 L170 48Z" fill="#f4f7fc"/>
    <rect x="158" y="46" width="20" height="6" rx="3" transform="rotate(58 168 49)" fill="#8a5a2b"/>
    <path d="M72 100 C56 112 46 128 42 146 L56 152 C60 136 68 124 80 114Z" fill="#3c2d52"/>
    <circle cx="44" cy="162" r="26" fill="url(#lampG)"/>
    <path d="M35 144 h18 l3 34 H32Z" fill="#3a2814" stroke="#e8b84b" stroke-width="2.4"/>
    <rect x="38" y="150" width="12" height="22" fill="#ffcf6e" opacity=".9"/>
    <path d="M44 152 c3 5-3 6-3 10 a3.4 3.4 0 0 0 7 0 c0-3-3-5-4-10Z" fill="#fff0c0"/>
    <path d="M60 150 q6 8 2 16 M140 150 q-6 8-2 16" stroke="#ff9a3c" stroke-width="2" fill="none" opacity=".7"/>
  </svg>`;
}

const ENEMY_ART = {
  imp: `<path d="M100 60 C70 60 58 92 62 130 L50 196 L76 182 L88 200 L100 184 L114 200 L126 182 L150 196 L138 130 C142 92 130 60 100 60Z" fill="#7a2e22"/>
    <path d="M66 66 C46 50 38 30 42 12 C58 24 68 40 72 56Z M134 66 C154 50 162 30 158 12 C142 24 132 40 128 56Z" fill="#4c1a12"/>
    <path d="M62 110 C34 100 18 80 16 54 C36 66 52 82 60 98Z M138 110 C166 100 182 80 184 54 C164 66 148 82 140 98Z" fill="#93392a" opacity=".9"/>
    ${EYES(86, 114, 96, '#ffd23c')}<path d="M84 122 q16 12 32 0 l-5 12 -6-7 -5 8 -5-8 -6 7Z" fill="#f3e2c2"/>
    <path d="M88 150 q12 8 24 0" stroke="#ffb84d" stroke-width="4" fill="none"/>`,
  golem: `<path d="M52 84 L72 44 L128 40 L152 78 L146 150 L160 202 L118 202 L106 168 L92 202 L44 202 L56 148Z" fill="#4d4238"/>
    <path d="M72 44 L100 66 L128 40 L118 92 L80 94Z" fill="#5d5044"/>
    <path d="M52 84 L24 130 L40 196 L64 190 L58 140Z M152 78 L182 124 L168 194 L142 188 L146 138Z" fill="#40362d"/>
    ${EYES(88, 114, 78, '#ff8a3c')}<path d="M84 104 h34 l-6 10 H90Z" fill="#241a12"/>
    <path d="M96 118 l6 22 -8 16 M118 124 l-4 20" stroke="#ff7a2e" stroke-width="4" fill="none"/>
    <circle cx="100" cy="146" r="10" fill="#ff9a3c"/><circle cx="100" cy="146" r="5" fill="#ffe9b0"/>`,
  wraith: `<path d="M100 24 C64 24 48 58 52 100 L44 196 L70 176 L84 202 L100 178 L118 202 L132 176 L156 196 L148 100 C152 58 136 24 100 24Z" fill="#5e6b7d" opacity=".94"/>
    <path d="M100 24 C78 24 66 44 68 72 L132 72 C134 44 122 24 100 24Z" fill="#39434f"/>
    ${EYES(88, 112, 62, '#bfe9ff')}<ellipse cx="100" cy="88" rx="9" ry="14" fill="#141a21"/>
    <path d="M54 116 C34 124 24 140 22 158 C38 152 50 140 56 128Z M146 116 C166 124 176 140 178 158 C162 152 150 140 144 128Z" fill="#4b5766"/>
    <path d="M76 150 q24 14 48 0" stroke="#bfe9ff" stroke-width="3" fill="none" opacity=".6"/>`,
  hound: `<path d="M30 150 C26 112 52 92 92 90 L140 84 L168 58 L182 72 L158 104 L166 150 L150 152 L138 120 L84 124 L76 196 L58 196 L54 140 L40 196 L24 194Z" fill="#5c3220"/>
    <path d="M140 84 L124 44 L146 58 L158 34 L166 66 L182 72 L158 104Z" fill="#6e3d26"/>
    <circle cx="162" cy="78" r="4.5" fill="#ffd23c"/>
    <path d="M168 96 l14 4 -12 8Z" fill="#f3e2c2"/>
    <path d="M34 146 C14 138 6 118 12 96 C26 110 34 126 36 140Z" fill="#ff7a2e"/>
    <path d="M70 104 q30-10 58-4 M76 118 q26-8 48-4" stroke="#ff9a3c" stroke-width="4" fill="none"/>`,
  knight: `<path d="M64 52 L100 40 L136 52 L142 118 L156 204 L116 204 L104 150 L92 204 L48 204 L58 118Z" fill="#4a4f5c"/>
    <path d="M74 30 h52 v44 l-26 18 -26-18Z" fill="#666d7d"/>
    <path d="M80 56 h40 M86 56 v20 M96 56 v24 M106 56 v24 M116 56 v20" stroke="#14161c" stroke-width="4.4"/>
    <path d="M66 84 q34 14 68 0 l-4 34 H70Z" fill="#59606f"/>
    <path d="M100 30 C92 12 76 4 58 8 C72 18 84 28 90 38Z" fill="#b3392e"/>
    <path d="M56 84 L18 104 L26 168 L58 150Z" fill="#39404d" stroke="#c8a24b" stroke-width="3"/>
    <path d="M146 84 L176 60 L188 70 L158 108Z M176 60 L192 18 L198 22 L186 68Z" fill="#d9dee8"/>
    <path d="M70 120 h60 l-8 26 H78Z" fill="#59606f"/><circle cx="100" cy="132" r="8" fill="#ff9a3c"/>`,
  witch: `<path d="M100 70 C68 84 56 130 50 204 L84 194 L100 206 L118 194 L150 204 C144 130 132 84 100 70Z" fill="#3d2b4f"/>
    <path d="M52 84 L100 10 L118 62 L156 84 C124 96 76 96 52 84Z" fill="#2a1c38"/>
    <circle cx="100" cy="84" r="24" fill="#c9a189"/>
    ${EYES(91, 109, 82, '#3a2415')}<path d="M90 98 q10 6 20 0" stroke="#7a3b2e" stroke-width="3" fill="none"/>
    <path d="M142 110 L176 190" stroke="#6b4423" stroke-width="7" stroke-linecap="round"/>
    <circle cx="140" cy="104" r="13" fill="#ff9a3c"/><circle cx="140" cy="104" r="6" fill="#ffe9b0"/>
    <path d="M64 140 q36 16 72 0" stroke="#b388ff" stroke-width="3" fill="none" opacity=".8"/>`,
  colossus: `<path d="M40 70 L70 30 L134 28 L166 66 L158 140 L172 204 L122 204 L108 160 L94 204 L36 204 L48 142Z" fill="#6b4a33"/>
    <path d="M70 30 L104 54 L134 28 L128 88 L74 90Z" fill="#7d5a40"/>
    <path d="M40 70 L8 118 L22 196 L52 188 L48 138Z M166 66 L196 112 L184 194 L154 186 L158 136Z" fill="#593d2b"/>
    ${EYES(88, 118, 70, '#ffb84d')}<path d="M82 96 h42 l-8 12 H90Z" fill="#2b1a10"/>
    <path d="M60 120 l22 14 M146 116 l-24 16 M100 130 v34" stroke="#ff7a2e" stroke-width="5"/>
    <circle cx="103" cy="146" r="12" fill="#ff8a3c"/><circle cx="103" cy="146" r="6" fill="#fff0c0"/>`,
  archer: `<path d="M96 54 C66 66 56 118 52 204 L84 194 L98 206 L112 194 L140 204 C136 118 126 66 96 54Z" fill="#33473a"/>
    <path d="M96 34 C76 44 70 66 74 86 L118 86 C122 66 116 44 96 34Z" fill="#1d2b22"/>
    ${EYES(88, 104, 68, '#c8ffb0')}
    <path d="M138 40 C166 78 166 140 138 182" stroke="#8a5a2b" stroke-width="7" fill="none"/>
    <path d="M138 40 L138 182" stroke="#e8e2d2" stroke-width="2"/>
    <path d="M96 110 L146 110 M146 110 l-12-6 M146 110 l-12 6" stroke="#d9dee8" stroke-width="4"/>`,
  champion: `<path d="M100 44 L142 62 L150 128 L162 204 L118 204 L104 152 L92 204 L42 204 L52 128 L58 62Z" fill="#5c2e22"/>
    <path d="M72 34 h56 v42 l-28 20 -28-20Z" fill="#8a4a30"/>
    <path d="M80 60 h40 M100 60 v24" stroke="#1c0f08" stroke-width="6"/>
    <path d="M72 34 C58 14 40 6 22 12 C38 22 52 34 60 46Z M128 34 C142 14 160 6 178 12 C162 22 148 34 140 46Z" fill="#e8b84b"/>
    <path d="M52 92 L10 112 L20 180 L54 158Z" fill="#40200f" stroke="#e8b84b" stroke-width="3"/>
    <path d="M150 92 L184 56 L194 66 L162 112Z M184 56 L196 8 L202 12 L192 62Z" fill="#f0d9a0"/>
    <path d="M72 126 h56 l-8 28 H80Z" fill="#6e3a28"/><path d="M100 128 c4 7-4 8-4 13 a4.6 4.6 0 0 0 9 0 c0-4-4-6-5-13Z" fill="#ffcf6e"/>`,
  lanternBeast: `<path d="M62 96 C62 58 138 58 138 96 L146 178 L54 178Z" fill="#2b2118" stroke="#c8a24b" stroke-width="4"/>
    <path d="M78 60 a22 16 0 0 1 44 0" stroke="#c8a24b" stroke-width="5" fill="none"/>
    <circle cx="100" cy="122" r="34" fill="#ff9a3c" opacity=".28"/>
    <path d="M100 84 c8 16-10 20-10 34 a11 11 0 0 0 22 0 c0-12-10-18-12-34Z" fill="#ffcf6e"/>
    ${EYES(88, 112, 116, '#2b1503')}
    <path d="M62 178 L44 206 M84 178 L78 208 M118 178 L124 208 M138 178 L158 206" stroke="#2b2118" stroke-width="10" stroke-linecap="round"/>
    <path d="M54 120 C30 116 18 100 18 80 C36 90 48 102 54 112Z M146 120 C170 116 182 100 182 80 C164 90 152 102 146 112Z" fill="#3d2f1f"/>`,
  king: `<path d="M100 58 C58 74 42 132 36 208 L76 196 L100 210 L126 196 L164 208 C158 132 142 74 100 58Z" fill="#33231f"/>
    <path d="M62 92 L100 74 L138 92 L130 150 L70 150Z" fill="#4d3428"/>
    <circle cx="100" cy="64" r="26" fill="#cdb49a"/>
    <path d="M76 72 C78 96 88 112 100 120 C112 112 122 96 124 72 C114 84 86 84 76 72Z" fill="#8a7a68"/>
    <path d="M70 50 L76 16 L92 38 L100 8 L110 38 L126 16 L132 50Z" fill="#e8b84b"/>
    <circle cx="100" cy="40" r="5" fill="#b3392e"/>
    ${EYES(90, 110, 62, '#ff5a3c')}<path d="M82 52 l14 5 M118 52 l-14 5" stroke="#5d4a38" stroke-width="4" stroke-linecap="round"/>
    <path d="M62 92 L100 76 L138 92 L128 150 L72 150Z" fill="#5d4030"/>
    <path d="M138 100 L172 74 L180 84 L150 120Z M172 74 L190 26 L196 30 L182 80Z" fill="#d9dee8"/>
    <path d="M62 100 C42 112 32 130 30 150 L48 154 C50 136 58 122 70 112Z" fill="#402a20"/>
    <circle cx="100" cy="124" r="13" fill="#ff7a2e"/><circle cx="100" cy="124" r="6" fill="#ffe9b0"/>
    <path d="M56 168 q44 18 88 0" stroke="#e8b84b" stroke-width="3" fill="none" opacity=".7"/>`,
};

export function enemyArt(kind) {
  return `<svg viewBox="0 0 200 220" class="char-svg" aria-hidden="true">
    <ellipse cx="100" cy="208" rx="54" ry="9" fill="#000" opacity=".45"/>
    ${ENEMY_ART[kind] || ENEMY_ART.imp}</svg>`;
}

// Backdrop: ash dunes, broken towers, a huge low sun. One SVG, reused.
export function backdrop() {
  return `<svg class="backdrop" viewBox="0 0 1280 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b1026"/><stop offset=".55" stop-color="#3d1d2e"/><stop offset="1" stop-color="#6e2f26"/></linearGradient>
      <radialGradient id="sunG"><stop offset="0" stop-color="#ffd98a"/><stop offset=".7" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>
    <rect width="1280" height="520" fill="url(#skyG)"/>
    <circle cx="880" cy="300" r="190" fill="url(#sunG)" opacity=".8"/>
    <circle cx="880" cy="300" r="86" fill="#ffb84d" opacity=".9"/>
    <path d="M0 340 L180 250 L330 330 L520 230 L700 340 L900 260 L1080 350 L1280 270 V520 H0Z" fill="#2a1830" opacity=".85"/>
    <path d="M120 360 v-118 h34 v118 M112 242 h50 v-14 h12 v14 h12 v-14 h12 v14 M980 370 V222 h40 v148 M970 222 h60 v-16 h14 v16 h14 v-16 h14 v16 M600 380 v-88 h26 v88" fill="#1d1126" opacity=".88"/>
    <g fill="#ffb84d" opacity=".75"><rect x="132" y="272" width="7" height="11"/><rect x="132" y="302" width="7" height="11"/><rect x="996" y="256" width="8" height="12"/><rect x="996" y="292" width="8" height="12"/><rect x="609" y="318" width="6" height="10"/></g>
    <path d="M0 430 Q320 380 640 425 T1280 415 V520 H0Z" fill="#170d1d"/>
    <path d="M0 480 Q400 440 800 475 T1280 465 V520 H0Z" fill="#0f0814"/>
  </svg>`;
}
