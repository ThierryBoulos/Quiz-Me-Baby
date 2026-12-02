/* ==========================================================================
   Quiz Me Baby — the shared engine (v4, step 1)
   ==========================================================================
   The rules of the game, with no screen in them: no DOM, no sounds, no
   storage. The app (party/, the Next.js app) imports it, and the tests run
   it under Node. Everything here is a pure function of its arguments, so
   both see exactly the same game. (The old one-screen app, classic.html,
   loaded it too; it was retired on 3 Nov and deleted on 21 Nov.)

   This file grew step by step as logic moved out of the old app:
     1a  answer checking, mini-game points and schedule, best-of legs
     1b  dealing — the decks and the game built from a bank
     1c  the game's moves — Flag and Cocktail or Dish so far
   ========================================================================== */
(function(root, factory){
  const QMB = factory();
  if(typeof module === 'object' && module.exports) module.exports = QMB;
  else root.QMB = QMB;
})(typeof self !== 'undefined' ? self : this, function(){
  'use strict';

  /* ---------------------------------------------------------------- answers
     Typed answers (Party, and anything without a host) are checked here.
     Kept deliberately simple:
       - tidy both sides: lower-case, no accents, no punctuation, "&" = "and",
         no leading "the"/"a"/"an"
       - several accepted answers per question; an answer's own bracketed
         note is optional ("Everest (8,849 m)" also accepts "Everest")
       - small typos pass: none in words of 4 letters or fewer, one up to 8,
         two beyond. "yelephant" is elephant; "elegant" is not. A letter doubled or not, or a
         double letter in the wrong place ("Keneddy" for Kennedy), is no slip at all.
       - but one country is never a typo of another: "Austria" is not Australia
       - "Mount", "Mt", "River" and "Lake" are optional: "Everest" = "Mount Everest"
       - numbers are compared as numbers: "1,000" = "1000" = "1000.0", "twelve" = "12"
     Closest To Wins guesses are read by parseNumber ("1.5 million", "2k").  */
  function tidy(s){
    return String(s == null ? '' : s)
      /* Arabic and Persian digits are digits ("٤" is 4: the owner's game of 21 Nov, a 4 typed on an Arabic keyboard) */
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6F0))
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/['’`]/g, '')
      /* blood types, however written: "O-", "O neg", "0 negative" all read "o negative"; "AB+", "AB pos" read "ab positive"
         (31 Oct: a team typed "O-" for "O negative" and was marked wrong) */
      .replace(/\b(ab|a|b|o|0)\s*(\+|plus|pos|positive)(?![a-z0-9])/g, (m, t) => (t === '0' ? 'o' : t) + ' positive')
      .replace(/\b(ab|a|b|o|0)\s*(-|−|–|minus|neg|negative)(?![a-z0-9])/g, (m, t) => (t === '0' ? 'o' : t) + ' negative')
      /* symbols read as their names, not dropped (5 Nov, content review 2.3: "÷" for Ed Sheeran's Divide was
         marked wrong); a currency sign next to a number stays out of the way ("$5" is still 5) */
      .replace(/÷/g, ' divide ').replace(/ω/g, ' ohm ').replace(/(?<=\S)\+/g, ' plus ')
      .replace(/(?<![0-9.,]\s*)([€£$])(?!\s*[0-9])/g, (m, c) => ({ '€': ' euro ', '£': ' pound ', '$': ' dollar ' })[c])
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/^(the|a|an) (?!(positive|negative)\b)/, '');   // "A negative" is a blood type, not "negative"
  }
  function asNumber(s){
    const t = String(s == null ? '' : s).replace(/[,\s]/g, '');
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
  }
  /* numbers written as words count as the number: "five" = "5", "twenty one" = "21",
     "one hundred and five" = "105", "three thousand" = "3000". Runs on tidied text, word
     by word, so "seven wonders" and "7 wonders" meet in the middle as "7 wonders". */
  const UNITS = { zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10,
    eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19 };
  const TENS = { twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 };
  const SCALES = { hundred:100, thousand:1000, million:1e6, billion:1e9 };
  /* ordinals and small Roman numerals count as the number too (5 Nov, content review 2.3): "The 6th Sense" and
     "The Sixth Sense" both read "6 sense"; "Elizabeth the Second" and "Elizabeth II" both read "elizabeth 2". (Not
     "i", "v", "x" or "xi" alone: a pronoun, a letter, a name.) */
  const ORD = { first:1, second:2, third:3, fourth:4, fifth:5, sixth:6, seventh:7, eighth:8, ninth:9, tenth:10, eleventh:11,
    twelfth:12, thirteenth:13, fourteenth:14, fifteenth:15, sixteenth:16, seventeenth:17, eighteenth:18, nineteenth:19, twentieth:20 };
  const ROMAN = { ii:2, iii:3, iv:4, vi:6, vii:7, viii:8, ix:9, xii:12, xiii:13, xiv:14, xv:15, xvi:16, xvii:17, xviii:18, xix:19, xx:20 };
  const ordOf = (w) => ORD[w] ?? ROMAN[w] ?? (/^\d+(st|nd|rd|th)$/.test(w) ? parseInt(w, 10) : null);
  function numWords(t){
    const words = t.split(' ').filter((w, i, a) => !(w === 'the' && i + 1 < a.length && ordOf(a[i + 1]) != null)).map((w) => { const o = ordOf(w); return o == null ? w : String(o); }), out = [];
    let total = 0, cur = 0, inNum = false;
    const flush = () => { if(inNum){ out.push(String(total + cur)); total = 0; cur = 0; inNum = false; } };
    for(let i = 0; i < words.length; i++){
      const w = words[i];
      if(w in UNITS){ cur += UNITS[w]; inNum = true; }
      else if(w in TENS){ cur += TENS[w]; inNum = true; }
      else if(w in SCALES && inNum){
        if(SCALES[w] === 100) cur *= 100; else { total += cur * SCALES[w]; cur = 0; }
      }
      /* "one hundred and five": the "and" belongs to the number when one follows */
      else if(w === 'and' && inNum && (words[i + 1] in UNITS || words[i + 1] in TENS)) continue;
      else { flush(); out.push(w); }
    }
    flush();
    return out.join(' ');
  }
  /* edits between two strings, a swapped neighbour pair counting as one */
  function distance(a, b){
    const n = a.length, m = b.length;
    if(!n) return m; if(!m) return n;
    const d = [];
    for(let i = 0; i <= n; i++){ d[i] = [i]; }
    for(let j = 0; j <= m; j++) d[0][j] = j;
    for(let i = 1; i <= n; i++){
      for(let j = 1; j <= m; j++){
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if(i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[n][m];
  }
  const allowance = (len) => len <= 4 ? 0 : len <= 8 ? 1 : 2;
  /* every way an answer may be written: itself, without its bracketed note,
     and each " / " alternative it lists */
  function variants(answer){
    const out = [];
    String(answer == null ? '' : answer).split(/\s+\/\s+/).forEach(a => {
      out.push(a);
      const bare = a.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
      if(bare && bare !== a) out.push(bare);
    });
    return out;
  }
  /* Countries (UN members, plus a few places asked as if they were), each with the other names
     people use for it. Typing one country exactly is never a typo of another: "Austria" is
     not Australia, "Zambia" is not Gambia, though each is an edit away. A country's other
     names only stop it being taken for a different one ("Rumania" is still a typo of Romania);
     they aren't accepted for it here, or "Iran" would pass for "What was Iran called before
     1935?" (Persia). accept.json says which other names count. */
  const COUNTRIES = ('Afghanistan;Albania;Algeria;Andorra;Angola;Antigua and Barbuda|Antigua;Argentina;Armenia;' +
    'Australia;Austria;Azerbaijan;Bahamas;Bahrain;Bangladesh;Barbados;Belarus|Byelorussia|Belorussia;Belgium;' +
    'Belize;Benin|Dahomey;Bhutan;Bolivia;Bosnia and Herzegovina|Bosnia|Bosnia-Herzegovina|BiH;Botswana;Brazil|Brasil;' +
    'Brunei|Brunei Darussalam;Bulgaria;Burkina Faso|Burkina|Upper Volta;Burundi;Cape Verde|Cabo Verde;' +
    'Cambodia|Kampuchea;Cameroon;Canada;Central African Republic|CAR;Chad;Chile;China|PRC|People’s Republic of China;' +
    'Colombia;Comoros;Republic of the Congo|Congo-Brazzaville|Republic of Congo|Congo Republic;Costa Rica;' +
    'Ivory Coast|Côte d’Ivoire;Croatia|Hrvatska;Cuba;Cyprus;Czechia|Czech Republic|Czech;' +
    'DR Congo|Democratic Republic of the Congo|Democratic Republic of Congo|DRC|Congo-Kinshasa|Zaire;Denmark;' +
    'Djibouti;Dominica;Dominican Republic;Ecuador;Egypt;El Salvador;Equatorial Guinea;Eritrea;Estonia;' +
    'Eswatini|Swaziland;Ethiopia;Fiji;Finland;France;Gabon;Gambia;Georgia;Germany|Deutschland;Ghana;Greece;' +
    'Grenada;Guatemala;Guinea;Guinea-Bissau;Guyana;Haiti;Honduras;Hungary;Iceland;India|Bharat;Indonesia;' +
    'Iran|Persia;Iraq;Ireland|Eire|Republic of Ireland;Israel;Italy|Italia;Jamaica;Japan|Nippon;Jordan;Kazakhstan;' +
    'Kenya;Kiribati;Kuwait;Kyrgyzstan|Kyrgyz Republic|Kirghizia;Laos|Lao PDR;Latvia;Lebanon;Lesotho;Liberia;' +
    'Libya;Liechtenstein;Lithuania;Luxembourg;Madagascar;Malawi;Malaysia;Maldives;Mali;Malta;Marshall Islands;' +
    'Mauritania;Mauritius;Mexico;Micronesia;Moldova;Monaco;Mongolia;Montenegro;Morocco;Mozambique;' +
    'Myanmar|Burma;Namibia;Nauru;Nepal;Netherlands|Holland;New Zealand|NZ|Aotearoa;Nicaragua;Niger;Nigeria;' +
    'North Korea|DPRK;North Macedonia|Macedonia;Norway;Oman;Pakistan;Palau;Panama;Papua New Guinea|PNG;Paraguay;' +
    'Peru;Philippines;Poland;Portugal;Qatar;Romania|Rumania;Russia|Russian Federation;Rwanda;' +
    'Saint Kitts and Nevis|St Kitts and Nevis|St Kitts|Saint Kitts;Saint Lucia|St Lucia;' +
    'Saint Vincent and the Grenadines|St Vincent and the Grenadines|St Vincent|Saint Vincent;Samoa;San Marino;' +
    'São Tomé and Príncipe|São Tomé;Saudi Arabia|Saudi|KSA;Senegal;Serbia;Seychelles;Sierra Leone;Singapore;' +
    'Slovakia|Slovak Republic;Slovenia;Solomon Islands;Somalia;South Africa|RSA;South Korea|Republic of Korea|ROK;' +
    'South Sudan;Spain|España;Sri Lanka|Ceylon;Sudan;Suriname|Surinam;Sweden;Switzerland;Syria;Tajikistan;' +
    'Tanzania;Thailand|Siam;Timor-Leste|East Timor;Togo;Tonga;Trinidad and Tobago|Trinidad;Tunisia;Turkey|Türkiye;' +
    'Turkmenistan;Tuvalu;Uganda;Ukraine;United Arab Emirates|UAE|Emirates;' +
    'United Kingdom|UK|Britain|Great Britain|GB;United States|USA|US|America|United States of America;Uruguay;' +
    'Uzbekistan;Vanuatu;Venezuela;Vietnam|Viet Nam;Yemen;Zambia;Zimbabwe;' +
    'Vatican City|Vatican|Holy See;Palestine;Taiwan;Kosovo;England;Scotland;Wales;Northern Ireland;Greenland;' +
    'Western Sahara;Soviet Union|USSR;Prussia;North America;South America').split(';').map(g => g.split('|'));
  const COUNTRY = new Map();
  COUNTRIES.forEach((g, i) => g.forEach(n => COUNTRY.set(tidy(n).replace(/ /g, ''), i)));
  const countryOf = (t) => COUNTRY.get(t.replace(/ /g, '')) ?? -1;
  /* "Mount", "Mt", "River" and "Lake" are optional at either end ("Everest" = "Mount Everest",
     "Amazon" = "Amazon River"), but only when a name of 4 letters or more is left: "Red" alone
     is not the Red River. */
  function bareGeo(t){
    const r = t.replace(/^(mount|mt|river|lake) /, '').replace(/ (mount|mt|river|lake|mountains|mountain range|range)$/, '');
    return r.replace(/ /g, '').length >= 4 ? r : t;
  }
  /* -> true when `typed` counts as `answer` (or any of `accept`) */
  /* A ranking ("Rank these from oldest to newest: A, B, C"), 23 Oct: every item named, in the right
     order, however it's written: "Gutenberg, Columbus, Mona Lisa", "1. printing press 2. Columbus
     3. Leonardo", "gutenberg > columbus > mona lisa", or no separators at all. `items` is the right
     order, each item with the names it goes by ([["Gutenberg's printing press", "Gutenberg",
     "printing press"], ...]); an item is where any of its names first appears after the one before,
     typos allowed (a word more or fewer for a stray "the"). */
  /* "Name any two of these" (5 Nov, the owner: the dress was blue and black, or white and gold; any two of the
     four colours count): at least `min` of `items` named, in any order, each by any of its names, typos allowed */
  function someOfMatch(typed, items, min){
    if(!items || !items.length) return false;
    const words = tidy(typed).split(' ').filter(w => w && w !== 'and' && w !== 'or');
    const got = items.filter(names => names.some(n => { const k = tidy(n).split(' ').length;
      for(let i = 0; i + k <= words.length; i++) if(matchOne(words.slice(i, i + k).join(' '), n)) return true; return false; }));
    return got.length >= (min || 2);
  }
  function rankMatch(typed, items){
    if(!items || !items.length) return false;
    const words = tidy(typed).split(' ').filter(Boolean);
    let from = 0;
    for(const names of items){
      let end = -1;
      for(let i = from; i < words.length && end < 0; i++){
        for(const n of names){
          const k = tidy(n).split(' ').filter(Boolean).length;
          for(const len of [k, k + 1, k - 1]){
            if(len < 1 || i + len > words.length) continue;
            if(matchOne(words.slice(i, i + len).join(' '), n)){ end = i + len; break; }
          }
          if(end >= 0) break;
        }
      }
      if(end < 0) return false;
      from = end;
    }
    return true;
  }
  function isMatch(typed, answer, accept){
    return variants(answer).concat(accept || []).some(w => (matchOne(typed, w) && !thirdCountry(typed, w)) || matchPair(typed, w));
  }
  /* Two countries asked for: naming a third is wrong, however close it's spelt ("Nigeria and Mali"
     is not "Niger and Mali"). Names are read longest first, so "Papua New Guinea" isn't Guinea. */
  function thirdCountry(typed, w){
    const halves = tidy(w).split(' and ');
    if(halves.length !== 2) return false;
    const want = halves.map(h => countryOf(h.replace(/^the /, '')));
    if(want.some(i => i < 0)) return false;
    const words = tidy(typed).split(' ').filter(x => x && x !== 'and' && x !== 'the');
    for(let i = 0; i < words.length; i++){
      for(let j = Math.min(words.length, i + 5); j > i; j--){
        const c = countryOf(words.slice(i, j).join(' '));
        if(c < 0) continue;
        if(!want.includes(c)) return true;
        i = j - 1; break;
      }
    }
    return false;
  }
  function matchOne(typed, w){
    const tn = asNumber(typed) ?? asNumber(numWords(tidy(typed)));
    const wn = asNumber(w) ?? asNumber(numWords(tidy(w)));
    if(tn != null && wn != null) return tn === wn;
    /* as written, with number words as digits (so a typo in "Sevn" still meets "Seven"),
       and without a leading "Mount" or trailing "River" */
    const ta = tidy(typed), tb = tidy(w);
    for(const [a, b] of [[ta, tb], [numWords(ta), numWords(tb)], [bareGeo(ta), bareGeo(tb)]]){
      if(!a || !b) continue;
      if(a === b || a.replace(/ /g, '') === b.replace(/ /g, '')) return true;
      const ca = countryOf(a), cb = countryOf(b);
      if(ca >= 0 && cb >= 0 && ca !== cb) continue;                  // one country typed for another
      /* a slip is in the letters, never the numbers: "2022 World Cup" isn't "2026 World Cup", "Apollo 12" isn't "Apollo 11" */
      const da = a.match(/\d+/g), db = b.match(/\d+/g);
      if(da && db && da.join(' ') !== db.join(' ')) continue;
      /* an answer with a number in it isn't met by letters alone: "Number of" isn't "Number 20" (5 Nov review, 2.3) */
      if(db && !da) continue;
      /* one letter doubled or not ("Fetta" for Feta, "Mozarella"): short words get no other slip. One
         only, and not in words of three letters ("to" isn't "too", "Bob" isn't "Boob") */
      const single = (x) => x.replace(/([a-z])\1+/g, '$1');
      if(Math.abs(a.length - b.length) === 1 && Math.min(a.length, b.length) >= 4 && single(a) === single(b)) return true;
      /* ...or a double letter in the wrong place, the same length ("Keneddy" for Kennedy: the owner, 15 Nov), in
         words of five letters or more */
      if(a.length === b.length && a.length >= 5 && single(a) === single(b)) return true;
      if(distance(a, b) <= allowance(b.length)) return true;
      /* ...and one doubled letter on top of a slip: the doubling is free, the slip counts ("Safran" for Saffron: the
         owner's game, 21 Nov), in words of five letters or more; one doubling only ("misisipi" stays wrong) */
      if(Math.min(a.length, b.length) >= 5 && Math.abs(a.length - b.length) <= 1 && (single(a) !== a || single(b) !== b) && distance(single(a), single(b)) <= allowance(b.length)) return true;
    }
    return false;
  }
  /* A pair ("USA and Canada"): both of its halves, in either order, with or without the "and"
     ("canada and usa", "Canada usa", "Canada, USA"), each half with its own slip allowed. Two
     countries count by any of their names ("US and Canada"). Never one half alone. */
  function matchPair(typed, w){
    const halves = tidy(w).split(' and ');
    if(halves.length !== 2 || !halves[0] || !halves[1]) return false;
    const words = tidy(typed).split(' ').filter(x => x && x !== 'and');
    const half = (t, h) => matchOne(t, h) || (countryOf(t.replace(/^the /, '')) >= 0 && countryOf(t.replace(/^the /, '')) === countryOf(h.replace(/^the /, '')));
    for(let k = 1; k < words.length; k++){
      const x = words.slice(0, k).join(' '), y = words.slice(k).join(' ');
      if((half(x, halves[0]) && half(y, halves[1])) || (half(x, halves[1]) && half(y, halves[0]))) return true;
    }
    return false;
  }

  /* Closest To Wins guesses, as people type them: "1.5 million", "8,849 m", "2k", "€25",
     "45%", "1 000 000", "twelve thousand". -> a number, or NaN for anything else.
     `question` (optional) is the question's text: when it asks "in millions" (or thousands,
     billions), a guess given with its own scale is put in those units, so "212.8 million"
     and "212.8" both answer "In millions, the population of Brazil?". A lone "m" is a
     million, unless the question is in metres or the number is already 1,000 or more. */
  const SCALE_EXP = { hundred:2, hundreds:2, k:3, thousand:3, thousands:3, m:6, mn:6, mil:6, million:6, millions:6,
    b:9, bn:9, billion:9, billions:9, tn:12, trillion:12, trillions:12 };
  function parseNumber(s, question){
    const q = String(question || '').toLowerCase();
    const per = /\bin (thousands|millions|billions)\b/.exec(q), perExp = per ? SCALE_EXP[per[1]] : 0;
    let t = String(s == null ? '' : s).toLowerCase().replace(/ /g, ' ').trim()
      .replace(/^(about|around|roughly|approx(imately)?|circa|~|≈)\s*/, '')
      .replace(/^[€$£¥₹]\s*/, '');
    if(!/\d/.test(t)){                            // number words: "twelve thousand"
      const w = numWords(tidy(t));
      if(asNumber(w) == null) return NaN;
      return /thousand|million|billion/.test(t) && perExp ? asNumber(w) / 10 ** perExp : asNumber(w);
    }
    const m = /^(-?)(\d[\d,. ]*?)\s*([a-z]+)?\s*([a-z%°²³/.€$£¥₹ ]*)$/.exec(t);
    if(!m) return NaN;
    let num = m[2].trim();
    if(/^\d{1,3}([, ]\d{3})+(\.\d+)?$/.test(num)) num = num.replace(/[, ]/g, '');          // 1,000,000 / 1 000 000
    else if(/^\d{1,3}(\.\d{3}){2,}(,\d+)?$/.test(num)) num = num.replace(/\./g, '').replace(',', '.');   // 1.000.000
    else if(/^\d+,\d{1,2}$/.test(num)) num = num.replace(',', '.');                         // 1,5 (a decimal comma)
    else if(!/^\d+(\.\d+)?$/.test(num)) return NaN;
    let exp = SCALE_EXP[m[3]] || 0;
    if(m[3] === 'm' && (/\bmet(re|er)s?\b/.test(q) || Number(num) >= 1000)) exp = 0;      // "8,849 m": metres
    return Number(m[1] + num + 'e' + (exp ? exp - perExp : 0));
  }

  /* -------------------------------------------------------- mini-game points
     What each mini-game is worth, from the standard rounds N (2 points a
     round, one question each) and the mini-games M, the Battle among them.
     The Battle counts double (battle: is it on?), and all of them together
     come to about three quarters of the rounds, so the trivia still decides
     most of the night. Never under 1; with no standard rounds, 2 each.     */
  /* every mini-game pays its winner 2 points, the Battle too, whatever the night's card (9 Nov, the owner: the old
     share-of-the-rounds formula paid 12 points for six games and 7 for seven). (3-8 teams pay by place instead.) */
  function miniPointValue(N, M){
    return M ? 2 : 0;
  }
  /* -> [{key, after}]: `after` is the 0-based round each mini-game follows.
     Equal `after` values run back to back. */
  function planMinis(N, keys){
    const M = keys.length;
    if(!M || !N) return [];
    const out = [];
    let last = -1;
    keys.forEach((k, i) => {
      let at = Math.round((i + 1) * N / (M + 1)) - 1;
      at = Math.max(0, Math.min(N - 1, at));
      if(at < last) at = last;
      out.push({ key:k, after:at });
      last = at;
    });
    return out;
  }

  /* ------------------------------------------------------------ best-of legs
     The shape Guess the Map, Guess the Flag and Cocktail or Dish share:
     `base` legs, stop early once the lead can't be caught, and when it ends
     level, say so — each game decides what level means (another leg, or the
     table's call).  s = { wins:[a, b], i (legs played), base }
       -> 'next'               play another base leg
       -> 'level'              base legs done (or tie-breaker done), level
       -> { winner:0|1, spare } decided; `spare` = base legs not needed      */
  function bestOf(s){
    const lead = Math.abs(s.wins[0] - s.wins[1]);
    const left = Math.max(0, s.base - s.i);
    if(s.i < s.base && lead <= left) return 'next';
    if(lead === 0) return 'level';
    return { winner:s.wins[0] > s.wins[1] ? 0 : 1, spare:s.i < s.base ? s.base - s.i : 0 };
  }


  /* ================================================================ dealing
     Step 1b: which questions, maps, flags and recipes a night gets, and in
     what order. Moved here from index.html as it was — same code, same order
     of random draws — with the three things it used to reach for passed in:
       ctx.bank()      the question bank (an array of rows)
       ctx.used()      a Set of ids already played
       ctx.noRepeat()  the "never reuse a question" setting
       ctx.ok          { map(q), flag(q), dish(q) } — whether a row's picture
                       or recipe exists (the catalogues stay with the app)
       ctx.rng         optional; Math.random when absent
     Anything that needs tonight's game (the Battle's "already used") takes
     it as an argument instead of reading it.                               */
  const LEGS = { closest:7, auction:3, saysame:9, map:3, flag:10, dish:7, pin:7, airport:5, majority:10, battle:10, see:12, fool:6 };   // (Majority Rules: 10 questions, not 15: the owner, 15 Nov; What Do You See?: 12 pictures with any number of teams, 2 to 8: the owner, 12 Nov)
  const CLOSEST_LEGS = LEGS.closest, SAYSAME_LEGS = LEGS.saysame, MAP_LEGS = LEGS.map,
        FLAG_LEGS = LEGS.flag, DISH_LEGS = LEGS.dish, PIN_LEGS = LEGS.pin, AIRPORT_LEGS = LEGS.airport, MAJORITY_N = LEGS.majority, BATTLE_N = LEGS.battle;
  /* Flag first: fast and loud, it opens the night. (Drop the Pin, Guess the Airport and Majority Rules are Party's.) */
  const INTERLEAVED = ['flag', 'closest', 'auction', 'saysame', 'map', 'pin', 'airport', 'majority', 'dish', 'see', 'fool', 'roulette'];
  /* What Do You See? (11 Nov, the owner): one picture at a time, a face or a logo blurred, a close-up zoomed right in,
     clearing as the clock runs; one guess per team, the fastest right answer takes the picture. 7 a game; the kinds
     that are on, in near-equal shares (2 faces, 2 logos, 3 close-ups); Easy, Medium and Hard, as the other picture
     games' levels. */
  const SEE_LEGS = LEGS.see, SEE_ORDER = ['easy', 'medium', 'hard'], SEE_KINDS = ['face', 'logo', 'close'];
  /* Fool Me Twice (the owner, 16 Nov): 6 facts, the first 4 'normal', the last 2 'hard' (the levels are ours, never in Setup) */
  const FOOL_LEGS = LEGS.fool, FOOL_HARD = 2;
  const MAP_ORDER = ['easy', 'medium', 'hard'];
  /* Drop the Pin and Guess the Airport: easy, medium and hard, like the maps */
  const PIN_ORDER = MAP_ORDER, AIRPORT_ORDER = MAP_ORDER, MAJORITY_ORDER = MAP_ORDER;
  const FLAG_LEVEL_KEYS = ['veasy', 'easy', 'medium', 'hard', 'expert'];
  const DISH_LEVEL_KEYS = ['c-easy', 'c-medium', 'c-hard', 'd-easy', 'd-medium', 'd-hard'];
  const BATTLE_SKIP_THEMES = ['Know the Host', 'Sexy Time', 'Lebanon'];
  const CLOSEST_ONLY_IF_PICKED = ['Sexy Time', 'Lebanon'];
  /* Russian Roulette (9 Nov, the owner): three laps; a barrel of 6 chambers (2 to 6 teams) or 8 (7 or 8 teams), each
     chamber its own theme: one is the bullet (an Expert question), the rest Medium or Hard. Spare barrels after them:
     a tie-breaker lap, or Change question. Never the host's own theme. */
  const ROULETTE_LAPS = 3, ROULETTE_SPARE = 3, ROULETTE_SKIP_THEMES = ['Know the Host'];
  /* Change question's words, every setup (22 Nov) */
  const RR_SWAPPED = 'New question, same theme and level.', RR_NONE_LEFT = 'No other question left.';
  /* ...and only the broad themes, everyone's ground (9 Nov, the owner): a fandom theme (Friends, Rave Culture, Geek &
     Gamer…) only on a night that picked it, so a spin can't land a team on a show nobody there watches. Celebrities,
     Quotes and Acronyms join them (10 Nov, the owner: 'anything that is not fandom'); Mythology & Folklore, its own theme
     since 14 Nov (the owner: not History), too */
  const ROULETTE_THEMES = ['General Knowledge', 'Geography', 'History', 'Mythology & Folklore', 'Science', 'Nature', 'Sports', 'Music', 'Movies',
    'TV Series', 'Food & Drink', 'Art & Books', 'Tech & Business', 'Celebrities', 'Quotes', 'Acronyms'];
  const rouletteChambers = (k) => (k > 6 ? 8 : 6);
  /* Secret Stakes (11 Nov, the owner): the night's last game, after the Battle. Three rounds, each showing three
     themes (nine over the game, from the same broad themes as Russian Roulette and the night's own); each captain
     secretly bets on one theme and one level. Easy is the safe bet (0 either way); Medium, Hard and Expert win or
     lose 1, 2 and 3 bets, straight on the night's total (never below 0). A bet's size comes from the scoreboard when
     the game starts: the leader's total over STAKES_DIVISOR, at least 1, and from 10 up to the nearest 5. Over 30
     (12 Nov, the owner: a tenth of the total on one question was a lot, three rounds of it more): Expert, the
     biggest bet, is a tenth of the leader's total, so three rounds of Expert come to under a third of it. With 2
     teams in the teens it's 1, 2, 3; a leader on 90, 3, 6, 9; on 240, 8, 16, 24. Make STAKES_DIVISOR smaller for
     bigger bets. One spare round of themes for Change question. */
  const STAKES_ROUNDS = 3, STAKES_THEMES = 3, STAKES_SPARE = 1, STAKES_DIVISOR = 30;
  const STAKES_LEVELS = ['easy', 'medium', 'hard', 'expert'], STAKES_TIMES = { easy:0, medium:1, hard:2, expert:3 };
  function stakesUnit(top){
    let u = Math.max(1, Math.round((Number(top) || 0) / STAKES_DIVISOR));
    if(u >= 10) u = Math.round(u / 5) * 5;
    return u;
  }
  const stakesBet = (unit, level) => (unit || 1) * (STAKES_TIMES[level] || 0);
  /* a round's points, for every team at once: right wins the bet, wrong (or no answer) loses it; a total never
     goes below 0, so `delta` is what really moved */
  function stakesResult(scores, picks, ok, unit){
    const bet = scores.map((_, i) => (picks[i] ? stakesBet(unit, picks[i].level) : 0));
    const right = scores.map((_, i) => !!(ok && ok[i]));
    const after = scores.map((v, i) => Math.max(0, v + (right[i] ? bet[i] : -bet[i])));
    return { bet, ok:right, before:scores.slice(), after, delta:after.map((v, i) => v - scores[i]) };
  }
  /* The rules both setups run (27 Nov, the merge: till then each wrote its own copy): a bet is a level of the four and
     one of the round's themes (k already a whole number, as the caller reads it); time's up on the bets, a team with
     none takes the safe one, Easy on the first theme; the question a team bet on; a round settled, and its line in the
     game's log */
  const stakesBetOk = (themes, k, level) => STAKES_LEVELS.indexOf(level) > -1 && k >= 0 && k < themes;
  const stakesLock = (picks) => picks.map(p => p || { k:0, level:'easy', auto:true });
  const stakesQuestion = (round, pick) => (round && pick ? ((round.qs || [])[pick.k] || {})[pick.level] || null : null);
  function stakesSettle(scores, round, i, picks, ok, unit){
    const res = stakesResult(scores, picks, ok, unit);
    return { res, line:{ i, themes:((round && round.themes) || []).slice(), picks:picks.map(p => Object.assign({}, p || { k:0, level:'easy' })), ok:res.ok, bet:res.bet, delta:res.delta, before:res.before } };
  }
  /* the reveal's order: last place first, up to the leader (tied teams: the later letter first) */
  const stakesOrder = (scores) => scores.map((v, i) => i).sort((a, b) => scores[a] - scores[b] || b - a);
  /* The four levels of a standard question (22 Oct). A night's difficulty is one of them, several
     joined with "+" ("easy+medium+hard", the default), or "mixed": all four. */
  const DIFFS = ['easy', 'medium', 'hard', 'expert'];
  const DEFAULT_DIFF = 'easy+medium+hard';
  function diffsOf(d){
    if(d === 'mixed') return DIFFS.slice();
    const l = String(d || '').split('+').filter(x => DIFFS.indexOf(x) > -1);
    return l.length ? DIFFS.filter(x => l.indexOf(x) > -1) : diffsOf(DEFAULT_DIFF);
  }

  /* ---- Fool Me Twice (the owner, 16 Nov): a true fact with a blank; each team writes a lie, then picks the truth ----
     An answer as it shows on screen: one line, first letter capital, no full stop at the end, 40 letters at most (a
     lie mustn't give itself away by how it's typed) */
  /* a lie's longest (the owner, 16 Nov: every answer fits its box on the narrowest phone; party/lib/fool.ts FOOL_MAX) */
  const FOOL_CHARS = 25;
  function foolShow(x){
    const t = String(x == null ? '' : x).replace(/\s+/g, ' ').trim().replace(/[.!?…,;:]+$/, '').slice(0, FOOL_CHARS).trim();
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
  }
  /* is this the truth (any way of writing it: the fact's own list, typos allowed)? */
  /* (a typo of the truth counts as the truth, but not a word that starts with another letter: "Goats" for Boats,
     "Brine" for Urine and "Matte" for Latte are lies, and refusing them gave the answer away: 17 Nov. A typo hardly
     ever hits a word's first letter; an answer on the fact's own list always counts) */
  const foolKey = (x) => tidy(String(x == null ? '' : x)).replace(/^(a|an|the) /, '');
  const foolIsTruth = (x, q, accept) => {
    const t = foolShow(x); if(!t || !isMatch(t, q.answer, accept || [])) return false;
    const k = foolKey(t), all = [q.answer].concat(accept || []).map(foolKey);
    return all.indexOf(k) > -1 || all.some(w => w.charAt(0) === k.charAt(0));
  };
  /* the same lie twice (or a lie that is one of ours): either way round, typos allowed */
  const foolSame = (a, b) => isMatch(a, b, []) || isMatch(b, a, []);
  /* the answers to pick from: the truth, each team's lie (two teams with the same lie share it), and ours to make up
     the number: with 2 teams 4 answers, with 3 teams 5, with 4 to 8 one per team and the truth. A team with no lie,
     or whose lie was the truth all along, has one of ours in its place.
     -> { opts: [{ text, truth?, ours?, by: [teams] }], lost: [teams whose lie couldn't go in] } */
  /* a captain's lie and pick, checked the same in every setup (27 Nov, the merge). The lie as shown, or why it isn't
     taken: 'noLie' (nothing to show), 'truth' (the truth, any way of writing it) */
  /* the Cocktail or Dish, every setup (27 Nov, the merge): how many of its n ingredients are up, left seconds before the
     end of a total, one more every step seconds (the first at once) */
  const dishShownAt = (n, total, step, left) => Math.max(1, Math.min(n, 1 + Math.floor((total - left) / step + 1e-6)));
  function foolLie(text, q, accept){
    const lie = foolShow(text);
    return !lie ? { err:'noLie' } : foolIsTruth(lie, q, accept) ? { err:'truth' } : { lie };
  }
  /* ...a pick: null if it's taken, else why not: 'pickIn' (this team has picked), 'pickOne' (not one of the answers),
     'ownLie' (its own lie) */
  function foolPickErr(opts, picked, team, k){
    if(picked != null) return 'pickIn';
    const o = Number.isInteger(k) && opts ? opts[k] : null;
    if(!o) return 'pickOne';
    return o.by.indexOf(team) > -1 ? 'ownLie' : null;
  }
  function foolOptions(q, lies, accept, rng){
    const n = lies.length, want = n + 1 + (n <= 3 ? 1 : 0);
    const opts = [{ text:foolShow(q.answer), truth:true, by:[] }], lost = [];
    lies.forEach((l, t) => {
      const x = foolShow(l);
      if(!x || foolIsTruth(x, q, accept)){ lost.push(t); return; }
      const same = opts.find(o => !o.truth && foolSame(x, o.text));
      if(same) same.by.push(t); else opts.push({ text:x, by:[t] });
    });
    /* ours: the fact's 8 fakes are ranked (16 Nov, the owner): the top 4, the ones most likely to fool, come first (in
       any order); the 4 after them only when more than 4 are needed (teams with no lie, the same lie twice) */
    const fk = (q.fakes || []).slice();
    for(const f of [...shuffleWith(fk.slice(0, 4), rng), ...shuffleWith(fk.slice(4), rng)]){
      if(opts.length >= want) break;
      const x = foolShow(f);
      if(!x || foolIsTruth(x, q, accept) || opts.some(o => foolSame(x, o.text))) continue;
      opts.push({ text:x, ours:true, by:[] });
    }
    return { opts:shuffleWith(opts, rng), lost };
  }
  /* the points: +2 for picking the truth, +1 to a lie's writer for each team that falls for it; and a team that falls
     for a lie whose writer said it would (the prediction): -1. Nothing for falling for one of ours. A team's own lie
     can't be its pick. picks: each team's answer (its number in opts) or null; predicts: each team's guess of who
     will fall for its lie, or null.
     -> { pts: per team, fooled: per answer the teams that picked it, hits: [{ by, on }] (the predictions that came true) } */
  function foolScore(opts, picks, predicts){
    const pts = picks.map(() => 0), fooled = opts.map(() => []), hits = [];
    picks.forEach((p, t) => {
      const o = Number.isInteger(p) ? opts[p] : null;
      if(!o || o.by.includes(t)) return;
      fooled[p].push(t);
      if(o.truth){ pts[t] += 2; return; }
      /* (two teams with the same lie who both named this team: both called it, but it loses 1, not 2: 17 Nov).
         A right call is +1 more for the team that made it (19 Nov, the owner: naming cost nothing, so everyone named
         the leader); with two teams nobody names anyone (predicts null) */
      let cost = 0;
      for(const w of o.by){ pts[w] += 1; if(predicts && predicts[w] === t){ cost = 1; pts[w] += 1; hits.push({ by:w, on:t }); } }
      pts[t] -= cost;
    });
    return { pts, fooled, hits };
  }

  /* ------------------------------------------------------------------ THE COMEBACK (17 Nov, the owner)
     Once a night, at its middle, when it's a massacre: the teams too far behind to catch up get one chance. Three easy
     questions, 15 seconds each, all three right or nothing. A team that makes it moves up to 85% of the leader's
     score at most, and never closer than a game's worth of points to a team that wasn't playing for it (the room,
     below: 26 Nov; till then, one point behind it). The same rules for two teams and for three to eight.
     "Too far behind": the gap to the leader is more than COMEBACK_GAP of what a team could still win back on the
     leader in the games left (reach). A share of the leader's score doesn't work as the test: with 3 teams last place
     pays 6 of 10, so nobody ever falls under 60%, and with 8 a team is under 50% one night in three. */
  const COMEBACK_GAP = 0.65, COMEBACK_NEAR = 0.5, COMEBACK_SHARE = 0.85, COMEBACK_LEGS = 3, COMEBACK_SECS = 15, COMEBACK_MIN_TWO = 5;
  /* 3 to 8 teams: never under three games' worth of gap (1st place's points less last place's, three times: 12 with 3
     teams, 21 with 8). On a short night a few ordinary games could open the gap the test asks for: half of 4-game
     nights with evenly matched teams had a comeback (19 Nov, the owner: a minimum gap, as with two teams; 21 Nov, the
     owner: three games, not two, so an ordinary 6-game night doesn't get one). Long nights: no change */
  const COMEBACK_MIN_GAMES = 3;
  /* ROOM (26 Nov, the owner: a team that made it landed one point behind the next team, and an equally good team then
     finished ahead of it 43 nights in 100: "give them some room, at least one game's worth"). A team that makes it never
     ends closer than `room` points to a team that was further ahead than that: one game's worth, what 1st place earns
     over last place in a game (4 with 3 teams, 7 with 6 to 8), and 4 points at least (2 teams, where a game is 2 and
     12 against 10 was still too close). Then an equally good team still overtakes about 1 night in 5. */
  const COMEBACK_ROOM = 4;
  const comebackRoom = (unit) => Math.max(COMEBACK_ROOM, Math.round(unit) || 0);
  /* the scores after the comeback: `made[t]` is true for a team that got all three. From the top team down: for every
     team above it that it can't pass (a team that wasn't playing for it, or one that made it too), it ends no closer
     than the room, or than the gap they had if that was smaller (two teams a point apart stay a point apart; two that
     were far apart end a game apart). A team that missed can be passed (26 Nov, the owner). 85% of the leader at most.
     Teams tied before it end tied, if both make it. (No room given: a night saved before the room existed, 1 point.) */
  function comebackSettle(scores, teams, made, room){
    const L = Math.max.apply(null, scores), cap = Math.round(COMEBACK_SHARE * L), after = scores.slice(), R = room > 0 ? room : 1;
    const holds = (u) => teams.indexOf(u) < 0 || !!made[u];           // a team nobody passes
    teams.slice().sort((a, b) => scores[b] - scores[a]).forEach(t => {
      if(!made[t]) return;
      let to = cap;
      scores.forEach((v, u) => { if(v > scores[t] && holds(u)) to = Math.min(to, after[u] - Math.min(v - scores[t], R)); });
      if(to > scores[t]) after[t] = to;
    });
    return after;
  }
  /* who gets the chance, and what each reaches if every team in it makes it (a team gets at least that; more, when a
     team above it misses): null when nobody is far enough behind, or when it wouldn't be worth it: a team is only in
     it for half a game's worth or more (2 to 4 points; before the room, 1 point was enough) */
  function comebackPlan(scores, reach, minGap, room){
    const L = Math.max.apply(null, scores), gain = room > 0 ? Math.ceil(room / 2) : 1;
    if(!(L > 0) || !(reach > 0)) return null;
    /* (minGap: with two teams the points are small, and on a short night 4-0 passed the test: a team must also be
       at least that many points behind, 17 Nov) */
    const far = (v, share) => L - v > share * reach && L - v >= (minGap || 0);
    let teams = scores.map((v, t) => (far(v, COMEBACK_GAP) ? t : -1)).filter(t => t >= 0);
    if(!teams.length) return null;
    /* the group left behind (18 Nov, the owner: 47 47 42 40 38 | 16 14 7, and the 16 wasn't in it, 31 behind where
       31.85 was the line, which also left the 14 just +1 to win): the biggest drop between two teams in the standings
       (the highest, if two are as big) cuts the room in two; every team under it that is well behind (more than
       COMEBACK_NEAR of what's left to win) is in too. Teams on the same score always go in together */
    const order = scores.map((v, t) => t).sort((a, b) => scores[b] - scores[a] || a - b);
    let cut = 0, drop = -1;
    for(let i = 0; i < order.length - 1; i++){ const d = scores[order[i]] - scores[order[i + 1]]; if(d > drop){ drop = d; cut = i; } }
    order.slice(cut + 1).forEach(t => { if(teams.indexOf(t) < 0 && far(scores[t], COMEBACK_NEAR)) teams.push(t); });
    teams.sort((a, b) => scores[b] - scores[a] || a - b);
    /* (a team that would gain too little steps out, and then holds its place: the teams under it are settled again) */
    let best = scores;
    for(;;){
      if(!teams.length) return null;
      const all = {}; teams.forEach(t => { all[t] = true; });
      best = comebackSettle(scores, teams, all, room);
      const keep = teams.filter(t => best[t] - scores[t] >= gain);
      if(keep.length === teams.length) break;
      teams = keep;
    }
    return { teams, target:scores.map((v, t) => (teams.indexOf(t) > -1 ? best[t] : null)), leader:L, room:room > 0 ? room : 1 };
  }

  function createDealer(ctx){
    /* (only: the bank less what tonight has asked or holds, while the losers' pick is dealt: dealPick) */
    let only = null;
    const bank = () => only || ctx.bank();
    const ok = Object.assign({ map:() => false, flag:() => false, dish:() => false, pin:() => false, airport:() => false, majority:() => false,
      see:(q) => q.type === 'see' && !!q.photo && SEE_KINDS.indexOf(q.kind) > -1 }, ctx.ok || {});
    const rand = () => (ctx.rng || Math.random)();
    const shuffle = (a) => shuffleWith(a, ctx.rng);
    const isFresh = (q) => !ctx.noRepeat() || !ctx.used().has(q.id);
    const uid = () => rand().toString(36).slice(2, 10);
    /* Never on the same night (5 Nov, content review 2.6): groups of questions where one gives another away or
       repeats its fact ("Google was first BackRub" twice; a Majority Rules question that answers a round's). The bank
       lists them (ctx.never: arrays of ids); a night deals at most one of each group. */
    const CLASH = new Map();
    ((ctx.never && ctx.never()) || []).forEach(g => g.forEach(a => g.forEach(b => { if(a !== b){ if(!CLASH.has(a)) CLASH.set(a, new Set()); CLASH.get(a).add(b); } })));
    const clashesWith = (id, inNight) => { const c = CLASH.get(id); if(!c) return false; for(const x of c) if(inNight.has(x)) return true; return false; };
    /* a deck's legs, keeping clear of what the night already has: a leg that clashes swaps for its first spare that
       doesn't (it keeps its place, so a deck's order of levels holds); none spare, it stays */
    function unclash(legs, spare, inNight){
      if(!CLASH.size) { legs.forEach(q => inNight.add(q.id)); return; }
      for(let i = 0; i < legs.length; i++){
        if(clashesWith(legs[i].id, inNight)){
          const j = spare.findIndex(q => !clashesWith(q.id, inNight) && !legs.some(l => l.id === q.id));
          if(j > -1){ const was = legs[i]; legs[i] = spare[j]; spare[j] = was; }
        }
        inNight.add(legs[i].id);
      }
    }

    const matchDiff = (q, d) => d === 'mixed' || diffsOf(d).indexOf(q.difficulty) > -1;

    /* stale: played ones count too (the last resort before a round would go missing) */
    function pairsFor(theme, diff, exclude, stale){
      exclude = exclude || new Set();
      const pool = bank().filter(q =>
        q.type === 'standard' && q.theme === theme && matchDiff(q, diff) &&
        !exclude.has(q.id) && (stale || isFresh(q)));
      /* Group by ticker AND difficulty — on "mixed" one team must never get an
         easy question while the other gets a hard one. */
      const groups = {};
      pool.forEach(q => {
        const k = ((q.use_with || '').trim() || '__solo__') + '||' + q.difficulty;
        (groups[k] = groups[k] || []).push(q);
      });
      const pairs = [], odd = {};
      Object.keys(groups).forEach(k => {
        const diff = k.split('||')[1];
        if(k.indexOf('__solo__||') === 0){ (odd[diff] = odd[diff] || []).push(...groups[k]); return; }
        const sh = shuffle(groups[k]);
        for(let i = 0; i + 1 < sh.length; i += 2) pairs.push({ key:k.split('||')[0], a:sh[i], b:sh[i+1], strict:true });
        if(sh.length % 2) (odd[diff] = odd[diff] || []).push(sh[sh.length-1]);
      });
      /* leftovers pair loosely, but still only within the same difficulty */
      Object.keys(odd).forEach(diff => {
        const lo = shuffle(odd[diff]);
        for(let i = 0; i + 1 < lo.length; i += 2) pairs.push({ key:'', a:lo[i], b:lo[i+1], strict:false });
      });
      return shuffle(pairs.filter(x => !(CLASH.get(x.a.id) && CLASH.get(x.a.id).has(x.b.id))));   // (never a pair of two that clash)
    }

    /* Closest To Wins: a round-robin over the themes. Given the night's own themes (its
       rounds'), one question from each of those leads, then the rest in their usual order. */
    function closestPool(prefer){
      /* the unplayed ones first, round-robin over the themes; then the played ones the same way,
         so a leg is never short (27 Oct: a thin bank reuses, it doesn't shrink) */
      const lap = (list) => {
        const byTheme = {};
        list.forEach(q => { (byTheme[q.theme] = byTheme[q.theme] || []).push(q); });
        let decks = shuffle(Object.keys(byTheme)).map(t => shuffle(byTheme[t]));
        const out = [];
        while(decks.length){
          decks.forEach(d => out.push(d.shift()));
          decks = shuffle(decks.filter(d => d.length));
          /* a fresh lap must not open on the theme the last lap closed with */
          if(decks.length > 1 && out.length && decks[0][0].theme === out[out.length - 1].theme){
            const swap = decks[0]; decks[0] = decks[1]; decks[1] = swap;
          }
        }
        return out;
      };
      /* Sexy Time and Lebanon only when they're among the night's own themes (the owner, 5 Nov: the decision on
         the 4 Nov audit; the Battle already keeps clear of both) */
      const own = prefer || [];
      const all = bank().filter(q => q.type === 'closest' && (CLOSEST_ONLY_IF_PICKED.indexOf(q.theme) < 0 || own.indexOf(q.theme) >= 0));
      const out = lap(all.filter(isFresh)).concat(lap(all.filter(q => !isFresh(q))));
      if(!prefer || !prefer.length) return out;
      const lead = [], seen = new Set();
      out.forEach(q => { if(prefer.indexOf(q.theme) >= 0 && !seen.has(q.theme)){ seen.add(q.theme); lead.push(q); } });
      const res = lead.concat(out.filter(q => lead.indexOf(q) < 0));
      /* taking those out can leave two of a theme side by side: move the next other one up */
      for(let i = 1; i < res.length; i++){
        if(res[i].theme !== res[i - 1].theme) continue;
        const j = res.findIndex((q, k) => k > i && q.theme !== res[i - 1].theme);
        if(j > 0) res.splice(i, 0, res.splice(j, 1)[0]);
      }
      return res;
    }

    function capacity(themes, diff){
      const at = typeof diff === 'function' ? diff : () => diff;
      let loose = 0, strict = 0;
      /* played ones count: a round reuses rather than goes missing */
      themes.forEach(t => { const p = pairsFor(t, at(t), null, true); loose += p.length; strict += p.filter(x => x.strict).length; });
      return { rounds:loose, strict, closest:closestPool().length };
    }

    function battlePool(spent, diff){
      const ok = (q) => q.type === 'standard' && !spent.has(q.id) && !clashesWith(q.id, spent) &&
        BATTLE_SKIP_THEMES.indexOf(q.theme) < 0 &&
        (diff ? q.difficulty === diff : q.difficulty === 'easy' || q.difficulty === 'medium');
      const fresh = bank().filter(q => ok(q) && isFresh(q));
      /* "never reuse a question" is a nicety. Being able to run the Battle at all
         matters more, so fall back to the played ones rather than a short set. */
      return fresh.length >= BATTLE_N * 2 ? fresh : bank().filter(ok);
    }

    function battleReady(spent){
      const p = battlePool(spent);
      return p.filter(q => q.difficulty === 'easy').length >= 2 && p.length >= 8;
    }

    function buildBattle(spent){
      const pool = shuffle(battlePool(spent));
      const by = { easy:pool.filter(q => q.difficulty === 'easy'),
                   medium:pool.filter(q => q.difficulty === 'medium') };
      /* one shape, drawn once, used for both captains */
      const shape = shuffle(['easy','easy','easy','easy','easy','medium','medium','medium','medium','medium']);
      const taken = new Set();
      const draw = (want) => {
        /* the wanted difficulty first; the other one only to avoid a short set */
        for(const d of (want === 'easy' ? ['easy','medium'] : ['medium','easy'])){
          const q = by[d].find(x => !taken.has(x.id));
          if(q){ taken.add(q.id); return q; }
        }
        return null;
      };
      const sets = [[], []];
      for(let i = 0; i < BATTLE_N; i++){
        const a = draw(shape[i]), b = draw(shape[i]);
        if(!a || !b) break;                 // both captains or neither — always equal length
        sets[0].push(a); sets[1].push(b);
      }
      if(sets[0].length < 2) return null;
      return {
        n:sets[0].length, qs:sets, shape:shape.slice(0, sets[0].length),
        cap:0, i:0, shown:false, score:[0, 0],
        log:[[], []],                        // per captain: {q, got}
        stage:'run',                         // run → (tie) → done
        tb:null, tbUsed:[], tbRounds:0, dropped:[],
        winner:null, awarded:false, award:[0, 0], done:false
      };
    }

    /* unplayed first, then the played ones (each part shuffled) */
    function auctionPool(){
      const all = bank().filter(q => q.type === 'auction');
      return shuffle(all.filter(isFresh)).concat(shuffle(all.filter(q => !isFresh(q))));
    }

    function auctionDeck(cfg){
      const picked = ((cfg && cfg.pickAuction) || [])
        .map(id => bank().find(q => q.id === id)).filter(Boolean);
      const ids = new Set(picked.map(q => q.id));
      return picked.concat(auctionPool().filter(q => !ids.has(q.id)));
    }

    /* every prompt; the deck plays the unplayed ones first (freshFirst, below) */
    function saySamePool(){
      return bank().filter(q => q.type === 'saysame' && (q.pool || []).length >= 2);
    }

    /* The hidden word is always a common answer, what the person next to you would
       say. The lists run from the most common answer down, and the word is drawn
       from the top six (all of a shorter list), each as likely as the next: a room
       that plays every week can't learn that the app always says Cheddar
       (Cheddar, Mozzarella, Brie, Parmesan, Feta, Gouda; never Wensleydale).
       A short list whose end is little-known keeps to its famous answers with a
       smaller count of its own (`common`): the four Beatles, never Pete Best. */
    const SAY_TOP = 6;
    function commonOf(q){
      const c = Math.floor(Number(q.common));
      return Math.min(SAY_TOP, (q.pool || []).length, c >= 1 ? c : SAY_TOP);
    }
    function drawSaySame(q){
      const top = (q.pool || []).slice(0, commonOf(q));
      return Object.assign({}, q, { answer: top[Math.floor(rand() * top.length)] });
    }

    function saySameDeck(cfg){
      /* Only the last two legs can come down to luck (22 Oct): the next-to-last has
         three or four answers (four if there is one: the four suits, the seasons),
         the last is a two-way coin flip (heads or tails, cats or dogs). Every leg
         before them has five answers or more, widest first. Tie-breakers go back to
         the wide prompts. Fresh prompts first; played ones only if the fresh ones
         run short. */
      const has = (q) => q && (q.pool || []).length >= 2;
      const two = (q) => q.pool.length === 2;
      const picked = ((cfg && cfg.pickSaySame) || [])
        .map(id => bank().find(q => q.id === id)).filter(has).slice(0, SAYSAME_LEGS);
      const ids = new Set(picked.map(q => q.id));
      const all = bank().filter(q => q.type === 'saysame' && has(q) && !ids.has(q.id));
      const freshFirst = (list) => shuffle(list.filter(isFresh)).concat(shuffle(list.filter(q => !isFresh(q))));
      const wide  = freshFirst(all.filter(q => q.pool.length >= 4));
      const three = freshFirst(all.filter(q => q.pool.length === 3));
      const coins = freshFirst(all.filter(two));
    
      const big = wide.filter(q => q.pool.length >= 5), fours = wide.filter(q => q.pool.length === 4);
      const widest = (x, y) => y.pool.length - x.pool.length;
      const last = picked.filter(two)[0] || coins[0] || null;
      /* the host's own three- or four-answer prompt, if they picked one, is the next-to-last */
      const near = picked.filter(q => q !== last && q.pool.length <= 4 && !two(q)).sort(widest)[0] || fours[0] || three[0] || null;
      const body = picked.filter(q => q !== last && q !== near);
      const fill = big.concat(fours, three).filter(q => q !== last && q !== near);
      while(body.length < SAYSAME_LEGS - (last ? 1 : 0) - (near ? 1 : 0) && fill.length) body.push(fill.shift());
      /* widest first (short of wide prompts, a small one can come before the next-to-last) */
      const primary = body.concat(near ? [near] : []).sort(widest).concat(last ? [last] : []);
      return primary.concat(fill.slice(0, 6));                  // tie-breakers: more wide prompts
    }

    function mapLevelsOf(c){
      const want = (c && c.mapLevels) || MAP_ORDER;
      const ok = MAP_ORDER.filter(k => want.indexOf(k) > -1);
      return ok.length ? ok : MAP_ORDER.slice();
    }

    const mapAt = (q, levels) => !q.level || levels.indexOf(q.level) > -1;

    function mapQueue(test, skip){
      const all = bank().filter(q => ok.map(q) && test(q) && !(skip && skip.has(q.id)));
      return shuffle(all.filter(isFresh)).concat(shuffle(all.filter(q => !isFresh(q))));
    }

    function mapPool(levels, skip){
      const queues = levels.map(l => mapQueue(q => q.level === l, skip))
        .concat([mapQueue(q => !q.level, skip)]);
      const out = [];
      for(let i = 0; queues.some(q => i < q.length); i++)
        out.push.apply(out, shuffle(queues.filter(q => i < q.length).map(q => q[i])));
      const lo = MAP_ORDER.indexOf(levels[0]), hi = MAP_ORDER.indexOf(levels[levels.length - 1]);
      const rank = (l) => { const i = MAP_ORDER.indexOf(l); return i < lo ? lo - i : i > hi ? 10 + i - hi : 20; };
      MAP_ORDER.filter(l => levels.indexOf(l) < 0).sort((a, b) => rank(a) - rank(b))
        .forEach(l => out.push.apply(out, mapQueue(q => q.level === l, skip)));
      return out;
    }

    /* How a mini-game's legs share out over the levels that are on (25 Oct: too many very easy flags).
       queues: one per level that's on, easiest first, fresh ones first. With the bank's easiest level on
       (capped: very easy flags, easy maps, landmarks, boards, questions, cocktails and dishes), it gives
       EASY_CAP legs at most (or its even share, if that's fewer) and the harder ones share the rest evenly; short of harder ones, the easiest
       fills in. Otherwise every level on shares evenly, as before. The host's picks lead, and count.
       warm: with no picks, the first leg is from the easiest level that's on (a warm-up), the rest in any
       order. What's left over (swaps, tie-breakers, playing on for fun) keeps the harder ones first. */
    const EASY_CAP = 2;
    function mixQueues(queues){
      const out = [];
      for(let i = 0; queues.some(q => i < q.length); i++)
        out.push.apply(out, shuffle(queues.filter(q => i < q.length).map(q => q[i])));
      return out;
    }
    function shareLegs(picked, queues, n, isLow, capped, warm){
      const legs = picked.slice(0, n), room = Math.max(0, n - legs.length);
      let rest;
      if(capped && queues.length > 1){
        const low = queues[0].slice(), high = mixQueues(queues.slice(1));
        /* (never more than its even share: 1 of a Mystery Map's 3, 1 of the Airport's 5) */
        const want = Math.max(0, Math.min(EASY_CAP, Math.floor(n / queues.length)) - legs.filter(isLow).length);
        const nHigh = Math.min(high.length, room - Math.min(low.length, want));
        const nLow = Math.min(low.length, room - nHigh);
        rest = shuffle(low.splice(0, nLow).concat(high.splice(0, nHigh))).concat(high, low);
      } else rest = mixQueues(queues);
      if(warm && !legs.length){ const i = rest.findIndex(isLow); if(i > 0) rest.unshift(rest.splice(i, 1)[0]); }
      return legs.concat(rest);
    }
    const freshFirst = (all) => shuffle(all.filter(isFresh)).concat(shuffle(all.filter(q => !isFresh(q))));

    function mapDeck(cfg){
      const levels = mapLevelsOf(cfg);
      const picked = ((cfg && cfg.pickMap) || [])
        .map(id => bank().find(q => q.id === id))
        .filter(q => ok.map(q) && mapAt(q, levels))
        .slice(0, MAP_LEGS);
      const skip = new Set(picked.map(q => q.id));
      const deck = shareLegs(picked, levels.map(l => mapQueue(q => q.level === l, skip)), MAP_LEGS,
        q => q.level === levels[0], levels[0] === MAP_ORDER[0], true);
      /* then the maps with no level, and those at levels that are off (nearest first), if the bank runs short */
      return deck.concat(mapPool(levels, new Set(deck.map(q => q.id))));
    }

    function flagLevelsOf(c){
      const want = (c && c.flagLevels) || (c && c.flagLevel ? [c.flagLevel] : ['medium']);
      const ok = FLAG_LEVEL_KEYS.filter(k => want.indexOf(k) > -1);
      return ok.length ? ok : ['medium'];
    }

    function flagPool(levels, skip){
      const queues = levels.map(l => {
        const all = bank().filter(q => ok.flag(q) && q.level === l && !(skip && skip.has(q.id)));
        return shuffle(all.filter(isFresh)).concat(shuffle(all.filter(q => !isFresh(q))));
      });
      const out = [];
      for(let i = 0; queues.some(q => i < q.length); i++)
        out.push.apply(out, shuffle(queues.filter(q => i < q.length).map(q => q[i])));
      return out;
    }

    function flagDeck(cfg, levels){
      const picked = ((cfg && cfg.pickFlag) || [])
        .map(id => bank().find(q => q.id === id))
        .filter(q => ok.flag(q) && levels.indexOf(q.level) > -1)
        .slice(0, FLAG_LEGS);
      const skip = new Set(picked.map(q => q.id));
      return shareLegs(picked, levels.map(l => freshFirst(bank().filter(q => ok.flag(q) && q.level === l && !skip.has(q.id)))), FLAG_LEGS,
        q => q.level === levels[0], levels[0] === FLAG_LEVEL_KEYS[0], true);
    }

    function dishLevelsOf(c){
      const want = (c && c.dishLevels) || ['c-medium', 'd-medium'];
      const ok = DISH_LEVEL_KEYS.filter(k => want.indexOf(k) > -1);
      return ok.length ? ok : ['c-medium', 'd-medium'];
    }

    function dishPool(levels, skip){
      const queues = levels.map(l => {
        const all = bank().filter(q => ok.dish(q) && q.level === l && !(skip && skip.has(q.id)));
        return shuffle(all.filter(isFresh)).concat(shuffle(all.filter(q => !isFresh(q))));
      });
      const out = [];
      for(let i = 0; queues.some(q => i < q.length); i++)
        out.push.apply(out, shuffle(queues.filter(q => i < q.length).map(q => q[i])));
      return out;
    }

    function dishDeck(cfg, levels){
      const picked = ((cfg && cfg.pickDish) || [])
        .map(id => bank().find(q => q.id === id))
        .filter(q => ok.dish(q) && levels.indexOf(q.level) > -1)
        .slice(0, DISH_LEGS);
      const skip = new Set(picked.map(q => q.id));
      const queue = (l) => freshFirst(bank().filter(q => ok.dish(q) && q.level === l && !skip.has(q.id)));
      /* the easy cocktails and the easy dishes count together as the easiest level */
      const isLow = (q) => /-easy$/.test(q.level || '');
      const lows = levels.filter(l => /-easy$/.test(l)), highs = levels.filter(l => !/-easy$/.test(l));
      if(!lows.length) return shareLegs(picked, levels.map(queue), DISH_LEGS, isLow, false, false);
      return shareLegs(picked, [mixQueues(lows.map(queue))].concat(highs.map(queue)), DISH_LEGS, isLow, true, false);
    }

    /* Drop the Pin and Guess the Airport: levels as the maps have them; the deck shares the legs out
       over the levels that are on, fresh ones first, exactly as the flags do. The host's hand-picks lead. */
    function levelsOf(want, order, dflt){
      const ok = order.filter(k => (want || dflt).indexOf(k) > -1);
      return ok.length ? ok : dflt.slice();
    }
    const pinLevelsOf = (c) => levelsOf(c && c.pinLevels, PIN_ORDER, PIN_ORDER);
    const airportLevelsOf = (c) => levelsOf(c && c.airportLevels, AIRPORT_ORDER, AIRPORT_ORDER);
    function levelPool(okq, levels, skip){
      const queues = levels.map(l => {
        const all = bank().filter(q => okq(q) && q.level === l && !(skip && skip.has(q.id)));
        return shuffle(all.filter(isFresh)).concat(shuffle(all.filter(q => !isFresh(q))));
      });
      const out = [];
      for(let i = 0; queues.some(q => i < q.length); i++)
        out.push.apply(out, shuffle(queues.filter(q => i < q.length).map(q => q[i])));
      return out;
    }
    function levelDeck(okq, picks, levels, n, warm){
      const picked = (picks || []).map(id => bank().find(q => q.id === id))
        .filter(q => okq(q) && levels.indexOf(q.level) > -1).slice(0, n);
      const skip = new Set(picked.map(q => q.id));
      return shareLegs(picked, levels.map(l => freshFirst(bank().filter(q => okq(q) && q.level === l && !skip.has(q.id)))), n,
        q => q.level === levels[0], levels[0] === MAP_ORDER[0], !!warm);
    }
    const pinPool = (levels, skip) => levelPool(ok.pin, levels, skip);
    const airportPool = (levels, skip) => levelPool(ok.airport, levels, skip);
    const majorityLevelsOf = (c) => levelsOf(c && c.majorityLevels, MAJORITY_ORDER, MAJORITY_ORDER);

    /* Russian Roulette: a barrel for each lap (n chambers, laps of them). Every chamber of a barrel its own theme; one
       bullet (Expert), the rest Medium and Hard (6 chambers: 3 and 2; 8: 4 and 3), in no set order. The themes: the
       broad ones (ROULETTE_THEMES), and any other the night picked (cfg.rouletteThemes, else the rounds' cfg.themes),
       never the host's own. Fresh questions first (another theme before a played one), none the night has already,
       none that clashes with it: inNight takes each one dealt. A level a theme has run out of: the nearest other. */
    function rouletteDeck(cfg, n, laps, inNight){
      const own = cfg.rouletteThemes || cfg.themes || [];
      const usable = (q) => q.type === 'standard' && q.theme && ROULETTE_SKIP_THEMES.indexOf(q.theme) < 0;
      let std = bank().filter(q => usable(q) && (ROULETTE_THEMES.indexOf(q.theme) > -1 || own.indexOf(q.theme) > -1));
      /* (a bank too small for a barrel of broad themes: every theme but the host's own, Sexy Time and Lebanon if picked) */
      if(std.map(q => q.theme).filter((t, i, a) => a.indexOf(t) === i).length < n)
        std = bank().filter(q => usable(q) && (CLOSEST_ONLY_IF_PICKED.indexOf(q.theme) < 0 || own.indexOf(q.theme) > -1));
      const themes = std.map(q => q.theme).filter((t, i, a) => a.indexOf(t) === i);
      /* the bullet is always Expert (11 Nov, the owner): from a theme that still has an unplayed one, and only when
         none has, a played one; never a Hard in its place. The others: their level, then the one next to it */
      const near = { expert:['expert'], hard:['hard', 'medium'], medium:['medium', 'hard'] };
      const pool = (t, level, stale) => std.filter(q => q.theme === t && q.difficulty === level && !inNight.has(q.id) && !clashesWith(q.id, inNight) && (stale || isFresh(q)));
      const take = (t, level, stale) => {
        const ok = pool(t, level, stale);
        return ok.length ? shuffle(ok)[0] : null;
      };
      const mids = n === 8 ? 4 : 3, out = [];
      for(let l = 0; l < laps; l++){
        const levels = shuffle(['expert'].concat(Array(mids).fill('medium'), Array(n - 1 - mids).fill('hard')));
        const bullet = levels.indexOf('expert'), ch = Array(n).fill(null), free = shuffle(themes.slice());
        /* the bullet's chamber first: fewer themes have an Expert question left */
        for(const j of [bullet].concat(levels.map((x, j) => j).filter(j => j !== bullet))){
          let got = null;
          for(const stale of [false, true]) for(const lv of near[levels[j]]) for(let x = 0; x < free.length && !got; x++){
            const q = take(free[x], lv, stale);
            if(q){ got = { theme:free[x], level:lv, q }; free.splice(x, 1); }
          }
          if(!got) break;
          ch[j] = got; inNight.add(got.q.id);
        }
        if(ch.some(c => !c)) break;        // the bank can't fill a whole barrel any more: the laps loaded so far
        out.push({ ch, bullet });
      }
      /* each chamber a spare question, the same theme and level, for Change question (22 Nov, the owner): once the
         barrels are full, from what's left, an unplayed one first; none left, that chamber has no spare */
      /* (picked from the chamber's own question, not the dealer's random draws, so the rest of the deal and the spins
         come out as they did before spares existed) */
      const spare = (c) => { for(const stale of [false, true]){ const L = pool(c.theme, c.level, stale); if(L.length){ let h = 0; for(const ch of String(c.q.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return L[h % L.length]; } } return null; };
      for(const l of out) for(const c of l.ch){
        const q = spare(c);
        c.alt = q ? [q] : [];
        if(q) inNight.add(q.id);
      }
      return out;
    }

    /* What Do You See?: the kinds that are on, each its share of the game (near-equal; the close-ups, the most of
       them, take what's over), each kind's levels in turn, unplayed ones first; then the order: an easiest one first,
       and never two of a kind in a row where it can be helped. The rest stay spare (Change question, a tie-breaker) */
    const seeLevelsOf = (c) => levelsOf(c && c.seeLevels, SEE_ORDER, SEE_ORDER);
    const seeKindsOf = (c) => { const want = (c && c.seeKinds) || SEE_KINDS, k = SEE_KINDS.filter(x => want.indexOf(x) > -1); return k.length ? k : SEE_KINDS.slice(); };
    function seeDeck(cfg, n){
      n = n || SEE_LEGS;
      const levels = seeLevelsOf(cfg);
      const kinds = seeKindsOf(cfg).filter(k => bank().some(q => ok.see(q) && q.kind === k && levels.indexOf(q.level) > -1));
      if(!kinds.length) return { qs:[], spare:[] };
      const queues = kinds.map(k => levelPool(q => ok.see(q) && q.kind === k, levels));
      const share = kinds.map(() => Math.floor(n / kinds.length));
      for(let r = n - share.reduce((a, b) => a + b, 0), x = kinds.length - 1; r > 0; r--, x = (x + kinds.length - 1) % kinds.length) share[x]++;
      const picked = kinds.map((k, i) => queues[i].splice(0, share[i]));
      /* (a kind that runs short: the others make it up) */
      for(let x = 0, short = n - picked.reduce((a, p) => a + p.length, 0); short > 0 && queues.some(q => q.length); x = (x + 1) % kinds.length)
        if(queues[x].length){ picked[x].push(queues[x].shift()); short--; }
      const pool = shuffle([].concat.apply([], picked)), out = [];
      const warm = pool.findIndex(q => q.level === levels[0]);
      if(warm > -1) out.push(pool.splice(warm, 1)[0]);
      while(pool.length){
        const last = out.length ? out[out.length - 1].kind : null, left = {};
        pool.forEach(q => { left[q.kind] = (left[q.kind] || 0) + 1; });
        const k = Object.keys(left).filter(x => x !== last).sort((a, b) => left[b] - left[a])[0] || last;
        out.push(pool.splice(pool.findIndex(q => q.kind === k), 1)[0]);
      }
      return { qs:out, spare:mixQueues(queues) };
    }

    /* Fool Me Twice: n facts, the last FOOL_HARD of them 'hard', unplayed ones first; the rest stay spare (a new fact,
       a tie-breaker): 'normal' ones first, as the tie-breaker comes after the hard ones */
    function foolDeck(n){
      n = n || FOOL_LEGS;
      const isFool = (q) => q.type === 'fool' && q.answer && Array.isArray(q.fakes) && q.fakes.length >= 3;
      const normal = freshFirst(bank().filter(q => isFool(q) && q.level !== 'hard')), hard = freshFirst(bank().filter(q => isFool(q) && q.level === 'hard'));
      const nHard = Math.min(hard.length, FOOL_HARD, n), nNormal = Math.min(normal.length, n - nHard);
      const qs = normal.splice(0, nNormal).concat(hard.splice(0, Math.min(hard.length, n - nNormal)));
      return { qs, spare:normal.concat(hard) };
    }

    /* Secret Stakes: n rounds of three themes, each theme with one question at each of the four levels (a bet must be
       honest: a Hard is a Hard). The themes: the broad ones and the night's own, never the host's own trivia nor a
       theme of their own making. Themes that can fill all four levels with unplayed questions first; only when they
       run out, ones that need a played question. Never a question the night already has, nor one that clashes with
       it. Only the questions a team actually gets are marked played (the TV does that at the question). */
    function stakesDeck(cfg, n, inNight){
      const own = cfg.stakesThemes || cfg.themes || [];
      const std = bank().filter(q => q.type === 'standard' && q.theme && ROULETTE_SKIP_THEMES.indexOf(q.theme) < 0 && q.src !== 'manual'
        && STAKES_LEVELS.indexOf(q.difficulty) > -1 && (ROULETTE_THEMES.indexOf(q.theme) > -1 || own.indexOf(q.theme) > -1));
      const free = (q, stale) => !inNight.has(q.id) && !clashesWith(q.id, inNight) && (stale || isFresh(q));
      const can = (t, stale) => STAKES_LEVELS.every(l => std.some(q => q.theme === t && q.difficulty === l && free(q, stale)));
      const themes = shuffle(std.map(q => q.theme).filter((t, i, a) => a.indexOf(t) === i));
      const order = themes.filter(t => can(t, false)).concat(themes.filter(t => !can(t, false) && can(t, true)));
      const out = [];
      for(let r = 0; r < n; r++){
        const round = { themes:[], qs:[] };
        while(round.themes.length < STAKES_THEMES && order.length){
          const t = order.shift(), set = {};
          for(const l of STAKES_LEVELS){
            const at = (stale) => shuffle(std.filter(q => q.theme === t && q.difficulty === l && free(q, stale)))[0];
            const q = at(false) || at(true);
            if(!q) break;
            set[l] = q; inNight.add(q.id);
          }
          if(STAKES_LEVELS.some(l => !set[l])){ STAKES_LEVELS.forEach(l => set[l] && inNight.delete(set[l].id)); continue; }
          round.themes.push(t); round.qs.push(set);
        }
        if(round.themes.length < STAKES_THEMES){ round.qs.forEach(set => STAKES_LEVELS.forEach(l => inNight.delete(set[l].id))); break; }
        out.push(round);
      }
      return out;
    }

    function diffOf(cfg, theme){
      const d = cfg && cfg.themeDiff && cfg.themeDiff[theme];
      return d || (cfg ? cfg.difficulty : 'mixed');
    }

    function pickedPair(theme, picks){
      const ids = (picks || {})[theme] || [];
      if(ids.length !== 2) return null;
      const a = bank().find(q => q.id === ids[0]), b = bank().find(q => q.id === ids[1]);
      if(!a || !b) return null;
      const key = (a.use_with || '').trim();
      return { key, a, b, strict:!!key && key === (b.use_with || '').trim(), picked:true };
    }

    function dishLeg(){ return { shown:1, out:[false, false], buzz:null, calls:[], k:0 }; }

    /* a theme picked more than once (Setup's "Repeat a theme": the owner, 15 Nov) plays its rounds spread out, never
       two in a row where it can be helped (with 3 to 8 teams, never both rounds of one game). Each next round: the
       first theme in the dealt order that isn't the last one played and still leaves the rest a way to stay apart;
       only when nothing can, the theme with the most rounds left. Every theme once: the order stays as dealt. */
    function spreadOut(list){
      if(new Set(list).size === list.length) return list;
      const left = list.slice(), out = [];
      const count = (t) => left.filter(x => x === t).length;
      /* after placing t: the rest (n of them) can still be kept apart, the first of them not t */
      const fits = (t) => { const n = left.length - 1; return [...new Set(left)].every(y => (count(y) - (y === t ? 1 : 0)) <= (y === t ? Math.floor(n / 2) : Math.ceil(n / 2))); };
      while(left.length){
        const last = out[out.length - 1];
        let i = left.findIndex(t => t !== last && fits(t));
        if(i < 0){ const most = left.filter(t => t !== last).sort((a, b) => count(b) - count(a))[0]; i = most === undefined ? 0 : left.indexOf(most); }
        out.push(left.splice(i, 1)[0]);
      }
      return out;
    }

    /* the levels next to the night's (one level easier, then one harder), never two away (11 Nov, the owner:
       "only go one level up or one level down, that's it") */
    function otherLevels(d){
      const on = diffsOf(d).map(x => DIFFS.indexOf(x));
      return DIFFS.filter(x => diffsOf(d).indexOf(x) < 0 && Math.min(...on.map(i => Math.abs(i - DIFFS.indexOf(x)))) === 1);
    }

    function buildGame(cfg){
      const N = cfg.standard === false ? 0 : cfg.rounds;   // 0 = mini-games only
      const themes = spreadOut(shuffle(cfg.themes.slice()));
      const taken = new Set();
      const rounds = [];
    
      for(let i = 0; i < N; i++){
        let pair = null, theme = null;
        /* the round's own theme, never another (11 Nov, the owner: "if the host selects geography, then sticks to
           geography"); Setup says beforehand when a theme hasn't enough at its level */
        const order = themes.length ? [themes[i % themes.length]] : [];
        for(const t of order){
          /* a hand-picked pair wins outright — the host chose those two on purpose */
          const hand = pickedPair(t, cfg.picks);
          if(hand && !taken.has(hand.a.id) && !taken.has(hand.b.id)){ pair = hand; theme = t; break; }
          const d = diffOf(cfg, t);
          /* (11 Nov, the owner) unplayed at the night's level; then unplayed one level easier, then one harder; then
             played ones, the night's level first, then one level either way. Never on the same night as a question
             it gives away (pairsFor keeps to that throughout) */
          let p = pairsFor(t, d, taken);
          if(!p.length) p = otherLevels(d).reduce((got, l) => got.length ? got : pairsFor(t, l, taken), []);
          if(!p.length) p = pairsFor(t, d, taken, true);
          if(!p.length) p = otherLevels(d).reduce((got, l) => got.length ? got : pairsFor(t, l, taken, true), []);
          if(p.length){ pair = p[0]; theme = t; break; }
        }
        if(!pair) continue;   // (only a tiny theme of the host's own: Setup told them to change its level)
        taken.add(pair.a.id); taken.add(pair.b.id);
        /* (what a pair clashes with is taken too: never dealt later the same night) */
        [pair.a.id, pair.b.id].forEach(id => (CLASH.get(id) || []).forEach(x => taken.add(x)));
        rounds.push({
          n:rounds.length + 1, theme, strict:pair.strict, picked:!!pair.picked, pairKey:pair.key,
          q:[pair.a, pair.b],                 // q[0] -> team that goes first slot 0
          dbl:[false, false], llUsed:[[], []],
          res:[null, null],                   // per seat: {correct, stolen}
          pts:[0, 0], done:false
        });
      }
    
      /* Hand-picked legs lead, in the order the host ticked them; the round-robin
         draw makes up whatever is short, skipping anything already picked. */
      const handClosest = (cfg.pickClosest || [])
        .map(id => bank().find(q => q.id === id))
        .filter(q => q && q.type === 'closest');
      const handIds = new Set(handClosest.map(q => q.id));
      const cpAll = handClosest.concat(closestPool(rounds.map(r => r.theme)).filter(q => !handIds.has(q.id)));
      const cp = cpAll.slice(0, CLOSEST_LEGS);
      const spare = cpAll.slice(CLOSEST_LEGS, CLOSEST_LEGS + 6);   // held back for tie-breaker legs
    
      /* Say-Same's legs are already sorted vast-to-tight by saySameDeck(); the
         first SAYSAME_LEGS play, the rest sit in reserve for a tie-break. Each
         leg's secret word is resolved now, once, via drawSaySame — not at render
         time, or a re-render mid-leg would change the answer under the host. */
      const ssDeck = saySameDeck(cfg);
      const ssLegs = ssDeck.slice(0, SAYSAME_LEGS).map(drawSaySame);
      const ssSpare = ssDeck.slice(SAYSAME_LEGS);   // resolved lazily, if a tie-break needs one
    
      const mpDeck = mapDeck(cfg);
      const mpLegs = mpDeck.slice(0, MAP_LEGS);
      const mpSpare = mpDeck.slice(MAP_LEGS);
    
      const fgLevels = flagLevelsOf(cfg);
      const fgDeck = flagDeck(cfg, fgLevels);
      const fgLegs = fgDeck.slice(0, FLAG_LEGS);
      const fgSpare = fgDeck.slice(FLAG_LEGS);   // every other flag at the level: swaps and tie-breakers
    
      const dsLevels = dishLevelsOf(cfg);
      const dsDeck = dishDeck(cfg, dsLevels);
      const dsLegs = dsDeck.slice(0, DISH_LEGS);
      const dsSpare = dsDeck.slice(DISH_LEGS);

      /* dealt only when asked for, so a night without them draws exactly as before */
      const asked = (k) => (cfg.minis || []).indexOf(k) > -1;
      const pnLevels = pinLevelsOf(cfg);
      const pnDeck = asked('pin') ? levelDeck(ok.pin, cfg.pickPin, pnLevels, PIN_LEGS, true) : [];   // a warm-up first, as flags and maps
      const apLevels = airportLevelsOf(cfg);
      const apDeck = asked('airport') ? levelDeck(ok.airport, cfg.pickAirport, apLevels, AIRPORT_LEGS) : [];
      const mrLevels = majorityLevelsOf(cfg);
      /* (each night its own order of the four options: in the bank the right one is first far more often than last;
         5 Nov content review) */
      const mrDeck = (asked('majority') ? levelDeck(ok.majority, cfg.pickMajority, mrLevels, MAJORITY_N) : [])
        .map(q => Array.isArray(q.options) ? Object.assign({}, q, { options:shuffle(q.options.slice()) }) : q);
    
      /* the never-together groups across the night: the rounds' questions first, then each game's legs in turn */
      const inNight = new Set();
      { rounds.forEach(r => r.q.forEach(q => inNight.add(q.id)));
        unclash(cp, spare, inNight); unclash(ssLegs, ssSpare, inNight); unclash(mpLegs, mpSpare, inNight);
        unclash(fgLegs, fgSpare, inNight); unclash(dsLegs, dsSpare, inNight);
        const pnL = pnDeck.slice(0, PIN_LEGS), pnS = pnDeck.slice(PIN_LEGS); unclash(pnL, pnS, inNight); pnDeck.splice(0, pnDeck.length, ...pnL, ...pnS);
        const apL = apDeck.slice(0, AIRPORT_LEGS), apS = apDeck.slice(AIRPORT_LEGS); unclash(apL, apS, inNight); apDeck.splice(0, apDeck.length, ...apL, ...apS);
        const mrL = mrDeck.slice(0, MAJORITY_N), mrS = mrDeck.slice(MAJORITY_N); unclash(mrL, mrS, inNight); mrDeck.splice(0, mrDeck.length, ...mrL, ...mrS); }
      /* Russian Roulette's barrels, last: clear of everything else tonight (6 chambers; 8 with 7 or 8 teams) */
      const rrN = cfg.rouletteChambers === 8 ? 8 : 6;
      const rrDeck = asked('roulette') ? rouletteDeck(cfg, rrN, ROULETTE_LAPS + ROULETTE_SPARE, inNight) : [];
      const rrOne = !cfg.rouletteChambers && rrDeck.length >= ROULETTE_LAPS;
      const rrQs = rrOne ? Array.from({ length:ROULETTE_LAPS }, () => ({ ch:rrDeck[0].ch, bullet:rrDeck[0].bullet, bid:0 })) : rrDeck.slice(0, ROULETTE_LAPS);
      const rrSpareQs = rrOne ? rrDeck.slice(1) : rrDeck.slice(ROULETTE_LAPS);
      /* What Do You See?'s pictures (clear of the night's never-together groups) */
      /* (cfg.seeLegs: 3 to 8 teams play 12 pictures, two teams 9: the owner, 12 Nov) */
      const seDeck = asked('see') ? seeDeck(cfg, cfg.seeLegs) : { qs:[], spare:[] };
      const foDeck = asked('fool') ? foolDeck(cfg.foolLegs) : { qs:[], spare:[] };
      unclash(seDeck.qs, seDeck.spare, inNight);
      /* Fool Me Twice's facts clear of the never-together groups too (two farting facts, two smuggled into space: the
         owner, 16 Nov), a normal one for a normal one, a hard for a hard; and no spare that clashes with the night */
      if(foDeck.qs.length){ const hard = (q) => q.level === 'hard';
        const nL = foDeck.qs.filter(q => !hard(q)), hL = foDeck.qs.filter(hard), nS = foDeck.spare.filter(q => !hard(q)), hS = foDeck.spare.filter(hard);
        unclash(nL, nS, inNight); unclash(hL, hS, inNight);
        /* (the spares kept clear of each other too: a Change fact, then a tie's extra fact, could bring in both) */
        const sp = new Set(inNight); foDeck.qs = nL.concat(hL);
        foDeck.spare = nS.concat(hS).filter(q => { if(clashesWith(q.id, sp)) return false; sp.add(q.id); return true; }); }
      /* Secret Stakes' themes, after everything else (it's the last game): three rounds and a spare */
      const skDeck = asked('stakes') ? stakesDeck(cfg, STAKES_ROUNDS + STAKES_SPARE, inNight) : [];
      const hasStakes = skDeck.length >= STAKES_ROUNDS;

      const mk = (t, color) => ({
        name:t.name, captain:t.captain, players:t.players,
        score:0, ll:{ friend:true, dip:true, dbl:true }, color
      });
    
      /* Which mini-games the host actually asked for, in a fixed order so the
         plan is stable, minus any that cannot run on this bank. */
      const wanted = (cfg.minis || []).slice();
      const inter  = INTERLEAVED.filter(k => wanted.indexOf(k) > -1)
                                .filter(k => k !== 'closest' || cp.length)
                                .filter(k => k !== 'auction' || auctionPool().length)
                                .filter(k => k !== 'saysame' || ssLegs.length)
                                .filter(k => k !== 'map' || mpLegs.length)
                                .filter(k => k !== 'flag' || fgLegs.length)
                                .filter(k => k !== 'dish' || dsLegs.length)
                                .filter(k => k !== 'pin' || pnDeck.length)
                                .filter(k => k !== 'airport' || apDeck.length)
                                .filter(k => k !== 'majority' || mrDeck.length)
                                .filter(k => k !== 'roulette' || rrDeck.length >= ROULETTE_LAPS)
                                .filter(k => k !== 'see' || seDeck.qs.length)
                                .filter(k => k !== 'fool' || foDeck.qs.length);   // (19 Nov review: it was planned with no facts)
      const hasBattle = wanted.indexOf('battle') > -1;
      /* no standard rounds: the mini-games simply run back to back, from the start */
      const plan = rounds.length ? planMinis(rounds.length, inter) : inter.map(k => ({ key:k, after:0 }));
      const M = inter.length + (hasBattle ? 1 : 0);
    
      const night = {
        id:uid(), startedAt:new Date().toISOString(), cfg,
        teams:[mk(cfg.teamA, 'a'), mk(cfg.teamB, 'b')],
        rounds,
        plan,                      // [{key, after}] for the interleaved ones
        hasBattle,
        miniPts: miniPointValue(rounds.length, M, hasBattle),
        battlePts: miniPointValue(rounds.length, M, hasBattle),
        done:{},                   // key -> true once that mini-game has finished
        mini:{ qs:cp, spare, base:cp.length, i:0, wins:[0, 0], subs:[], delta:[0, 0], done:false, awarded:false, tieLegs:0 },
        saySame:{ qs:ssLegs, spare:ssSpare, base:ssLegs.length, i:0, wins:[0, 0], subs:[], done:false, awarded:false, tieLegs:0 },
        mapGame:{ levels:mapLevelsOf(cfg), qs:mpLegs, spare:mpSpare, base:mpLegs.length, i:0, wins:[0, 0], subs:[], done:false, awarded:false, tieLegs:0 },
        flagGame:{ levels:fgLevels, qs:fgLegs, spare:fgSpare, base:fgLegs.length, i:0, wins:[0, 0], subs:[], done:false, awarded:false, tieLegs:0 },
        dishGame:{ levels:dsLevels, qs:dsLegs, spare:dsSpare, base:dsLegs.length, i:0, wins:[0, 0], subs:[], done:false, awarded:false, tieLegs:0, leg:dishLeg() },
        /* Drop the Pin: km off, all legs added up (the summary shows it) */
        pinGame:{ levels:pnLevels, qs:pnDeck.slice(0, PIN_LEGS), spare:pnDeck.slice(PIN_LEGS), base:Math.min(PIN_LEGS, pnDeck.length), i:0, wins:[0, 0], subs:[], km:[0, 0], done:false, awarded:false, tieLegs:0 },
        airportGame:{ levels:apLevels, qs:apDeck.slice(0, AIRPORT_LEGS), spare:apDeck.slice(AIRPORT_LEGS), base:Math.min(AIRPORT_LEGS, apDeck.length), i:0, wins:[0, 0], subs:[], done:false, awarded:false, tieLegs:0 },
        /* Majority Rules: n = how many are on each team's list (fixed at Start); right / of = answers right, answers there were */
        majorityGame:{ levels:mrLevels, qs:mrDeck.slice(0, MAJORITY_N), spare:mrDeck.slice(MAJORITY_N), base:Math.min(MAJORITY_N, mrDeck.length), i:0, wins:[0, 0], n:[0, 0], right:[0, 0], of:[0, 0], subs:[], done:false, awarded:false, tieLegs:0 },
        /* Russian Roulette: qs its laps (a barrel each); pts the game's own points; had: each team's themes so far;
           bulletLap: with two teams, the one lap the bullet lands in a team's chamber; fired: bullets that hit a team */
        /* (two teams play one barrel all game, two chambers a spin, so the bullet is drawn by the third: 11 Nov, the
           owner. 3-8 teams draw too many chambers a spin for that: a new barrel each spin) */
        rouletteGame:{ n:rrN, qs:rrQs, spare:rrSpareQs, base:Math.min(ROULETTE_LAPS, rrDeck.length), i:0,
          wins:[0, 0], pts:[0, 0], had:[[], []], bulletLap:rrDeck.length ? Math.floor(rand() * Math.min(ROULETTE_LAPS, rrDeck.length)) : 0, fired:0,
          subs:[], done:false, awarded:false, tieLegs:0 },
        /* Secret Stakes: rounds of {themes, qs: per theme {easy, medium, hard, expert}}; unit: one bet, fixed when it
           starts; picks: each team's bet this round ({k: the theme, level}); log: every round's result; net: each
           team's total won or lost */
        /* What Do You See?: legs of pictures, as the flags */
        seeGame:{ levels:seeLevelsOf(cfg), kinds:seeKindsOf(cfg), qs:seDeck.qs, spare:seDeck.spare, base:seDeck.qs.length, i:0, wins:[0, 0], fast:[0, 0], subs:[], done:false, awarded:false, tieLegs:0 },
        /* Fool Me Twice: facts; pts: each team's points in this game (finding the truth, fooling, falling for a predicted lie) */
        foolGame:{ qs:foDeck.qs, spare:foDeck.spare, base:foDeck.qs.length, i:0, pts:[0, 0], wins:[0, 0], subs:[], done:false, awarded:false, tieLegs:0 },
        hasStakes,
        stakesGame:{ rounds:skDeck.slice(0, STAKES_ROUNDS), spare:skDeck.slice(STAKES_ROUNDS), base:Math.min(STAKES_ROUNDS, skDeck.length), i:0, unit:1,
          picks:[null, null], log:[], net:[0, 0], done:false },
        auction:null,
        r:0, seat:0, sub:'intro', miniPlayed:false,
        battle:null,
        sd:null, screen:'roundIntro'
      };
      return cfg.losers ? losersInit(night, cfg) : night;
    }
    /* THE LOSERS PICK (30 Nov, the owner): one game, or one trivia round, dealt as it's picked, at the level picked,
       clear of everything tonight has asked or holds (and of what would give one of those away) */
    function dealPick(g, cfg){ return withOnly(battleSpent(g), () => buildGame(cfg)); }
    /* (3 to 8 teams: what's spent comes from its own night, and a deal of its own: lib/many/useTvMany.ts) */
    function withOnly(spent, fn){
      only = ctx.bank().filter(q => !spent.has(q.id) && !clashesWith(q.id, spent));
      try { return fn(); } finally { only = null; }
    }

    /* 27 Oct: what's nearly played out, for the "bank is getting thin" note. A game type is thin with
       less than one game's worth of unplayed questions left (at any level), and only if played ones are
       what's missing (a reset would help). Standard rounds: once half the themes or more are down to
       under two rounds' worth. legs: a front end's own lengths (Party plays some shorter). */
    function thinBank(legs){
      if(!ctx.noRepeat()) return [];
      const n = Object.assign({}, LEGS, { battle:BATTLE_N * 2 }, legs || {});
      const left = (test) => { const all = bank().filter(test); return { all:all.length, fresh:all.filter(isFresh).length }; };
      const out = [];
      const std = (q) => q.type === 'standard';
      const themes = bank().filter(std).map(q => q.theme).filter((t, i, a) => a.indexOf(t) === i);
      const low = themes.filter(t => { const c = left(q => std(q) && q.theme === t); return c.fresh < 4 && c.all > c.fresh; });
      if(themes.length && low.length * 2 >= themes.length) out.push({ key:'standard', left:themes.length - low.length, of:themes.length });
      const tests = { closest:q => q.type === 'closest', auction:q => q.type === 'auction',
        saysame:q => q.type === 'saysame' && (q.pool || []).length >= 2, map:ok.map, flag:ok.flag, dish:ok.dish,
        pin:ok.pin, airport:ok.airport, majority:ok.majority, see:ok.see,
        battle:q => std(q) && BATTLE_SKIP_THEMES.indexOf(q.theme) < 0 && (q.difficulty === 'easy' || q.difficulty === 'medium') };
      Object.keys(tests).forEach(k => { const c = left(tests[k]); if(c.fresh < n[k] && c.all > c.fresh) out.push({ key:k, left:c.fresh, need:n[k] }); });
      /* Secret Stakes: the broad themes that can still fill all four levels with unplayed questions (a game shows 9) */
      { const at = (t, l, fresh) => bank().some(q => std(q) && q.theme === t && q.difficulty === l && (!fresh || isFresh(q)));
        const all = ROULETTE_THEMES.filter(t => STAKES_LEVELS.every(l => at(t, l, false)));
        const fresh = all.filter(t => STAKES_LEVELS.every(l => at(t, l, true))).length, need = STAKES_ROUNDS * STAKES_THEMES;
        if(fresh < need && all.length > fresh) out.push({ key:'stakes', left:fresh, need }); }
      return out;
    }

    /* ctx.suddenOk: questions that can't be played in sudden death (Party: the ones a person must judge) */
    const suddenOk = ctx.suddenOk || (() => true);
    /* the comeback's questions: easy ones (typed, checked by the app), from the themes everybody knows (17 Nov, the
       owner: "only common themes": no Sexy Time, Rave Culture, Lebanon, Friends, Geek & Gamer and the like, which a
       team may never have picked), none of tonight's (taken: their ids), fresh ones first, and each from a different
       theme where it can. The first COMEBACK_LEGS are played, the rest are spares for "Change question" */
    const COMEBACK_THEMES = ['General Knowledge', 'Geography', 'History', 'Science', 'Nature', 'Food & Drink', 'Sports', 'Music', 'Movies'];
    function comebackDeck(taken, n){
      const free = (q) => q.type === 'standard' && q.theme !== 'Know the Host' && !taken.has(q.id) && suddenOk(q) && !clashesWith(q.id, taken);
      const common = (q) => COMEBACK_THEMES.indexOf(q.theme) > -1;
      /* in this order, as many of each as it takes (18 Nov, the owner): unplayed easy ones; then unplayed medium ones;
         then easy ones already played on this TV. Never a hard one. Within each, a theme at most once while there
         are themes left */
      const tiers = [q => q.difficulty === 'easy' && isFresh(q), q => q.difficulty === 'medium' && isFresh(q), q => q.difficulty === 'easy'];
      const out = [], got = new Set();
      for(const tier of tiers){
        if(out.length >= n) break;
        const pool = shuffle(bank().filter(q => free(q) && common(q) && tier(q) && !got.has(q.id))), first = [], rest = [], seen = {};
        out.forEach(q => { seen[q.theme] = true; });
        pool.forEach(q => { if(!seen[q.theme]){ seen[q.theme] = true; first.push(q); } else rest.push(q); });
        first.concat(rest).forEach(q => { if(out.length < n){ out.push(q); got.add(q.id); } });
      }
      return out;
    }
    return { bank, shuffle, isFresh, clashesWith, suddenOk, comebackDeck, matchDiff, pairsFor, closestPool, capacity, battlePool, battleReady, buildBattle,
             auctionPool, auctionDeck, saySamePool, commonOf, drawSaySame, saySameDeck,
             mapLevelsOf, mapAt, mapPool, mapDeck, flagLevelsOf, flagPool, flagDeck,
             dishLevelsOf, dishPool, dishDeck, dealPick, withOnly, pinLevelsOf, pinPool, airportLevelsOf, airportPool, majorityLevelsOf, rouletteDeck, stakesDeck, seeDeck, foolDeck, seeLevelsOf, seeKindsOf, diffOf, pickedPair, dishLeg, buildGame, thinBank };
  }


  /* ================================================================== moves
     Step 1c: the game's moves. play(g, action) changes the game `g` in place
     and returns what the screen should do about it, in order:
       { go:'screen' }            show that screen
       { render:true }            redraw the current one
       { toast:'text', ms }       the pop-up message
       { sound:'correct'|'wrong'|'soft'|'point' }
       { timer:'stop'|'pause'|'resume' }
       { next:true }              this mini-game is finished — on to whatever comes next
     The app carries these out on the TV and the phones (party/lib/tvGame.ts). A move that isn't allowed right now returns []
     or just a toast saying why.
       { used:q }                 mark that question as played
       { finalize:true }          the night is over — save it and show the final
       { host:[moments], vars }   Imad says something (one of his lines)
       { shake:true }             the screen shakes (a stolen point)
       { lifeline:'friend'|'dip' } open that lifeline's card
     Every move of the night is here: the standard rounds, every mini-game,
     the Battle, sudden death, and the running order between them.          */

  /* the mini-game's points to one team, or split — once */
  function awardMini(g, s, w, fx){
    if(s.awarded) return;
    s.awarded = true;
    if(w === 'split'){
      /* "a point each" is a point each, whatever the game is worth (29 Oct: half of 1, rounded down, was 0) */
      g.teams[0].score += 1; g.teams[1].score += 1;
      s.award = [1, 1];
      s.verdict.note = 'Tied: a point each.';
      s.verdict.winner = null;
    } else {
      g.teams[w].score += g.miniPts;
      s.award = [w === 0 ? g.miniPts : 0, w === 1 ? g.miniPts : 0];
      s.verdict.winner = w;
    }
    s.verdict.needsHost = false;
    fx.push({ sound:'point' });
  }
  /* a mini-game's last button: refused while the points still need awarding */
  function finishMini(g, key, s){
    if(s.verdict && s.verdict.needsHost) return [{ toast:'Award the mini-game points first.' }];
    g.done[key] = true;
    return [{ next:true }];
  }
  /* a swap (or a new one for both): the next spare at the level of the one it replaces, so the deal's
     share of levels holds (25 Oct); none left there, the next spare at all */
  /* Change question's spare: one at the level of the question on show, else the next (every setup: 23 Nov) */
  const spareAt = (spare, level) => { const i = level != null ? spare.findIndex(q => q && q.level === level) : -1; return i > -1 ? i : spare.length ? 0 : -1; };
  /* Change question's words, one copy for every setup (the 3-to-8 game reads them too: 24 Nov, the merge) */
  const SWAP_WORDS = {
    flag:{ done:'New flag.', none:'No other flag left at this level.' },
    see:{ done:'New picture.', none:'No other picture left at these levels.' },
    pin:{ done:'New landmark.', none:'No other landmark left at these levels.' },
    airport:{ done:'New board.', none:'No other board left at these levels.' },
    map:{ done:'New map.', none:'No other map left at these levels.' },
    say:{ done:'New question.', none:'No other question left.' },
    dish:{ done:'New recipe.', none:'No other recipe left at these levels.' },
    majority:{ done:'New question.', none:'No other question left at these levels.' },
    /* (no levels said: Fool Me Twice's are its own, normal and hard, 25 Nov, the owner) */
    fool:{ done:'New fact.', none:'No other fact left.' },
    stakes:{ done:'Three new themes.', none:'No other themes left.' },
    /* (the Comeback: the same words in every setup, 25 Nov, the owner) */
    comeback:{ done:'New question.', none:'No other question left.' },
  };
  const spareLike = (s) => { const cur = s.qs[s.i], i = spareAt(s.spare, cur && cur.level); return s.spare.splice(i, 1)[0]; };
  const freshLeg = () => ({ shown:1, out:[false, false], buzz:null, calls:[], k:0 });

  /* ---- decided early: keep playing for fun, or stop there ----
     Party asks once a mini-game can't be lost any more (the lead is bigger
     than the legs left). Either way the winner is paid there and then; legs
     played "for fun" still count on the mini-game's own scoreboard, never on
     the night's score. s.fun: the rest is for fun; s.asked: already asked.  */
  const LEGGED = {
    closest:{ s:(g) => g.mini, q:'miniQ', summary:'miniSummary', left:(s) => s.base - s.i, unit:'question' },
    saysame:{ s:(g) => g.saySame, q:'sayQ', summary:'saySummary', left:(s) => s.base - s.i, unit:'question' },
    flag:{ s:(g) => g.flagGame, q:'flagQ', summary:'flagSummary', left:(s) => s.base - s.i, unit:'flag' },
    map:{ s:(g) => g.mapGame, q:'mapQ', summary:'mapSummary', left:(s) => s.base - s.i, unit:'map' },
    dish:{ s:(g) => g.dishGame, q:'dishQ', summary:'dishSummary', left:(s) => s.base - s.i, unit:'recipe' },
    pin:{ s:(g) => g.pinGame, q:'pinQ', summary:'pinSummary', left:(s) => s.base - s.i, unit:'landmark' },
    airport:{ s:(g) => g.airportGame, q:'airportQ', summary:'airportSummary', left:(s) => s.base - s.i, unit:'board' },
    see:{ s:(g) => g.seeGame, q:'seeQ', summary:'seeSummary', left:(s) => s.base - s.i, unit:'picture' },
    auction:{ s:(g) => g.auction, q:'auctionBid', summary:'auctionResult', left:(s) => s.n - s.leg - 1, unit:'category' }
  };
  /* -> { winner, spare } when this mini-game is settled with legs still to play, else null */
  function decidedEarly(g, key){
    const L = LEGGED[key], s = L && L.s(g);
    if(!s || s.fun || s.asked) return null;
    const left = L.left(s), lead = Math.abs(s.wins[0] - s.wins[1]);
    if(left <= 0 || lead <= left) return null;
    return { winner:s.wins[0] > s.wins[1] ? 0 : 1, spare:left };
  }
  /* pay the winner of a mini-game decided early (once) */
  function payEarly(g, key, s, d, fx){
    const u = LEGGED[key].unit, note = 'Won with ' + d.spare + ' ' + (d.spare > 1 ? u.replace(/y$/, 'ie') + 's' : u) + ' still to play.';
    if(key === 'auction'){
      if(!s.awarded){ s.awarded = true; s.winner = d.winner; s.award = [d.winner === 0 ? g.miniPts : 0, d.winner === 1 ? g.miniPts : 0]; g.teams[d.winner].score += g.miniPts; fx.push({ sound:'point' }); }
      return;
    }
    if(!s.awarded){ s.verdict = { winner:d.winner, needsHost:false, note }; awardMini(g, s, d.winner, fx); }
  }
  /* a leg played for fun: the next one, or the summary (the points were paid when it was decided) */
  function funLeg(s, q, summary, fx){
    if(s.i < s.base){ fx.push({ go:q }); return fx; }
    s.done = true;
    if(s.verdict) s.verdict.note = (s.verdict.note ? s.verdict.note + ' ' : '') + 'The rest was played for fun.';
    fx.push({ go:summary });
    return fx;
  }
  const other = (t) => t === 0 ? 1 : 0;

  /* ---- Russian Roulette (9 Nov, the owner) ----
     Each lap the barrel spins and every team lands on a chamber of its own; the chambers nobody drew stay dark.
     Whether the bullet is in one of theirs: two teams, one bullet in the whole game (in its lap it's always a team's
     chamber; the other laps it sits in a dark one); three teams or more, wherever it falls, but if no bullet has hit
     anyone by the last lap, that one does. A tie-breaker lap: wherever it falls.
     s: the game ({i, base, bulletLap, fired}); k: teams -> true (a team draws it), false (nobody does), null */
  function rouletteHit(s, k){
    if(s.i >= s.base) return null;
    if(k === 2) return s.i === s.bulletLap;
    return s.i === s.base - 1 && !s.fired ? true : null;
  }
  /* the spin: lap.draw[t], the chamber team t lands on. The bullet first (in a team's chamber k times in n, where it
     falls), then the rest at random; a team that has already had a chamber's theme this game gets another if it can */
  /* used: chambers already drawn from this barrel (two teams play one barrel all game: 11 Nov, the owner) */
  function rouletteSpin(lap, k, hit, had, shuffle, used){
    shuffle = shuffle || shuffleWith;
    const n = lap.ch.length, b = lap.bullet, idx = (m) => Array.from({ length:m }, (_, j) => j);
    const free = idx(n).filter(j => !(used || []).includes(j)), hasB = free.includes(b);
    /* in a team's chamber: as the lap says (hit), else k times in the chambers left; and always when there's no other
       chamber left for a team (the barrel's last spin) */
    let bulletIn = hasB && (hit === true || (hit == null && shuffle(free.slice()).indexOf(b) < k));
    if(hasB && free.length - 1 < k) bulletIn = true;
    let best = null;
    for(let x = 0; x < 16; x++){
      const rest = shuffle(free.filter(j => j !== b)), who = bulletIn ? shuffle(idx(k))[0] : -1;
      const draw = idx(k).map(t => (t === who ? b : rest.shift()));
      const rep = draw.filter((j, t) => ((had && had[t]) || []).indexOf(lap.ch[j].theme) > -1).length;
      if(!best || rep < best.rep) best = { draw, rep };
      if(!rep) break;
    }
    return best.draw;
  }
  /* a chamber's points: right on Medium 2, on Hard 3; the bullet right +5, wrong or no answer -3 (a total can go
     below 0: 9 Nov, the owner). A tie-breaker spin has no bullet */
  function roulettePts(lap, j, ok){
    if(j === lap.bullet && !lap.blank) return ok ? 5 : -3;
    return ok ? (lap.ch[j].level === 'medium' ? 2 : 3) : 0;
  }
  /* a spin settled, the same in every setup (27 Nov, the merge): each team's call as it stands (k teams), what each
     chamber paid, the team that drew the bullet (-1: nobody), the theme each team had (the next spin avoids it); the
     lap keeps its calls and points */
  function rouletteSettle(lap, ok, k){
    const calls = Array.from({ length:k }, (_, t) => !!(ok && ok[t]));
    const got = calls.map((o, t) => roulettePts(lap, lap.draw[t], o));
    lap.ok = calls; lap.got = got;
    return { ok:calls, got, hit:lap.draw.indexOf(lap.bullet), themes:lap.draw.map(j => lap.ch[j].theme) };
  }
  /* Change question (22 Nov, the owner): the question on show in each team's chamber gives way to the chamber's
     spare, the same theme and level; the barrel, the spin and who drew what stay. Every setup. false: a drawn chamber
     has no spare left (nothing changes) */
  function rouletteSwapQs(lap){
    if(!lap || !lap.draw) return false;
    const js = lap.draw.filter((j, x, a) => j != null && a.indexOf(j) === x);
    if(!js.length || js.some(j => !lap.ch[j] || !(lap.ch[j].alt || []).length)) return false;
    js.forEach(j => { const c = lap.ch[j]; lap.ch[j] = Object.assign({}, c, { q:c.alt[0], alt:c.alt.slice(1) }); });
    return true;
  }
  /* two teams: the lap on now, spun and up */
  /* the chambers already drawn from this lap's barrel (the laps sharing it: bid) */
  function rouletteUsed(s, i){
    const lap = s.qs[i];
    if(!lap || lap.bid == null) return [];
    return s.qs.slice(0, i).filter(l => l && l.bid === lap.bid).reduce((a, l) => a.concat(l.draw || []), []);
  }
  function rouletteGo(g, env, fx){
    const s = g.rouletteGame, lap = s.qs[s.i], D = env && env.deal;
    /* (a tie-breaker spin has no bullet: 9 Nov, the owner) */
    if(s.i >= s.base) lap.blank = true;
    lap.draw = rouletteSpin(lap, 2, s.i >= s.base ? false : rouletteHit(s, 2), s.had, D && D.shuffle, rouletteUsed(s, s.i));
    fx.push({ go:'rouletteQ' });
    return fx;
  }
  /* after a lap: the next one; after the third, the most points wins (level: one more lap, or a point each) */
  function rouletteAfterLap(g, env, fx){
    const s = g.rouletteGame;
    if(s.i < s.base) return rouletteGo(g, env, fx);
    /* nobody above 0: nobody wins, nothing paid, as with 3-8 teams (the owner, 14 Nov) */
    if(Math.max(s.pts[0], s.pts[1]) <= 0){
      s.done = true; s.awarded = true; s.award = [0, 0];
      s.verdict = { winner:null, needsHost:false, note:'Nobody scored above 0: no points this time.' };
      fx.push({ go:'rouletteSummary' });
      return fx;
    }
    if(s.pts[0] === s.pts[1]){ fx.push({ go:'rouletteTie' }); return fx; }
    const w = s.pts[0] > s.pts[1] ? 0 : 1;
    s.done = true;
    s.verdict = { winner:w, needsHost:false,
      note:s.tieLegs ? 'Settled by ' + (s.tieLegs === 1 ? 'a tie-breaker spin' : s.tieLegs + ' tie-breaker spins') + '.' : '' };
    awardMini(g, s, w, fx);
    fx.push({ go:'rouletteSummary' });
    return fx;
  }

  /* ---- Guess the Flag ---- */
  function flagAfterLeg(g, fx){
    const s = g.flagGame;
    if(s.fun) return funLeg(s, 'flagQ', 'flagSummary', fx);
    const out = bestOf(s);
    if(out === 'next'){ fx.push({ go:'flagQ' }); return fx; }
    if(out === 'level'){
      if(s.spare && s.spare.length){
        s.qs.push(s.spare.shift());
        s.tieLegs++;
        fx.push({ toast:s.wins[0] ? 'Tied at ' + s.wins[0] + ' each — next flag decides it.' : 'Nobody on the board yet — next flag.', ms:3600 });
        fx.push({ go:'flagQ' });
        return fx;
      }
      s.done = true;
      s.verdict = { winner:null, needsHost:true, note:'Still tied, and there are no flags left at this level. Your call.' };
      fx.push({ go:'flagSummary' });
      return fx;
    }
    const winner = out.winner;
    s.done = true;
    s.verdict = { winner, needsHost:false,
      note:s.tieLegs ? 'Settled by ' + (s.tieLegs === 1 ? 'a tie-breaker flag' : s.tieLegs + ' tie-breaker flags') + '.'
         : s.i < s.base ? 'Won with ' + (s.base - s.i) + ' flag' + (s.base - s.i > 1 ? 's' : '') + ' still to play.' : '' };
    awardMini(g, s, winner, fx);
    fx.push({ go:'flagSummary' });
    return fx;
  }

  /* ---- What Do You See?: 12 pictures, the most takes it. Tied at the end (12 Nov, the owner: the first to buzz
     wins): the team whose right buzzes were faster all told; nobody on the board (or the very same time), as Guess the
     Flag: the next spare picture decides it ---- */
  function seeAfterLeg(g, fx){
    const s = g.seeGame;
    if(s.fun) return funLeg(s, 'seeQ', 'seeSummary', fx);
    const out = bestOf(s);
    if(out === 'next'){ fx.push({ go:'seeQ' }); return fx; }
    const f = s.fast || [0, 0];
    if(out === 'level' && s.wins[0] > 0 && f[0] !== f[1]){
      const w = f[0] < f[1] ? 0 : 1;
      s.done = true;
      s.verdict = { winner:w, needsHost:false, note:'Tied at ' + s.wins[0] + ' each: ' + g.teams[w].name + ' buzzed faster.' };
      awardMini(g, s, w, fx);
      fx.push({ go:'seeSummary' });
      return fx;
    }
    if(out === 'level'){
      if(s.spare && s.spare.length){
        s.qs.push(s.spare.shift());
        s.tieLegs++;
        fx.push({ toast:s.wins[0] ? 'Tied at ' + s.wins[0] + ' each — the next picture decides it.' : 'Nobody on the board yet — next picture.', ms:3600 });
        fx.push({ go:'seeQ' });
        return fx;
      }
      s.done = true;
      s.verdict = { winner:null, needsHost:true, note:'Still tied, and there are no pictures left at these levels. Your call.' };
      fx.push({ go:'seeSummary' });
      return fx;
    }
    s.done = true;
    s.verdict = { winner:out.winner, needsHost:false,
      note:s.tieLegs ? 'Settled by ' + (s.tieLegs === 1 ? 'a tie-breaker picture' : s.tieLegs + ' tie-breaker pictures') + '.'
         : s.i < s.base ? 'Won with ' + (s.base - s.i) + ' picture' + (s.base - s.i > 1 ? 's' : '') + ' still to play.' : '' };
    awardMini(g, s, out.winner, fx);
    fx.push({ go:'seeSummary' });
    return fx;
  }

  /* ---- Guess the Cocktail or Dish ---- */
  function dishEndLeg(g, w, fx){
    const s = g.dishGame, q = s.qs[s.i];
    fx.push({ timer:'stop' });
    s.subs.push({ q, winner:w });
    s.leg.shown = q.ings.length;
    if(w === 'none') fx.push({ toast:'Nobody got it.' });
    else {
      s.wins[w]++;
      fx.push({ sound:'correct' });
      fx.push({ toast:g.teams[w].name + ' take ' + (s.i < s.base ? 'number ' + (s.i + 1) : 'the tie-breaker') + '.' });
    }
    fx.push({ go:'dishReveal' });
    return fx;
  }
  function dishAfterLeg(g, fx){
    const s = g.dishGame;
    s.leg = freshLeg();
    if(s.fun) return funLeg(s, 'dishQ', 'dishSummary', fx);
    const out = bestOf(s);
    if(out === 'next'){ fx.push({ go:'dishQ' }); return fx; }
    /* level: the table decides — one more to settle it, or a point each */
    if(out === 'level'){ fx.push({ go:'dishTie' }); return fx; }
    s.done = true;
    s.verdict = { winner:out.winner, needsHost:false,
      note:s.tieLegs ? 'Settled by ' + (s.tieLegs === 1 ? 'a tie-breaker' : s.tieLegs + ' tie-breakers') + '.' : '' };
    awardMini(g, s, out.winner, fx);
    fx.push({ go:'dishSummary' });
    return fx;
  }

  /* ---- Guess the Map ---- */
  function mapAfterLeg(g, fx){
    const s = g.mapGame;
    if(s.fun) return funLeg(s, 'mapQ', 'mapSummary', fx);
    const out = bestOf(s);
    if(out === 'next'){ fx.push({ go:'mapQ' }); return fx; }
    /* tied after the three (or after a tie-breaker): the host reads the room —
       another map, or stop here with a point each */
    if(out === 'level'){ fx.push({ go:'mapTie' }); return fx; }
    s.done = true;
    s.verdict = { winner:out.winner, needsHost:false,
      note:s.tieLegs ? 'Settled by ' + (s.tieLegs === 1 ? 'a tie-breaker map' : s.tieLegs + ' tie-breaker maps') + '.'
         : s.i < s.base ? 'Won with ' + (s.base - s.i) + ' map' + (s.base - s.i > 1 ? 's' : '') + ' still to play.' : '' };
    awardMini(g, s, out.winner, fx);
    fx.push({ go:'mapSummary' });
    return fx;
  }

  /* ---- Guess the Airport: as Guess the Flag (a typed name, the app checks it) ---- */
  function airportAfterLeg(g, fx){
    const s = g.airportGame;
    if(s.fun) return funLeg(s, 'airportQ', 'airportSummary', fx);
    const out = bestOf(s);
    if(out === 'next'){ fx.push({ go:'airportQ' }); return fx; }
    if(out === 'level'){
      if(s.spare && s.spare.length){
        s.qs.push(s.spare.shift());
        s.tieLegs++;
        fx.push({ toast:s.wins[0] ? 'Tied at ' + s.wins[0] + ' each — next board decides it.' : 'Nobody on the board yet — next one.', ms:3600 });
        fx.push({ go:'airportQ' });
        return fx;
      }
      s.done = true;
      s.verdict = { winner:null, needsHost:true, note:'Still tied, and there are no boards left at these levels. Your call.' };
      fx.push({ go:'airportSummary' });
      return fx;
    }
    s.done = true;
    s.verdict = { winner:out.winner, needsHost:false,
      note:s.tieLegs ? 'Settled by ' + (s.tieLegs === 1 ? 'a tie-breaker board' : s.tieLegs + ' tie-breaker boards') + '.'
         : s.i < s.base ? 'Won with ' + (s.base - s.i) + ' board' + (s.base - s.i > 1 ? 's' : '') + ' still to play.' : '' };
    awardMini(g, s, out.winner, fx);
    fx.push({ go:'airportSummary' });
    return fx;
  }

  /* ---- Majority Rules: every player answers; the team with more of its answers right wins ----
     Not legs: a team's score is its right answers out of all the answers it could have given
     (questions x the players on its list), so a team of 5 and a team of 6 are on the same footing
     (question by question, the steps of a small team, 80% or 100% and nothing between, would
     decide close calls). Level, to the answer: a tie-breaker question, or the table's call.
     The shares, whole percent, ride in `wins` for the screens. */
  const mrShare = (s, t) => (s.of[t] ? s.right[t] / s.of[t] : 0);
  /* the same in every setup (27 Nov, the merge). list: the fixed list ({ name, team, off }); off: who counts on no
     question now (taken off), away: who's out of the room as it's asked; everyone else counts on it */
  function majorityFreeze(list, off, away){
    for(const e of list || []){ if((off || []).indexOf(e.name) > -1 || (away || []).indexOf(e.name) > -1) e.off = true; else delete e.off; }
  }
  /* this question so far, k teams: how many on each team count, have answered and are right; how each of the four was
     picked (counts) and by which team (byTeam). Someone not counted, or not on the list, never counts */
  function majorityTally(list, votes, q, k){
    const opts = (q && q.options) || [], z = () => Array.from({ length:k }, () => 0);
    const of = z(), answered = z(), right = z(), counts = opts.map(() => 0), byTeam = opts.map(z);
    for(const e of list || []){
      if(e.off) continue;
      of[e.team]++;
      const v = votes && votes[e.name];
      if(v == null) continue;
      answered[e.team]++;
      if(q && v === q.answer) right[e.team]++;
      const i = opts.indexOf(v);
      if(i > -1){ counts[i]++; byTeam[i][e.team]++; }
    }
    return { of, answered, right, counts, byTeam };
  }
  /* ...and at the reveal, each player's own count across the game, and their run of right answers (who: by name) */
  function majorityWho(who, list, votes, q){
    for(const e of list || []){
      if(e.off) continue;
      const w = (who[e.name] = who[e.name] || { r:0, of:0, team:e.team });
      w.of++;
      if(q && votes && votes[e.name] === q.answer){ w.r++; w.run = (w.run || 0) + 1; } else w.run = 0;
    }
    return who;
  }
  function mrAfter(g, fx){
    const s = g.majorityGame;
    s.wins = [0, 1].map(t => Math.round(100 * mrShare(s, t)));
    if(s.i < s.qs.length){ fx.push({ go:'majorityQ' }); return fx; }
    const a = s.right[0] * s.of[1], b = s.right[1] * s.of[0];   // the shares compared exactly
    const note = g.teams.map((tm, t) => tm.name + ': ' + s.right[t] + ' of ' + s.of[t] + ' right (' + s.wins[t] + '%)').join(', ') + '.';
    if(a === b){
      if(s.spare && s.spare.length){
        s.qs.push(s.spare.shift());
        s.tieLegs++;
        /* (no toast: the game stops on its own tie screen first, "Tied at N each", which clears it) */
        fx.push({ go:'majorityQ' });
        return fx;
      }
      s.done = true;
      s.verdict = { winner:null, needsHost:true, note:'Still tied, and there are no questions left at these levels. Your call. ' + note };
      fx.push({ go:'majoritySummary' });
      return fx;
    }
    s.done = true;
    s.verdict = { winner:a > b ? 0 : 1, needsHost:false, note:(s.tieLegs ? 'Settled by ' + (s.tieLegs === 1 ? 'a tie-breaker question' : s.tieLegs + ' tie-breaker questions') + '. ' : '') + note };
    awardMini(g, s, s.verdict.winner, fx);
    fx.push({ go:'majoritySummary' });
    return fx;
  }

  /* ---- Drop the Pin: the nearer pin takes the leg ----
     Great-circle distance, in km (haversine, Earth's mean radius). The same distance as the screen
     shows it (to the km) is a tie. */
  function kmBetween(a, b){
    const R = 6371.0088, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  const isPin = (p) => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180;
  /* each team's pin, to the km (null: no pin): every setup; the nearest takes it, the same km is tied (27 Nov, the merge) */
  const pinOffs = (q, pins) => pins.map(p => (isPin(p) ? Math.round(kmBetween(p, q)) : null));
  /* -> { km:[a|null, b|null], w } for this leg's two pins */
  function pinLeg(q, pins){
    const km = [0, 1].map(t => isPin(pins[t]) ? kmBetween(pins[t], q) : null);
    return { km, w:nearestTwo(pinOffs(q, [pins[0], pins[1]])) };
  }
  const PIN_END = { what:'landmark', again:'pinQ', summary:'pinSummary', draw:(q) => q,
    dry:'Tied on legs, and there are no landmarks left at these levels for another tie-breaker. Your call.' };

  /* Closest To Wins, every setup (27 Nov, the merge): how far off a number is (to 12 figures, so 0.1 + 0.2 is 0.3 off
     nothing), each team's (null: no number), and who's nearest: every team at the nearest (any number of teams);
     with two, 'none', 'tie' or the team */
  const closestOff = (guess, answer) => Number(Math.abs(guess - answer).toPrecision(12));
  const closestOffs = (nums, answer) => nums.map(v => (v == null ? null : closestOff(v, Number(answer))));
  function nearest(d){
    const best = Math.min(...d.filter(x => x != null));
    return Number.isFinite(best) ? d.map((x, t) => (x === best ? t : -1)).filter(t => t >= 0) : [];
  }
  const nearestTwo = (d) => { const w = nearest(d); return !w.length ? 'none' : w.length > 1 ? 'tie' : w[0]; };

  /* ---- Closest To Wins and Don't Say the Same as Me ----
     Both play every leg; tied at the end means a tie-breaker leg from the
     spares while they last, then the host's call. */
  function legsFinish(g, s, o, fx){
    if(s.wins[0] === s.wins[1]){
      if(s.spare && s.spare.length){
        const q = o.draw(s.spare.shift());
        s.qs.push(q);
        fx.push({ used:q });
        s.tieLegs++;
        fx.push({ toast:'Tied after ' + (s.qs.length - 1) + ' legs — tie-breaker ' + o.what + '.', ms:3600 });
        fx.push({ go:o.again });            // s.i already points at the new one
        return fx;
      }
      s.done = true;
      s.verdict = { winner:null, needsHost:true, note:o.dry };
      fx.push({ go:o.summary });
      return fx;
    }
    const winner = s.wins[0] > s.wins[1] ? 0 : 1;
    s.done = true;
    s.verdict = { winner, needsHost:false,
      note:s.tieLegs ? 'Settled by ' + (s.tieLegs === 1 ? 'a tie-breaker leg' : s.tieLegs + ' tie-breaker legs') + '.' : '' };
    awardMini(g, s, winner, fx);
    fx.push({ go:o.summary });
    return fx;
  }
  const CLOSEST_END = { what:'question', again:'miniQ', summary:'miniSummary', draw:(q) => q,
    dry:'Tied on legs, and there are no spare Closest To questions left for another tie-breaker. Your call.' };

  /* ---- The Auction ---- */
  /* the next category off the deck; also "Change the category" — the
     skipped one goes to the back, not the bin */
  function auctionDraw(a, skip, fx){
    if(skip && a.q) a.deck.push(a.q);
    a.q = a.deck.shift() || a.q;
    if(a.q) fx.push({ used:a.q });
    a.bid = 0; a.by = null; a.count = 0;
    a.turn = a.leg % 2;                // the open alternates leg by leg
  }
  /* end of one leg: the bidder delivered or didn't; exactly one winner */
  function auctionResolve(g, fx){
    const a = g.auction;
    fx.push({ timer:'stop' });
    const made = a.count >= a.bid;
    const won  = made ? a.by : other(a.by);
    a.wins[won]++;
    a.legs.push({ q:a.q, bid:a.bid, by:a.by, count:a.count, made, won });
    fx.push({ sound:made ? 'correct' : 'wrong' }, { go:'auctionLeg' });
    return fx;
  }
  /* all legs played — the auction itself pays, not the legs */
  function auctionFinish(g, fx){
    const a = g.auction;
    a.done = true;
    a.winner = a.wins[0] > a.wins[1] ? 0 : 1;
    if(!a.awarded){
      a.awarded = true;
      a.award = [a.winner === 0 ? g.miniPts : 0, a.winner === 1 ? g.miniPts : 0];
      g.teams[a.winner].score += g.miniPts;
      fx.push({ sound:'point' });
    }
    fx.push({ go:'auctionResult' });
    return fx;
  }

  /* ---- Battle of the Captains ---- */
  /* everything already used tonight is off the table for the Battle */
  function battleSpent(g){
    const spent = new Set();
    g.rounds.forEach(r => r.q.forEach(q => spent.add(q.id)));
    (g.mini.qs || []).forEach(q => spent.add(q.id));
    (g.mini.spare || []).forEach(q => spent.add(q.id));
    (g.sdUsed || []).forEach(id => spent.add(id));
    /* (Secret Stakes comes after the Battle: its questions are dealt already, and stay its own) */
    const sk = g.stakesGame;
    if(sk) (sk.rounds || []).concat(sk.spare || []).forEach(R => (R.qs || []).forEach(set => Object.keys(set).forEach(l => spent.add(set[l].id))));
    const b = g.battle;
    if(b){
      b.qs.forEach(set => set.forEach(q => spent.add(q.id)));
      (b.tbUsed || []).forEach(id => spent.add(id));
      (b.dropped || []).forEach(id => spent.add(id));
    }
    /* Russian Roulette's barrels, and the questions a round's "Change this question" brought in or swapped away
       (19 Nov review: a Roulette question came back in the Battle with "never reuse" off) */
    const rr = g.rouletteGame; if(rr) (rr.qs || []).concat(rr.spare || []).forEach(lap => ((lap && lap.ch) || []).forEach(c => { if(c && c.q && c.q.id) spent.add(c.q.id); }));
    g.rounds.forEach(r => (r.swapSeen || []).forEach(id => spent.add(id)));
    /* the other games' questions too, so a question that gives one of them away (a never-together group) isn't dealt
       later: Fool Me Twice's facts, Majority Rules, What Do You See? (21 Nov, the owner's Fool Me Twice pairs) */
    for(const k of ['foolGame', 'majorityGame', 'seeGame', 'flagGame', 'mapGame', 'pinGame', 'airportGame', 'dishGame', 'saySame']){
      const G = g[k]; if(G) (G.qs || []).concat(G.spare || []).forEach(q => { if(q && q.id) spent.add(q.id); });
    }
    return spent;
  }
  /* everything tonight has asked or holds (the Battle's list), for a question dealt late: a round's swap, sudden death */
  const nightSpent = (g) => battleSpent(g);
  /* the Battle is worth double (games saved before that was so: the old value) */
  const battlePoints = (g) => g.battlePts || g.miniPts;
  function battleAward(g, fx){
    const b = g.battle;
    b.stage = 'done'; b.done = true;
    if(b.winner != null && !b.awarded){
      b.awarded = true;
      const pts = battlePoints(g);
      g.teams[b.winner].score += pts;
      b.award = [b.winner === 0 ? pts : 0, b.winner === 1 ? pts : 0];
      fx.push({ sound:'point' });
    }
    fx.push({ go:'battleSummary' });
    return fx;
  }
  /* level → a medium question, no clock, first captain in takes it; still
     level → another. bump === false swaps this tie-breaker instead. */
  function battleTieBreak(g, env, bump, fx){
    const b = g.battle, D = env.deal;
    let pool = D.battlePool(battleSpent(g), 'medium');
    if(!pool.length) pool = D.battlePool(battleSpent(g));
    if(!pool.length){
      b.stage = 'done'; b.done = true; b.winner = null;
      b.note = 'Still tied, and the bank is out of questions. Your call.';
      fx.push({ go:'battleSummary' }); return fx;
    }
    const q = D.shuffle(pool)[0];
    b.tbUsed.push(q.id);
    if(bump !== false) b.tbRounds++;
    b.stage = 'tie';
    b.tb = { q, n:b.tbRounds, shown:false };
    fx.push({ used:q }, { go:'battleTie' });
    return fx;
  }
  function battleFinish(g, env, fx){
    const b = g.battle;
    if(b.score[0] === b.score[1]) return battleTieBreak(g, env, undefined, fx);
    b.winner = b.score[0] > b.score[1] ? 0 : 1;
    return battleAward(g, fx);
  }

  /* ---- the end of the night, and sudden death ---- */
  /* tonight's themes first; wider only when they run dry */
  function suddenPool(g, D){
    const inGame = nightSpent(g);   // (with Russian Roulette's barrels and the swapped questions: 19 Nov review)
    g.rounds.forEach(r => r.q.forEach(q => inGame.add(q.id)));
    g.mini.qs.forEach(q => inGame.add(q.id));
    (g.sdUsed || []).forEach(id => inGame.add(id));
    /* (never one of tonight's Secret Stakes or Battle questions either, even with "never reuse" off: 14 Nov) */
    const add = (q) => { if(q && q.id) inGame.add(q.id); };
    const st = g.stakesGame; if(st) [...(st.rounds || []), ...(st.spare || [])].forEach(R => (R.qs || []).forEach(lv => Object.values(lv || {}).forEach(add)));
    const bt = g.battle; if(bt && bt.qs) bt.qs.forEach(side => (side || []).forEach(add));
    const themes = g.cfg.themes || [];
    const free = (q) => q.type === 'standard' && !inGame.has(q.id) && (!D.suddenOk || D.suddenOk(q)) && !(D.clashesWith && D.clashesWith(q.id, inGame));
    let pool = D.bank().filter(q => free(q) && themes.indexOf(q.theme) > -1 && D.isFresh(q));
    if(!pool.length) pool = D.bank().filter(q => free(q) && themes.indexOf(q.theme) > -1);
    if(!pool.length) pool = D.bank().filter(q => free(q) && D.isFresh(q));
    if(!pool.length) pool = D.bank().filter(free);
    return pool;
  }
  /* newLeg === false: "Change question", not another sudden-death question */
  function startSudden(g, env, newLeg, fx){
    const D = env.deal;
    const pool = suddenPool(g, D);
    if(!pool.length){
      if(newLeg === false){ fx.push({ toast:'No spare questions left to swap in.' }); return fx; }
      g.winner = null; fx.push({ finalize:true }); return fx;
    }
    const q = D.shuffle(pool)[0];
    g.sdUsed = (g.sdUsed || []).concat([q.id]);
    if(newLeg !== false) g.sdRounds = (g.sdRounds || 0) + 1;
    const offTheme = (g.cfg.themes || []).indexOf(q.theme) < 0;
    g.sd = { q, n:g.sdRounds, shown:false, offTheme };
    fx.push({ used:q });
    if(offTheme) fx.push({ toast:'Tonight\u2019s themes are out of spare questions — pulling from ' + q.theme + '.', ms:4200 });
    fx.push({ go:'sudden' });
    return fx;
  }
  function endGame(g, env, fx){
    if(g.teams[0].score === g.teams[1].score) return startSudden(g, env, undefined, fx);
    g.winner = g.teams[0].score > g.teams[1].score ? 0 : 1;
    fx.push({ finalize:true });
    return fx;
  }

  /* ---- the running order ---- */
  /* which TEAM sits in slot `seat` of a round (who answers first) */
  function seatTeam(g, round, seat, settings){
    const flip = settings && settings.alternateFirst && (round.n % 2 === 0);
    return flip ? (seat === 0 ? 1 : 0) : seat;
  }
  const pointValue = (round, owner) => round.dbl[owner] ? 2 : 1;
  /* every mini-game still owed after round r */
  const minisAfter = (g, r) => (g.plan || []).filter(p => p.after === r && !g.done[p.key]);
  function startMini(g, env, key, fx){
    if(key === 'closest'){ fx.push({ go:'miniIntro' }); return fx; }
    if(key === 'auction'){ MOVES['auction/build'](g, {}, env).forEach(f => fx.push(f)); fx.push({ go:'auctionIntro' }); return fx; }
    if(key === 'saysame'){ fx.push({ go:'sayIntro' }); return fx; }
    if(key === 'map'){ fx.push({ go:'mapIntro' }); return fx; }
    if(key === 'flag'){ fx.push({ go:'flagIntro' }); return fx; }
    if(key === 'dish'){ fx.push({ go:'dishIntro' }); return fx; }
    if(key === 'pin'){ fx.push({ go:'pinIntro' }); return fx; }
    if(key === 'airport'){ fx.push({ go:'airportIntro' }); return fx; }
    if(key === 'majority'){ fx.push({ go:'majorityIntro' }); return fx; }
    if(key === 'roulette'){ fx.push({ go:'rouletteIntro' }); return fx; }
    if(key === 'see'){ fx.push({ go:'seeIntro' }); return fx; }
    if(key === 'fool'){ fx.push({ go:'foolIntro' }); return fx; }
    if(key === 'battle'){ MOVES['battle/build'](g, {}, env).forEach(f => fx.push(f)); return fx; }
    if(key === 'stakes'){ stakesOpen(g); fx.push({ go:'stakesIntro' }); return fx; }
    return fx;
  }
  /* Secret Stakes coming up: one bet is worked out from the scoreboard as it stands now, and stays for the game */
  function stakesOpen(g){
    const s = g.stakesGame;
    s.unit = stakesUnit(Math.max(0, ...g.teams.map(t => t.score)));
    s.i = 0; s.picks = g.teams.map(() => null);
    if(!s.net || s.net.length !== g.teams.length) s.net = g.teams.map(() => 0);
  }
  /* ---- The Comeback, two teams (17 Nov, the owner; the rule itself is the block "THE COMEBACK" above) ---- */
  /* the night's steps: every round, every planned mini-game, the Battle and Secret Stakes if they're on; and how
     many of each are still to play */
  function nightSteps(g){
    if(g.losers){ const L = g.losers, r = g.rounds.filter(x => x.done).length, m = L.log.filter(p => p.key && g.done[p.key]).length;
      return { total:L.games + L.rounds, rounds:L.rounds - r, minis:L.games - m, left:L.games + L.rounds - r - m }; }
    const minis = (g.plan || []).map(p => p.key).concat(g.hasBattle ? ['battle'] : [], g.hasStakes ? ['stakes'] : []);
    const rounds = g.rounds.filter(r => !r.done).length, left = minis.filter(k => !g.done[k]).length;
    return { total:g.rounds.length + minis.length, rounds, minis:left, left:rounds + left };
  }
  /* two teams: what the team behind could still win back on the leader in what's left of the night: 2 points for
     each round still to play, 2 for each mini-game (the Battle and Secret Stakes count as mini-games) */
  const comebackReach = (steps) => 2 * steps.rounds + 2 * steps.minis;
  /* tonight's questions, so the comeback deals none of them: everything the Battle keeps clear of, Russian
     Roulette's barrels, a question swapped away, and the themes of the rounds still to play (a swap or a new steal
     question comes from there) */
  function comebackTaken(g, D){
    const taken = nightSpent(g);   // (the Roulette barrels and the swapped questions are in it)
    const themes = g.rounds.filter(r => !r.done).map(r => r.theme);
    if(themes.length) D.bank().forEach(q => { if(q.type === 'standard' && themes.indexOf(q.theme) > -1) taken.add(q.id); });
    return taken;
  }
  /* The check, made once a night, at its middle: the first time half the steps (or more) are played, and only with
     2 steps or more still to play. A massacre: the questions are dealt and the announcement goes up (true); else
     the night carries on, and there's no comeback later. Off in Setup (cfg.comeback false): never. */
  function comebackOpen(g, env, fx){
    const S = nightSteps(g), done = S.total - S.left, mid = Math.ceil(S.total / 2);
    if(g.comebackAsked || !S.total || done < mid) return false;
    g.comebackAsked = true;
    /* (done > mid: a night saved before the comeback existed, past its middle already) */
    if((g.cfg && g.cfg.comeback === false) || done > mid || S.left < 2) return false;
    /* (the room: 4 points with two teams, two games' worth) */
    const before = g.teams.map(t => t.score), P = comebackPlan(before, comebackReach(S), COMEBACK_MIN_TWO, comebackRoom(2));
    if(!P || !env.deal || !env.deal.comebackDeck) return false;
    const deck = env.deal.comebackDeck(comebackTaken(g, env.deal), COMEBACK_LEGS + 2);
    if(deck.length < COMEBACK_LEGS) return false;
    g.comeback = { teams:P.teams, target:P.target, room:P.room, before, qs:deck.slice(0, COMEBACK_LEGS), spare:deck.slice(COMEBACK_LEGS), i:0, log:[], made:null, after:null, done:false };
    fx.push({ go:'comebackIntro' });
    return true;
  }
  /* a comeback question comes up: it's played now (and kept out of the Battle and sudden death, which both keep
     clear of g.sdUsed) */
  function comebackAsk(g, fx){
    const c = g.comeback, q = c.qs[c.i];
    g.sdUsed = (g.sdUsed || []).concat([q.id]);
    fx.push({ used:q }, { go:'comebackQ' });
    return fx;
  }
  /* after a round or a mini-game: the comeback if it's due (once, at the night's middle), else the next mini-game
     owed against this round, else the next round, else the Battle (chosen in Setup), else Secret Stakes, else the end */
  function nextStep(g, env, fx){
    if(comebackOpen(g, env, fx)) return fx;
    if(g.losers) return losersNext(g, env, fx);
    const owed = minisAfter(g, g.r);
    if(owed.length) return startMini(g, env, owed[0].key, fx);
    g.r = Math.min(g.r + 1, g.rounds.length);
    if(g.r < g.rounds.length){ g.seat = 0; fx.push({ go:'roundIntro' }); return fx; }
    if(g.hasBattle && !g.done.battle) return startMini(g, env, 'battle', fx);
    if(g.hasStakes && !g.done.stakes) return startMini(g, env, 'stakes', fx);
    return endGame(g, env, fx);
  }
  /* ---- THE LOSERS PICK (30 Nov, the owner) ----
     The host sets only how many games and trivia rounds; there's no plan. Team A's captain picks the first; after
     each game the team that lost picks the next (two teams: the one behind; 3 to 8: last on the night's scores; tied:
     the one that has picked least, then the one that didn't pick last). Played games and themes go from the menu;
     Secret Stakes and the Battle only on the last pick; Know the Host never. A game with levels is played at the one
     picked (Easy, Medium, Hard; trivia also Expert); 30 seconds, then one at random, at Medium. */
  const LOSERS_SECS = 30, LOSERS_SHOW = 4.5;
  const LOSERS_LAST = ['battle', 'stakes'];
  /* the games with levels, and the levels a pick means (Guess the Flag's Easy has Very easy, its Hard has Expert) */
  const LOSERS_LEVELS = { map:'mapLevels', pin:'pinLevels', airport:'airportLevels', majority:'majorityLevels', see:'seeLevels', flag:'flagLevels', dish:'dishLevels' };
  function losersLevels(key, lv){
    if(key === 'flag') return lv === 'easy' ? ['veasy', 'easy'] : lv === 'hard' ? ['hard', 'expert'] : ['medium'];
    if(key === 'dish') return ['c-' + lv, 'd-' + lv];
    return [lv];
  }
  /* where each game keeps its questions in a night */
  const LOSERS_STATE = { closest:'mini', saysame:'saySame', map:'mapGame', flag:'flagGame', dish:'dishGame', pin:'pinGame', airport:'airportGame',
    majority:'majorityGame', roulette:'rouletteGame', see:'seeGame', fool:'foolGame', stakes:'stakesGame' };
  /* a night dealt with every game, to see which can play on this bank; then emptied, each dealt as it's picked */
  function losersInit(g, cfg){
    const games = (g.plan || []).map(p => p.key).concat(g.hasBattle ? ['battle'] : [], g.hasStakes ? ['stakes'] : []);
    Object.keys(LOSERS_STATE).forEach(k => { const S = g[LOSERS_STATE[k]]; if(!S) return;
      if(k === 'stakes'){ S.rounds = []; S.spare = []; S.base = 0; } else { S.qs = []; S.spare = []; S.base = 0; } });
    g.plan = []; g.rounds = []; g.hasBattle = false; g.hasStakes = false;
    const n = (x, hi) => Math.max(0, Math.min(hi, Math.floor(Number(x) || 0)));
    const themes = (cfg.losers.themes || []).slice();
    g.losers = { games:n(cfg.losers.games, games.length), rounds:n(cfg.losers.rounds, themes.length), offer:games, themes,
      team:0, picks:g.teams.map(() => 0), log:[], picked:null };
    if(!g.losers.games && !g.losers.rounds) g.losers.games = Math.min(1, games.length);
    return g;
  }
  /* what's still on the menu, and how many of each are left to pick */
  function losersOffer(g){
    const L = g.losers, games = L.log.filter(p => p.key).length, rounds = L.log.filter(p => p.theme).length;
    const left = { games:L.games - games, rounds:L.rounds - rounds }, last = left.games + left.rounds === 1;
    const had = new Set(L.log.map(p => p.key || p.theme));
    let G = left.games > 0 ? L.offer.filter(k => !had.has(k)) : [];
    const T = left.rounds > 0 ? L.themes.filter(t => !had.has(t)) : [];
    /* (Secret Stakes and the Battle only on the last pick; unless nothing else is left to pick) */
    const rest = G.filter(k => LOSERS_LAST.indexOf(k) < 0);
    if(!last && (rest.length || T.length)) G = rest;
    return { games:G, themes:T, left, last };
  }
  /* who picks next: last on the scores; tied, the one that has picked least; then the one that didn't pick last */
  function losersWho(g){
    const L = g.losers, prev = L.log.length ? L.log[L.log.length - 1].team : -1;
    return g.teams.map((t, i) => i).sort((a, b) => (g.teams[a].score - g.teams[b].score) || (L.picks[a] - L.picks[b]) || ((a === prev) - (b === prev)) || (a - b))[0];
  }
  function losersNext(g, env, fx){
    const O = losersOffer(g);
    if(!O.games.length && !O.themes.length) return endGame(g, env, fx);
    g.losers.team = losersWho(g); g.losers.picked = null;
    fx.push({ go:'losersPick' });
    return fx;
  }
  /* the pick: dealt now, at its level (none at that level: at any of the setup's), then shown for a moment */
  function losersDeal(g, env, p){
    const cfg = Object.assign({}, g.cfg, { losers:null, picks:{}, themeDiff:{} });
    if(p.theme){
      let T = null;
      for(const d of [p.level, 'mixed']){ T = env.deal.dealPick(g, Object.assign({}, cfg, { standard:true, rounds:1, themes:[p.theme], difficulty:d, minis:[] }));
        if(T.rounds.length) break; }
      if(!T.rounds.length) return false;
      const r = T.rounds[0]; r.n = g.rounds.length + 1;
      g.rounds.push(r);
      return r.q.map(q => ({ used:q }));
    }
    if(p.key === 'battle'){ g.hasBattle = true; return []; }
    const lv = LOSERS_LEVELS[p.key];
    const tries = lv ? [Object.assign({}, cfg, { [lv]:losersLevels(p.key, p.level) }), cfg] : [cfg];
    for(const c of tries){
      const T = env.deal.dealPick(g, Object.assign({}, c, { standard:false, minis:[p.key] }));
      const ok = p.key === 'stakes' ? T.hasStakes : (T.plan || []).some(x => x.key === p.key);
      if(!ok) continue;
      if(p.key === 'stakes') g.hasStakes = true;
      if(LOSERS_STATE[p.key]) g[LOSERS_STATE[p.key]] = T[LOSERS_STATE[p.key]];
      if(env.trimPick) env.trimPick(g, p.key);
      return [];
    }
    return false;
  }

  /* points to a team, with the pop-up that says so */
  function award(g, team, pts, why, fx){
    g.teams[team].score += pts;
    fx.push({ sound:'point' });
    fx.push({ toast:g.teams[team].name + ' +' + pts + ' ' + (pts === 1 ? 'point' : 'points') + (why ? ' — ' + why : '') });
  }

  /* Both teams answer at the same level in a round. A question swapped in, or a new one for a steal,
     comes from the level of the question it stands beside; when that level has run out in the theme,
     from the nearest one (an easier one before a harder one). */
  const NEAR = { easy:['easy', 'medium', 'hard', 'expert'], medium:['medium', 'easy', 'hard', 'expert'], hard:['hard', 'medium', 'easy', 'expert'],
                 expert:['expert', 'hard', 'medium', 'easy'] };    // Expert last, unless the question is one
  const levelsFrom = (d) => NEAR[d] || [d];
  const MOVES = {
    /* the game has just been dealt: the first round, or straight into the mini-games */
    /* the losing team's pick (a.auto: time's up, one at random at Medium); then, after a moment, it starts */
    'losers/pick'(g, a, env){
      const L = g.losers; if(!L || L.picked) return [];
      const O = losersOffer(g), lvls = (p) => p.theme ? DIFFS.filter(d => d !== 'mixed') : LOSERS_LEVELS[p.key] ? ['easy', 'medium', 'hard'] : [null];
      let p = null;
      if(!a.auto){
        if(a.theme && O.themes.indexOf(a.theme) > -1) p = { theme:a.theme };
        else if(a.key && O.games.indexOf(a.key) > -1) p = { key:a.key };
        if(!p) return [{ toast:'That one isn’t on the menu any more.' }];
        p.level = lvls(p).indexOf(a.level) > -1 ? a.level : lvls(p)[0] && 'medium';
      }
      const all = O.games.map(k => ({ key:k })).concat(O.themes.map(t => ({ theme:t })));
      const r = (env.rng || Math.random);
      for(let tries = 0; tries < 6; tries++){
        if(!p){ if(!all.length) return endGame(g, env, []); p = all.splice(Math.floor(r() * all.length), 1)[0]; p.level = lvls(p)[0] ? 'medium' : null; p.auto = true; }
        const fx = losersDeal(g, env, p);
        if(fx){ p.team = L.team; L.picks[L.team]++; L.log.push(p); L.picked = p; return fx.concat([{ go:'losersPicked' }]); }
        /* (nothing left to deal for it: off the menu, and another) */
        L.offer = L.offer.filter(k => k !== p.key); L.themes = L.themes.filter(t => t !== p.theme);
        if(!a.auto) return [{ toast:'Not enough questions left for that one. Pick another.' }];
        p = null;
      }
      return endGame(g, env, []);
    },
    'losers/go'(g, a, env){
      const L = g.losers, p = L && L.picked; if(!p) return [];
      L.picked = null;
      if(p.theme){ g.r = g.rounds.length - 1; g.seat = 0; return [{ go:'roundIntro' }]; }
      return startMini(g, env, p.key, []);
    },
    'game/start'(g, a, env){ if(g.losers){ g.losers.team = 0; return [{ go:'losersPick' }]; }
      return g.rounds.length ? [{ go:'roundIntro' }] : nextStep(g, env, []); },

    /* ---- the standard rounds ---- */
    /* double points is armed (or un-armed) at the round intro, before the questions */
    'round/armDbl'(g, a){
      const i = a.i, rd = g.rounds[g.r], fx = [];
      if(!g.teams[i].ll.dbl) return fx;
      rd.dbl[i] = !rd.dbl[i];
      if(rd.dbl[i]) fx.push({ host:['ll_dbl'], vars:{ t:i } });
      fx.push({ sound:'soft' }, { render:true });
      return fx;
    },
    /* Start: an armed double is spent from that moment */
    'round/begin'(g){
      const rd = g.rounds[g.r];
      [0, 1].forEach(i => { if(rd.dbl[i]) g.teams[i].ll.dbl = false; });
      g.seat = 0;
      return [{ go:'ask' }];
    },
    /* "Change this question": the next one in the theme at this difficulty.
       One list for the whole round, so a question skipped on Team A doesn't
       come back on Team B; the current one can return at the end of a lap. */
    'round/swap'(g, a, env){
      const D = env.deal, rd = g.rounds[g.r], seat = g.seat;
      /* everything else tonight holds: the other rounds (and their swaps), the mini-games, Russian Roulette's barrels,
         Secret Stakes' questions, the Battle's (19 Nov review: a swap brought in a Roulette or Stakes question); this
         round's own swaps stay offered in turn below */
      const elsewhere = nightSpent(g);
      (rd.swapSeen || []).forEach(id => elsewhere.delete(id));
      rd.q.forEach(q => elsewhere.delete(q.id));
      g.rounds.forEach((r, ri) => r.q.forEach((q, si) => { if(ri !== g.r || si !== seat) elsewhere.add(q.id); }));
      g.mini.qs.forEach(q => elsewhere.add(q.id));
      const cur = rd.q[seat], mate = rd.q[1 - seat];
      const inTheme = D.bank().filter(q => q.type === 'standard' && q.theme === rd.theme && !elsewhere.has(q.id) && q.id !== cur.id && !(D.clashesWith && D.clashesWith(q.id, elsewhere)));
      const want = (mate || cur).difficulty;
      const at = (d) => inTheme.filter(q => q.difficulty === d);
      const seen = rd.swapSeen = rd.swapSeen || [];
      if(seen.indexOf(cur.id) < 0) seen.push(cur.id);
      let next = null;
      /* one not offered yet, at the nearest level that has one */
      for(const d of levelsFrom(want)){ next = at(d).find(q => seen.indexOf(q.id) < 0); if(next) break; }
      if(!next){                                    // every one offered already: start again, same order
        for(const d of levelsFrom(want)){ next = at(d)[0]; if(next){ seen.length = 0; seen.push(cur.id); break; } }
      }
      if(!next) return [{ toast:'No other question left in ' + rd.theme + '.', ms:4000 }];
      seen.push(next.id);
      rd.q[seat] = next;
      rd.strict = false;
      rd.picked = false;                 // no longer the pair the host chose by hand
      const moved = next.difficulty !== want;
      return [{ used:next }, moved ? { toast:'No more ' + want + ' questions in ' + rd.theme + ', so here is a ' + next.difficulty + ' one.', ms:4000 } : { toast:'New question.' }, { go:'ask' }];
    },
    /* a lifeline: key 'friend' | 'dip', i the team. Any number in one round, Double Points armed or not (8 Nov, the
       owner: the old "one extra lifeline only with Double Points" rule is gone) */
    'round/lifeline'(g, a){
      const key = a.key, i = a.i, rd = g.rounds[g.r], t = g.teams[i];
      if(!t.ll[key]) return [];
      t.ll[key] = false;
      rd.llUsed[i].push(key);
      return [{ timer:'pause' }, { lifeline:key }, { host:['ll_' + key], vars:{ t:i } },
              { toast:t.name + ' used ' + (key === 'friend' ? 'Call a Friend' : key === 'dip' ? 'Double Dip' : 'Double Points') + '.' }];
    },
    /* right: v true | false */
    'round/judge'(g, a, env){
      const rd = g.rounds[g.r], ti = seatTeam(g, rd, g.seat, env.settings), fx = [];
      rd.res[g.seat] = { correct:a.v, stolen:false };
      if(a.v){
        const p = pointValue(rd, ti);
        fx.push({ host:['correct'], vars:{ t:ti } });
        rd.pts[ti] += p; award(g, ti, p, '', fx);
        fx.push({ go:'answer' });
        return fx;
      }
      /* wrong: the other team gets a steal — except with no host, where it's straight to the answer */
      fx.push({ sound:'wrong' }, { host:g.hostless ? ['wrong'] : ['wrong', 'steal'], vars:{ t:ti } }, { go:g.hostless ? 'answer' : 'steal' });
      return fx;
    },
    'round/judgeSteal'(g, a, env){
      const rd = g.rounds[g.r], owner = seatTeam(g, rd, g.seat, env.settings), th = other(owner), fx = [];
      /* back: the steal was the very answer the first team gave, so the point is theirs (Party, no host) */
      if(a.v && a.back){
        const p = pointValue(rd, owner);
        rd.res[g.seat] = { correct:true, stolen:false, same:true, steal:true };
        rd.pts[owner] += p; award(g, owner, p, 'same answer as theirs', fx);
        fx.push({ go:'answer' });
        return fx;
      }
      rd.res[g.seat].stolen = a.v;
      rd.res[g.seat].steal = true;
      if(a.v){
        const p = pointValue(rd, owner);
        fx.push({ host:['stolen'], vars:{ t:th } }, { shake:true });
        rd.pts[th] += p; award(g, th, p, 'steal', fx);
      } else fx.push({ sound:'wrong' }, { host:['nosteal'], vars:{ t:th } });
      fx.push({ go:'answer' });
      return fx;
    },
    /* an appeal after the steal (Party, no host): the first team says it was right, the
       other captain agrees (ok) or not; once per question. Agreed: the point is theirs,
       and a steal that scored gives it back. */
    'round/appeal'(g, a, env){
      const rd = g.rounds[g.r], res = rd.res[g.seat], owner = seatTeam(g, rd, g.seat, env.settings), th = other(owner), fx = [];
      if(!res || res.correct || res.appealed) return fx;
      res.appealed = true;
      if(!a.ok){ fx.push({ toast:'Appeal turned down.' }, { render:true }); return fx; }
      const p = pointValue(rd, owner);
      if(res.stolen){ rd.pts[th] -= p; g.teams[th].score -= p; res.stolen = false; }
      res.correct = true;
      rd.pts[owner] += p; award(g, owner, p, 'appeal agreed', fx);
      fx.push({ render:true });
      return fx;
    },
    /* A call changed on the answer card (Party: both captains agreed, or the host decided).
       line 'first' (the first team's answer) or 'steal'; v the new verdict. The score moves by
       the difference only: what this question gave before, against what it gives now. */
    'round/rule'(g, a, env){
      const rd = g.rounds[g.r], res = rd.res[g.seat], fx = [];
      if(!res) return fx;
      const owner = seatTeam(g, rd, g.seat, env.settings), th = other(owner), p = pointValue(rd, owner);
      const gives = (r) => { const out = [0, 0]; if(r.correct) out[owner] = p; else if(r.stolen) out[th] = p; return out; };
      const before = gives(res);
      if(a.line === 'first'){ res.correct = !!a.v; if(res.correct) res.stolen = false; }
      else if(a.line === 'steal'){ if(!res.steal || res.correct) return fx; res.stolen = !!a.v; }
      else return fx;
      res.ruled = true;
      const after = gives(res);
      [0, 1].forEach(t => { const d = after[t] - before[t]; if(d){ rd.pts[t] += d; g.teams[t].score += d; } });
      const won = after[0] ? 0 : after[1] ? 1 : null;
      fx.push({ sound:won == null ? 'wrong' : 'point' });
      fx.push({ toast:'Call changed: ' + (won == null ? 'nobody scores this one.' : g.teams[won].name + ' +' + p + (p === 1 ? ' point.' : ' points.')) });
      fx.push({ render:true });
      return fx;
    },
    /* The first team's RIGHT was turned into WRONG after all, with no steal played: the answer is
       already on the screen, so the other team steals a new question from the same theme. */
    'round/freshSteal'(g, a, env){
      const D = env.deal, rd = g.rounds[g.r], seat = g.seat, res = rd.res[seat];
      if(!res || res.correct || res.steal || res.fresh) return [];
      const inUse = new Set();
      g.rounds.forEach(r => r.q.forEach(q => inUse.add(q.id)));
      g.mini.qs.forEach(q => inUse.add(q.id));
      (rd.swapSeen || []).forEach(id => inUse.add(id));
      const theme = (q) => q.type === 'standard' && q.theme === rd.theme && !inUse.has(q.id);
      /* at the level of the question the first team had; none left there: the nearest level */
      let list = [];
      for(const d of levelsFrom(rd.q[seat].difficulty)){ list = D.bank().filter(q => theme(q) && q.difficulty === d); if(list.length) break; }
      if(!list.length) list = D.bank().filter(theme);
      if(!list.length) return [{ toast:'No other question left in ' + rd.theme + ', so nobody scores this one.' }, { render:true }];
      const owner = seatTeam(g, rd, seat, env.settings), next = D.shuffle(list)[0];
      res.fresh = { q:rd.q[seat] };
      rd.q[seat] = next;
      return [{ used:next }, { toast:g.teams[other(owner)].name + ' steal a new question.' }, { go:'steal' }];
    },
    /* after the answer card: the second team's question, or the round's score */
    'round/afterAnswer'(g){
      const rd = g.rounds[g.r];
      if(g.seat === 0){ g.seat = 1; return [{ go:'ask' }]; }
      rd.done = true;
      return [{ go:'roundScore' }];
    },
    /* from the round's score: whatever comes next in the running order */
    'round/next'(g, a, env){ return nextStep(g, env, []); },
    /* a question only the host can judge (Know the Host) while the host is away: a captain skips it, and
       nobody scores (the owner's pick on the 4 Nov audit, decision 7) */
    'round/skip'(g){
      const rd = g.rounds[g.r], was = rd.res[g.seat];
      rd.res[g.seat] = was ? Object.assign({}, was, { stolen:false, steal:true, skipped:true }) : { correct:false, stolen:false, skipped:true };
      return [{ toast:'Skipped: the host is away. No points.' }, { go:'answer' }];
    },


    /* deal the auction's deck when it comes round */
    'auction/build'(g, a, env){
      const deck = env.deal.auctionDeck(g.cfg), fx = [];
      if(!deck.length){ g.done.auction = true; fx.push({ toast:'No auction categories left in the bank.' }); return fx; }
      g.auction = {
        deck,                            // everything still available, in draw order
        leg:0, n:Math.min(LEGS.auction, deck.length),
        wins:[0, 0], legs:[],            // one record per finished leg
        q:null, bid:0, by:null, turn:0, count:0,
        winner:null, awarded:false, done:false
      };
      auctionDraw(g.auction, false, fx);
      return fx;
    },
    'auction/begin'(){ return [{ sound:'soft' }, { go:'auctionBid' }]; },
    /* n: the new bid */
    'auction/raise'(g, act){
      const a = g.auction, n = act.n;
      if(!(n > a.bid)) return [{ toast:'Has to beat ' + a.bid + '.' }];
      a.bid = n; a.by = a.turn; a.turn = other(a.turn);
      return [{ sound:'soft' }, { render:true }];
    },
    'auction/pass'(g){
      const a = g.auction;
      if(!a.bid) return [{ toast:'Somebody has to open first.' }];
      a.turn = a.by;                 // the standing bidder is the one on the hook
      a.ran = true;
      return [{ sound:'soft' }, { go:'auctionRun' }];
    },
    'auction/tick'(g){
      const a = g.auction, fx = [];
      a.count++;
      fx.push({ sound:'correct' });
      if(a.count >= a.bid) return auctionResolve(g, fx);   // settles itself on the target
      fx.push({ render:true });
      return fx;
    },
    'auction/untick'(g){ const a = g.auction; if(a.count) a.count--; return [{ render:true }]; },
    'auction/skip'(g){ const fx = []; auctionDraw(g.auction, true, fx); fx.push({ sound:'soft' }, { render:true }); return fx; },
    /* out of time, or "time is up" pressed */
    'auction/resolve'(g){ return auctionResolve(g, []); },
    'auction/nextLeg'(g){
      const a = g.auction, fx = [];
      a.leg++;
      if(a.fun && a.leg >= a.n){ a.done = true; fx.push({ go:'auctionResult' }); return fx; }
      if(a.leg >= a.n) return auctionFinish(g, fx);
      auctionDraw(a, false, fx);
      fx.push({ go:'auctionBid' });
      return fx;
    },
    'auction/done'(g){ g.done.auction = true; return [{ next:true }]; },

    /* deal the Battle when it comes round; not enough questions → skip to the end */
    'battle/build'(g, a, env){
      g.battle = env.deal.buildBattle(battleSpent(g));
      if(!g.battle){
        g.done.battle = true;
        /* (then Secret Stakes, if it's on, else the end) */
        return nextStep(g, env, [{ toast:'Not enough spare questions left for the Battle.' }]);
      }
      return [{ go:'battleIntro' }];
    },
    /* the intro and the handoff both start here — cap and i are already set */
    'battle/start'(g){ g.battle.shown = false; return [{ go:'battleQ' }]; },
    'battle/show'(g){ g.battle.shown = true; return [{ timer:'stop' }, { render:true }]; },
    /* a question that doesn't suit the room: another at the same difficulty;
       the dropped one is remembered so it can't come straight back */
    'battle/swap'(g, a, env){
      const b = g.battle, D = env.deal, cur = b.qs[b.cap][b.i];
      let pool = D.battlePool(battleSpent(g), cur.difficulty);
      if(!pool.length) pool = D.battlePool(battleSpent(g));
      if(!pool.length) return [{ toast:'No spare question left in the bank.' }];
      b.dropped.push(cur.id);
      b.qs[b.cap][b.i] = D.shuffle(pool)[0];
      return [{ toast:'New question.' }, { go:'battleQ' }];
    },
    /* got: true | false */
    'battle/mark'(g, a, env){
      const b = g.battle, q = b.qs[b.cap][b.i], fx = [];
      b.log[b.cap][b.i] = { q, got:a.got, said:a.said };
      if(a.got){ b.score[b.cap]++; fx.push({ sound:'correct' }); } else fx.push({ sound:'wrong' });
      fx.push({ used:q });
      b.shown = false;
      b.i++;
      if(b.i < b.n){ fx.push({ go:'battleQ' }); return fx; }
      if(b.cap === 0){ b.cap = 1; b.i = 0; fx.push({ go:'battleHandoff' }); return fx; }
      /* Party, typed answers: every call can be looked at once more before the Battle is settled */
      if(a.review){ b.stage = 'review'; fx.push({ go:'battleReview' }); return fx; }
      return battleFinish(g, env, fx);
    },
    /* a Battle call changed at the review: cap's i-th answer */
    'battle/rule'(g, a){
      const b = g.battle, e = b && b.log[a.cap] && b.log[a.cap][a.i];
      if(!e || b.stage !== 'review' || e.got === !!a.got) return [];
      e.got = !!a.got; b.score[a.cap] += e.got ? 1 : -1;
      return [{ sound:e.got ? 'point' : 'wrong' }, { render:true }];
    },
    'battle/reviewDone'(g, a, env){
      const b = g.battle;
      if(!b || b.stage !== 'review') return [];
      b.stage = 'play';
      return battleFinish(g, env, []);
    },
    'battle/tbShow'(g){ g.battle.tb.shown = true; return [{ render:true }]; },
    'battle/tbSwap'(g, a, env){ return battleTieBreak(g, env, false, []); },
    /* w: 0 | 1 | 'none' (nobody got it → another) */
    'battle/tbWin'(g, a, env){
      if(a.w === 'none') return battleTieBreak(g, env, undefined, []);
      g.battle.winner = a.w;
      return battleAward(g, []);
    },
    /* a contested tie-breaker call, on the Battle's summary (or during the next tie-breaker): the
       Battle's points move to w, or (w 'none': nobody was right after all) another tie-breaker */
    'battle/tbRule'(g, a, env){
      const b = g.battle;
      if(!b || !b.tbRounds || (b.stage !== 'done' && b.stage !== 'tie')) return [];
      if(b.stage === 'done' && b.winner === a.w) return [];
      if(b.awarded && b.award){ g.teams[0].score -= b.award[0]; g.teams[1].score -= b.award[1]; }
      b.awarded = false; b.award = null; b.winner = null; b.done = false;
      if(a.w !== 0 && a.w !== 1) return battleTieBreak(g, env, undefined, []);
      b.winner = a.w;
      return battleAward(g, []);
    },
    /* the Battle's points can make a tie as easily as break one, so this hands
       back to the normal ending — which sends a level game to sudden death */
    'battle/done'(g, a, env){ g.done.battle = true; return nextStep(g, env, []); },

    /* a mini-game decided early (see decidedEarly): play the rest for fun, or stop there */
    'mini/fun'(g, a){
      const L = LEGGED[a.key], s = L && L.s(g), d = decidedEarly(g, a.key) || (s && s.awarded && { winner:null, spare:0 }), fx = [];
      if(!s || !d) return [];
      if(d.winner != null) payEarly(g, a.key, s, d, fx);
      s.fun = true; s.asked = true; s.done = false;
      if(a.key === 'auction'){ s.leg++; auctionDraw(s, false, fx); }
      if(a.key === 'dish') s.leg = freshLeg();
      fx.push({ go:L.q });
      return fx;
    },
    'mini/stop'(g, a){
      const L = LEGGED[a.key], s = L && L.s(g), d = decidedEarly(g, a.key), fx = [];
      if(!s) return [];
      if(d) payEarly(g, a.key, s, d, fx);
      s.asked = true; s.done = true;
      if(a.key === 'auction'){ s.done = true; s.winner = s.wins[0] > s.wins[1] ? 0 : 1; }
      fx.push({ go:L.summary });
      return fx;
    },

    /* the last round (or mini-game) is over */
    'game/end'(g, a, env){ return endGame(g, env, []); },
    'sudden/go'(g){ g.sdReady = true; return [{ sound:'soft' }, { go:'sudden' }]; },
    'sudden/show'(g){ g.sd.shown = true; return [{ render:true }]; },
    'sudden/swap'(g, a, env){ return startSudden(g, env, false, []); },
    /* Next, after a question nobody got: the next sudden-death question */
    'sudden/next'(g, a, env){ return startSudden(g, env, undefined, []); },
    /* w: 0 | 1 | 'none' (neither: the answer and the wrong answers on their own screen first, then Next, the next
       question: 2 Dec, the owner) */
    'sudden/win'(g, a, env){
      if(a.w === 'none') return [{ sound:'wrong' }, { go:'suddenMiss' }];
      g.teams[a.w].score += 1;
      g.winner = a.w;
      return [{ finalize:true }];
    },

    /* a contested sudden-death call, on the final screen or the missed question's screen: the night's point moves
       to w, or (w 'none': nobody was right after all) that question's answer, then Next, another question */
    'sudden/rule'(g, a, env){
      if(!g.sdRounds || g.winner === a.w) return [];
      if(g.winner === 0 || g.winner === 1){ g.teams[g.winner].score -= 1; g.winner = null; }
      if(a.w !== 0 && a.w !== 1) return [{ go:'suddenMiss' }];
      g.teams[a.w].score += 1;
      g.winner = a.w;
      return [{ finalize:true }];
    },

    /* ---- The Comeback (17 Nov, the owner): the announcement, three questions, the result ---- */
    'comeback/start'(g){ const c = g.comeback; if(!c || c.done) return []; c.i = 0; return comebackAsk(g, []); },
    /* the host skips it: it never happens that night, and the night carries on where it was going */
    'comeback/skip'(g, a, env){
      const c = g.comeback;
      if(!c || c.done) return [];
      c.done = true; c.skipped = true;
      return nextStep(g, env, []);
    },
    /* Change question (before the answer is in): a spare takes its place */
    'comeback/swap'(g){
      const c = g.comeback;
      if(!c || c.done) return [];
      if(!c.spare.length) return [{ toast:SWAP_WORDS.comeback.none }];
      c.qs[c.i] = c.spare.shift();
      return comebackAsk(g, [{ toast:SWAP_WORDS.comeback.done }]);
    },
    /* ok: the call on the answer as it stands (no answer in time is a miss). Right: the next question, or after the
       third they made it. Wrong: it's over at once. The score moves as the result comes up, not before */
    'comeback/verdict'(g, a){
      const c = g.comeback, fx = [];
      if(!c || c.done || c.made != null) return fx;
      const ok = !!a.ok;
      c.log.push({ q:c.qs[c.i], ok });
      if(ok && c.i + 1 < c.qs.length){ c.i++; fx.push({ sound:'correct' }); return comebackAsk(g, fx); }
      const made = {}; c.teams.forEach(t => { made[t] = ok; });
      c.made = ok;
      c.after = comebackSettle(c.before, c.teams, made, c.room);
      /* (what the comeback gives, on the scores as they stand now) */
      g.teams.forEach((t, i) => { t.score += c.after[i] - c.before[i]; });
      fx.push({ sound:ok ? 'point' : 'wrong' }, { go:'comebackSummary' });
      return fx;
    },
    /* Skip game (1 Dec, the owner: "if the night is too long"): the game on now, a mini-game or a round of questions,
       stops there; its points are taken back (the scores as they were when it began: a.scores, kept by the screen
       running it), and the night goes straight on to the next game, or to its end. key: the mini-game's, 'round',
       or 'comeback' */
    'night/skip'(g, a, env){
      const k = a && a.key, sc = a && a.scores;
      if(Array.isArray(sc) && sc.length === g.teams.length) g.teams.forEach((t, i) => { t.score = Math.max(0, Math.floor(Number(sc[i]) || 0)); });
      if(k === 'comeback'){ if(g.comeback) g.comeback.done = true; }
      else if(k && k !== 'round') g.done[k] = true;
      return nextStep(g, env, []);
    },
    'comeback/done'(g, a, env){
      const c = g.comeback;
      if(!c || c.done || c.made == null) return [];
      c.done = true;
      return nextStep(g, env, []);
    },

    'closest/start'(g){ g.mini.i = 0; return [{ go:'miniQ' }]; },
    /* a number that doesn't suit the room: another */
    'closest/swap'(g, a, env){
      const m = g.mini, D = env.deal;
      const inPlay = new Set();
      g.rounds.forEach(r => r.q.forEach(q => inPlay.add(q.id)));
      m.qs.forEach(q => inPlay.add(q.id));
      (m.spare || []).forEach(q => inPlay.add(q.id));
      /* Sexy Time and Lebanon only when they're the night's own themes, as when the night was dealt */
      const own = g.rounds.map(r => r.theme), mine = q => CLOSEST_ONLY_IF_PICKED.indexOf(q.theme) < 0 || own.indexOf(q.theme) >= 0;
      let pool = D.bank().filter(q => q.type === 'closest' && !inPlay.has(q.id) && mine(q) && D.isFresh(q));
      if(!pool.length) pool = D.bank().filter(q => q.type === 'closest' && !inPlay.has(q.id) && mine(q));
      /* (the next spare, whatever its theme, as with 3 to 8 teams; only when they're gone, one from the bank: 23 Nov,
         the owner, "forget about the theme") */
      const q = (m.spare || []).length ? m.spare.shift() : pool.length ? D.shuffle(pool)[0] : null;
      if(!q) return [{ toast:'No other question left for this game.' }];
      m.qs[m.i] = q;
      return [{ used:q }, { toast:'New question.' }, { go:'miniQ' }];
    },
    /* w: 0 | 1 | 'tie'; gA, gB: the two guesses when they were typed in */
    'closest/win'(g, a){
      const m = g.mini, q = m.qs[m.i], w = a.w, fx = [];
      const ga = a.gA == null ? null : a.gA, gb = a.gB == null ? null : a.gB;
      if(ga != null && gb != null){
        const ans = Number(q.answer);
        m.delta[0] += Math.abs(ga - ans); m.delta[1] += Math.abs(gb - ans);
        m.counted = true;
      }
      m.subs.push({ q, gA:ga, gB:gb, winner:w });
      if(w === 'tie'){ m.wins[0]++; m.wins[1]++; fx.push({ toast:'Tie — a point each.' }); }
      else if(w === 'none'){ fx.push({ toast:'Nobody answered — no point.' }); }
      else { m.wins[w]++; fx.push({ sound:'correct' }); fx.push({ toast:g.teams[w].name + ' take leg ' + (m.i + 1) + '.' }); }
      m.i++;
      if(m.fun) return funLeg(m, 'miniQ', 'miniSummary', fx);
      if(m.i < m.qs.length){ fx.push({ go:'miniQ' }); return fx; }
      return legsFinish(g, m, CLOSEST_END, fx);
    },
    'closest/award'(g, a){ const fx = []; awardMini(g, g.mini, a.w, fx); fx.push({ render:true }); return fx; },
    'closest/done'(g){
      if(g.mini.verdict && g.mini.verdict.needsHost) return [{ toast:'Award the mini-game points first.' }];
      g.miniPlayed = true;
      g.done.closest = true;
      return [{ next:true }];
    },

    'say/start'(g){ g.saySame.i = 0; return [{ go:'sayQ' }]; },
    /* keep the shape: the last leg swaps for another coin flip, every other
       leg for another prompt with plenty of answers */
    'say/swap'(g, a, env){
      const s = g.saySame, D = env.deal;
      const inPlay = new Set();
      s.qs.forEach(q => inPlay.add(q.id));
      (s.spare || []).forEach(q => inPlay.add(q.id));
      const lastLeg = s.i === s.base - 1, cur = s.qs[s.i];
      const fits = (q) => lastLeg && cur.pool.length === 2 ? q.pool.length === 2 : q.pool.length >= 4;
      const all = D.saySamePool().filter(q => !inPlay.has(q.id)), fresh = all.filter(D.isFresh);
      const avail = fresh.length ? fresh : all;
      let pool = avail.filter(fits);
      if(!pool.length) pool = avail;
      if(!pool.length) return [{ toast:SWAP_WORDS.say.none }];
      s.qs[s.i] = D.drawSaySame(D.shuffle(pool)[0]);
      return [{ toast:SWAP_WORDS.say.done }, { go:'sayQ' }];
    },
    /* w: 0 | 1 | 'tie'; said, ok: each team's word and whether it dodged, kept for the result's word cards (14 Nov) */
    'say/verdict'(g, a, env){
      const s = g.saySame, q = s.qs[s.i], w = a.w, fx = [];
      const said = Array.isArray(a.said) ? [0, 1].map(t => (typeof a.said[t] === 'string' ? a.said[t].slice(0, 40) : null)) : null;
      s.subs.push(said ? { q, winner:w, said, ok:[0, 1].map(t => !!(a.ok && a.ok[t])) } : { q, winner:w });
      if(w === 'tie'){ s.wins[0]++; s.wins[1]++; fx.push({ toast:'Tie — a point each.' }); }
      /* (neither dodged it: nobody scores, 24 Nov, the owner) */
      else if(w === 'none'){ fx.push({ toast:'Nobody gets it.' }); }
      else { s.wins[w]++; fx.push({ sound:'correct' }); fx.push({ toast:g.teams[w].name + ' take leg ' + (s.i + 1) + '.' }); }
      s.i++;
      if(s.fun) return funLeg(s, 'sayQ', 'saySummary', fx);
      if(s.i < s.qs.length){ fx.push({ go:'sayQ' }); return fx; }
      /* a spare is a raw prompt — its secret word is drawn as it comes in */
      return legsFinish(g, s, { what:'question', again:'sayQ', summary:'saySummary', draw:(p) => env.deal.drawSaySame(p),
        dry:'Tied on legs, and there are no spare questions left for another tie-breaker. Your call.' }, fx);
    },
    'say/award'(g, a){ const fx = []; awardMini(g, g.saySame, a.w, fx); fx.push({ render:true }); return fx; },
    'say/done'(g){ return finishMini(g, 'saysame', g.saySame); },

    'map/start'(g){ g.mapGame.i = 0; return [{ go:'mapQ' }]; },
    /* one hint per map: its subject comes up for both teams */
    'map/hint'(g){
      const s = g.mapGame, q = s.qs[s.i];
      (s.hints = s.hints || {})[q.id] = true;
      return [{ sound:'soft' }, { render:true }];
    },
    /* a map not landing tonight is swapped for one not in play */
    'map/swap'(g, a, env){
      const s = g.mapGame;
      const inPlay = new Set(s.qs.map(q => q.id));
      const pool = env.deal.mapPool(s.levels || MAP_ORDER, inPlay);
      if(!pool.length) return [{ toast:SWAP_WORDS.map.none }];
      const cur = s.qs[s.i], q = pool.find(x => cur && x.level === cur.level) || pool[0];   // the same level, when there's one
      s.spare = (s.spare || []).filter(x => x.id !== q.id);
      s.qs[s.i] = q;
      return [{ toast:SWAP_WORDS.map.done }, { go:'mapQ' }];
    },
    'map/verdict'(g, a){
      const s = g.mapGame, q = s.qs[s.i], w = a.w, fx = [];
      s.subs.push({ q, winner:w });
      if(w === 'tie'){ s.wins[0]++; s.wins[1]++; fx.push({ toast:'Both got it — a point each.' }); }
      else if(w === 'none'){ fx.push({ toast:'Nobody got it.' }); }
      else { s.wins[w]++; fx.push({ sound:'correct' }); fx.push({ toast:g.teams[w].name + ' take map ' + (s.i + 1) + '.' }); }
      s.i++;
      return mapAfterLeg(g, fx);
    },
    'map/more'(g){
      const s = g.mapGame;
      if(!s.spare || !s.spare.length) return [{ toast:'No maps left.' }];
      s.qs.push(s.spare.shift());
      s.tieLegs++;
      return [{ go:'mapQ' }];                // s.i already points at the new map
    },
    'map/stop'(g){
      const s = g.mapGame;
      if(s.awarded) return [];
      s.done = true; s.awarded = true;
      s.award = [1, 1];
      g.teams[0].score += 1; g.teams[1].score += 1;
      s.verdict = { winner:null, needsHost:false,
        note:'Tied after ' + s.i + ' map' + (s.i > 1 ? 's' : '') + ' — called there, a point each.' };
      return [{ sound:'point' }, { go:'mapSummary' }];
    },
    'map/award'(g, a){ const fx = []; awardMini(g, g.mapGame, a.w, fx); fx.push({ render:true }); return fx; },
    'map/done'(g){ return finishMini(g, 'map', g.mapGame); },

    'flag/start'(g){ g.flagGame.i = 0; return [{ go:'flagQ' }]; },
    'flag/swap'(g){
      const s = g.flagGame;
      if(!s.spare.length) return [{ toast:SWAP_WORDS.flag.none }];
      s.qs[s.i] = spareLike(s);
      return [{ toast:SWAP_WORDS.flag.done }, { go:'flagQ' }];
    },
    /* w: 0 | 1 | 'tie' (both right) | 'none' */
    'flag/verdict'(g, a){
      const s = g.flagGame, q = s.qs[s.i], w = a.w, fx = [];
      s.subs.push({ q, winner:w });
      if(w === 'tie'){ s.wins[0]++; s.wins[1]++; fx.push({ toast:'Both got it — a point each.' }); }
      else if(w === 'none'){ fx.push({ toast:'Nobody got it.' }); }
      else { s.wins[w]++; fx.push({ sound:'correct' }); fx.push({ toast:g.teams[w].name + ' take flag ' + (s.i + 1) + '.' }); }
      s.i++;
      return flagAfterLeg(g, fx);
    },
    'flag/award'(g, a){ const fx = []; awardMini(g, g.flagGame, a.w, fx); fx.push({ render:true }); return fx; },
    'flag/done'(g){ return finishMini(g, 'flag', g.flagGame); },

    /* What Do You See? (the screen that runs it decides the leg: the first right answer in, or nobody) */
    'see/start'(g){ g.seeGame.i = 0; return [{ go:'seeQ' }]; },
    'see/swap'(g){
      const s = g.seeGame;
      if(!s.spare.length) return [{ toast:SWAP_WORDS.see.none }];
      s.qs[s.i] = spareLike(s);
      return [{ toast:SWAP_WORDS.see.done }, { go:'seeQ' }];
    },
    /* w: 0 | 1 (the fastest right answer) | 'none' */
    /* ms: when the team that took it buzzed, into the picture's clock (tied teams: the faster all told wins) */
    'see/verdict'(g, a){
      const s = g.seeGame, q = s.qs[s.i], w = a.w, fx = [];
      s.subs.push({ q, winner:w });
      if(w === 0 || w === 1){ s.wins[w]++; s.fast = s.fast || [0, 0]; s.fast[w] += Number.isFinite(a.ms) && a.ms >= 0 ? a.ms : 20000;
        fx.push({ sound:'correct' }); fx.push({ toast:g.teams[w].name + ' take picture ' + (s.i + 1) + '.' }); }
      else fx.push({ toast:'Nobody got it.' });
      s.i++;
      return seeAfterLeg(g, fx);
    },
    'see/award'(g, a){ const fx = []; awardMini(g, g.seeGame, a.w, fx); fx.push({ render:true }); return fx; },
    'see/done'(g){ return finishMini(g, 'see', g.seeGame); },

    /* Fool Me Twice: the TV writes the answers and takes the picks; the leg is settled here, on the reveal's Next */
    'fool/start'(g){ g.foolGame.i = 0; return [{ go:'foolWrite' }]; },
    'fool/swap'(g){
      const s = g.foolGame;
      if(!s.spare.length) return [{ toast:SWAP_WORDS.fool.none }];
      s.qs[s.i] = spareLike(s);
      return [{ toast:SWAP_WORDS.fool.done }, { go:'foolWrite' }];
    },
    /* a: { opts, picks } as the TV had them (two teams: nobody names a team, so nobody loses 1 for falling for a lie) */
    'fool/settle'(g, a){
      const s = g.foolGame, q = s.qs[s.i], fx = [];
      if(!q || !Array.isArray(a && a.opts)) return [];
      const picks = [0, 1].map(t => (a.picks && Number.isInteger(a.picks[t]) ? a.picks[t] : null));
      const res = foolScore(a.opts, picks, null);
      res.pts.forEach((p, t) => { s.pts[t] += p; });
      /* (someone found the truth: "correct" as Next leaves it, as with 3 to 8 teams: 25 Nov) */
      if(picks.some(k => k != null && a.opts[k] && a.opts[k].truth)) fx.push({ sound:'correct' });
      s.subs.push({ q, opts:a.opts, picks, pts:res.pts, hits:res.hits });
      s.i++;
      if(s.i < s.qs.length){ fx.push({ go:'foolWrite' }); return fx; }
      /* the end: the most points takes it; tied, one more fact (a spare one), and with none left a point each */
      if(s.pts[0] !== s.pts[1]){
        const w = s.pts[0] > s.pts[1] ? 0 : 1;
        s.done = true;
        s.verdict = { winner:w, needsHost:false, note:g.teams[0].name + ' ' + s.pts[0] + ', ' + g.teams[1].name + ' ' + s.pts[1] + '.' };
        awardMini(g, s, w, fx);
        fx.push({ go:'foolSummary' });
        return fx;
      }
      if(s.spare.length){
        s.qs.push(s.spare.shift()); s.tieLegs++;
        /* (no toast: the game stops on its own tie screen first, "Tied at N each", which clears it) */
        fx.push({ go:'foolWrite' });
        return fx;
      }
      s.done = true;
      s.verdict = { winner:null, needsHost:false, note:'Tied at ' + s.pts[0] + ' each.' };
      awardMini(g, s, 'split', fx);
      fx.push({ go:'foolSummary' });
      return fx;
    },
    'fool/award'(g, a){ const fx = []; awardMini(g, g.foolGame, a.w, fx); fx.push({ render:true }); return fx; },
    'fool/done'(g){ return finishMini(g, 'fool', g.foolGame); },

    'airport/start'(g){ g.airportGame.i = 0; return [{ go:'airportQ' }]; },
    'airport/swap'(g){
      const s = g.airportGame;
      if(!s.spare.length) return [{ toast:SWAP_WORDS.airport.none }];
      s.qs[s.i] = spareLike(s);
      return [{ toast:SWAP_WORDS.airport.done }, { go:'airportQ' }];
    },
    /* w: 0 | 1 | 'tie' (both right) | 'none' */
    'airport/verdict'(g, a){
      const s = g.airportGame, q = s.qs[s.i], w = a.w, fx = [];
      s.subs.push({ q, winner:w });
      if(w === 'tie'){ s.wins[0]++; s.wins[1]++; fx.push({ toast:'Both got it — a point each.' }); }
      else if(w === 'none'){ fx.push({ toast:'Nobody got it.' }); }
      else { s.wins[w]++; fx.push({ sound:'correct' }); fx.push({ toast:g.teams[w].name + ' take board ' + (s.i + 1) + '.' }); }
      s.i++;
      return airportAfterLeg(g, fx);
    },
    'airport/award'(g, a){ const fx = []; awardMini(g, g.airportGame, a.w, fx); fx.push({ render:true }); return fx; },
    'airport/done'(g){ return finishMini(g, 'airport', g.airportGame); },

    /* Russian Roulette: Spin (the first lap) */
    'roulette/start'(g, a, env){ const s = g.rouletteGame; if(!s.qs.length) return []; s.i = 0; return rouletteGo(g, env, []); },
    /* Change question (before anyone has answered): each team's chamber its spare question, the same theme and level,
       and a fresh clock; the barrel and the spin stay (22 Nov, the owner: till then a new barrel, spun again) */
    'roulette/swap'(g, a, env){
      const s = g.rouletteGame;
      if(!rouletteSwapQs(s.qs[s.i])) return [{ toast:RR_NONE_LEFT }];
      return [{ toast:RR_SWAPPED }, { go:'rouletteQ', keepSpin:true }];
    },
    /* ok: each team's call as it stands. The lap's points (the bullet wrong costs 3, whatever the total), then the next lap */
    'roulette/verdict'(g, a, env){
      const s = g.rouletteGame, lap = s.qs[s.i];
      if(!lap || !lap.draw || s.done) return [];
      const { ok, got, hit, themes } = rouletteSettle(lap, a.ok, 2);
      [0, 1].forEach(t => { s.pts[t] += got[t]; s.had[t].push(themes[t]); });
      if(hit > -1) s.fired++;
      s.subs.push({ lap:s.i, draw:lap.draw.slice(), ok, got, hit });
      s.i++;
      return rouletteAfterLap(g, env, hit > -1 ? [{ sound:ok[hit] ? 'correct' : 'wrong' }] : []);
    },
    /* tied after the laps: one more lap, or a point each */
    'roulette/more'(g, a, env){
      const s = g.rouletteGame;
      if(s.done) return [];
      if(!s.spare.length) return [{ toast:'No barrels left.' }];
      s.qs.push(s.spare.shift());
      s.tieLegs++;
      return rouletteGo(g, env, []);
    },
    'roulette/stop'(g){
      const s = g.rouletteGame;
      if(s.awarded) return [];
      s.done = true; s.awarded = true;
      s.award = [1, 1];
      g.teams[0].score += 1; g.teams[1].score += 1;
      s.verdict = { winner:null, needsHost:false, note:'Tied after ' + s.i + ' spins — called there, a point each.' };
      return [{ sound:'point' }, { go:'rouletteSummary' }];
    },
    'roulette/award'(g, a){ const fx = []; awardMini(g, g.rouletteGame, a.w, fx); fx.push({ render:true }); return fx; },
    'roulette/done'(g){ return finishMini(g, 'roulette', g.rouletteGame); },

    /* ---- Secret Stakes (11 Nov, the owner) ---- */
    /* Start: the first round's three themes, and the captains bet */
    'stakes/start'(g){
      const s = g.stakesGame;
      if(!s || !s.rounds.length || s.done) return [];
      s.i = 0; s.picks = g.teams.map(() => null);
      return [{ go:'stakesPick' }];
    },
    /* a captain's bet (t: the team; k: which of the three themes; level), once: it's locked in. Every bet in, and the
       questions go up */
    'stakes/pick'(g, a){
      const s = g.stakesGame, R = s && s.rounds[s.i], t = Number(a.t), k = Math.floor(Number(a.k));
      if(!R || s.done || !(t >= 0 && t < g.teams.length) || s.picks[t]) return [];
      if(!stakesBetOk(R.themes.length, k, a.level)) return [];
      s.picks[t] = { k, level:a.level };
      if(s.picks.every(Boolean)) return [{ sound:'soft' }].concat(MOVES['stakes/lock'](g));
      return [{ sound:'soft' }, { render:true }];
    },
    /* time's up on the bets: a team that didn't bet takes the safe one, Easy on the first theme */
    'stakes/lock'(g){
      const s = g.stakesGame;
      if(!s || s.done) return [];
      s.picks = stakesLock(s.picks);
      return [{ go:'stakesQ' }];
    },
    /* Change question (before anyone has answered): three new themes, the bets cleared */
    'stakes/swap'(g){
      const s = g.stakesGame;
      if(!s.spare.length) return [{ toast:SWAP_WORDS.stakes.none }];
      s.rounds[s.i] = s.spare.shift();
      s.picks = g.teams.map(() => null);
      return [{ toast:SWAP_WORDS.stakes.done }, { go:'stakesPick' }];
    },
    /* ok: each team's call as it stands. Right wins the bet, wrong or no answer loses it, on the night's total (never
       below 0); then the next round, or after the third the summary */
    'stakes/verdict'(g, a){
      const s = g.stakesGame, R = s && s.rounds[s.i];
      if(!R || s.done || !s.picks.every(Boolean)) return [];
      const { res, line } = stakesSettle(g.teams.map(t => t.score), R, s.i, s.picks, a.ok || [], s.unit);
      g.teams.forEach((t, i) => { t.score = res.after[i]; s.net[i] = (s.net[i] || 0) + res.delta[i]; });
      s.log.push(line);
      s.i++; s.picks = g.teams.map(() => null);
      if(s.i < s.base) return [{ go:'stakesPick' }];
      s.done = true;
      return [{ go:'stakesSummary' }];
    },
    'stakes/done'(g){ g.done.stakes = true; return [{ next:true }]; },

    /* n: how many are on each team's list, fixed now (the screen that runs it decides who) */
    'majority/start'(g, a){
      const s = g.majorityGame, n = (a && a.n) || [];
      s.n = [0, 1].map(t => Math.max(1, Math.floor(Number(n[t]) || 0)));
      s.i = 0; s.right = [0, 0]; s.of = [0, 0]; s.wins = [0, 0];
      return [{ go:'majorityQ' }];
    },
    'majority/swap'(g){
      const s = g.majorityGame;
      if(!s.spare.length) return [{ toast:SWAP_WORDS.majority.none }];
      s.qs[s.i] = spareLike(s);
      return [{ toast:SWAP_WORDS.majority.done }, { go:'majorityQ' }];
    },
    /* right: how many on each team's list got this one right (no answer is a wrong one) */
    'majority/settle'(g, a){
      const s = g.majorityGame, q = s.qs[s.i], fx = [];
      if(!q) return [];
      const r = [0, 1].map(t => Math.max(0, Math.min(s.n[t], Math.floor(Number(a && a.right && a.right[t]) || 0))));
      for(const t of [0, 1]){ s.right[t] += r[t]; s.of[t] += s.n[t]; }
      s.subs.push({ q, right:r, n:[s.n[0], s.n[1]] });
      s.i++;
      return mrAfter(g, fx);
    },
    'majority/award'(g, a){ const fx = []; awardMini(g, g.majorityGame, a.w, fx); fx.push({ render:true }); return fx; },
    'majority/done'(g){ return finishMini(g, 'majority', g.majorityGame); },

    'pin/start'(g){ g.pinGame.i = 0; return [{ go:'pinQ' }]; },
    'pin/swap'(g){
      const s = g.pinGame;
      if(!s.spare.length) return [{ toast:SWAP_WORDS.pin.none }];
      s.qs[s.i] = spareLike(s);
      return [{ toast:SWAP_WORDS.pin.done }, { go:'pinQ' }];
    },
    /* the two pins ({lat, lon}, or null: none dropped) -> the leg, by distance */
    'pin/settle'(g, a){
      const s = g.pinGame, q = s.qs[s.i], fx = [];
      if(!q) return [];
      const pins = [isPin(a.pins && a.pins[0]) ? a.pins[0] : null, isPin(a.pins && a.pins[1]) ? a.pins[1] : null];
      const { km, w } = pinLeg(q, pins);
      km.forEach((d, t) => { if(d != null) s.km[t] += d; });
      s.subs.push({ q, pins, km, winner:w });
      if(w === 'tie'){ s.wins[0]++; s.wins[1]++; fx.push({ toast:'Tied — a point each.' }); }
      else if(w === 'none'){ fx.push({ toast:'No pins — no point.' }); }
      else { s.wins[w]++; fx.push({ sound:'correct' }); fx.push({ toast:g.teams[w].name + ' take landmark ' + (s.i + 1) + '.' }); }
      s.i++;
      if(s.fun) return funLeg(s, 'pinQ', 'pinSummary', fx);
      if(s.i < s.qs.length){ fx.push({ go:'pinQ' }); return fx; }
      return legsFinish(g, s, PIN_END, fx);
    },
    'pin/award'(g, a){ const fx = []; awardMini(g, g.pinGame, a.w, fx); fx.push({ render:true }); return fx; },
    'pin/done'(g){ return finishMini(g, 'pin', g.pinGame); },

    'dish/start'(g){ const s = g.dishGame; s.i = 0; s.leg = freshLeg(); return [{ go:'dishQ' }]; },
    'dish/swap'(g){
      const s = g.dishGame, L = s.leg;
      /* (even after a team is out: the new recipe is for both, as in every game, 24 Nov; not while a captain who buzzed types) */
      if(L.buzz != null) return [];
      if(!s.spare.length) return [{ toast:SWAP_WORDS.dish.none }];
      s.qs[s.i] = spareLike(s);
      s.leg = freshLeg();
      return [{ toast:SWAP_WORDS.dish.done }, { go:'dishQ' }];
    },
    /* with a host: the first captain to call it — the clock and the list stop while they answer */
    'dish/buzz'(g, a){
      const L = g.dishGame.leg, w = a.w;
      if(L.buzz != null || L.out[w]) return [];
      L.buzz = w; L.checked = false;
      return [{ timer:'pause' }, { sound:'soft' }, { render:true }];
    },
    'dish/right'(g){
      const L = g.dishGame.leg;
      if(L.buzz == null) return [];
      return dishEndLeg(g, L.buzz, []);
    },
    'dish/wrong'(g){
      const L = g.dishGame.leg;
      if(L.buzz == null) return [];
      const w = L.buzz, o = other(w), fx = [];
      L.out[w] = true; L.buzz = null;
      fx.push({ sound:'wrong' });
      if(L.out[o]) return dishEndLeg(g, 'none', fx);
      fx.push({ toast:g.teams[w].name + ' are out of this one. ' + g.teams[o].name + ', it\'s yours to get.', ms:3600 });
      fx.push({ timer:'resume' }, { render:true });
      return fx;
    },
    /* out of time (or the host's Reveal now): nobody scores it */
    'dish/timeUp'(g){ return dishEndLeg(g, 'none', []); },
    'dish/next'(g){ g.dishGame.i++; return dishAfterLeg(g, []); },
    /* a call changed at the reveal (Party): w the leg's winner now, 0 | 1 | 'none' */
    'dish/rule'(g, a){
      const s = g.dishGame, sub = s.subs[s.subs.length - 1];
      if(!sub || sub.winner === a.w) return [];
      if(sub.winner === 0 || sub.winner === 1) s.wins[sub.winner]--;
      sub.winner = a.w;
      if(a.w === 0 || a.w === 1) s.wins[a.w]++;
      return [{ toast:a.w === 0 || a.w === 1 ? 'Call changed: ' + g.teams[a.w].name + ' take it.' : 'Call changed: nobody takes it.' }, { render:true }];
    },
    /* the winning call was turned down and the other team never had its go: a new one, for both */
    'dish/replay'(g){
      const s = g.dishGame, sub = s.subs[s.subs.length - 1];
      if(!sub) return [];
      if(!s.spare.length) return MOVES['dish/rule'](g, { w:'none' });
      s.subs.pop();
      if(sub.winner === 0 || sub.winner === 1) s.wins[sub.winner]--;
      s.qs[s.i] = spareLike(s);
      s.leg = freshLeg();
      return [{ toast:'Call changed. A new one, for both teams.' }, { go:'dishQ' }];
    },
    'dish/more'(g){
      const s = g.dishGame;
      if(!s.spare || !s.spare.length) return [{ toast:SWAP_WORDS.dish.none }];
      s.qs.push(s.spare.shift());
      s.tieLegs++;
      s.leg = freshLeg();
      return [{ go:'dishQ' }];
    },
    'dish/stop'(g){
      const s = g.dishGame;
      if(s.awarded) return [];
      s.done = true; s.awarded = true;
      s.award = [1, 1];
      g.teams[0].score += 1; g.teams[1].score += 1;
      s.verdict = { winner:null, needsHost:false, note:'Tied — called there, a point each.' };
      return [{ sound:'point' }, { go:'dishSummary' }];
    },
    'dish/award'(g, a){ const fx = []; awardMini(g, g.dishGame, a.w, fx); fx.push({ render:true }); return fx; },
    'dish/done'(g){ return finishMini(g, 'dish', g.dishGame); }
  };
  /* env.deal: the dealer (createDealer), for moves that draw a replacement */
  function play(g, action, env){
    const move = MOVES[action && action.type];
    if(!move) throw new Error('Unknown move: ' + (action && action.type));
    env = env || {};
    const fx = move(g, action, env) || [];
    /* a finished mini-game says {next:true}; that becomes the next step here */
    const i = fx.findIndex(f => f.next);
    if(i < 0) return fx;
    return fx.slice(0, i).concat(nextStep(g, env, []), fx.slice(i + 1));
  }

  /* -------------------------------------------------------------- utilities */
  /* Fisher–Yates on a copy; `rng` defaults to Math.random (tests pass their own) */
  function shuffleWith(a, rng){
    const r = rng || Math.random, b = a.slice();
    for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }

  return { tidy, asNumber, numWords, distance, isMatch, rankMatch, someOfMatch, parseNumber, COUNTRIES, miniPointValue, planMinis, bestOf, decidedEarly, shuffle:shuffleWith,
           createDealer, play, MOVES:Object.keys(MOVES), LOSERS_SECS, LOSERS_SHOW, LOSERS_LAST, losersLevels, losersOffer, losersWho, nightSteps, ROULETTE_LAPS, rouletteChambers, SWAP_WORDS,
           STAKES_ROUNDS, STAKES_LEVELS, STAKES_DIVISOR, stakesUnit, stakesBet, stakesResult, stakesOrder, stakesBetOk, stakesLock, stakesQuestion, stakesSettle, SEE_LEGS, SEE_ORDER, SEE_KINDS, FOOL_LEGS, FOOL_HARD, foolShow, foolIsTruth, foolSame, foolLie, foolPickErr, dishShownAt, foolOptions, foolScore, COMEBACK_GAP, COMEBACK_NEAR, COMEBACK_SHARE, COMEBACK_LEGS, COMEBACK_SECS, COMEBACK_MIN_GAMES, COMEBACK_ROOM, comebackRoom, comebackPlan, comebackSettle, rouletteHit, rouletteSpin, roulettePts, rouletteSwapQs, rouletteSettle, majorityFreeze, majorityTally, majorityWho, majorityShare:mrShare, closestOff, closestOffs, nearest, nearestTwo, pinOffs, RR_SWAPPED, RR_NONE_LEFT, spareAt, DIFFS, DEFAULT_DIFF, diffsOf, battleSpent, seatTeam, pointValue, minisAfter, LEGS, INTERLEAVED, MAP_ORDER, PIN_ORDER, AIRPORT_ORDER, MAJORITY_ORDER, FLAG_LEVEL_KEYS, DISH_LEVEL_KEYS, BATTLE_SKIP_THEMES, kmBetween, pinLeg };
});
