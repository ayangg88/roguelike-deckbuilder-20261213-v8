/* art.js — every picture in Balloon Brigade is hand-built inline SVG.
   One job: turn a name ("hero", "stormkite", a card motif, a relic) into a
   big, cute, thick-outlined storybook illustration. No emoji art, no images. */
'use strict';
window.BB = window.BB || {};
const INK = '#4a256e';
const OL = 'stroke="' + INK + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const OL5 = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

/* A round-cheeked face: eyes, brows, mouth mood. cx/cy = centre, s = scale. */
function face(cx, cy, s, mood, skin) {
  const e = 26 * s, ey = cy - 6 * s;
  let mouth = '', brows = '';
  if (mood === 'grumpy') {
    mouth = `<path d="M ${cx - 20 * s} ${cy + 30 * s} Q ${cx} ${cy + 14 * s} ${cx + 20 * s} ${cy + 30 * s}" fill="none" ${OL5}/>`;
    brows = `<path d="M ${cx - e - 16 * s} ${ey - 26 * s} L ${cx - e + 14 * s} ${ey - 14 * s} M ${cx + e + 16 * s} ${ey - 26 * s} L ${cx + e - 14 * s} ${ey - 14 * s}" ${OL5} fill="none"/>`;
  } else if (mood === 'wow') {
    mouth = `<ellipse cx="${cx}" cy="${cy + 26 * s}" rx="${13 * s}" ry="${17 * s}" fill="#7a2b3a" ${OL5}/>`;
  } else if (mood === 'sly') {
    mouth = `<path d="M ${cx - 22 * s} ${cy + 20 * s} Q ${cx + 6 * s} ${cy + 34 * s} ${cx + 26 * s} ${cy + 12 * s}" fill="none" ${OL5}/>`;
    brows = `<path d="M ${cx - e - 15 * s} ${ey - 22 * s} L ${cx - e + 15 * s} ${ey - 26 * s} M ${cx + e - 15 * s} ${ey - 16 * s} L ${cx + e + 15 * s} ${ey - 24 * s}" ${OL5} fill="none"/>`;
  } else { /* happy */
    mouth = `<path d="M ${cx - 22 * s} ${cy + 16 * s} Q ${cx} ${cy + 40 * s} ${cx + 22 * s} ${cy + 16 * s} Z" fill="#7a2b3a" ${OL5}/>
             <path d="M ${cx - 12 * s} ${cy + 30 * s} Q ${cx} ${cy + 22 * s} ${cx + 12 * s} ${cy + 30 * s} Q ${cx} ${cy + 40 * s} ${cx - 12 * s} ${cy + 30 * s}" fill="#ff8fab"/>`;
  }
  const cheek = skin === false ? '' :
    `<circle cx="${cx - 46 * s}" cy="${cy + 18 * s}" r="${13 * s}" fill="#ffb3c8" opacity=".85"/>
     <circle cx="${cx + 46 * s}" cy="${cy + 18 * s}" r="${13 * s}" fill="#ffb3c8" opacity=".85"/>`;
  return `${cheek}
    <circle cx="${cx - e}" cy="${ey}" r="${8.5 * s}" fill="${INK}"/>
    <circle cx="${cx + e}" cy="${ey}" r="${8.5 * s}" fill="${INK}"/>
    <circle cx="${cx - e + 3 * s}" cy="${ey - 3 * s}" r="${3 * s}" fill="#fff"/>
    <circle cx="${cx + e + 3 * s}" cy="${ey - 3 * s}" r="${3 * s}" fill="#fff"/>
    ${brows}${mouth}`;
}

/* Puffy cloud body centred at cx,cy with half-width w. */
function cloudBody(cx, cy, w, fill, shade) {
  return `<g ${OL}>
    <ellipse cx="${cx}" cy="${cy + w * 0.34}" rx="${w}" ry="${w * 0.52}" fill="${fill}"/>
    <circle cx="${cx - w * 0.52}" cy="${cy + w * 0.18}" r="${w * 0.44}" fill="${fill}"/>
    <circle cx="${cx + w * 0.52}" cy="${cy + w * 0.18}" r="${w * 0.44}" fill="${fill}"/>
    <circle cx="${cx - w * 0.18}" cy="${cy - w * 0.22}" r="${w * 0.5}" fill="${fill}"/>
    <circle cx="${cx + w * 0.3}" cy="${cy - w * 0.14}" r="${w * 0.42}" fill="${fill}"/>
  </g>
  <path d="M ${cx - w * 0.72} ${cy + w * 0.52} Q ${cx} ${cy + w * 0.86} ${cx + w * 0.72} ${cy + w * 0.52}
           Q ${cx} ${cy + w * 0.68} ${cx - w * 0.72} ${cy + w * 0.52}" fill="${shade}" opacity=".55"/>`;
}
function balloonShape(cx, cy, r, c1, c2) {
  return `<g ${OL}>
    <path d="M ${cx} ${cy + r * 1.25} C ${cx - r * 1.05} ${cy + r * 0.55} ${cx - r} ${cy - r * 0.75} ${cx} ${cy - r}
             C ${cx + r} ${cy - r * 0.75} ${cx + r * 1.05} ${cy + r * 0.55} ${cx} ${cy + r * 1.25} Z" fill="${c1}"/>
    <path d="M ${cx} ${cy - r} C ${cx - r * 0.42} ${cy - r * 0.4} ${cx - r * 0.42} ${cy + r * 0.6} ${cx} ${cy + r * 1.25}
             C ${cx + r * 0.42} ${cy + r * 0.6} ${cx + r * 0.42} ${cy - r * 0.4} ${cx} ${cy - r} Z" fill="${c2}"/>
    <path d="M ${cx - r * 0.13} ${cy + r * 1.25} L ${cx + r * 0.13} ${cy + r * 1.25} L ${cx} ${cy + r * 1.48} Z" fill="${c2}"/>
  </g>
  <ellipse cx="${cx - r * 0.42}" cy="${cy - r * 0.42}" rx="${r * 0.2}" ry="${r * 0.34}" fill="#fff" opacity=".65" transform="rotate(-18 ${cx - r * 0.42} ${cy - r * 0.42})"/>`;
}
function starShape(cx, cy, r, fill) {
  let pts = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
    pts += (cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1) + ' ';
  }
  return `<polygon points="${pts}" fill="${fill}" ${OL}/>`;
}
function boltShape(cx, cy, s, fill) {
  return `<polygon points="${cx + 14 * s},${cy - 52 * s} ${cx - 26 * s},${cy + 12 * s} ${cx - 2 * s},${cy + 12 * s}
    ${cx - 14 * s},${cy + 52 * s} ${cx + 28 * s},${cy - 10 * s} ${cx + 3 * s},${cy - 10 * s}" fill="${fill}" ${OL}/>`;
}
function dropShape(cx, cy, s, fill) {
  return `<path d="M ${cx} ${cy - 46 * s} C ${cx + 30 * s} ${cy + 2 * s} ${cx + 34 * s} ${cy + 22 * s} ${cx + 20 * s} ${cy + 38 * s}
    C ${cx + 8 * s} ${cy + 52 * s} ${cx - 8 * s} ${cy + 52 * s} ${cx - 20 * s} ${cy + 38 * s}
    C ${cx - 34 * s} ${cy + 22 * s} ${cx - 30 * s} ${cy + 2 * s} ${cx} ${cy - 46 * s} Z" fill="${fill}" ${OL}/>
    <ellipse cx="${cx - 11 * s}" cy="${cy + 18 * s}" rx="${7 * s}" ry="${13 * s}" fill="#fff" opacity=".7"/>`;
}
function swirlShape(cx, cy, s, stroke) {
  return `<g fill="none" stroke="${stroke}" stroke-width="${11 * s}" stroke-linecap="round">
    <path d="M ${cx - 58 * s} ${cy - 26 * s} H ${cx + 26 * s} a ${20 * s} ${20 * s} 0 1 0 ${-20 * s} ${-20 * s}"/>
    <path d="M ${cx - 66 * s} ${cy + 6 * s} H ${cx + 44 * s} a ${17 * s} ${17 * s} 0 1 1 ${-17 * s} ${17 * s}"/>
    <path d="M ${cx - 48 * s} ${cy + 38 * s} H ${cx + 10 * s}"/></g>`;
}

/* ---------------- the captain: goggles, scarf, striped balloon ---------------- */
BB.heroSVG = function () {
  return `<svg viewBox="0 0 348 372" role="img" aria-label="Captain of the Balloon Brigade">
  <path d="M 96 196 L 128 262 M 252 196 L 220 262" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>
  <path d="M 70 150 L 122 258 M 278 150 L 226 258" stroke="#b07a3f" stroke-width="5" stroke-linecap="round"/>
  ${balloonShape(174, 102, 116, '#ff3d6e', '#fff6ec')}
  <path d="M 174 0 C 120 30 108 130 140 214 M 174 0 C 228 30 240 130 208 214" fill="none" stroke="#ffd76a" stroke-width="13"/>
  <circle cx="174" cy="8" r="13" fill="#ffc93c" ${OL5}/>
  ${starShape(174, 96, 30, '#ffc93c')}
  <!-- flying scarf -->
  <path d="M 196 268 Q 268 240 316 262 Q 272 272 300 292 Q 240 300 196 288 Z" fill="#2f9be8" ${OL}/>
  <path d="M 300 262 l 26 -8 M 302 280 l 26 2" stroke="#2f9be8" stroke-width="9" stroke-linecap="round"/>
  <!-- captain head -->
  <circle cx="174" cy="248" r="47" fill="#ffd9b3" ${OL}/>
  <path d="M 127 240 a 47 47 0 0 1 94 0 l 0 -14 a 47 40 0 0 0 -94 0 Z" fill="#8a4b2a" ${OL}/>
  <path d="M 122 224 Q 174 196 226 224 L 226 206 Q 174 178 122 206 Z" fill="#c22e5a" ${OL}/>
  <circle cx="150" cy="238" r="19" fill="#bfe9ff" ${OL}/><circle cx="198" cy="238" r="19" fill="#bfe9ff" ${OL}/>
  <path d="M 169 238 h 10 M 131 234 L 118 228 M 217 234 L 230 228" ${OL5} fill="none"/>
  <circle cx="150" cy="240" r="6.5" fill="${INK}"/><circle cx="198" cy="240" r="6.5" fill="${INK}"/>
  <circle cx="152" cy="237" r="2.4" fill="#fff"/><circle cx="200" cy="237" r="2.4" fill="#fff"/>
  <circle cx="136" cy="264" r="10" fill="#ffb3c8"/><circle cx="212" cy="264" r="10" fill="#ffb3c8"/>
  <path d="M 158 264 Q 174 282 190 264 Q 174 274 158 264" fill="#7a2b3a" ${OL5}/>
  <!-- waving arm + coat -->
  <path d="M 222 286 Q 262 268 268 232" fill="none" stroke="#1c7ed6" stroke-width="24" stroke-linecap="round"/>
  <circle cx="270" cy="226" r="15" fill="#ffd9b3" ${OL5}/>
  <path d="M 128 288 Q 174 268 220 288 L 228 322 L 120 322 Z" fill="#1c7ed6" ${OL}/>
  <path d="M 174 282 v 40" stroke="#ffd76a" stroke-width="7"/>
  <!-- basket -->
  <path d="M 104 318 h 140 l -14 46 a 10 10 0 0 1 -10 8 h -92 a 10 10 0 0 1 -10 -8 Z" fill="#c98a4b" ${OL}/>
  <path d="M 100 318 h 148 v 16 h -148 Z" fill="#a96f35" ${OL}/>
  <path d="M 128 334 l 6 34 M 174 334 v 38 M 220 334 l -6 34" stroke="#8a5a2b" stroke-width="6"/>
  <circle cx="174" cy="352" r="11" fill="#ffc93c" ${OL5}/>
  </svg>`;
};

/* ---------------- foes: one builder per silhouette family ---------------- */
function kiteSVG(c1, c2, mood) {
  return `<path d="M 150 306 Q 110 344 150 366 Q 190 344 150 318" fill="none" stroke="#ff8fab" stroke-width="7" stroke-linecap="round"/>
  ${starShape(118, 340, 15, '#ffc93c')}${starShape(184, 352, 13, '#2f9be8')}
  <g ${OL}><polygon points="150,44 248,168 150,312 52,168" fill="${c1}"/>
  <polygon points="150,44 248,168 150,168" fill="${c2}"/><polygon points="52,168 150,168 150,312" fill="${c2}"/></g>
  <path d="M 52 168 H 248 M 150 44 V 312" stroke="${INK}" stroke-width="4" opacity=".35"/>
  ${face(150, 176, 1.05, mood)}
  <path d="M 66 150 Q 26 128 20 92 M 234 150 Q 274 128 280 92" fill="none" stroke="${c1}" stroke-width="17" stroke-linecap="round"/>`;
}
function cloudFoeSVG(fill, shade, mood, extra) {
  return `${cloudBody(150, 168, 118, fill, shade)}${face(150, 178, 1.15, mood)}${extra || ''}`;
}
function teapotSVG() {
  return `<path d="M 238 196 Q 292 176 288 128 Q 262 150 232 150 Z" fill="#e8a33d" ${OL}/>
  <path d="M 66 190 Q 18 196 30 248 Q 58 240 74 224 Z" fill="#e8a33d" ${OL}/>
  <ellipse cx="152" cy="222" rx="104" ry="88" fill="#f4b95c" ${OL}/>
  <path d="M 66 196 Q 152 244 238 196 L 238 224 Q 152 272 66 224 Z" fill="#c97b1e" opacity=".55"/>
  <path d="M 104 146 a 52 34 0 0 1 96 0 Z" fill="#e8a33d" ${OL}/>
  <circle cx="152" cy="106" r="17" fill="#ff3d6e" ${OL}/>
  <path d="M 128 84 q 8 -20 -4 -34 M 158 80 q 10 -22 -2 -38 M 186 86 q 8 -18 -2 -32" fill="none"
    stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>
  ${face(152, 222, 1.05, 'sly')}
  <path d="M 96 302 l -8 26 M 208 302 l 8 26" stroke="#8a5a2b" stroke-width="15" stroke-linecap="round"/>
  <ellipse cx="84" cy="334" rx="24" ry="10" fill="#5a2d82"/><ellipse cx="220" cy="334" rx="24" ry="10" fill="#5a2d82"/>`;
}
function birdSVG(c1, c2, mood, crest) {
  return `<path d="M 84 252 Q 30 300 44 344 Q 92 322 112 282 Z" fill="${c2}" ${OL}/>
  <ellipse cx="156" cy="216" rx="96" ry="104" fill="${c1}" ${OL}/>
  <ellipse cx="156" cy="256" rx="58" ry="62" fill="#fff6ec"/>
  <path d="M 66 200 Q 8 226 26 282 Q 70 272 88 238 Z" fill="${c2}" ${OL}/>
  <path d="M 246 200 Q 304 226 286 282 Q 242 272 224 238 Z" fill="${c2}" ${OL}/>
  ${crest || ''}
  <polygon points="156,196 122,222 190,222" fill="#ffb020" ${OL}/>
  ${face(156, 150, 1.0, mood)}
  <path d="M 124 318 v 26 M 188 318 v 26" stroke="#e08a00" stroke-width="10" stroke-linecap="round"/>
  <path d="M 104 348 h 40 M 168 348 h 40" stroke="#e08a00" stroke-width="10" stroke-linecap="round"/>`;
}
function impSVG(c1, c2) {
  return `${balloonShape(150, 118, 82, c1, c2)}
  <path d="M 150 252 v 26" stroke="#8a5a2b" stroke-width="7"/>
  <circle cx="150" cy="300" r="40" fill="#b8f1cc" ${OL}/>
  <polygon points="116,282 88,258 122,262" fill="#37b24d" ${OL5}/>
  <polygon points="184,282 212,258 178,262" fill="#37b24d" ${OL5}/>
  ${face(150, 302, 0.72, 'sly')}
  <path d="M 116 322 Q 84 338 76 318 M 184 322 Q 216 338 224 318" fill="none" stroke="#37b24d" stroke-width="14" stroke-linecap="round"/>`;
}
function whaleSVG() {
  return `<path d="M 246 210 Q 306 160 300 104 Q 258 138 232 128 Q 252 176 226 206 Z" fill="#4dabf7" ${OL}/>
  <ellipse cx="146" cy="224" rx="128" ry="92" fill="#74c0fc" ${OL}/>
  <path d="M 40 262 Q 146 330 252 262 Q 146 300 40 262" fill="#e7f5ff"/>
  <path d="M 96 128 q -6 -34 18 -48 M 128 122 q 2 -38 30 -50 M 160 124 q 12 -34 38 -40" fill="none"
    stroke="#a5d8ff" stroke-width="13" stroke-linecap="round"/>
  ${dropShape(104, 62, 0.62, '#4dabf7')}${dropShape(152, 46, 0.72, '#74c0fc')}${dropShape(200, 66, 0.58, '#4dabf7')}
  ${face(122, 216, 1.05, 'happy')}
  <path d="M 180 296 Q 214 330 250 316 Q 224 286 192 282 Z" fill="#4dabf7" ${OL}/>`;
}
function jellySVG(c1, c2) {
  let tent = '';
  for (let i = 0; i < 6; i++) {
    const x = 74 + i * 31;
    tent += `<path d="M ${x} 238 q ${i % 2 ? 22 : -22} 44 0 88 q ${i % 2 ? -16 : 16} 30 2 44" fill="none"
      stroke="${i % 2 ? c2 : c1}" stroke-width="15" stroke-linecap="round" opacity=".9"/>`;
  }
  return `${tent}<path d="M 44 240 a 106 106 0 0 1 212 0 q -26 22 -53 0 q -27 22 -53 0 q -26 22 -53 0 q -27 22 -53 0 Z"
    fill="${c1}" ${OL} opacity=".96"/>
  <ellipse cx="104" cy="150" rx="30" ry="44" fill="#fff" opacity=".5" transform="rotate(-16 104 150)"/>
  ${face(150, 190, 1.05, 'wow')}${starShape(216, 128, 17, '#ffd76a')}${starShape(84, 112, 13, '#ffd76a')}`;
}
function umbrellaSVG() {
  return `<path d="M 28 196 a 122 122 0 0 1 244 0 q -30 26 -61 0 q -30 26 -61 0 q -31 26 -61 0 q -30 26 -61 0 Z" fill="#ff6b9d" ${OL}/>
  <path d="M 150 74 a 122 122 0 0 1 61 122 q -30 26 -61 0 Z" fill="#ffd3e0"/>
  <path d="M 150 74 a 122 122 0 0 0 -61 122 q 30 26 61 0 Z" fill="#ffd3e0"/>
  <path d="M 150 74 v -26" stroke="#8a5a2b" stroke-width="10" stroke-linecap="round"/>
  ${starShape(150, 40, 17, '#ffc93c')}
  ${face(150, 152, 0.95, 'grumpy')}
  <path d="M 150 220 v 92 a 30 30 0 0 1 -60 0" fill="none" stroke="#8a5a2b" stroke-width="15" stroke-linecap="round"/>
  ${dropShape(52, 262, 0.7, '#4dabf7')}${dropShape(248, 262, 0.7, '#4dabf7')}${dropShape(150, 292, 0.6, '#74c0fc')}`;
}
function lanternSVG() {
  return `<path d="M 150 30 v 34" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>
  <rect x="104" y="60" width="92" height="26" rx="10" fill="#a4133c" ${OL}/>
  <ellipse cx="150" cy="188" rx="104" ry="104" fill="#ffd43b" ${OL}/>
  <path d="M 150 84 C 104 130 104 246 150 292 C 196 246 196 130 150 84 M 62 140 Q 150 172 238 140 M 62 236 Q 150 268 238 236"
    fill="none" stroke="#f08c00" stroke-width="7"/>
  <circle cx="150" cy="188" r="66" fill="#ffe98a" opacity=".8"/>
  ${face(150, 192, 1.0, 'happy')}
  <rect x="104" y="290" width="92" height="24" rx="10" fill="#a4133c" ${OL}/>
  <path d="M 126 314 v 40 M 150 314 v 48 M 174 314 v 40" stroke="#ff3d6e" stroke-width="8" stroke-linecap="round"/>`;
}
function cannonSVG() {
  return `<circle cx="104" cy="312" r="42" fill="#845ef7" ${OL}/><circle cx="104" cy="312" r="16" fill="#ffd76a" ${OL5}/>
  <circle cx="212" cy="326" r="30" fill="#845ef7" ${OL}/><circle cx="212" cy="326" r="11" fill="#ffd76a" ${OL5}/>
  <path d="M 78 288 L 128 196 h 96 l 34 92 Z" fill="#b197fc" ${OL}/>
  <g transform="rotate(-24 170 190)"><rect x="96" y="156" width="168" height="66" rx="30" fill="#5a2d82" ${OL}/>
  <ellipse cx="262" cy="189" rx="20" ry="34" fill="#2b1b4d" ${OL}/><ellipse cx="262" cy="189" rx="10" ry="20" fill="#12082a"/></g>
  ${starShape(150, 246, 24, '#ffd76a')}
  ${face(128, 120, 0.8, 'grumpy')}
  <path d="M 84 84 a 52 52 0 0 1 88 0 Z" fill="#ff3d6e" ${OL}/><rect x="70" y="80" width="116" height="16" rx="8" fill="#a4133c" ${OL}/>`;
}
function sunSVG() {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    rays += `<line x1="${150 + 104 * Math.cos(a)}" y1="${196 + 104 * Math.sin(a)}"
      x2="${150 + 140 * Math.cos(a)}" y2="${196 + 140 * Math.sin(a)}" stroke="#ffb020" stroke-width="20" stroke-linecap="round"/>`;
  }
  return `${rays}<circle cx="150" cy="196" r="102" fill="#ffd43b" ${OL}/>
  <circle cx="150" cy="196" r="80" fill="#ffe066"/>${face(150, 200, 1.15, 'sly')}
  <path d="M 92 116 a 70 70 0 0 1 116 0 Z" fill="#2f9be8" ${OL}/>`;
}
function moonSVG() {
  return `<path d="M 208 52 a 138 138 0 1 0 44 212 a 112 112 0 1 1 -44 -212 Z" fill="#ffe98a" ${OL}/>
  ${face(128, 196, 1.0, 'sly')}
  ${starShape(238, 96, 24, '#ffd43b')}${starShape(268, 196, 17, '#74c0fc')}${starShape(226, 292, 20, '#ff8fab')}
  <path d="M 78 96 a 62 62 0 0 1 84 -34 l -8 30 a 48 48 0 0 0 -62 26 Z" fill="#7048e8" ${OL}/>`;
}
function dragonSVG() {
  return `<path d="M 60 220 Q 4 160 30 84 Q 84 130 104 176 Z" fill="#ffa8c5" ${OL}/>
  <path d="M 240 220 Q 296 160 270 84 Q 216 130 196 176 Z" fill="#ffa8c5" ${OL}/>
  <ellipse cx="150" cy="240" rx="88" ry="96" fill="#ff8fab" ${OL}/>
  <ellipse cx="150" cy="272" rx="48" ry="58" fill="#ffe3ec"/>
  <path d="M 104 268 h 92 M 108 296 h 84" stroke="#e56b8c" stroke-width="7" stroke-linecap="round"/>
  <circle cx="150" cy="142" r="66" fill="#ff8fab" ${OL}/>
  <polygon points="104,96 88,48 128,80" fill="#ffd76a" ${OL5}/><polygon points="196,96 212,48 172,80" fill="#ffd76a" ${OL5}/>
  <ellipse cx="150" cy="168" rx="34" ry="24" fill="#ffe3ec" ${OL5}/>
  <circle cx="138" cy="162" r="5" fill="${INK}"/><circle cx="162" cy="162" r="5" fill="${INK}"/>
  <path d="M 132 182 q 18 14 36 0" fill="none" ${OL5}/>
  <polygon points="138,186 146,186 142,200" fill="#fff" ${OL5}/><polygon points="158,186 166,186 162,200" fill="#fff" ${OL5}/>
  ${face(150, 128, 0.92, 'happy', false)}
  <path d="M 76 268 Q 40 292 34 326 M 224 268 Q 260 292 266 326" fill="none" stroke="#ff8fab" stroke-width="22" stroke-linecap="round"/>`;
}
function stormKingSVG() {
  const rain = [70, 118, 182, 230].map(x =>
    `<path d="M ${x} 292 l -14 40" stroke="#4dabf7" stroke-width="11" stroke-linecap="round"/>`).join('');
  return `${rain}
  <path d="M 52 196 Q 6 226 22 282 Q 62 266 82 232 Z" fill="#5a4a8a" ${OL}/>
  <path d="M 248 196 Q 294 226 278 282 Q 238 266 218 232 Z" fill="#5a4a8a" ${OL}/>
  ${cloudBody(150, 176, 128, '#8d7fc4', '#5a4a8a')}
  ${cloudBody(150, 150, 104, '#a794d8', '#6b5aa8')}
  <polygon points="92,84 104,30 134,66 150,22 166,66 196,30 208,84" fill="#ffc93c" ${OL}/>
  <circle cx="150" cy="58" r="11" fill="#ff3d6e" ${OL5}/><circle cx="112" cy="70" r="8" fill="#2f9be8" ${OL5}/>
  <circle cx="188" cy="70" r="8" fill="#37b24d" ${OL5}/>
  ${face(150, 188, 1.3, 'grumpy')}
  ${boltShape(84, 268, 0.85, '#ffd43b')}${boltShape(220, 268, 0.85, '#ffd43b')}
  <path d="M 118 252 q 32 20 64 0 l -8 30 q -24 12 -48 0 Z" fill="#ff3d6e" ${OL5}/>`;
}

const FOE_ART = {
  stormkite: () => kiteSVG('#ff5d7e', '#ffd76a', 'grumpy'),
  gustkite: () => kiteSVG('#2f9be8', '#bfe9ff', 'sly'),
  raincloud: () => cloudFoeSVG('#a5d8ff', '#4dabf7', 'grumpy',
    dropShape(84, 300, 0.8, '#4dabf7') + dropShape(150, 316, 0.9, '#74c0fc') + dropShape(216, 300, 0.8, '#4dabf7')),
  snowcloud: () => cloudFoeSVG('#ffffff', '#c5f0ff', 'wow',
    starShape(80, 306, 19, '#a5d8ff') + starShape(150, 326, 22, '#74c0fc') + starShape(220, 306, 19, '#a5d8ff')),
  teapot: teapotSVG,
  sparrow: () => birdSVG('#ffa94d', '#e8590c', 'grumpy',
    '<path d="M 128 66 q 6 -34 34 -40 q -2 28 -18 42 M 156 62 q 18 -28 42 -26 q -10 26 -30 34" fill="#ff3d6e" stroke="' + INK + '" stroke-width="5"/>'),
  penguin: () => birdSVG('#4a5a8a', '#2b3a66', 'sly',
    '<path d="M 96 84 a 66 66 0 0 1 120 0 l -14 12 a 52 52 0 0 0 -92 0 Z" fill="#ff3d6e" stroke="' + INK + '" stroke-width="5"/><circle cx="156" cy="40" r="15" fill="#fff" stroke="' + INK + '" stroke-width="5"/>'),
  balloonimp: () => impSVG('#9775fa', '#e5dbff'),
  candyimp: () => impSVG('#ff8fab', '#ffe3ec'),
  whale: whaleSVG,
  jelly: () => jellySVG('#f783ac', '#9775fa'),
  umbrella: umbrellaSVG,
  lantern: lanternSVG,
  cannon: cannonSVG,
  sunimp: sunSVG,
  moonmoth: moonSVG,
  dragon: dragonSVG,
  stormking: stormKingSVG
};
BB.foeSVG = function (art) {
  const fn = FOE_ART[art] || FOE_ART.raincloud;
  return `<svg viewBox="0 0 300 380" role="img" aria-label="enemy">${fn()}</svg>`;
};

/* ---------------- card art: a bright panel + one huge motif ---------------- */
const PALETTES = [
  ['#ffe9b8', '#ffb3c8'], ['#c5f0ff', '#a5d8ff'], ['#d3f9d8', '#96f2d7'], ['#e5dbff', '#ffc9e3'],
  ['#fff3bf', '#ffd8a8'], ['#ffe3ec', '#ffc9c9'], ['#d0ebff', '#c5f6fa'], ['#f3d9fa', '#e5dbff']
];
function motifSVG(motif) {
  const cx = 100, cy = 52;
  switch (motif) {
    case 'balloon': return balloonShape(cx, cy - 4, 38, '#ff3d6e', '#fff6ec');
    case 'pop': return balloonShape(cx - 16, cy, 32, '#9775fa', '#e5dbff') + starShape(cx + 44, cy - 22, 26, '#ffd43b') +
      `<path d="M ${cx + 30} ${cy + 18} l 26 14 M ${cx + 44} ${cy + 6} l 30 2" stroke="#ff3d6e" stroke-width="7" stroke-linecap="round"/>`;
    case 'gust': return swirlShape(cx, cy, 0.82, '#1c7ed6');
    case 'storm': return cloudBody(cx, cy - 8, 56, '#a794d8', '#6b5aa8') + boltShape(cx, cy + 34, 0.72, '#ffd43b');
    case 'rain': return cloudBody(cx, cy - 14, 54, '#a5d8ff', '#4dabf7') +
      dropShape(cx - 34, cy + 34, 0.55, '#4dabf7') + dropShape(cx, cy + 42, 0.62, '#74c0fc') + dropShape(cx + 34, cy + 34, 0.55, '#4dabf7');
    case 'shield': return `<path d="M ${cx} ${cy - 46} L ${cx + 44} ${cy - 30} V ${cy + 8} Q ${cx + 44} ${cy + 40} ${cx} ${cy + 52}
      Q ${cx - 44} ${cy + 40} ${cx - 44} ${cy + 8} V ${cy - 30} Z" fill="#4dabf7" ${OL}/>
      <path d="M ${cx} ${cy - 34} L ${cx + 30} ${cy - 22} V ${cy + 6} Q ${cx + 30} ${cy + 28} ${cx} ${cy + 38} Z" fill="#a5d8ff"/>` +
      starShape(cx, cy + 2, 20, '#ffd43b');
    case 'sword': return `<g transform="rotate(38 ${cx} ${cy})"><polygon points="${cx},${cy - 56} ${cx + 13},${cy - 30} ${cx + 9},${cy + 22} ${cx - 9},${cy + 22} ${cx - 13},${cy - 30}" fill="#e7f5ff" ${OL}/>
      <rect x="${cx - 30}" y="${cy + 22}" width="60" height="13" rx="6" fill="#ffc93c" ${OL}/>
      <rect x="${cx - 7}" y="${cy + 35}" width="14" height="26" rx="6" fill="#8a5a2b" ${OL}/></g>` + starShape(cx - 52, cy - 30, 16, '#ffd43b');
    case 'sun': return sunSVG().replace('viewBox', 'data-x');
    case 'heart': return `<path d="M ${cx} ${cy + 46} C ${cx - 62} ${cy + 6} ${cx - 48} ${cy - 44} ${cx - 18} ${cy - 44}
      C ${cx - 4} ${cy - 44} ${cx} ${cy - 32} ${cx} ${cy - 26} C ${cx} ${cy - 32} ${cx + 4} ${cy - 44} ${cx + 18} ${cy - 44}
      C ${cx + 48} ${cy - 44} ${cx + 62} ${cy + 6} ${cx} ${cy + 46} Z" fill="#ff5d7e" ${OL}/>
      <ellipse cx="${cx - 24}" cy="${cy - 16}" rx="11" ry="17" fill="#fff" opacity=".65" transform="rotate(-18 ${cx - 24} ${cy - 16})"/>`;
    case 'feather': return `<path d="M ${cx + 40} ${cy - 50} C ${cx - 30} ${cy - 44} ${cx - 52} ${cy + 18} ${cx - 40} ${cy + 52}
      C ${cx + 18} ${cy + 44} ${cx + 48} ${cy - 6} ${cx + 40} ${cy - 50} Z" fill="#63e6be" ${OL}/>
      <path d="M ${cx + 38} ${cy - 48} Q ${cx - 6} ${cy + 2} ${cx - 40} ${cy + 52}" fill="none" stroke="#0ca678" stroke-width="6"/>`;
    case 'crown': return `<polygon points="${cx - 56},${cy + 34} ${cx - 62},${cy - 34} ${cx - 22},${cy + 2} ${cx},${cy - 48}
      ${cx + 22},${cy + 2} ${cx + 62},${cy - 34} ${cx + 56},${cy + 34}" fill="#ffc93c" ${OL}/>
      <rect x="${cx - 56}" y="${cy + 34}" width="112" height="18" rx="8" fill="#f08c00" ${OL}/>
      <circle cx="${cx}" cy="${cy + 14}" r="11" fill="#ff3d6e" ${OL5}/><circle cx="${cx - 36}" cy="${cy + 20}" r="8" fill="#2f9be8" ${OL5}/>
      <circle cx="${cx + 36}" cy="${cy + 20}" r="8" fill="#37b24d" ${OL5}/>`;
    case 'bell': return `<path d="M ${cx} ${cy - 48} a 42 42 0 0 1 42 42 v 22 l 14 20 h -112 l 14 -20 v -22 a 42 42 0 0 1 42 -42 Z" fill="#ffd43b" ${OL}/>
      <circle cx="${cx}" cy="${cy + 48}" r="13" fill="#f08c00" ${OL}/><circle cx="${cx}" cy="${cy - 52}" r="10" fill="#ff3d6e" ${OL5}/>
      <path d="M ${cx - 68} ${cy - 20} a 76 76 0 0 1 12 -30 M ${cx + 68} ${cy - 20} a 76 76 0 0 0 -12 -30" fill="none" stroke="#f08c00" stroke-width="8" stroke-linecap="round"/>`;
    case 'anchor': return `<circle cx="${cx}" cy="${cy - 42}" r="13" fill="none" stroke="#5a2d82" stroke-width="9"/>
      <path d="M ${cx} ${cy - 29} V ${cy + 40} M ${cx - 34} ${cy - 8} H ${cx + 34}" stroke="#5a2d82" stroke-width="11" stroke-linecap="round"/>
      <path d="M ${cx - 52} ${cy + 8} Q ${cx - 48} ${cy + 48} ${cx} ${cy + 48} Q ${cx + 48} ${cy + 48} ${cx + 52} ${cy + 8}" fill="none" stroke="#5a2d82" stroke-width="11" stroke-linecap="round"/>
      <polygon points="${cx - 52},${cy - 8} ${cx - 34},${cy + 16} ${cx - 66},${cy + 18}" fill="#5a2d82"/>
      <polygon points="${cx + 52},${cy - 8} ${cx + 34},${cy + 16} ${cx + 66},${cy + 18}" fill="#5a2d82"/>`;
    case 'kite': return `<polygon points="${cx},${cy - 52} ${cx + 48},${cy - 4} ${cx},${cy + 52} ${cx - 48},${cy - 4}" fill="#ff5d7e" ${OL}/>
      <polygon points="${cx},${cy - 52} ${cx + 48},${cy - 4} ${cx},${cy - 4}" fill="#ffd76a"/>
      <path d="M ${cx} ${cy + 52} q -18 18 4 30" fill="none" stroke="#ff8fab" stroke-width="6"/>` + starShape(cx - 58, cy - 34, 15, '#2f9be8');
    case 'rainbow': return `<path d="M ${cx - 66} ${cy + 44} a 66 66 0 0 1 132 0" fill="none" stroke="#ff5d7e" stroke-width="17"/>
      <path d="M ${cx - 48} ${cy + 44} a 48 48 0 0 1 96 0" fill="none" stroke="#ffb020" stroke-width="16"/>
      <path d="M ${cx - 31} ${cy + 44} a 31 31 0 0 1 62 0" fill="none" stroke="#37b24d" stroke-width="15"/>
      <ellipse cx="${cx - 62}" cy="${cy + 44}" rx="30" ry="15" fill="#fff" ${OL5}/>
      <ellipse cx="${cx + 62}" cy="${cy + 44}" rx="30" ry="15" fill="#fff" ${OL5}/>`;
    case 'bubble': return `<circle cx="${cx - 18}" cy="${cy + 6}" r="42" fill="#a5d8ff" opacity=".75" ${OL}/>
      <circle cx="${cx + 42}" cy="${cy - 26}" r="26" fill="#ffc9e3" opacity=".85" ${OL}/>
      <circle cx="${cx + 46}" cy="${cy + 34}" r="19" fill="#96f2d7" opacity=".9" ${OL}/>
      <ellipse cx="${cx - 34}" cy="${cy - 12}" rx="10" ry="16" fill="#fff" opacity=".85" transform="rotate(-20 ${cx - 34} ${cy - 12})"/>`;
    case 'cannon': return `<g transform="rotate(-22 ${cx} ${cy})"><rect x="${cx - 58}" y="${cy - 24}" width="116" height="48" rx="22" fill="#5a2d82" ${OL}/>
      <ellipse cx="${cx + 56}" cy="${cy}" rx="14" ry="25" fill="#12082a" ${OL}/></g>
      <circle cx="${cx - 34}" cy="${cy + 40}" r="24" fill="#845ef7" ${OL}/><circle cx="${cx - 34}" cy="${cy + 40}" r="9" fill="#ffd76a"/>` +
      starShape(cx + 58, cy - 38, 20, '#ffd43b');
    case 'compass': return `<circle cx="${cx}" cy="${cy}" r="50" fill="#fff6ec" ${OL}/><circle cx="${cx}" cy="${cy}" r="40" fill="#ffe9b8"/>
      <polygon points="${cx},${cy - 38} ${cx + 11},${cy} ${cx},${cy + 38} ${cx - 11},${cy}" fill="#ff3d6e" ${OL5}/>
      <polygon points="${cx - 38},${cy} ${cx},${cy - 11} ${cx + 38},${cy} ${cx},${cy + 11}" fill="#2f9be8" ${OL5}/>
      <circle cx="${cx}" cy="${cy}" r="9" fill="#ffc93c" ${OL5}/>`;
    case 'lantern': return `<rect x="${cx - 30}" y="${cy - 52}" width="60" height="16" rx="7" fill="#a4133c" ${OL}/>
      <ellipse cx="${cx}" cy="${cy}" rx="46" ry="48" fill="#ffd43b" ${OL}/>
      <path d="M ${cx} ${cy - 48} C ${cx - 26} ${cy - 16} ${cx - 26} ${cy + 16} ${cx} ${cy + 48}
               M ${cx} ${cy - 48} C ${cx + 26} ${cy - 16} ${cx + 26} ${cy + 16} ${cx} ${cy + 48}" fill="none" stroke="#f08c00" stroke-width="6"/>
      <rect x="${cx - 30}" y="${cy + 46}" width="60" height="15" rx="7" fill="#a4133c" ${OL}/>`;
    case 'whale': return `<ellipse cx="${cx - 8}" cy="${cy + 8}" rx="66" ry="42" fill="#74c0fc" ${OL}/>
      <path d="M ${cx + 52} ${cy} Q ${cx + 84} ${cy - 34} ${cx + 80} ${cy - 52} Q ${cx + 56} ${cy - 34} ${cx + 42} ${cy - 38} Q ${cx + 56} ${cy - 14} ${cx + 40} ${cy + 4} Z" fill="#4dabf7" ${OL}/>
      ${dropShape(cx - 30, cy - 44, 0.5, '#4dabf7')}${face(cx - 34, cy + 4, 0.62, 'happy')}`;
    case 'drum': return `<ellipse cx="${cx}" cy="${cy - 34}" rx="56" ry="20" fill="#fff6ec" ${OL}/>
      <path d="M ${cx - 56} ${cy - 34} v 62 a 56 20 0 0 0 112 0 v -62" fill="#ff5d7e" ${OL}/>
      <path d="M ${cx - 56} ${cy - 8} L ${cx} ${cy + 18} L ${cx + 56} ${cy - 8} M ${cx - 56} ${cy + 22} L ${cx} ${cy - 2} L ${cx + 56} ${cy + 22}" fill="none" stroke="#ffd76a" stroke-width="7"/>
      <path d="M ${cx - 62} ${cy - 58} L ${cx - 18} ${cy - 36} M ${cx + 62} ${cy - 58} L ${cx + 18} ${cy - 36}" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>
      <circle cx="${cx - 66}" cy="${cy - 60}" r="11" fill="#ffd76a" ${OL5}/><circle cx="${cx + 66}" cy="${cy - 60}" r="11" fill="#ffd76a" ${OL5}/>`;
    case 'key': return `<circle cx="${cx - 34}" cy="${cy}" r="32" fill="none" stroke="#f08c00" stroke-width="15"/>
      <path d="M ${cx - 6} ${cy} H ${cx + 62} M ${cx + 38} ${cy} v 26 M ${cx + 62} ${cy} v 34" stroke="#f08c00" stroke-width="15" stroke-linecap="round"/>` +
      starShape(cx - 34, cy, 17, '#ffd43b');
    case 'rocket': return `<path d="M ${cx} ${cy - 56} C ${cx + 34} ${cy - 24} ${cx + 36} ${cy + 18} ${cx + 24} ${cy + 38}
      H ${cx - 24} C ${cx - 36} ${cy + 18} ${cx - 34} ${cy - 24} ${cx} ${cy - 56} Z" fill="#ff5d7e" ${OL}/>
      <circle cx="${cx}" cy="${cy - 6}" r="16" fill="#bfe9ff" ${OL}/>
      <path d="M ${cx - 24} ${cy + 18} Q ${cx - 58} ${cy + 40} ${cx - 50} ${cy + 56} Q ${cx - 30} ${cy + 50} ${cx - 20} ${cy + 38} Z" fill="#9775fa" ${OL}/>
      <path d="M ${cx + 24} ${cy + 18} Q ${cx + 58} ${cy + 40} ${cx + 50} ${cy + 56} Q ${cx + 30} ${cy + 50} ${cx + 20} ${cy + 38} Z" fill="#9775fa" ${OL}/>
      <path d="M ${cx - 14} ${cy + 40} Q ${cx} ${cy + 72} ${cx + 14} ${cy + 40} Z" fill="#ffb020" ${OL}/>`;
    case 'candy': return `<circle cx="${cx}" cy="${cy}" r="40" fill="#ff8fab" ${OL}/>
      <path d="M ${cx} ${cy} m -40 0 a 40 40 0 0 1 40 -40 a 30 30 0 0 1 30 30 a 20 20 0 0 1 -20 20 a 11 11 0 0 1 -11 -11"
        fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
      <polygon points="${cx - 38},${cy - 14} ${cx - 78},${cy - 34} ${cx - 72},${cy + 22}" fill="#9775fa" ${OL}/>
      <polygon points="${cx + 38},${cy - 14} ${cx + 78},${cy - 34} ${cx + 72},${cy + 22}" fill="#9775fa" ${OL}/>`;
    case 'umbrella': return `<path d="M ${cx - 64} ${cy + 6} a 64 64 0 0 1 128 0 q -16 14 -32 0 q -16 14 -32 0 q -16 14 -32 0 q -16 14 -32 0 Z" fill="#ff6b9d" ${OL}/>
      <path d="M ${cx} ${cy + 8} v 36 a 16 16 0 0 1 -32 0" fill="none" stroke="#8a5a2b" stroke-width="10" stroke-linecap="round"/>` +
      dropShape(cx - 56, cy + 34, 0.45, '#4dabf7') + dropShape(cx + 58, cy + 34, 0.45, '#4dabf7');
    case 'boot': return `<path d="M ${cx - 30} ${cy - 50} h 44 v 58 q 44 4 52 26 q 4 18 -16 18 h -80 Z" fill="#37b24d" ${OL}/>
      <rect x="${cx - 36}" y="${cy - 58}" width="56" height="20" rx="9" fill="#ffd76a" ${OL}/>
      <path d="M ${cx - 30} ${cy + 52} h 96" stroke="#2b8a3e" stroke-width="10" stroke-linecap="round"/>` +
      swirlShape(cx + 6, cy - 34, 0.55, '#2f9be8');
    default: return starShape(cx, cy, 48, '#ffd43b') + face(cx, cy + 4, 0.7, 'happy');
  }
}
BB.cardArtSVG = function (card) {
  const pal = PALETTES[(card.hue || 0) % PALETTES.length];
  const gid = 'g' + Math.abs((card.id + card.hue).split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9973);
  return `<svg viewBox="0 0 200 104" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs>
    <rect width="200" height="104" fill="url(#${gid})"/>
    <circle cx="24" cy="18" r="17" fill="#fff" opacity=".55"/><circle cx="182" cy="86" r="22" fill="#fff" opacity=".45"/>
    <ellipse cx="34" cy="92" rx="34" ry="12" fill="#fff" opacity=".6"/><ellipse cx="172" cy="14" rx="30" ry="11" fill="#fff" opacity=".55"/>
    ${motifSVG(card.art)}
  </svg>`;
};

/* ---------------- small icons: map nodes, relics, potions ---------------- */
const ICONS = {
  battle: '<polygon points="14,4 34,4 22,20 30,20 12,44 16,26 8,26" fill="#ffd43b" stroke="' + INK + '" stroke-width="3"/>',
  elite: '<polygon points="24,3 29,17 44,17 32,27 36,42 24,33 12,42 16,27 4,17 19,17" fill="#ff3d6e" stroke="' + INK + '" stroke-width="3"/>',
  rest: '<path d="M24 4 C34 16 40 24 40 33 a16 13 0 1 1 -32 0 C8 24 14 16 24 4Z" fill="#ff8a3c" stroke="' + INK + '" stroke-width="3"/><path d="M24 20 c6 7 8 10 8 14 a8 7 0 1 1 -16 0 c0-4 2-7 8-14Z" fill="#ffd43b"/>',
  shop: '<path d="M6 16 L12 6 h24 l6 10 a7 7 0 0 1 -12 4 a7 7 0 0 1 -12 0 a7 7 0 0 1 -12 -4Z" fill="#ff8fab" stroke="' + INK + '" stroke-width="3"/><path d="M12 26 v16 h24 v-16" fill="#fff3d9" stroke="' + INK + '" stroke-width="3"/><rect x="19" y="31" width="10" height="11" fill="#c98a4b"/>',
  event: '<circle cx="24" cy="24" r="20" fill="#c9a8ff" stroke="' + INK + '" stroke-width="3"/><text x="24" y="34" text-anchor="middle" font-size="27" font-weight="900" fill="#fff">?</text>',
  treasure: '<rect x="6" y="18" width="36" height="24" rx="5" fill="#c98a4b" stroke="' + INK + '" stroke-width="3"/><path d="M6 24 a18 14 0 0 1 36 0Z" fill="#a96f35" stroke="' + INK + '" stroke-width="3"/><rect x="19" y="22" width="10" height="12" rx="3" fill="#ffc93c" stroke="' + INK + '" stroke-width="3"/>',
  boss: '<polygon points="8,36 6,12 18,24 24,8 30,24 42,12 40,36" fill="#ffc93c" stroke="' + INK + '" stroke-width="3"/><rect x="8" y="36" width="32" height="7" rx="3" fill="#f08c00" stroke="' + INK + '" stroke-width="3"/>',
  heart: '<path d="M24 42 C6 28 4 14 14 9 c6-3 10 1 10 5 0-4 4-8 10-5 10 5 8 19 -10 33Z" fill="#ff5d7e" stroke="' + INK + '" stroke-width="3"/>',
  coin: '<circle cx="24" cy="24" r="18" fill="#ffc93c" stroke="#e09a00" stroke-width="4"/><text x="24" y="32" text-anchor="middle" font-size="21" font-weight="900" fill="#b35c00">G</text>',
  feather: '<path d="M38 6 C16 8 8 24 12 42 C28 38 40 26 38 6Z" fill="#63e6be" stroke="' + INK + '" stroke-width="3"/><path d="M36 8 Q22 24 12 42" fill="none" stroke="#0ca678" stroke-width="3"/>',
  bell: '<path d="M24 6 a14 14 0 0 1 14 14 v8 l5 7 H5 l5-7 v-8 a14 14 0 0 1 14-14Z" fill="#ffd43b" stroke="' + INK + '" stroke-width="3"/><circle cx="24" cy="41" r="5" fill="#f08c00" stroke="' + INK + '" stroke-width="3"/>',
  anchor: '<circle cx="24" cy="10" r="5" fill="none" stroke="#5a2d82" stroke-width="4"/><path d="M24 15 v24 M12 22 h24 M8 30 q2 12 16 12 q14 0 16-12" fill="none" stroke="#5a2d82" stroke-width="5" stroke-linecap="round"/>',
  compass: '<circle cx="24" cy="24" r="19" fill="#fff6ec" stroke="' + INK + '" stroke-width="3"/><polygon points="24,10 29,24 24,38 19,24" fill="#ff3d6e"/><polygon points="10,24 24,19 38,24 24,29" fill="#2f9be8"/><circle cx="24" cy="24" r="4" fill="#ffc93c"/>',
  kite: '<polygon points="24,4 40,22 24,44 8,22" fill="#ff5d7e" stroke="' + INK + '" stroke-width="3"/><polygon points="24,4 40,22 24,22" fill="#ffd76a"/>',
  teapot: '<ellipse cx="24" cy="28" rx="16" ry="13" fill="#f4b95c" stroke="' + INK + '" stroke-width="3"/><path d="M38 24 q10-4 8-12 q-6 6-10 6Z M10 26 q-8 2-6 10 q5-2 8-5Z" fill="#e8a33d" stroke="' + INK + '" stroke-width="3"/><circle cx="24" cy="12" r="4" fill="#ff3d6e"/>',
  balloon: '<path d="M24 42 C10 30 8 16 24 6 C40 16 38 30 24 42Z" fill="#9775fa" stroke="' + INK + '" stroke-width="3"/><path d="M24 6 C17 16 17 30 24 42 C31 30 31 16 24 6Z" fill="#e5dbff"/>',
  boot: '<path d="M14 6 h16 v20 q14 2 16 10 q1 6-6 6 H14Z" fill="#37b24d" stroke="' + INK + '" stroke-width="3"/><rect x="11" y="3" width="22" height="8" rx="4" fill="#ffd76a" stroke="' + INK + '" stroke-width="3"/>',
  drum: '<ellipse cx="24" cy="14" rx="17" ry="7" fill="#fff6ec" stroke="' + INK + '" stroke-width="3"/><path d="M7 14 v20 a17 7 0 0 0 34 0 v-20" fill="#ff5d7e" stroke="' + INK + '" stroke-width="3"/>',
  key: '<circle cx="15" cy="24" r="10" fill="none" stroke="#f08c00" stroke-width="6"/><path d="M24 24 h18 M34 24 v9 M42 24 v12" stroke="#f08c00" stroke-width="6" stroke-linecap="round"/>',
  rainbow: '<path d="M6 38 a18 18 0 0 1 36 0" fill="none" stroke="#ff5d7e" stroke-width="7"/><path d="M13 38 a11 11 0 0 1 22 0" fill="none" stroke="#ffb020" stroke-width="6"/><path d="M19 38 a5 5 0 0 1 10 0" fill="none" stroke="#37b24d" stroke-width="5"/>',
  mirror: '<ellipse cx="24" cy="20" rx="15" ry="17" fill="#bfe9ff" stroke="#9775fa" stroke-width="5"/><path d="M24 37 v8" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><path d="M16 12 l10 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  candle: '<rect x="16" y="20" width="16" height="22" rx="4" fill="#fff6ec" stroke="' + INK + '" stroke-width="3"/><path d="M24 4 c6 7 7 10 7 13 a7 6 0 1 1 -14 0 c0-3 1-6 7-13Z" fill="#ffb020" stroke="' + INK + '" stroke-width="3"/>',
  shell: '<path d="M24 42 L8 20 a18 16 0 0 1 32 0Z" fill="#ffc9e3" stroke="' + INK + '" stroke-width="3"/><path d="M24 42 L16 12 M24 42 V8 M24 42 L32 12" stroke="#e56b8c" stroke-width="3"/>',
  potion: '<path d="M20 6 h8 v8 q10 6 10 16 a14 13 0 1 1 -28 0 q0-10 10-16Z" fill="#bfe9ff" stroke="' + INK + '" stroke-width="3"/><path d="M12 30 q12-8 24 0 a14 13 0 0 1 -24 0Z" fill="#ff5d7e"/><rect x="18" y="3" width="12" height="7" rx="3" fill="#c98a4b" stroke="' + INK + '" stroke-width="3"/>'
};
BB.iconSVG = function (name) {
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[name] || ICONS.elite}</svg>`;
};
BB.potionSVG = function (color) {
  return `<svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M20 6 h8 v8 q10 6 10 16 a14 13 0 1 1 -28 0 q0-10 10-16Z" fill="#e7f5ff" stroke="${INK}" stroke-width="3"/>
    <path d="M12 30 q12-8 24 0 a14 13 0 0 1 -24 0Z" fill="${color}"/>
    <circle cx="19" cy="34" r="3" fill="#fff" opacity=".8"/><circle cx="28" cy="29" r="2.2" fill="#fff" opacity=".8"/>
    <rect x="18" y="3" width="12" height="7" rx="3" fill="#c98a4b" stroke="${INK}" stroke-width="3"/></svg>`;
};
/* Floating-island scenery pieces used behind every screen. */
BB.islandSVG = function (w, treeColor) {
  return `<svg width="${w}" height="${w * 0.7}" viewBox="0 0 200 140" aria-hidden="true">
    <path d="M14 62 Q100 36 186 62 Q150 110 100 134 Q50 110 14 62Z" fill="#b08968" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="100" cy="60" rx="88" ry="24" fill="#8ce99a" stroke="${INK}" stroke-width="5"/>
    <path d="M138 54 v-24" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>
    <circle cx="120" cy="34" r="18" fill="${treeColor}"/><circle cx="156" cy="34" r="18" fill="${treeColor}"/>
    <circle cx="138" cy="20" r="20" fill="${treeColor}" stroke="${INK}" stroke-width="4"/>
    <circle cx="58" cy="52" r="7" fill="#ff8fab"/><circle cx="82" cy="58" r="6" fill="#ffd43b"/><circle cx="104" cy="50" r="6" fill="#ff8fab"/>
  </svg>`;
};
BB.skyHTML = function () {
  const clouds = [[420, 96, 120], [880, 70, 150], [1080, 210, 110], [300, 250, 90], [640, 150, 80]]
    .map(([x, y, w], i) => `<div class="cloud" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 0.34}px;animation:drift ${7 + i}s ease-in-out infinite alternate"></div>`).join('');
  const sparks = [[180, 120], [560, 80], [1010, 130], [760, 300], [90, 330], [1180, 330]]
    .map(([x, y], i) => `<div class="sparkle" style="left:${x}px;top:${y}px;animation-delay:${i * 0.45}s">&#10022;</div>`).join('');
  return `<div class="sky"><div class="sun"></div><div class="rainbow"></div>${clouds}${sparks}
    <div class="island" style="left:-58px;top:432px;opacity:.55">${BB.islandSVG(210, '#ffa8c5')}</div>
    <div class="island" style="right:-44px;top:442px;opacity:.55">${BB.islandSVG(190, '#63e6be')}</div></div>`;
};
