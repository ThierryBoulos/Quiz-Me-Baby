/* HALF-TIME, THE DRAWING (2 Dec, the owner's pick AB): the golden-hour villa and pool advert, then the blue
   QUIZ ME BABY Holidays card. The scene's pictures (sky, sea, villa, deck, pool, palms, loungers, the pool bar, the close-up
   of the glass) and the pieces the mascots wear (sunglasses, the cigarette, the cocktail, the ring), as SVG and HTML
   strings, ported as drawn from the ideas page. The mascots themselves are the game's (components/Mascot.tsx), placed by
   components/Halftime.tsx. Sizes in cqw of the box they're drawn in: a TV's 1600 by 900, a phone's 600 by 1300. */
const N = (v) => Math.round(v * 10) / 10;
const P = (a) => a.map(([x, y]) => N(x) + "," + N(y)).join(" ");
const rnd = (s) => { let x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const PAL = {
  gold: { sky: [["#1a1440", 0], ["#46285f", .22], ["#a9436a", .48], ["#ee7646", .7], ["#ffad57", .86], ["#ffe2a3", 1]], sun: "#fff6dc", glow: "#ffb54d", cloud: "#ff9f7c", cloudS: "#7a3e68",
    sea: ["#f6ad6e", "#7c4b6c"], hill: "#8c4c69", wall: "#f8e3cc", side: "#e3bf9f", shade: "rgba(90,35,25,.28)", glass: ["#4a3a5c", "#1c1830"], refl: "#ffb27a", lights: true,
    deck: "#d6ab84", deckLn: "rgba(110,60,35,.22)", coping: "#f6d9b6", water: [["#f7b07c", 0], ["#57b9bf", .22], ["#13839d", .6], ["#0a5874", 1]], caustic: "#ffe9c9",
    frond: "#203a28", frondL: "#3b6538", trunk: "#4d3426", wood: "#7b4a2b", woodD: "#4e2d1a", cushion: "#f7efe4", towel: "#e3a03a", towel2: "#f7efe4", bush: "#2a4a2f", bushL: "#4c7a40", grain: .2 },
};
/* ---------- the drawing ---------- */
const grad = (id, stops, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}">${stops.map(([c, o]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;

/* the villa, its ground at y = 0, 800 wide, 320 high: white slabs, glass, a wood screen, a cantilevered top floor */
function villa(p, id) {
  const gl = `url(#${id}gl)`, R = (x, y, w, h, f, x2 = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${x2}/>`;
  let s = "";
  /* the stair tower at the back */
  s += R(40, -322, 112, 322, p.side) + R(62, -300, 24, 128, gl) + R(40, -322, 112, 5, "rgba(255,255,255,.5)");
  /* ground floor: glass from end to end between two white walls */
  s += R(0, -140, 700, 140, p.wall) + R(68, -130, 566, 130, gl);
  /* inside: warm lamps (golden hour), a sofa, a painting */
  if (p.lights) s += `<rect x="68" y="-130" width="566" height="130" fill="url(#${id}in)"/>`;
  s += R(150, -112, 70, 46, p.lights ? "#c8553a" : "#2b4f60", ' opacity=".55"') + `<rect x="250" y="-40" width="190" height="34" rx="10" fill="${p.lights ? "#3a2230" : "#0f222c"}" opacity=".8"/>`
    + `<rect x="480" y="-96" width="4" height="70" fill="#0b1015" opacity=".6"/><ellipse cx="482" cy="-100" rx="22" ry="10" fill="${p.lights ? "#ffd690" : "#203845"}" opacity=".9"/>`;
  /* the sky in the glass: diagonal streaks */
  s += `<g clip-path="url(#${id}gc)" fill="${p.refl}">` + [0, 1, 2, 3, 4, 5, 6].map((k) => `<polygon points="${P([[78 + k * 80, -130], [112 + k * 80, -130], [70 + k * 80, 0], [36 + k * 80, 0]])}" opacity="${k % 2 ? .1 : .2}"/>`).join("") + "</g>";
  s += [1, 2, 3, 4, 5, 6].map((k) => R(66 + k * 81, -130, 3, 130, "#151c22")).join("") + R(68, -4, 566, 4, "#151c22");
  /* the slab over it, its shadow on the glass */
  s += R(-26, -156, 752, 16, p.wall) + R(-26, -156, 752, 3, "rgba(255,255,255,.7)") + R(68, -140, 566, 12, p.shade);
  if (p.lights) s += [110, 200, 290, 380, 470, 560].map((x) => `<circle cx="${x}" cy="-134" r="3" fill="#fff1c9"/><polygon points="${x - 3},-134 ${x + 3},-134 ${x + 22},-4 ${x - 22},-4" fill="#ffd590" opacity=".22"/>`).join("");
  /* the top floor, cantilevered out to the right: a ribbon window and a wood screen */
  s += R(190, -294, 590, 138, p.wall) + R(228, -266, 380, 84, gl);
  if (p.lights) s += `<rect x="228" y="-266" width="380" height="84" fill="url(#${id}in)" opacity=".8"/>`;
  s += `<g fill="${p.refl}" opacity=".16">` + [0, 1, 2, 3].map((k) => `<polygon points="${P([[240 + k * 95, -266], [268 + k * 95, -266], [236 + k * 95, -182], [208 + k * 95, -182]])}"/>`).join("") + "</g>";
  s += [323, 418, 513].map((x) => R(x, -266, 3, 84, "#151c22")).join("");
  s += R(628, -282, 136, 122, p.wood) + Array.from({ length: 15 }, (_, k) => R(632 + k * 9, -282, 5, 122, p.woodD, ' opacity=".55"')).join("");
  s += R(700, -156, 80, 7, p.shade);
  /* the roof slab */
  s += R(168, -310, 634, 16, p.wall) + R(168, -310, 634, 3, "rgba(255,255,255,.7)") + R(190, -294, 590, 7, p.shade);
  /* the roof terrace over the ground floor: a glass rail, an olive tree in a pot */
  s += `<rect x="-22" y="-194" width="210" height="38" fill="${p.refl}" opacity=".18"/><rect x="-22" y="-196" width="210" height="3" fill="#fff" opacity=".8"/>`
    + `<rect x="18" y="-176" width="26" height="20" fill="${p.side}"/><rect x="29" y="-206" width="4" height="30" fill="#5b4632"/><circle cx="31" cy="-216" r="20" fill="${p.bush}"/><circle cx="24" cy="-222" r="10" fill="${p.bushL}" opacity=".7"/>`;
  /* bushes along the foot */
  s += [[-6, 0, 30], [30, 0, 22], [650, 0, 26], [688, 0, 20], [714, 0, 16]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y - r * .55}" rx="${r}" ry="${r * .62}" fill="${p.bush}"/><ellipse cx="${x - r * .25}" cy="${y - r * .8}" rx="${r * .55}" ry="${r * .3}" fill="${p.bushL}" opacity=".75"/>`).join("");
  return s;
}

/* a palm frond: a curved rib, leaflets swept to the tip, hanging */
function frond(cx, cy, a, L, fill, rib) {
  const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180);
  const tx = cx + ca * L, ty = cy + sa * L + L * .42 * Math.abs(ca), qx = cx + ca * L * .55, qy = cy + sa * L * .55 - L * .24;
  const Pt = (t) => { const m = 1 - t; return [m * m * cx + 2 * m * t * qx + t * t * tx, m * m * cy + 2 * m * t * qy + t * t * ty]; };
  const Dt = (t) => { const m = 1 - t; return [2 * m * (qx - cx) + 2 * t * (tx - qx), 2 * m * (qy - cy) + 2 * t * (ty - qy)]; };
  const A = [], B = [];
  for (let i = 1; i <= 15; i++) {
    const t = i / 15, [px, py] = Pt(t), [dx, dy] = Dt(t), l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
    const ll = L * .2 * Math.pow(Math.sin(Math.PI * Math.min(.96, t * .95 + .04)), .55) + 1;
    A.push([px, py], [px + (nx * .7 + ux * .6) * ll, py + (ny * .7 + uy * .6) * ll + ll * .45]);
    B.push([px, py], [px + (-nx * .7 + ux * .6) * ll, py + (-ny * .7 + uy * .6) * ll + ll * .45]);
  }
  return `<polygon points="${P([[cx, cy], ...A, [tx, ty], ...B.reverse()])}" fill="${fill}"/><path d="M${N(cx)} ${N(cy)} Q${N(qx)} ${N(qy)} ${N(tx)} ${N(ty)}" stroke="${rib}" stroke-width="${N(L * .012 + .6)}" fill="none" opacity=".7"/>`;
}
/* a palm tree from its foot (x, y), h tall, its crown leaning by `lean` */
function palm(p, x, y, h, lean, sc, k = 0) {
  const cx = x + lean, cy = y - h, qx = x + lean * .05, qy = y - h * .55, w0 = 15 * sc, w1 = 8 * sc, L = [], R = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, m = 1 - t, px = m * m * x + 2 * m * t * qx + t * t * cx, py = m * m * y + 2 * m * t * qy + t * t * cy;
    const dx = 2 * m * (qx - x) + 2 * t * (cx - qx), dy = 2 * m * (qy - y) + 2 * t * (cy - qy), l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, w = (w0 + (w1 - w0) * t) / 2;
    L.push([px + nx * w, py + ny * w]); R.unshift([px - nx * w, py - ny * w]);
  }
  const trunk = `<polygon points="${P([...L, ...R])}" fill="${p.trunk}"/><path d="M${x} ${y} Q${N(qx)} ${N(qy)} ${N(cx)} ${N(cy)}" stroke="#000" stroke-opacity=".28" stroke-width="${N(w0 * .8)}" stroke-dasharray="${N(2.2 * sc)} ${N(6 * sc)}" fill="none"/>`;
  const Lf = 120 * sc, back = [-160, -128, -20, 8, 196], front = [-172, -148, -110, -70, -38, -6, 18, 168, 190];
  const crown = back.map((a, j) => frond(cx, cy, a, Lf * (.8 + rnd(k + j) * .25), p.frond, p.frond)).join("")
    + front.map((a, j) => frond(cx, cy, a, Lf * (.85 + rnd(k * 3 + j) * .3), j % 2 ? p.frondL : p.frond, p.frondL)).join("")
    + `<circle cx="${N(cx - 5 * sc)}" cy="${N(cy + 6 * sc)}" r="${N(6 * sc)}" fill="#5a3a1c"/><circle cx="${N(cx + 6 * sc)}" cy="${N(cy + 7 * sc)}" r="${N(6 * sc)}" fill="#6b4422"/><circle cx="${N(cx)}" cy="${N(cy + 12 * sc)}" r="${N(5.5 * sc)}" fill="#4d3018"/>`;
  return { trunk, crown, cx, cy, k };
}
/* a sun lounger, its foot at (x, y), facing right (flip: left), and a towel */
const lounger = (p, x, y, s, flip = false) => `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">
  <ellipse cx="96" cy="0" rx="128" ry="11" fill="rgba(0,0,0,.2)"/>
  <rect x="10" y="-22" width="9" height="22" fill="${p.woodD}"/><rect x="178" y="-22" width="9" height="22" fill="${p.woodD}"/>
  <rect x="0" y="-32" width="200" height="12" rx="3" fill="${p.wood}"/><polygon points="22,-30 46,-30 2,-122 -22,-112" fill="${p.wood}"/>
  <rect x="34" y="-48" width="168" height="19" rx="9" fill="${p.cushion}"/><polygon points="30,-40 50,-46 8,-126 -10,-118" fill="${p.cushion}" stroke="${p.cushion}" stroke-width="8" stroke-linejoin="round"/>
  <rect x="120" y="-50" width="70" height="22" rx="7" fill="${p.towel}"/><rect x="120" y="-50" width="70" height="7" rx="3" fill="${p.towel2}" opacity=".9"/></g>`;
/* a parasol, its pole's foot at (x, y) */
function parasol(p, x, y, h, w, c1, c2) {
  const top = y - h, e = top + w * .22, gores = 6;
  let s = `<ellipse cx="${x}" cy="${y}" rx="${w * .55}" ry="${w * .08}" fill="rgba(0,0,0,.16)"/><rect x="${x - 3}" y="${top}" width="6" height="${h}" fill="#e9e2d3"/>`;
  s += `<path d="M${x - w / 2} ${e} Q${x} ${top - w * .2} ${x + w / 2} ${e} Z" fill="${c1}"/>`;
  for (let g = 0; g < gores; g += 2) { const a = x - w / 2 + (g * w) / gores, b = a + w / gores; s += `<path d="M${x} ${top - w * .04} L${a} ${e} L${b} ${e} Z" fill="${c2}"/>`; }
  s += Array.from({ length: gores }, (_, g) => { const a = x - w / 2 + (g * w) / gores; return `<path d="M${a} ${e} Q${a + w / gores / 2} ${e + w * .07} ${a + w / gores} ${e}" fill="${g % 2 ? c1 : c2}"/>`; }).join("");
  return s + `<circle cx="${x}" cy="${top - w * .05}" r="5" fill="#e9e2d3"/>`;
}

/* the whole place: sky, sun, the sea, the villa, the deck, the pool and its water. What moves is drawn on layers of its
   own (the clouds, the rays, the glitter, the light on the water, each palm's crown, the fronds in front), each moved
   whole, so the big picture under them is never redrawn while it plays. Returns { back: under the mascots, front: over them } */
function scene(o) {
  const p = o.p, id = o.id, W = o.W, H = o.H, [sx, sy] = o.sun, R = o.sunR, hz = o.hz, gy = o.gy, V = o.villa;
  const vp = o.vp, poolPts = o.pool, pc = (x, y) => `${N(x / W * 100)}% ${N(y / H * 100)}%`;
  const svg = (cls, inner, st = "") => `<svg class="ly ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"${st ? ` style="${st}"` : ""}>${inner}</svg>`;
  let d = `<defs>${grad(id + "sk", p.sky)}${grad(id + "se", [[p.sea[0], 0], [p.sea[1], 1]])}${grad(id + "gl", [[p.glass[0], 0], [p.glass[1], 1]])}`
    + `<linearGradient id="${id}wa" gradientUnits="userSpaceOnUse" x1="0" y1="${gy}" x2="0" y2="${H}">${p.water.map(([c, f]) => `<stop offset="${f}" stop-color="${c}"/>`).join("")}</linearGradient>`
    + `<radialGradient id="${id}sg"><stop offset="0" stop-color="${p.glow}" stop-opacity=".95"/><stop offset=".25" stop-color="${p.glow}" stop-opacity=".45"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${id}sc"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="${p.sun}"/><stop offset="1" stop-color="${p.glow}"/></radialGradient>`
    + `<radialGradient id="${id}in" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#ffd38a" stop-opacity=".85"/><stop offset=".6" stop-color="#ff9e5a" stop-opacity=".35"/><stop offset="1" stop-color="#ff9e5a" stop-opacity="0"/></radialGradient>`
    + `<clipPath id="${id}gc"><rect x="68" y="-130" width="566" height="130"/><rect x="228" y="-266" width="380" height="84"/></clipPath>`
    + `<clipPath id="${id}pc"><polygon points="${P(poolPts)}"/></clipPath><clipPath id="${id}dc"><polygon points="${P(o.deck)}"/></clipPath>`
    + `<g id="${id}v">${villa(p, id)}</g></defs>`;
  let s = `<rect width="${W}" height="${hz + 2}" fill="url(#${id}sk)"/><circle cx="${sx}" cy="${sy}" r="${R * 6}" fill="url(#${id}sg)"/><circle cx="${sx}" cy="${sy}" r="${R}" fill="url(#${id}sc)"/>`;
  s += `<path d="M0 ${hz} L0 ${hz - 18} Q${W * .12} ${hz - 46} ${W * .22} ${hz - 14} Q${W * .3} ${hz - 30} ${W * .38} ${hz - 6} L${W * .62} ${hz - 2} Q${W * .74} ${hz - 34} ${W * .86} ${hz - 10} Q${W * .94} ${hz - 22} ${W} ${hz - 8} L${W} ${hz} Z" fill="${p.hill}" opacity=".75"/>`;
  s += `<rect y="${hz}" width="${W}" height="${gy - hz + 4}" fill="url(#${id}se)"/>`;
  const sky = d + s; s = "";
  const palmsB = (o.palmsBack || []).map(([x, y, h, l, k], j) => palm(p, x, y, h, l, k, j + 5)), palmsF = (o.palms || []).map(([x, y, h, l, k], j) => palm(p, x, y, h, l, k, j));
  s += palmsB.map((q) => q.trunk).join("");
  s += `<use href="#${id}v" transform="translate(${V.x},${gy}) scale(${V.s})"/>`;
  s += `<polygon points="${P(o.deck)}" fill="${p.deck}"/><g clip-path="url(#${id}dc)" stroke="${p.deckLn}" stroke-width="2">`
    + Array.from({ length: 12 }, (_, k) => { const x = -W + k * (W * 2 / 11); return `<line x1="${vp[0]}" y1="${vp[1]}" x2="${N(vp[0] + (x - vp[0]) * 3)}" y2="${N(vp[1] + (H - vp[1]) * 3)}"/>`; }).join("")
    + Array.from({ length: 9 }, (_, k) => { const y = gy + Math.pow(k / 8, 1.6) * (H - gy); return `<line x1="0" y1="${N(y)}" x2="${W}" y2="${N(y)}"/>`; }).join("") + "</g>";
  s += `<polygon points="${P(poolPts)}" fill="url(#${id}wa)"/><g clip-path="url(#${id}pc)"><g opacity=".1" stroke="#fff" stroke-width="1.5">` + Array.from({ length: 16 }, (_, k) => { const x = -W + k * (W * 3 / 15); return `<line x1="${vp[0]}" y1="${vp[1]}" x2="${N(vp[0] + (x - vp[0]) * 3)}" y2="${N(vp[1] + (H - vp[1]) * 3)}"/>`; }).join("") + "</g>"
    + `<rect x="0" y="${gy}" width="${W}" height="${(H - gy) * .3}" fill="${p.water[0][0]}" opacity=".18"/></g>`;
  let out = svg("bg", sky);
  /* the clouds, drifting; the sun's rays, turning slowly */
  out += svg("cl", `<defs><linearGradient id="${id}cl" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="${p.cloud}"/><stop offset="1" stop-color="${p.cloudS}"/></linearGradient></defs>` + (o.clouds || []).map(([x, y, c, k]) => c === "streak"
    ? `<ellipse cx="${x}" cy="${y}" rx="${k * 190}" ry="${k * 7}" fill="${p.cloud}" opacity=".55"/><ellipse cx="${x + k * 60}" cy="${y + k * 12}" rx="${k * 120}" ry="${k * 5}" fill="${p.cloud}" opacity=".4"/>`
    : `<g fill="url(#${id}cl)"><ellipse cx="${x}" cy="${y}" rx="${k * 70}" ry="${k * 26}"/><circle cx="${x - k * 26}" cy="${y - k * 18}" r="${k * 28}"/><circle cx="${x + k * 14}" cy="${y - k * 30}" r="${k * 36}"/><circle cx="${x + k * 48}" cy="${y - k * 10}" r="${k * 24}"/></g>`).join(""));
  out += svg("rays", Array.from({ length: 18 }, (_, k) => { const a = (k * 20) * Math.PI / 180, b = a + .07; return `<polygon points="${P([[sx, sy], [sx + Math.cos(a) * W * 1.4, sy + Math.sin(a) * W * 1.4], [sx + Math.cos(b) * W * 1.4, sy + Math.sin(b) * W * 1.4]])}" fill="${p.sun}" opacity="${k % 2 ? .05 : .09}"/>`; }).join(""), `transform-origin:${pc(sx, sy)}`);
  /* the sun's path on the sea, glittering: two layers taking turns */
  const sea = [[], []];
  for (let k = 0; k < 26; k++) { const t = k / 26, y = hz + 3 + t * (gy - hz - 6), w = 8 + t * 40 + rnd(k) * 30, x = sx + (rnd(k + 7) - .5) * (20 + t * 90); sea[k % 2].push(`<rect x="${N(x - w / 2)}" y="${N(y)}" width="${N(w)}" height="${N(1.5 + t * 2)}" rx="1"/>`); }
  out += svg("tw twA", `<g fill="${p.sun}" opacity=".85">${sea[0].join("")}</g>`) + svg("tw twB", `<g fill="${p.sun}" opacity=".85">${sea[1].join("")}</g>`);
  /* (the villa, the deck and the pool over them) */
  out += svg("bg2", s);
  /* the pool's light: rows of wavy lines (closer together far away), two sets sliding to and fro, and the sun's glitter */
  const rows = []; let y = gy + 6;
  while (y < H + 20) { const k = (y - hz) / (H - hz); rows.push([y, k]); y += 10 + 46 * k; }
  const wave = (yy, k, ph) => { let d2 = `M${-120} ${N(yy)}`; const lam = 30 + 120 * k, amp = 2 + 9 * k; for (let x = -120; x <= W + 120; x += lam / 5) d2 += ` L${N(x)} ${N(yy + (Math.sin((x / lam) * Math.PI * 2 + ph) + .45 * Math.sin((x / lam) * Math.PI * 4.6 + ph * 2.1)) * amp)}`; return d2; };
  const dash = (k, j) => `${N(20 + 90 * k + rnd(j) * 40 * k)} ${N(6 + 26 * k + rnd(j + 11) * 30 * k)}`;
  const glit = [[], []];
  for (let k = 0; k < (o.glit || 34); k++) { const t = rnd(k + 40), yy = gy + 8 + t * t * (H - gy) * .8, kk = (yy - hz) / (H - hz), x = (o.glitX || sx) + (rnd(k + 90) - .5) * (60 + 380 * kk); glit[k % 2].push(`<ellipse cx="${N(x)}" cy="${N(yy)}" rx="${N(4 + 16 * kk)}" ry="${N(1 + 2.6 * kk)}"/>`); }
  out += `<div class="pw" style="clip-path:polygon(${poolPts.map(([x, yy]) => pc(x, yy)).join(",")})">`
    + svg("caA", `<g fill="none" stroke="${p.caustic}" stroke-linecap="round" opacity=".5">${rows.map(([yy, k], j) => `<path d="${wave(yy, k, j * 1.7)}" stroke-width="${N(1 + k * 3.2)}" stroke-dasharray="${dash(k, j)}"/>`).join("")}</g>`)
    + svg("caB", `<g fill="none" stroke="${p.caustic}" stroke-linecap="round" opacity=".32">${rows.map(([yy, k], j) => `<path d="${wave(yy + 10 + 20 * k, k * 1.1, j * 2.3 + 1)}" stroke-width="${N(.8 + k * 2.4)}" stroke-dasharray="${dash(k * 1.2, j + 30)}"/>`).join("")}</g>`)
    + svg("tw twA", `<g fill="#fff">${glit[0].join("")}</g>`) + svg("tw twB", `<g fill="#fff">${glit[1].join("")}</g>`) + "</div>";
  /* the infinity edge, the coping, the loungers and the rest on the deck, the palms' trunks; then each palm's crown */
  out += svg("mid", `<line x1="${o.edge[0]}" y1="${gy}" x2="${W}" y2="${gy}" stroke="rgba(0,0,0,.35)" stroke-width="3"/><line x1="${o.edge[0]}" y1="${gy - 2}" x2="${W}" y2="${gy - 2}" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/>`
    + (o.coping || []).map((c) => `<polygon points="${P(c)}" fill="${p.coping}"/>`).join("") + (o.back || "") + palmsF.map((q) => q.trunk).join(""));
  out += [...palmsB, ...palmsF].map((q, j) => svg("crn", q.crown, `transform-origin:${pc(q.cx, q.cy)};--sd:${(j * .7).toFixed(1)}s`)).join("");
  const back = out;
  let front = o.front ? svg("fr0", o.front) : "";
  front += (o.fronds || []).map(([x, yy, a, L], j) => svg("crn", frond(x, yy, a, L, p.frond, p.frondL) + frond(x, yy, a + 18, L * .8, p.frondL, p.frond), `transform-origin:${pc(x, yy)};--sd:${j * .5}s`)).join("");
  return { back, front };
}

/* the default layouts: a TV (1600 x 900) and a phone (600 x 1300); the villa on the left, the pool in front of it to the sea */
const LAY = {
  tv: { W: 1600, H: 900, hz: 418, gy: 480, sun: [1180, 300], sunR: 62, villa: { x: 10, s: .86 }, vp: [640, 418], edge: [698],
    pool: [[598, 480], [1600, 480], [1600, 900], [326, 900]], deck: [[-10, 480], [598, 480], [326, 900], [-10, 900]],
    coping: [[[584, 480], [600, 480], [328, 900], [300, 900]]],
    clouds: [[300, 120, "puff", 1], [880, 190, "puff", .7], [1420, 110, "puff", .9]],
    palms: [[1470, 520, 400, -70, 1.25], [1330, 500, 300, 40, .95]], palmsBack: [[720, 480, 300, 30, .9]], fronds: [[1640, -40, 150, 380], [-40, -30, 30, 300]] },
  ph: { W: 600, H: 1300, hz: 600, gy: 660, sun: [470, 470], sunR: 46, villa: { x: -24, s: .52 }, vp: [262, 600], edge: [392],
    pool: [[232, 660], [600, 660], [600, 1300], [-30, 1300]], deck: [[-10, 660], [232, 660], [-30, 1300], [-10, 1300]],
    coping: [[[222, 660], [234, 660], [-26, 1300], [-48, 1300]]],
    clouds: [[120, 200, "puff", .8], [460, 330, "puff", .55]],
    palms: [[560, 720, 330, -60, .95]], palmsBack: [[380, 660, 210, 24, .6]], fronds: [[640, -30, 140, 300]] },
};
const lay = (ph, over = {}) => Object.assign({}, ph ? LAY.ph : LAY.tv, over);
/* sunglasses over the eyes (the one-eyed mascot a single wide lens); lens colour and frame */
function shades(one, lens = "#120f1c", frame = "#0d0b12") {
  const g = (d) => `<path d="${d}" fill="${lens}" stroke="${frame}" stroke-width="2" stroke-linejoin="round"/>`;
  if (one) return `<g class="shd">${g("M28 37 L72 37 Q73 37 72.5 42 L70 58 Q67 70 50 70 Q33 70 30 58 L27.5 42 Q27 37 28 37 Z")}<path d="M33 41 L46 41 L35 60 Z" fill="#fff" opacity=".35"/><path d="M28 44 L20 42 M72 44 L80 42" stroke="${frame}" stroke-width="2.4"/></g>`;
  return `<g class="shd">${g("M25 42 L48 41 L47.5 55 Q46.5 64 37 64 Q28 64 26.5 55 Z")}${g("M75 42 L52 41 L52.5 55 Q53.5 64 63 64 Q72 64 73.5 55 Z")}<rect x="46" y="42" width="8" height="3.4" fill="${frame}"/>`
    + `<path d="M29 45 L37 45 L30 57 Z M55 45 L63 45 L56 57 Z" fill="#fff" opacity=".38"/><path d="M25 45 L17 43 M75 45 L83 43" stroke="${frame}" stroke-width="2.4"/></g>`;
}
/* a cigarette in the corner of the mouth, its tip glowing, a thin curl of smoke */
const cig = () => `<g class="cig"><g transform="rotate(-16 56 73)"><rect x="55" y="71.5" width="6" height="3" fill="#e2a05c"/><rect x="61" y="71.5" width="14" height="3" fill="#f7f4ec"/><rect x="74.5" y="71.5" width="2" height="3" fill="#8b8b8b"/><circle class="emb" cx="77.2" cy="73" r="1.7" fill="#ff5a1f"/></g>`
  + `<path class="smk s1" pathLength="100" d="M76.6 65 C72 58 82 54 77 46 S71 34 78 26 S85 14 78 3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path class="smk s2" pathLength="100" d="M76.6 65 C80 57 72 52 76 44 S83 33 76 24 S70 12 77 2" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></g>`;
/* a cocktail held up in the right hand: a hurricane glass, an umbrella, a straw, an orange slice */
const drink = (dark, liq = ["#ffb347", "#ff4f5e"], umb = ["#ff4f9a", "#ffe066"]) => `<g class="drk"><path d="M106 6 L101 34" stroke="${umb[1]}" stroke-width="2.4" stroke-linecap="round"/><path d="M106 6 L101 34" stroke="#fff" stroke-width="2.4" stroke-dasharray="2.5 2.5" stroke-linecap="round" opacity=".8"/>`
  + `<path d="M93 20 Q92 33 99 40 L101 45 L105 45 L107 40 Q114 33 113 20 Z" fill="rgba(255,255,255,.28)" stroke="rgba(255,255,255,.85)" stroke-width="1.2"/>`
  + `<path d="M93.6 25 Q93.5 33 99.5 39.5 L101.2 44 L104.8 44 L106.5 39.5 Q112.5 33 112.4 25 Z" fill="${liq[0]}"/><path d="M96 36 Q103 42 110 36 L106.5 39.5 L104.8 44 L101.2 44 L99.5 39.5 Z" fill="${liq[1]}" opacity=".85"/>`
  + `<rect x="96" y="26" width="5" height="5" rx="1" fill="#fff" opacity=".45"/><path d="M95 22 Q95 31 98 35" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/>`
  + `<rect x="102" y="45" width="2" height="9" fill="rgba(255,255,255,.85)"/><ellipse cx="103" cy="54.5" rx="6" ry="1.6" fill="rgba(255,255,255,.85)"/>`
  + `<circle cx="112.5" cy="20.5" r="5" fill="#ff9d1c"/><circle cx="112.5" cy="20.5" r="3.6" fill="#ffd36b"/><circle cx="91.5" cy="18" r="3.2" fill="#e8173c"/>`
  + `<path d="M97 11 L92 31" stroke="#c9a46a" stroke-width="1.2"/><path d="M84 15 Q96 -2 110 9 Z" fill="${umb[0]}"/><path d="M84 15 Q90 6 97 5 L97 11 Z M97 5 Q104 4 110 9 L97 11 Z" fill="${umb[1]}" opacity=".85"/></g>`
  + `<ellipse class="armup" cx="93" cy="56" rx="6" ry="12" transform="rotate(38 93 56)" fill="${dark}"/>`;
/* a ring round the waist: its back half behind the body, its front half in front */
const ringB = (c, c2) => `<path d="M-3 86 A53 15 0 0 1 103 86" fill="none" stroke="${c}" stroke-width="13"/>${c2 ? `<path d="M-3 86 A53 15 0 0 1 103 86" fill="none" stroke="${c2}" stroke-width="13" stroke-dasharray="14 14"/>` : ""}`;
const ringF = (c, c2) => `<path d="M103 86 A53 15 0 0 1 -3 86" fill="none" stroke="${c}" stroke-width="13"/>${c2 ? `<path d="M103 86 A53 15 0 0 1 -3 86" fill="none" stroke="${c2}" stroke-width="13" stroke-dasharray="14 14"/>` : ""}<path d="M99 90 A50 12 0 0 1 1 90" fill="none" stroke="#fff" stroke-width="3" opacity=".45"/>`;

/* the lens flare: rings and glows along the line from the sun through the middle of the screen, a streak through the sun */
function flare(L, cols = ["#ffb35a", "#ff6aa8", "#7fd6ff", "#ffd27a", "#b88cff"]) {
  const sx = L.sun[0] / L.W * 100, sy = L.sun[1] / L.H * 100, dx = 50 - sx, dy = 50 - sy, ph = L.W < 1000;
  const bits = [[.45, 3, "", 0, .55], [.8, 7, "ring", 1, .2], [1.15, 2.2, "hex", 2, .5], [1.45, 10, "", 3, .18], [1.8, 4.5, "hex", 4, .3], [2.15, 14, "ring", 2, .1]];
  return `<div class="flare">` + bits.map(([t, sz, c, k, o]) => `<i class="${c}" style="--x:${N(sx + dx * t)}%;--y:${N(sy + dy * t)}%;--s:${N(sz * (ph ? 2.4 : 1))}cqw;--c:${cols[k]};--o:${o}"></i>`).join("")
    + `<b style="--y:${N(sy)}%;--c:${cols[0]}"></b></div>`;
}
const sunVars = (L) => `--sx:${N(L.sun[0] / L.W * 100)}%;--sy:${N(L.sun[1] / L.H * 100)}%`;


/* A's first shot: the cocktail on the pool's edge, close, in slow motion: the sunset out of focus behind it, an ice cube
   dropping in, the drink jumping up in a crown, the drops hanging in the air */
function closeup(id, ph) {
  const W = ph ? 600 : 1600, H = ph ? 1300 : 900, gx = ph ? 300 : 1010, gy = ph ? 1090 : 792, k = ph ? 1.32 : 1.25, ly = ph ? 1098 : 800, hz = ph ? 860 : 600;
  const spikes = Array.from({ length: 11 }, (_, j) => { const x = -84 + j * 16.8, h = 40 + rnd(j + 3) * 70 + (j > 2 && j < 8 ? 30 : 0), l = (x / 84) * 18;
    return `<path d="M${N(x - 9)} -330 Q${N(x - 2 + l * .3)} ${N(-330 - h * .55)} ${N(x + l)} ${N(-330 - h)} Q${N(x + 3 + l * .3)} ${N(-330 - h * .55)} ${N(x + 9)} -330 Z"/><circle class="drop" cx="${N(x + l * 1.15)}" cy="${N(-342 - h * 1.1)}" r="${N(3 + rnd(j) * 3.5)}" style="--dd:${(j * .03).toFixed(2)}s"/>`; }).join("");
  const flying = [[-120, -470, 6], [-96, -540, 8], [-40, -600, 5], [30, -585, 7], [98, -530, 6], [130, -455, 5], [-150, -400, 4], [160, -390, 4], [-10, -640, 4]]
    .map(([x, y, r], j) => `<circle class="drop" cx="${x}" cy="${y}" r="${r}" style="--dd:${(.05 + j * .04).toFixed(2)}s"/>`).join("");
  return `<div class="shot1"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><radialGradient id="${id}b1"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".7" stop-color="#ffd27a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}b2"><stop offset="0" stop-color="#7fe3e6" stop-opacity=".8"/><stop offset=".7" stop-color="#7fe3e6" stop-opacity=".25"/><stop offset="1" stop-color="#7fe3e6" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}bs"><stop offset="0" stop-color="#fff8e0"/><stop offset=".18" stop-color="#ffd48a"/><stop offset=".5" stop-color="#ff9a52" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a4a" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1745"/><stop offset=".35" stop-color="#9a3e6a"/><stop offset="${ph ? .6 : .62}" stop-color="#f58a50"/><stop offset="${ph ? .63 : .67}" stop-color="#ffc27a"/><stop offset="${ph ? .66 : .7}" stop-color="#4fb3bd"/><stop offset="1" stop-color="#16627a"/></linearGradient>
    <linearGradient id="${id}lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd77a"/><stop offset=".45" stop-color="#ff9442"/><stop offset="1" stop-color="#c2263f"/></linearGradient>
    <linearGradient id="${id}ld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d2ad"/><stop offset=".12" stop-color="#e2bb91"/><stop offset=".14" stop-color="#b98d66"/><stop offset="1" stop-color="#7d5a40"/></linearGradient>
    <linearGradient id="${id}cr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb04a"/><stop offset=".4" stop-color="#fff0b8"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#${id}bg)"/>
    <circle cx="${ph ? 440 : 1240}" cy="${hz - (ph ? 60 : 70)}" r="${ph ? 420 : 520}" fill="url(#${id}bs)"/>
    ${Array.from({ length: 18 }, (_, j) => { const cool = j % 4 === 3, y = cool ? hz + 30 + rnd(j + 20) * (ph ? 200 : 120) : (ph ? 300 : 80) + rnd(j + 20) * (hz - (ph ? 300 : 80)); return `<circle class="bok" cx="${N(rnd(j + 1) * W)}" cy="${N(y)}" r="${N((ph ? 26 : 34) + rnd(j + 30) * (ph ? 50 : 80))}" fill="url(#${id}${cool ? "b2" : "b1"})" opacity="${N(.3 + rnd(j + 9) * .5)}" style="--bk:${(rnd(j) * 3).toFixed(1)}s"/>`; }).join("")}
    <rect y="${ly}" width="${W}" height="${H - ly}" fill="url(#${id}ld)"/>
    <ellipse cx="${gx + (ph ? 120 : 230)}" cy="${ly + (ph ? 40 : 30)}" rx="${ph ? 150 : 260}" ry="${ph ? 22 : 26}" fill="#ff9a3d" opacity=".55"/><ellipse cx="${gx + (ph ? 110 : 210)}" cy="${ly + (ph ? 40 : 30)}" rx="${ph ? 70 : 120}" ry="${ph ? 10 : 12}" fill="#ffd27a" opacity=".6"/>
    <g transform="translate(${gx},${gy}) scale(${k})">
      <ellipse cx="0" cy="6" rx="130" ry="12" fill="rgba(60,20,10,.35)"/>
      <g opacity=".22" transform="translate(0,14) scale(1,-.35)"><path d="M-94 -330 Q-100 -200 -18 -132 L-10 -120 L10 -120 L18 -132 Q100 -200 94 -330 Z" fill="#ff9442"/></g>
      <ellipse cx="0" cy="-1" rx="64" ry="9" fill="rgba(255,255,255,.6)"/><path d="M-6 -6 L6 -6 L5 -116 L-5 -116 Z" fill="rgba(255,255,255,.5)"/><path d="M-2 -10 L1 -10 L1 -112 L-2 -112 Z" fill="#fff" opacity=".7"/>
      <path d="M-94 -330 Q-100 -200 -18 -132 L-10 -120 L10 -120 L18 -132 Q100 -200 94 -330 Z" fill="url(#${id}lq)"/>
      <path class="bub" d="M-30 -160 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M20 -200 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M-50 -240 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M40 -260 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0 M0 -220 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0" fill="#fff" opacity=".6"/>
      <g class="ice"><rect x="-30" y="-310" width="56" height="52" rx="9" fill="#fff" opacity=".5"/><rect x="-24" y="-304" width="22" height="10" rx="3" fill="#fff" opacity=".85"/><rect x="10" y="-282" width="8" height="18" rx="3" fill="#fff" opacity=".5"/></g>
      <ellipse class="srf" cx="0" cy="-330" rx="94" ry="11" fill="#ffe3a0"/>
      <g class="crown" fill="url(#${id}cr)"><ellipse cx="0" cy="-334" rx="88" ry="9" fill="#fff4c8" opacity=".8"/>${spikes}</g>
      <g class="fly" fill="#ffd27a">${flying}</g>
      <path d="M-104 -400 Q-112 -200 -20 -126 L-12 -114 L12 -114 L20 -126 Q112 -200 104 -400" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.9)" stroke-width="3.5"/>
      <ellipse cx="0" cy="-400" rx="104" ry="11" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="3"/>
      <path d="M-88 -380 Q-94 -230 -42 -160" stroke="#fff" stroke-width="8" fill="none" opacity=".55" stroke-linecap="round"/><path d="M84 -370 Q88 -290 66 -230" stroke="#fff" stroke-width="4" fill="none" opacity=".4" stroke-linecap="round"/>
      ${Array.from({ length: 22 }, (_, j) => { const x = -86 + rnd(j + 50) * 172, y = -390 + rnd(j + 60) * 230, r = 2 + rnd(j + 70) * 4.5; return `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r)}" fill="#fff" opacity=".35"/><circle cx="${N(x - r * .3)}" cy="${N(y - r * .3)}" r="${N(r * .35)}" fill="#fff" opacity=".9"/>`; }).join("")}
      <g class="umb"><path d="M58 -330 L104 -470" stroke="#c9a46a" stroke-width="5"/><path d="M14 -478 Q100 -580 200 -470 Z" fill="#ff4f9a"/><path d="M104 -548 L56 -480 L104 -470 Z M104 -548 L152 -478 L200 -470 Z" fill="#ffe066" opacity=".95"/><path d="M14 -478 Q60 -486 104 -470 Q150 -486 200 -470" fill="none" stroke="#c2185b" stroke-width="3" opacity=".5"/></g>
      <circle cx="-96" cy="-404" r="30" fill="#ff9d1c"/><circle cx="-96" cy="-404" r="23" fill="#ffd36b"/><path d="M-96 -404 L-96 -381 M-96 -404 L-76 -393 M-96 -404 L-116 -393 M-96 -404 L-80 -418 M-96 -404 L-112 -418" stroke="#ff9d1c" stroke-width="2"/>
      <path d="M-30 -540 L-6 -200" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M-30 -540 L-6 -200" stroke="#ff4f5e" stroke-width="14" stroke-dasharray="16 16" stroke-linecap="round"/>
    </g></svg></div>`;
}
/* Memphis bits: a zigzag, a triangle, dots, a squiggle */
const memphis = (k) => [`<svg viewBox="0 0 60 20"><path d="M2 16 L12 4 L22 16 L32 4 L42 16 L52 4" fill="none" stroke="#ffe600" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
  `<svg viewBox="0 0 40 40"><path d="M20 4 L36 34 L4 34 Z" fill="none" stroke="#00e1ff" stroke-width="4" stroke-linejoin="round"/></svg>`,
  `<svg viewBox="0 0 40 40" fill="#ff2f92">${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${8 + c * 12}" cy="${8 + r * 12}" r="3.4"/>`).join("")).join("")}</svg>`,
  `<svg viewBox="0 0 60 24"><path d="M3 12 Q10 2 17 12 T31 12 T45 12 T59 12" fill="none" stroke="#a45cff" stroke-width="4" stroke-linecap="round"/></svg>`][k % 4];
/* B's end card: the blue, the Memphis bits, the striped 90s sun, QUIZ ME BABY Holidays (cls, st: for AB, which wipes it
   in from A's sun) */
const holidays = (back, fine, cls = "endc", st = "") => `<div class="${cls}"${st ? ` style="${st}"` : ""}><div class="pat">${Array.from({ length: 14 }, (_, k) => `<span class="mm" style="left:${N(rnd(k + 3) * 92)}%;top:${N(rnd(k + 13) * 90)}%;--r:${N(rnd(k) * 90 - 45)}deg">${memphis(k)}</span>`).join("")}</div>
      <div class="rsun"></div><div class="logo"><span>Quiz Me Baby</span><em>Holidays</em></div><div class="back">${back}</div><div class="fine">${fine}</div></div>`;

/* ======================= AB: A's golden hour, then B's end card ======================= */
/* the scene for n teams: the loungers and a parasol on the deck (a TV), a second lounger and the pool bar with 3 teams or
   more; a lounger on a phone. Returns the camera's layers and the layout */
export function htScene(n, ph, id) {
  const L = lay(ph, { sun: ph ? [470, 560] : [1190, 372], sunR: ph ? 52 : 70, clouds: ph ? [[150, 300, "streak", .8], [430, 420, "streak", .6], [300, 160, "streak", .5]] : [[360, 170, "streak", 1], [960, 250, "streak", .8], [1300, 140, "streak", .7], [600, 320, "streak", .6]] }), p = PAL.gold;
  let back = "";
  if (!ph) back += lounger(p, 90, 790, .95) + (n > 2 ? lounger(p, 330, 640, .62) : "") + parasol(p, 250, 700, 300, 230, "#f7efe4", "#e3a03a");
  if (!ph && n > 2) back += `<g><rect x="1400" y="520" width="200" height="36" fill="#f3d6b2"/><rect x="1400" y="514" width="200" height="8" fill="#fff1dc"/><rect x="1410" y="556" width="190" height="20" fill="#0d5b74" opacity=".5"/>`
    + `<path d="M1380 470 L1620 470 L1600 430 L1400 430 Z" fill="#c8913f"/><path d="M1380 470 L1620 470" stroke="#8a5a22" stroke-width="6" stroke-dasharray="6 5"/><rect x="1416" y="470" width="8" height="46" fill="#6b4422"/><rect x="1590" y="470" width="8" height="46" fill="#6b4422"/>`
    + [1440, 1462, 1484, 1530, 1552].map((x, k) => `<rect x="${x}" y="${490 - k % 2 * 6}" width="10" height="${24 + k % 2 * 6}" rx="3" fill="${["#ffb347", "#7ad3c5", "#f25c54", "#ffe066", "#9b6bd6"][k]}" opacity=".9"/>`).join("") + "</g>";
  if (ph) back += lounger(p, 40, 1250, .8);
  const sc = scene(Object.assign({ p, id, back, front: "" }, L));
  return { back: sc.back, front: sc.front, W: L.W, H: L.H, co: ph ? "56.7% 82.7%" : "62.5% 85%", flare: flare(L), sun: sunVars(L) };
}
/* where everyone is (x, y in the scene's units: a floater's waterline, a seat, the feet; w its width): the leader on the
   gold ring in the pool, then the others in the order the drawing fills them (2 teams: the lounger; 3 to 8: the rest) */
export function htSpots(n, ph) {
  const gold = ["#120f1c", "#d9a520"], dark = ["#120f1c", "#0d0b12"];
  const lead = ph ? { x: 340, y: 1075, w: 270, k: "fl", bd: 3.4 } : { x: 1000, y: 765, w: 290, k: "fl", bd: 3.4 };
  const sit = (x, y, w, r, o = {}) => Object.assign({ x, y, w, k: "sit", r, shades: gold, drink: [["#ffd36b", "#ff8a3d"]] }, o);
  const flo = (x, y, w, ring, i, o = {}) => Object.assign({ x, y, w, k: "fl", ring, shades: dark, bd: 2.6 + i * .3 }, o);
  const rest = !ph ? [sit(190, 748, 150, -24, n === 2 ? { cig: true } : {}),
      sit(395, 612, 96, -24), flo(1290, 600, 110, ["#ffffff", "#ff7b54"], 3), { x: 1500, y: 532, w: 70, k: "bar", shades: dark, drink: [["#7ad3c5", "#2b9c8e"]] },
      flo(790, 570, 92, ["#ff9fc2", "#ffffff"], 5, { drink: [["#ffd36b", "#ff8a3d"], ["#7ad3c5", "#fff"]] }), { x: 92, y: 349, w: 66, k: "stand", shades: gold, drink: [["#ff6b6b", "#c2185b"]] },
      flo(1225, 515, 68, ["#7ad3c5", "#ffffff"], 7)]
    : [sit(98, 1218, 138, -24, n === 2 ? { cig: true } : {}),
      flo(480, 830, 105, ["#ffffff", "#ff7b54"], 2), flo(250, 905, 100, ["#ff9fc2", "#ffffff"], 3, { drink: [["#ffd36b", "#ff8a3d"]] }), flo(360, 745, 70, ["#7ad3c5", "#ffffff"], 4),
      { x: 28, y: 579, w: 40, k: "stand", shades: gold, drink: [["#ff6b6b", "#c2185b"]] }, flo(530, 705, 56, ["#f5c518", ""], 6), { x: 112, y: 732, w: 50, k: "stand", shades: gold, drink: [["#7ad3c5", "#2b9c8e"]] }];
  return { lead, rest };
}
/* the pieces a mascot wears: under its body (the ring's back half) and over it (shades, the cigarette, the cocktail, the
   ring's front half). one: the one-eyed mascot (a single wide lens); dark: its arms' colour */
export function htWear(o, one, dark) {
  let under = "", over = "";
  if (o.ring) under += ringB(...o.ring);
  if (o.shades) over += shades(one, ...o.shades);
  if (o.cig) over += cig();
  if (o.drink) over += drink(dark, ...o.drink);
  if (o.ring) over += ringF(...o.ring);
  return { under, over };
}
/* the leader: shades, the cigarette, the cocktail, the gold ring, an arm behind its head */
export const HT_LEAD = { shades: ["#120f1c", "#d9a520"], cig: true, drink: [], ring: ["#f5c518", "#fff2b0"] };
/* the first shot: the glass, close, in slow motion */
export const htCloseup = (id, ph) => closeup(id, ph);
/* the advert's words (the owner dropped the tagline, 2 Dec) */
export const htWords = () => `<div class="sup s1"><span>Some moments</span><span>are worth slowing down for.</span></div>
      <div class="ttl"><div class="h">${"HALF-TIME.".split("").map((c, k) => `<b style="--k:${k}">${c}</b>`).join("")}</div><div class="rule"></div><div class="sub">Take a breather.</div></div>
      <div class="band"></div>`;
/* the sun's glow swelling, then the end card opening out of it: QUIZ ME BABY Holidays, the striped sun, Relax. (the small
   line under it, "Book now: from your sofa. Drinks not included.", waits for the owner's yes: left out) */
export const htSunb = (sun) => `<div class="sunb" style="${sun}"></div>`;
export const htEnd = (sun) => holidays("Relax.", "", "endb", sun).replace('<div class="fine"></div>', "");
