/* THE THEMES' POSTERS (28 Nov, the owner: idea 2, option C, "use all option 2s"): every question round is a film on
   tonight's bill; its poster stands beside the question on the TV, a small scene for its theme, the theme as the
   title and the question's level as the film's rating. One drawing per theme, as plain SVG text (no UI imports);
   components/Poster.tsx draws it. p: a prefix of the copy's own, so two posters' gradients never mix. */
/* eslint-disable */
const starPts = (cx: number, cy: number, R: number, r: number, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R; return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`; }).join(" ");
const rand = (s: number) => () => (s = (s * 9301 + 49297) % 233280) / 233280;
const stars = (n: number, seed: number, h = 50, cls = "tw") => { const r = rand(seed); return Array.from({ length: n }, (_, i) => `<circle class="${cls}" cx="${(r() * 100).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(.4 + r() * .6).toFixed(2)}" fill="#fff" style="animation-delay:${(-r() * 2).toFixed(2)}s"/>`).join(""); };
const lg = (id: string, a: string, b: string, c?: string) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
const pine = (x: number, y: number, h: number, c: string) => `<path d="M${x} ${y - h}L${x - h * .32} ${y - h * .45}H${x - h * .14}L${x - h * .42} ${y}H${x + h * .42}L${x + h * .14} ${y - h * .45}H${x + h * .32}Z" fill="${c}"/>`;
const note = (x: number, y: number, d: number, c = "#ffd98a") => `<g class="rise" style="animation-delay:${d}s"><ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.9" fill="${c}" transform="rotate(-20 ${x} ${y})"/><path d="M${x + 2.3} ${y - .5}V${y - 11}l5 2" fill="none" stroke="${c}" stroke-width="1.1"/></g>`;
const heart = (x: number, y: number, s: number, fill: string) => `<path d="M${x} ${y + s * .9}C${x - s * 1.6} ${y - s * .1} ${x - s * 1.1} ${y - s * 1.3} ${x} ${y - s * .5}C${x + s * 1.1} ${y - s * 1.3} ${x + s * 1.6} ${y - s * .1} ${x} ${y + s * .9}Z" fill="${fill}"/>`;


export const SCENES: Record<string, (p: string) => string> = {
    "Geography": (p) => `<defs>${lg(p + "s", "#1d6fa5", "#8ccbe0", "#f3d9a4")}</defs><rect width="100" height="100" fill="url(#${p}s)"/><circle cx="80" cy="24" r="9" fill="#ffe7a3"/>
      <g class="dr" fill="#fff" opacity=".85"><ellipse cx="20" cy="22" rx="10" ry="3.5"/><ellipse cx="27" cy="19" rx="6" ry="3.5"/><ellipse cx="70" cy="44" rx="9" ry="3"/></g>
      <path d="M0 78Q20 64 40 74T80 68T100 70V100H0Z" fill="#3f8a5f"/><path d="M0 88Q30 76 60 85T100 82V100H0Z" fill="#2b6646"/>
      <g class="bob"><path d="M50 18C34 18 28 32 32 44C35 52 44 58 47 62H53C56 58 65 52 68 44C72 32 66 18 50 18Z" fill="#e94b3c"/><path d="M50 18C44 24 43 46 47 62H53C57 46 56 24 50 18Z" fill="#fff4dc"/><path d="M50 18C38 22 36 44 47 62M50 18C62 22 64 44 53 62" fill="none" stroke="#b8322a" stroke-width=".6"/><path d="M47 62L47.5 68M53 62L52.5 68" stroke="#5b3a1a" stroke-width=".7"/><rect x="46.5" y="68" width="7" height="5" rx=".8" fill="#8a5a2b"/></g>`,
    "Lebanon": (p) => `<defs>${lg(p + "s", "#f2a28f", "#fbe3c6")}</defs><rect width="100" height="100" fill="url(#${p}s)"/><circle cx="74" cy="30" r="8" fill="#fff1d0"/>
      <path d="M0 62L18 40L30 52L46 28L62 50L76 36L100 58V100H0Z" fill="#8a7fb3"/><path d="M46 28L41 35L44 34L47 36L50 33L52 35ZM18 40L15 44L18 43L21 45ZM76 36L72 41L75 40L78 42L80 40Z" fill="#fff"/>
      <rect y="66" width="100" height="34" fill="#2e7fb8"/><path d="M0 70H100" stroke="#8fc6e8" stroke-width=".8" opacity=".7"/>
      <path d="M8 100Q50 70 92 100Z" fill="#2d5e36"/><rect x="47.5" y="70" width="5" height="16" fill="#4a2e1a"/>
      <g fill="#1f6b3a"><path d="M50 30L41 39H59Z"/><path d="M50 36L36 49H64Z"/><path d="M50 45L30 60H70Z"/><path d="M50 55L26 72H74Z"/></g>`,
    "History": (p) => `<defs>${lg(p + "s", "#f6a44c", "#fde2a4")}</defs><rect width="100" height="100" fill="url(#${p}s)"/><circle cx="54" cy="46" r="17" fill="#fff1c1" opacity=".9"/>
      <path d="M26 80L52 44L78 80Z" fill="#c98a3e"/><path d="M52 44L78 80H62Z" fill="#a8702f"/><path d="M4 82L20 60L36 82Z" fill="#d39a50"/><path d="M20 60L36 82H27Z" fill="#b07a38"/>
      <path d="M0 80Q30 74 60 80T100 78V100H0Z" fill="#e2b46a"/><path d="M0 90Q40 84 100 92V100H0Z" fill="#d4a55a"/>
      <path d="M18 24l3 2 3-2M30 18l2.5 1.6 2.5-1.6M78 20l3 2 3-2" fill="none" stroke="#5a3a17" stroke-width=".9" stroke-linecap="round"/>`,
    "Music": (p) => `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <rect width="100" height="100" fill="#1b0b2e"/><path d="M42 0H58L82 92H18Z" fill="url(#${p}b)"/><ellipse cx="50" cy="90" rx="34" ry="6" fill="#3a1f55"/>
      <path d="M50 90V50" stroke="#c8c8d8" stroke-width="1.5"/><ellipse cx="50" cy="90" rx="8" ry="1.6" fill="#8d8da0"/><rect x="46" y="36" width="8" height="13" rx="4" fill="#e8e8f0"/><path d="M46.5 40H53.5M46.5 43H53.5M46.5 46H53.5" stroke="#9a9ab0" stroke-width=".5"/>
      ${note(26, 54, 0)}${note(70, 48, -1, "#ff7ab8")}${note(34, 32, -2, "#8fd3ff")}${note(66, 26, -1.5)}`,
    "Movies": (p) => `<defs>${lg(p + "s", "#fff7e0", "#ffd98a")}<linearGradient id="${p}b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <rect width="100" height="100" fill="#12070a"/><rect x="16" y="12" width="68" height="34" rx="1" fill="url(#${p}s)"/><path d="M50 100L16 46H84Z" fill="url(#${p}b)"/>
      <path d="M0 0H14Q8 40 15 100H0Z" fill="#8e1622"/><path d="M100 0H86Q92 40 85 100H100Z" fill="#8e1622"/><path d="M4 0Q2 50 6 100M96 0Q98 50 94 100" stroke="#6a0f19" stroke-width="1.4" fill="none"/>
      <g fill="#2a0f14"><path d="M8 74h84v12H8z"/>${[14, 26, 38, 50, 62, 74, 86].map((x) => `<rect x="${x - 5}" y="68" width="10" height="10" rx="3"/>`).join("")}</g>
      <g fill="#1a080c"><path d="M0 90h100v10H0z"/>${[8, 20, 32, 44, 56, 68, 80, 92].map((x) => `<rect x="${x - 5.5}" y="82" width="11" height="11" rx="3.5"/>`).join("")}</g>
      <g fill="#0b0306"><circle cx="38" cy="66" r="3.6"/><circle cx="62" cy="65" r="3.8"/><circle cx="26" cy="80" r="4"/><circle cx="74" cy="79" r="4.2"/></g>`,
    "Sports": (p) => `<rect width="100" height="100" fill="#0a1a3a"/>${stars(10, 7, 28)}
      <g stroke="#7a8bb5" stroke-width="1"><path d="M12 40V8M88 40V8"/></g><g fill="#fffbe0"><rect x="6" y="5" width="12" height="5" rx="1"/><rect x="82" y="5" width="12" height="5" rx="1"/></g>
      <circle cx="12" cy="8" r="9" fill="#fffbe0" opacity=".15"/><circle cx="88" cy="8" r="9" fill="#fffbe0" opacity=".15"/>
      <rect y="38" width="100" height="16" fill="#233a6b"/>${(() => { const r = rand(3); return Array.from({ length: 40 }, () => `<circle cx="${(r() * 100).toFixed(1)}" cy="${(40 + r() * 12).toFixed(1)}" r=".9" fill="${["#ff4d82", "#31c9f7", "#ffd98a", "#fff"][Math.floor(r() * 4)]}" opacity=".7"/>`).join(""); })()}
      <path d="M0 100L18 54H82L100 100Z" fill="#2f8f4e"/><path d="M13.5 66H86.5L91 78H9Z" fill="#3a9c58"/><path d="M5 88H95L97 94H3Z" fill="#3a9c58"/>
      <g fill="none" stroke="#fff" stroke-width=".7" opacity=".75"><path d="M18 54H82L100 100H0Z"/><path d="M9.2 74H90.8"/><ellipse cx="50" cy="74" rx="10" ry="3"/></g>
      <g class="bob"><circle cx="64" cy="86" r="3.2" fill="#fff"/><path d="M64 84.6L65.3 85.6 64.8 87.1H63.2L62.7 85.6Z" fill="#15172a"/></g>`,
    "Food & Drink": (p) => `<defs><pattern id="${p}c" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#c7322f"/><rect width="6" height="6" fill="#fff" opacity=".85"/><rect x="6" y="6" width="6" height="6" fill="#fff" opacity=".85"/><rect x="6" width="6" height="6" fill="#e9a3a1" opacity=".5"/></pattern></defs>
      <rect width="100" height="100" fill="url(#${p}c)"/><ellipse cx="50" cy="74" rx="36" ry="8" fill="#000" opacity=".25"/>
      <path d="M20 56H80A30 24 0 0 1 20 56Z" fill="#f5f0e6"/><ellipse cx="50" cy="56" rx="30" ry="5.5" fill="#fff8ec"/><ellipse cx="50" cy="56" rx="26.5" ry="4" fill="#e9a23b"/>
      <path d="M32 56q3-2 6 0t6 0 6 0 6 0 6 0" fill="none" stroke="#f7d36b" stroke-width="1.2"/><circle cx="58" cy="55" r="2.4" fill="#4f8a3a"/><circle cx="40" cy="57" r="2" fill="#d1452f"/>
      <path d="M58 24L82 54M64 22L84 50" stroke="#6b3f1d" stroke-width="2" stroke-linecap="round"/>
      <g fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"><path class="rise" d="M38 46c-3-4 3-6 0-10"/><path class="rise" style="animation-delay:-1s" d="M48 44c-3-4 3-6 0-10"/><path class="rise" style="animation-delay:-2s" d="M58 46c-3-4 3-6 0-10"/></g>`,
    "TV Series": (p) => `<defs><radialGradient id="${p}g" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="#5aa9ff" stop-opacity=".45"/><stop offset="1" stop-color="#5aa9ff" stop-opacity="0"/></radialGradient>${lg(p + "s", "#bff0ff", "#4a7dd6")}
      <pattern id="${p}l" width="4" height="2" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".18"/></pattern></defs>
      <rect width="100" height="100" fill="#0c0f22"/><rect width="100" height="100" fill="url(#${p}g)"/>
      <rect x="28" y="22" width="44" height="32" rx="3" fill="#2a2230"/><rect x="31" y="25" width="38" height="26" rx="2" fill="url(#${p}s)"/><rect class="tw" x="31" y="25" width="38" height="26" rx="2" fill="url(#${p}l)"/>
      <path d="M36 54l-2 5M64 54l2 5" stroke="#2a2230" stroke-width="1.4"/><path d="M42 22L36 12M58 22l6-10" stroke="#5a5070" stroke-width=".8"/>
      <path d="M12 60V40M8 40h8l-2-6h-4z" fill="#ffd98a" stroke="#6a5a3a" stroke-width=".8"/><circle cx="12" cy="38" r="9" fill="#ffd98a" opacity=".12"/>
      <path d="M6 100V80Q6 72 14 72H86Q94 72 94 80V100Z" fill="#1d1a38"/><path d="M2 100V84Q2 80 7 80H12V100ZM98 100V84Q98 80 93 80H88V100Z" fill="#252147"/>
      <g fill="#0f0e1e"><circle cx="38" cy="70" r="5.5"/><path d="M30 80q8-8 16 0z"/><circle cx="61" cy="69" r="6"/><path d="M52 80q9-9 18 0z"/></g>`,
    "Friends": (p) => `<rect width="100" height="100" fill="#4a2c1c"/><rect x="14" y="10" width="72" height="44" rx="2" fill="#1b2a52"/><path d="M50 10V54M14 32H86" stroke="#6b4228" stroke-width="2"/>
      <g transform="translate(14 12) scale(.72 .4)">${stars(8, 11, 50)}</g>
      <path d="M0 8Q25 20 50 8T100 8" fill="none" stroke="#3a2416" stroke-width=".6"/>${[6, 18, 30, 42, 58, 70, 82, 94].map((x, i) => `<circle class="tw" style="animation-delay:${-i * .35}s" cx="${x}" cy="${(8 + 6 * Math.sin(x / 100 * Math.PI * 2 * -1 + Math.PI)).toFixed(1)}" r="1.6" fill="#ffd98a"/>`).join("")}
      <rect y="74" width="100" height="26" fill="#7a4a2a"/><rect y="74" width="100" height="2" fill="#94603a"/>
      <g><path d="M26 54h18v16a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4z" fill="#f4efe6"/><path d="M44 58a5 5 0 0 1 0 10" fill="none" stroke="#f4efe6" stroke-width="2"/></g>
      <g><path d="M56 54h18v16a4 4 0 0 1-4 4H60a4 4 0 0 1-4-4z" fill="#e9b949"/><path d="M56 58a5 5 0 0 0 0 10" fill="none" stroke="#e9b949" stroke-width="2"/></g>
      <g class="rise" style="animation-duration:4s">${heart(50, 42, 6, "#ff7ab8")}</g>`,
    "Celebrities": (p) => `<defs><pattern id="${p}w" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#1d1838"/><polygon points="${starPts(7, 7, 2.6, 1.1)}" fill="#3a3270"/></pattern></defs>
      <rect width="100" height="100" fill="url(#${p}w)"/><path d="M0 52H100V100H0Z" fill="#0d0a1c"/><path d="M40 52H60L82 100H18Z" fill="#b3122b"/><path d="M40 52H60L62 56H38Z" fill="#d42a42"/>
      <g fill="#ffd98a">${[[26, 60], [18, 74], [8, 92], [74, 60], [82, 74], [92, 92]].map(([x, y]) => `<rect x="${x - .9}" y="${y - 8}" width="1.8" height="9"/><circle cx="${x}" cy="${y - 8.5}" r="1.4"/>`).join("")}</g>
      <path d="M26 54q-4 8-8 12M18 66q-5 10-10 18M74 54q4 8 8 12M82 66q5 10 10 18" fill="none" stroke="#c0142f" stroke-width="1.3"/>
      ${[[14, 30, 0], [34, 22, -.7], [70, 26, -1.4], [88, 38, -.3], [56, 18, -1.8]].map(([x, y, d]) => `<polygon class="tw" style="animation-delay:${d}s;animation-duration:1.4s" points="${starPts(x, y, 7, 1.4, 4)}" fill="#fff"/>`).join("")}`,
    "Internet & Memes": (p) => `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6aa8"/><stop offset="1" stop-color="#7c4dff"/></linearGradient></defs>
      <rect width="100" height="100" fill="url(#${p}s)"/><rect x="33" y="12" width="34" height="68" rx="6" fill="#15172a"/><rect x="36" y="17" width="28" height="57" rx="2.5" fill="#f4f6ff"/>
      <rect x="38.5" y="22" width="16" height="6" rx="3" fill="#d6dbf0"/><rect x="45" y="31" width="17" height="6" rx="3" fill="#31c9f7"/><rect x="38.5" y="40" width="20" height="13" rx="3" fill="#ffd98a"/><circle cx="48.5" cy="46.5" r="3.4" fill="#15172a"/><path d="M46 47q2.5 2.4 5 0" stroke="#ffd98a" stroke-width=".8" fill="none"/><rect x="45" y="56" width="17" height="6" rx="3" fill="#31c9f7"/>
      <g class="rise">${heart(20, 60, 5, "#ff2d6f")}</g><g class="rise" style="animation-delay:-1s">${heart(80, 66, 4, "#fff")}</g><g class="rise" style="animation-delay:-2s">${heart(76, 40, 5.5, "#ff2d6f")}</g><g class="rise" style="animation-delay:-1.6s">${heart(22, 34, 3.5, "#fff")}</g>`,
    "Tech & Business": (p) => `<defs>${lg(p + "s", "#071a33", "#0f3a5f")}<pattern id="${p}w" width="5" height="6" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="2" height="2.5" fill="#ffd98a" opacity=".6"/></pattern></defs>
      <rect width="100" height="100" fill="url(#${p}s)"/>${stars(8, 5, 30)}
      ${[[2, 56, 14], [16, 40, 12], [28, 50, 10], [38, 30, 14], [52, 46, 10], [62, 36, 13], [75, 52, 10], [85, 42, 15]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${100 - y}" fill="#0a223f"/><rect x="${x}" y="${y + 2}" width="${w}" height="${98 - y}" fill="url(#${p}w)"/>`).join("")}
      <rect y="88" width="100" height="12" fill="#06142a"/>
      <path d="M6 80L26 66L38 70L56 50L70 56L88 28" fill="none" stroke="#3ddc84" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M80 28H89V37" fill="none" stroke="#3ddc84" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    "Science": (p) => `<rect width="100" height="100" fill="#0b1a3a"/><g stroke="#31c9f7" stroke-width=".6" opacity=".35" fill="none"><path d="M10 20L24 14L34 24L24 34ZM70 12L84 18L80 32"/></g><g fill="#31c9f7" opacity=".5"><circle cx="10" cy="20" r="2"/><circle cx="24" cy="14" r="2"/><circle cx="34" cy="24" r="2"/><circle cx="24" cy="34" r="2"/><circle cx="70" cy="12" r="2"/><circle cx="84" cy="18" r="2"/><circle cx="80" cy="32" r="2"/></g>
      <path d="M36 58H64L74 80Q76 86 70 86H30Q24 86 26 80Z" fill="#3ddc84" opacity=".9"/><path d="M43 20H57V40L74 80Q76 86 70 86H30Q24 86 26 80L43 40Z" fill="#fff" fill-opacity=".1" stroke="#d8e6ff" stroke-width="1.3"/><rect x="41" y="16" width="18" height="5" rx="1.5" fill="#a77a4a"/>
      ${[[44, 76, 0, 2], [54, 70, -1, 1.5], [60, 78, -2, 1.8], [48, 66, -.5, 1.2], [52, 56, -1.5, 1.4]].map(([x, y, d, r]) => `<circle class="rise" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="${r}" fill="#c9ffe0"/>`).join("")}`,
    "Nature": (p) => `<defs>${lg(p + "s", "#ffcf8a", "#9fd3c7")}</defs><rect width="100" height="100" fill="url(#${p}s)"/><circle cx="66" cy="34" r="10" fill="#fff4d6"/>
      <path d="M0 60L20 38L34 50L52 30L70 48L86 36L100 46V100H0Z" fill="#6d9fa8"/><path d="M0 72Q30 60 60 70T100 66V100H0Z" fill="#4c7a5a"/>
      ${[[8, 82, 22, "#2c5a3a"], [18, 86, 28, "#23492f"], [82, 84, 26, "#23492f"], [92, 80, 20, "#2c5a3a"], [70, 88, 18, "#2c5a3a"]].map(([x, y, h, c]) => pine(x as number, y as number, h as number, c as string)).join("")}
      <path d="M40 100C44 90 56 88 52 78S62 70 60 66" fill="none" stroke="#9fd8f0" stroke-width="4" stroke-linecap="round"/><path d="M22 20l3 2 3-2M30 16l2 1.4 2-1.4" fill="none" stroke="#3a4a5a" stroke-width=".8" stroke-linecap="round"/>`,
    "Art & Books": (p) => `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <rect width="100" height="100" fill="#2b2340"/><rect y="78" width="100" height="22" fill="#3a2e24"/><path d="M0 78H100" stroke="#5a4636" stroke-width="1"/>
      ${[[8, 26, 22, 30], [39, 18, 22, 40], [70, 28, 22, 26]].map(([x, y, w, h], i) => `<path d="M${x + w / 2 - 3} 0H${x + w / 2 + 3}L${x + w + 4} ${y + h + 8}H${x - 4}Z" fill="url(#${p}b)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c9a24a"/><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="${["#2f5d8a", "#f2e3c2", "#7a2a3a"][i]}"/>`).join("")}
      <circle cx="19" cy="38" r="4" fill="#ffd98a"/><path d="M10 54l6-8 5 5 4-4 6 7Z" fill="#4c8a5a"/><path d="M43 50q7-14 14-4t-4 14" fill="#e94b3c"/><circle cx="54" cy="30" r="5" fill="#31c9f7"/><rect x="74" y="34" width="8" height="8" fill="#ffd98a" transform="rotate(20 78 38)"/><circle cx="84" cy="46" r="3.5" fill="#fff4dc"/>
      <rect x="32" y="84" width="36" height="4" rx="1" fill="#6b4a32"/><path d="M36 88v6M64 88v6" stroke="#6b4a32" stroke-width="2"/>`,
    "Mythology & Folklore": (p) => `<rect width="100" height="100" fill="#140f33"/>${stars(18, 21, 60)}<circle cx="80" cy="18" r="7" fill="#efe8ff"/><circle cx="83" cy="16" r="6" fill="#140f33"/>
      <g fill="#c9c3e8"><ellipse cx="50" cy="84" rx="40" ry="9"/><ellipse cx="28" cy="80" rx="16" ry="8"/><ellipse cx="72" cy="80" rx="18" ry="8"/></g>
      <g fill="#fff4dc"><path d="M28 46L50 34L72 46Z"/><rect x="28" y="46" width="44" height="3"/>${[31, 39, 47, 55, 63].map((x) => `<rect x="${x}" y="50" width="4.5" height="22"/>`).join("")}<rect x="26" y="72" width="48" height="3"/><rect x="24" y="75" width="52" height="3"/></g>
      <path class="tw" style="animation-duration:1.6s" d="M18 10L10 30H17L12 46L28 22H20L26 10Z" fill="#ffd94a"/>`,
    "Know the Host": (p) => `<defs><radialGradient id="${p}g" cx=".5" cy=".85" r=".5"><stop offset="0" stop-color="#fff5d0" stop-opacity=".55"/><stop offset="1" stop-color="#fff5d0" stop-opacity="0"/></radialGradient>
      <linearGradient id="${p}c" x1="0" y1="0" x2="1" y2="0">${Array.from({ length: 10 }, (_, i) => `<stop offset="${i / 9}" stop-color="${i % 2 ? "#5a2a7a" : "#43205e"}"/>`).join("")}</linearGradient></defs>
      <rect width="100" height="100" fill="url(#${p}c)"/><path d="M40 0H60L84 92H16Z" fill="#fff5d0" opacity=".1"/><rect y="78" width="100" height="22" fill="#26123a"/><ellipse cx="50" cy="86" rx="32" ry="7" fill="url(#${p}g)"/>
      <path d="M34 84V62Q34 52 44 52H56Q66 52 66 62V84Z" fill="#c33b5a"/><path d="M30 84V70Q30 66 34 66H38V84ZM70 84V70Q70 66 66 66H62V84Z" fill="#a52d4a"/><rect x="34" y="72" width="32" height="8" rx="2" fill="#d9516f"/>
      <rect x="76" y="68" width="10" height="2" fill="#6b4a32"/><path d="M81 70v16" stroke="#6b4a32" stroke-width="1.5"/><rect x="78" y="62" width="5" height="6" rx="1" fill="#fff4dc"/><path d="M83 63.5a2 2 0 0 1 0 3" fill="none" stroke="#fff4dc"/>
      <text x="50" y="40" text-anchor="middle" style="font-family:var(--font-display)" font-size="22" fill="#ffd98a" class="tw" style="animation-duration:3s">?</text>`,
    "Sexy Time": (p) => `<defs><filter id="${p}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
      <linearGradient id="${p}c" x1="0" y1="0" x2="1" y2="0">${Array.from({ length: 12 }, (_, i) => `<stop offset="${i / 11}" stop-color="${i % 2 ? "#7a0f2a" : "#5a0a1e"}"/>`).join("")}</linearGradient></defs>
      <rect width="100" height="100" fill="url(#${p}c)"/><path d="M0 0H100V8Q50 16 0 8Z" fill="#3a0612"/>
      <g class="tw" style="animation-duration:2.6s"><path d="M50 52C36 42 30 32 38 26c5-3.5 10-1 12 3 2-4 7-6.5 12-3 8 6 2 16-12 26z" fill="none" stroke="#ff4d82" stroke-width="3" filter="url(#${p}f)"/><path d="M50 52C36 42 30 32 38 26c5-3.5 10-1 12 3 2-4 7-6.5 12-3 8 6 2 16-12 26z" fill="none" stroke="#ffc2d6" stroke-width="1.2"/></g>
      <g transform="rotate(-12 40 80)"><path d="M34 60h10l-1 10q-1 5-4 5t-4-5z" fill="#ffd98a" fill-opacity=".85" stroke="#fff4dc" stroke-width=".6"/><path d="M39 75v12M35 87h8" stroke="#fff4dc" stroke-width=".9"/></g>
      <g transform="rotate(12 60 80)"><path d="M56 60h10l-1 10q-1 5-4 5t-4-5z" fill="#ffd98a" fill-opacity=".85" stroke="#fff4dc" stroke-width=".6"/><path d="M61 75v12M57 87h8" stroke="#fff4dc" stroke-width=".9"/></g>
      <polygon class="tw" style="animation-duration:1.3s" points="${starPts(50, 58, 4.5, 1, 4)}" fill="#fff"/>`,
    "Rave Culture": (p) => `<rect width="100" height="100" fill="#07030f"/>
      <g class="sw" style="transform-origin:50px 24px">${[["#3ddc84", -60], ["#ff4d82", -30], ["#31c9f7", 0], ["#3ddc84", 30], ["#ff4d82", 60]].map(([c, a]) => `<path d="M50 24L${(50 + 120 * Math.sin(+a * Math.PI / 180)).toFixed(1)} ${(24 + 120 * Math.cos(+a * Math.PI / 180)).toFixed(1)}" stroke="${c}" stroke-width="1.1" opacity=".85"/>`).join("")}</g>
      <circle cx="50" cy="24" r="7" fill="#c8cad8"/><g stroke="#7a7d92" stroke-width=".4"><path d="M43 24H57M44 20.5H56M44 27.5H56M50 17V31M46.5 17.8V30.2M53.5 17.8V30.2"/></g><circle class="tw" cx="47" cy="21" r="1.2" fill="#fff"/><path d="M50 0V17" stroke="#7a7d92" stroke-width=".6"/>
      <path d="M0 100V84q4-4 6 0l2-10 1 8q3-5 6-1 2-3 4 0l2-12 1 11q4-4 7 0 2-4 5-1l1-9 2 8q4-5 7-1 3-4 6 0l2-13 1 12q4-4 7 0 2-3 5 0l2-9 1 8q3-4 6-1l3-10 1 10q3-3 6 1V100Z" fill="#000"/>`,
    "Disney & Pixar": (p) => `<defs>${lg(p + "s", "#1b1450", "#4b2a7a")}</defs><rect width="100" height="100" fill="url(#${p}s)"/>${stars(16, 33, 50)}
      <path class="tw" style="animation-duration:3s" d="M86 12L62 26" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>
      <g fill="#f3e3ff" opacity=".95"><rect x="36" y="44" width="28" height="22"/><rect x="30" y="38" width="8" height="28"/><rect x="62" y="38" width="8" height="28"/><rect x="45" y="32" width="10" height="20"/><path d="M29 38L34 26L39 38ZM61 38L66 26L71 38ZM44 32L50 18L56 32Z"/></g><path d="M47 66V58a3 3 0 0 1 6 0V66" fill="#4b2a7a"/>
      <path d="M8 92Q30 80 50 86Q70 80 92 92V98Q70 88 50 94Q30 88 8 98Z" fill="#fff6df"/><path d="M50 86V94" stroke="#d9c9a8" stroke-width=".8"/><path d="M14 92Q30 85 46 88M54 88Q70 85 86 92" stroke="#d9c9a8" stroke-width=".5" fill="none"/>
      ${[[24, 66, 0], [78, 60, -.8], [40, 76, -1.6], [64, 74, -.4]].map(([x, y, d]) => `<polygon class="tw" style="animation-delay:${d}s" points="${starPts(x, y, 3, .8, 4)}" fill="#ffd98a"/>`).join("")}`,
    "Geek & Gamer": (p) => `<rect width="100" height="100" fill="#1d1b4b"/>${(() => { const r = rand(17); return Array.from({ length: 14 }, () => `<rect class="tw" style="animation-delay:${(-r() * 2).toFixed(2)}s" x="${Math.floor(r() * 25) * 4}" y="${Math.floor(r() * 10) * 4}" width="2" height="2" fill="#fff"/>`).join(""); })()}
      <g fill="#ff9f43">${[[72, 14, 12, 4], [68, 18, 20, 12], [72, 30, 12, 4]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join("")}</g>
      <path d="M0 76V64H8V56H16V48H24V56H32V64H40V52H48V44H56V52H64V60H72V52H80V60H88V68H100V76Z" fill="#5a4aa8"/><path d="M24 48V52H20V56H28V52H24ZM48 44V48H44V52H52V48H48Z" fill="#fff"/>
      <rect y="76" width="100" height="24" fill="#8a5a2b"/><rect y="76" width="100" height="5" fill="#3ddc84"/>${[0, 16, 32, 48, 64, 80].map((x) => `<rect x="${x}" y="88" width="8" height="4" fill="#6e4520"/><rect x="${x + 8}" y="94" width="8" height="4" fill="#6e4520"/>`).join("")}
      <g class="bob"><rect x="44" y="58" width="12" height="16" fill="#f5c518"/><rect x="42" y="62" width="16" height="8" fill="#f5c518"/><rect x="48" y="61" width="4" height="10" fill="#c99a0a"/></g>
      <g fill="#ff4d82">${[4, 13, 22].map((x) => `<rect x="${x}" y="17" width="3" height="3"/><rect x="${x + 4}" y="17" width="3" height="3"/><rect x="${x}" y="20" width="7" height="3"/><rect x="${x + 2}" y="23" width="3" height="2"/>`).join("")}</g>`,
    "90s Kids": (p) => `<rect width="100" height="100" fill="#fde68a"/>
      <g fill="none" stroke-width="2.4" stroke-linecap="round"><path d="M6 14q5-6 10 0t10 0 10 0" stroke="#ff4d82"/><path d="M62 84q5-6 10 0t10 0 10 0" stroke="#7c4dff"/><path d="M70 10l6 6 6-6 6 6" stroke="#2dd4bf"/></g>
      <path d="M10 76L18 62L26 76Z" fill="#31c9f7"/><path d="M84 30L94 36L86 44Z" fill="#ff4d82"/><circle cx="14" cy="38" r="5" fill="none" stroke="#15172a" stroke-width="1.6"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${60 + (i % 4) * 4}" cy="${28 + Math.floor(i / 4) * 4}" r=".9" fill="#15172a"/>`).join("")}
      <g class="bob"><rect x="24" y="46" width="52" height="28" rx="3" fill="#2d2a4a"/><path d="M34 46V38H66V46" fill="none" stroke="#2d2a4a" stroke-width="2.4"/><circle cx="35" cy="60" r="8" fill="#15172a"/><circle cx="35" cy="60" r="4" fill="#ff4d82"/><circle cx="65" cy="60" r="8" fill="#15172a"/><circle cx="65" cy="60" r="4" fill="#31c9f7"/>
      <rect x="44" y="52" width="12" height="8" rx="1" fill="#fde68a"/><circle cx="47.5" cy="56" r="1.6" fill="#2d2a4a"/><circle cx="52.5" cy="56" r="1.6" fill="#2d2a4a"/><rect x="44" y="64" width="12" height="3" rx="1" fill="#7c4dff"/></g>`,
    "Acronyms": (p) => `<rect width="100" height="100" fill="#0f5a3c"/><rect x="4" y="4" width="92" height="92" fill="none" stroke="#0b4a31" stroke-width="2"/>
      ${[["A", 10, 20, -12], ["S", 74, 18, 10], ["L", 16, 74, 8], ["O", 78, 76, -8], ["P", 44, 82, 4], ["U", 84, 44, -14], ["K", 8, 44, 6]].map(([l, x, y, r]) => [l, +x, +y, r] as const).map(([l, x, y, r]) => `<g transform="rotate(${r} ${x + 6} ${y + 6})"><rect x="${x}" y="${y}" width="12" height="12" rx="1.5" fill="#efe2c2"/><text x="${x + 6}" y="${y + 9.6}" text-anchor="middle" style="font-family:var(--font-display)" font-size="9" fill="#2a2416">${l}</text></g>`).join("")}
      ${["Q", "M", "B"].map((l, i) => `<g class="bob" style="animation-delay:${-i * .4}s"><rect x="${23 + i * 19}" y="36" width="16" height="18" rx="2" fill="#fff6df"/><rect x="${23 + i * 19}" y="51" width="16" height="3" rx="1" fill="#d9c9a8"/><text x="${31 + i * 19}" y="49" text-anchor="middle" style="font-family:var(--font-display)" font-size="13" fill="#15172a">${l}</text></g>`).join("")}<g fill="#f5c518"><circle cx="40.5" cy="57" r="1.3"/><circle cx="59.5" cy="57" r="1.3"/><circle cx="78.5" cy="57" r="1.3"/></g>`,
    "Quotes": (p) => `<defs><linearGradient id="${p}c" x1="0" y1="0" x2="1" y2="0">${Array.from({ length: 10 }, (_, i) => `<stop offset="${i / 9}" stop-color="${i % 2 ? "#1c2a5a" : "#14204a"}"/>`).join("")}</linearGradient></defs>
      <rect width="100" height="100" fill="url(#${p}c)"/><path d="M42 0H58L80 100H20Z" fill="#fff5d0" opacity=".1"/><rect y="84" width="100" height="16" fill="#0c1430"/><ellipse cx="50" cy="88" rx="22" ry="4" fill="#fff5d0" opacity=".25"/>
      <path d="M50 88V64" stroke="#c8c8d8" stroke-width="1.3"/><rect x="47" y="56" width="6" height="10" rx="3" fill="#e8e8f0"/>
      <path d="M18 14H82Q88 14 88 20V42Q88 48 82 48H58L50 56L46 48H18Q12 48 12 42V20Q12 14 18 14Z" fill="#fff6df"/>
      <text x="50" y="46" text-anchor="middle" style="font-family:var(--font-display)" font-size="40" fill="#15172a">“ ”</text>`,
    "General Knowledge": (p) => `<defs><radialGradient id="${p}g" cx=".5" cy=".4" r=".4"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>
      <rect width="100" height="100" fill="#2a1a10"/>${[30, 58, 86].map((y, row) => { const r = rand(40 + row); let x = 4, s = ""; while (x < 94) { const w = 3 + Math.floor(r() * 4), h = 14 + Math.floor(r() * 9); if (x + w > 96) break; s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${["#c7322f", "#2f5d8a", "#3a9c58", "#e9b949", "#7c4dff", "#d9c9a8", "#ff9f43"][Math.floor(r() * 7)]}"/>`; x += w + .6; } return s + `<rect x="0" y="${y}" width="100" height="3" fill="#5a3a20"/>`; }).join("")}
      <rect width="100" height="100" fill="url(#${p}g)"/><path d="M50 0V22" stroke="#b9a37a" stroke-width=".8"/><path class="tw" style="animation-duration:3s" d="M50 22a9 9 0 0 1 5 16.5v3H45v-3A9 9 0 0 1 50 22Z" fill="#fff1b0"/><rect x="45.5" y="41.5" width="9" height="4" rx="1" fill="#8d8da0"/>
      <path d="M70 100L84 30M80 100L94 30M71.6 92H81.6M73.6 82H83.6M75.6 72H85.6M77.6 62H87.6M79.6 52H89.6M81.6 42H91.6" stroke="#8a5a2b" stroke-width="1.6" fill="none"/>`,
  };
/* each poster's band under its scene: its colour, and the title's */
export const FOOT: Record<string, [string, string]> = {
    "Geography": ["#0f3550", "#ffd98a"], "Lebanon": ["#7a1a1f", "#fff4dc"], "History": ["#3a2410", "#ffcf7a"], "Music": ["#2a1240", "#ff9fd0"], "Movies": ["#3a0a10", "#ffd98a"],
    "Sports": ["#0d2a17", "#8ef0b0"], "Food & Drink": ["#4a120f", "#fff4dc"], "TV Series": ["#141a3a", "#9fe3ff"], "Friends": ["#3a2316", "#ffd98a"], "Celebrities": ["#2a0a14", "#ffd98a"],
    "Internet & Memes": ["#2a1450", "#ffc2e0"], "Tech & Business": ["#06142a", "#3ddc84"], "Science": ["#0a1838", "#8ef0b0"], "Nature": ["#1e3a26", "#ffe0a0"], "Art & Books": ["#231b33", "#ffd98a"],
    "Mythology & Folklore": ["#100c28", "#ffe680"], "Know the Host": ["#26123a", "#ff9fc0"], "Sexy Time": ["#2a0410", "#ff8fb4"], "Rave Culture": ["#05020b", "#5cf0a8"], "Disney & Pixar": ["#1b1450", "#ffd98a"],
    "Geek & Gamer": ["#141236", "#f5c518"], "90s Kids": ["#2d2a4a", "#fde68a"], "Acronyms": ["#0b3a27", "#fff6df"], "Quotes": ["#0c1430", "#fff6df"], "General Knowledge": ["#24160c", "#ffe9a0"],
  };
