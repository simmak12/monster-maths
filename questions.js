// Question maker for ages 6-7 (WORLDS) and 8-9 (HARD). d is difficulty 1-3.
// A question: say (shown and read aloud), pic (html), a (answer), opts, hint.
// kind 'hop' adds from/size; kind 'build' adds pieces/target/unit.
(function () {
  'use strict';
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[ri(0, a.length - 1)];
  const shuffle = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const tens = k => `${k} ${k === 1 ? 'ten' : 'tens'}`, ones = k => `${k} ${k === 1 ? 'one' : 'ones'}`;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const THINGS = [['🍎', 'apples'], ['🐟', 'fish'], ['⭐', 'stars'], ['🍓', 'strawberries'], ['🐞', 'ladybirds'], ['🌼', 'flowers'], ['🚗', 'cars'], ['🍪', 'cookies']];
  const NAMES = ['Zog', 'Pip', 'Momo', 'Bubbles', 'Fizz', 'Dot'];

  // Number question: wrong choices are close to the answer, or given in `near`.
  function n(say, a, hint, pic, near) {
    const set = new Set([a]);
    shuffle(near || []).forEach(v => { if (set.size < 4 && v >= 0) set.add(v); });
    for (let gap = 3; set.size < 4; gap++) { const v = a + ri(-gap, gap); if (v >= 0) set.add(v); }
    return { kind: 'pick', say, pic: pic || '', a: String(a), opts: shuffle([...set]).map(String), hint };
  }
  // Word or picture question with fixed choices; art maps a choice to its html.
  const w = (say, a, wrong, hint, pic, art) =>
    ({ kind: 'pick', say, pic: pic || '', a, opts: shuffle([a, ...wrong]), hint, art });

  // ---------- Pictures ----------
  const big = t => `<div class="sum">${t}</div>`;
  const group = (e, k, gone) => `<span class="group">${range(k, i => `<i class="${i >= k - (gone || 0) ? 'gone' : ''}">${e}</i>`).join('')}</span>`;
  const bags = (e, k, each) => `<div class="bags">${range(k, () => `<span class="bag">${group(e, each)}</span>`).join('')}</div>`;
  const track = list => `<div class="track">${list.map(v => `<b class="${v === '?' ? 'q' : ''}">${v}</b>`).join('')}</div>`;
  const svg = (inner, label) => `<svg viewBox="0 0 100 100" class="shape" role="img" aria-label="${label}">${inner}</svg>`;
  function blocks(t, o) {
    let s = '';
    for (let i = 0; i < t; i++) for (let j = 0; j < 10; j++) s += `<rect x="${i * 16}" y="${j * 11}" width="11" height="11" class="ten"/>`;
    for (let i = 0; i < o; i++) s += `<rect x="${t * 16 + 8 + Math.floor(i / 5) * 16}" y="${99 - (i % 5) * 14}" width="11" height="11" class="one"/>`;
    return `<svg viewBox="-2 -2 ${t * 16 + 46} 114" class="blocks" role="img" aria-label="Tens and ones blocks">${s}</svg>`;
  }
  const poly = (k, turn) => range(k, i => {
    const t = (i / k) * 2 * Math.PI - Math.PI / 2 + (turn || 0);
    return `${(50 + 42 * Math.cos(t)).toFixed(1)},${(50 + 42 * Math.sin(t)).toFixed(1)}`;
  }).join(' ');
  const SHAPES = {
    circle: ['<circle cx="50" cy="50" r="40"/>', 0],
    triangle: [`<polygon points="${poly(3)}"/>`, 3],
    square: ['<rect x="14" y="14" width="72" height="72"/>', 4],
    rectangle: ['<rect x="4" y="27" width="92" height="46"/>', 4],
    pentagon: [`<polygon points="${poly(5)}"/>`, 5],
    hexagon: [`<polygon points="${poly(6)}"/>`, 6]
  };
  const shape = s => svg(SHAPES[s][0], 'A shape');
  function clock(h, m) {
    const hand = (deg, len, c) => {
      const t = (deg - 90) * Math.PI / 180;
      return `<line x1="50" y1="50" x2="${(50 + len * Math.cos(t)).toFixed(1)}" y2="${(50 + len * Math.sin(t)).toFixed(1)}" class="${c}"/>`;
    };
    const nums = range(12, i => {
      const t = ((i + 1) * 30 - 90) * Math.PI / 180;
      return `<text x="${(50 + 38 * Math.cos(t)).toFixed(1)}" y="${(53.5 + 38 * Math.sin(t)).toFixed(1)}">${i + 1}</text>`;
    }).join('');
    return `<svg viewBox="0 0 100 100" class="clock" role="img" aria-label="Clock face"><circle cx="50" cy="50" r="47"/>${nums}${hand(h * 30 + m / 2, 20, 'hh')}${hand(m * 6, 30, 'mh')}<circle cx="50" cy="50" r="3" class="pin"/></svg>`;
  }
  const coin = v => `<span class="coin c${v}">${v}p</span>`;
  // A shape cut into `parts` equal strips or quarters, with `on` coloured.
  function cut(parts, on) {
    const cells = parts === 4
      ? range(4, i => [10 + (i % 2) * 40, 10 + Math.floor(i / 2) * 40, 40, 40])
      : range(parts, i => [10 + i * 80 / parts, 10, 80 / parts, 80]);
    return svg(cells.map((c, i) => `<rect x="${c[0]}" y="${c[1]}" width="${c[2]}" height="${c[3]}" class="${i < on ? 'on' : 'off'}"/>`).join(''), `${on} of ${parts} equal parts coloured`);
  }
  const hopQ = (say, from, size, hint) => ({ kind: 'hop', say, from, size, a: String(from + size), hint });
  const buildQ = (say, pieces, target, unit, hint, start) =>
    ({ kind: 'build', say, pieces, target, unit, a: String(target), hint, start: start || 0 });

  // ---------- Worlds ----------
  const WORLDS = [
    {
      id: 'count', name: 'Meadow Counting', icon: '🌻', boss: '🐛', bossName: 'Munch the Caterpillar', prize: '🦋',
      make: [
        d => { const [e, t] = pick(THINGS), k = [ri(4, 9), ri(8, 14), ri(11, 20)][d - 1]; return n(`How many ${t}?`, k, 'Touch each one as you count. Each row has 5.', group(e, k)); },
        d => { const k = ri(3, [18, 48, 97][d - 1]); return n(`What number comes just after ${k}?`, k + 1, `Say ${k}, then count one more.`, track([k - 1, k, '?']), [k - 1, k + 2, k + 10]); },
        d => { const k = ri(3, [19, 50, 98][d - 1]); return n(`What number comes just before ${k}?`, k - 1, `Count back one from ${k}.`, track(['?', k, k + 1]), [k + 1, k - 2, k + 9]); },
        d => { const s = ri(1, [12, 40, 90][d - 1]), g = ri(1, 3), l = range(5, i => s + i); l[g] = '?'; return n('Which number is missing?', s + g, 'Count along the line, one step at a time.', track(l)); },
        d => { const m = [20, 50, 99][d - 1], l = shuffle(range(m, i => i + 1)).slice(0, 4), up = Math.random() < .5; const a = up ? Math.max(...l) : Math.min(...l); return { kind: 'pick', say: `Which number is the ${up ? 'biggest' : 'smallest'}?`, pic: '', a: String(a), opts: l.map(String), hint: 'Look at the tens first, then the ones.' }; },
        d => { const [e, t] = pick(THINGS), a = ri(3, 5 + d), b = a + ri(1, 3); return n(`How many more ${t} are on the bottom?`, b - a, 'Match them up in pairs. How many are left over?', `<div class="rows"><div>${range(a, () => `<i>${e}</i>`).join('')}</div><div>${range(b, () => `<i>${e}</i>`).join('')}</div></div>`); }
      ],
      special: d => { const [e, t] = pick(THINGS), k = [ri(4, 8), ri(7, 12), ri(11, 16)][d - 1]; return buildQ(`Put ${k} ${t} in the basket.`, [{ v: 1, html: e }], k, t, 'Count each one as you tap.'); }
    },
    {
      id: 'add', name: 'Ocean Adding', icon: '🌊', boss: '🐙', bossName: 'Inky the Octopus', prize: '🐬',
      make: [
        d => { const [e, t] = pick(THINGS), a = ri(2, 3 + d * 2), b = ri(1, 3 + d); return n(`How many ${t} altogether?`, a + b, `Start at ${a} and count on ${b} more.`, `<div class="join">${group(e, a)}<b>+</b>${group(e, b)}</div>`); },
        d => { const a = d < 3 ? ri(1, d * 5) : ri(2, 6) * 10 + ri(1, 4), b = d < 3 ? ri(1, d * 5) : ri(1, 5); return n(`What is ${a} add ${b}?`, a + b, `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)}.`, big(`${a} + ${b} = ?`)); },
        d => { const t = d === 1 ? 10 : d === 2 ? pick([10, 20]) : 20, a = ri(1, t - 1); return n(`What goes with ${a} to make ${t}?`, t - a, `Start at ${a} and count up to ${t}.`, big(`${a} + ? = ${t}`)); },
        d => { const a = ri(1, [5, 8, 10][d - 1]); return n(`What is double ${a}?`, a * 2, `Double means two lots: ${a} add ${a}.`, `<div class="join">${group('🐠', a)}${group('🐠', a)}</div>`, [a, a + 2, a * 2 + 1, a * 2 - 1]); },
        d => { const [, t] = pick(THINGS), who = pick(NAMES), a = ri(2, 4 * d), b = ri(2, 3 + d * 2); return n(`${who} has ${a} ${t}. ${who} finds ${b} more. How many now?`, a + b, `Finding more means add: ${a} add ${b}.`); },
        d => { const a = ri(1, 3 + d), b = ri(1, 3 + d), c = d === 1 ? ri(1, 2) : 10 - Math.min(a, 9); return n(`Add them all: ${a}, ${b} and ${c}.`, a + b + c, d > 1 ? `Look for a pair that makes 10: ${a} and ${c}.` : `Do ${a} add ${b} first.`, big(`${a} + ${b} + ${c}`)); }
      ],
      special: d => { const from = ri(1, [6, 11, 14][d - 1]), size = ri(2, Math.min([4, 6, 9][d - 1], 20 - from)); return hopQ(`The frog is on ${from}. It hops on ${size}. Where does it land?`, from, size, `Start on ${from}. Your first hop lands on ${from + 1}.`); }
    },
    {
      id: 'sub', name: 'Jungle Take Away', icon: '🌴', boss: '🦍', bossName: 'Boomer the Gorilla', prize: '🦜',
      make: [
        d => { const [e, t] = pick(THINGS), a = ri(4, 5 + d * 4), b = ri(1, Math.min(a - 1, 3 + d)); return n(`There were ${a} ${t}. ${b} ${b === 1 ? 'is' : 'are'} crossed out. How many are left?`, a - b, 'Count only the ones that are not crossed out.', group(e, a, b)); },
        d => { const a = d < 3 ? ri(3, d * 10) : ri(2, 8) * 10 + ri(5, 9), b = d < 3 ? ri(1, Math.min(a - 1, 3 + d * 2)) : ri(1, 5); return n(`What is ${a} take away ${b}?`, a - b, `Start at ${a} and count back ${b}.`, big(`${a} − ${b} = ?`)); },
        d => { const who = pick(NAMES), a = ri(5, 6 + d * 4), b = ri(1, Math.min(a - 1, 4 + d)); return n(`${who} has ${a} bananas and eats ${b}. How many are left?`, a - b, `Eating some means take away: ${a} take away ${b}.`, '<div class="hero">🍌</div>'); },
        d => { const b = ri(2, 4 + d * 3), g = ri(1, 3 + d); return n(`What is the difference between ${b + g} and ${b}?`, g, `Count up from ${b} to ${b + g}. How many steps?`, track([b, '⋯', b + g])); },
        d => { const a = [10, 20, 20][d - 1], b = ri(1, a - 1); return n(`What must we take away from ${a} to leave ${a - b}?`, b, `Count up from ${a - b} to ${a}.`, big(`${a} − ? = ${a - b}`)); },
        d => { const a = d === 1 ? ri(2, 5) : ri(4, 10); return n(`Half of the monkeys go home. There were ${a * 2}. How many stay?`, a, `Share ${a * 2} into two equal groups.`, group('🐒', a * 2)); }
      ],
      special: d => { const from = ri([6, 10, 13][d - 1], [10, 15, 20][d - 1]), size = ri(2, Math.min([4, 6, 9][d - 1], from - 1)); return hopQ(`The frog is on ${from}. It hops back ${size}. Where does it land?`, from, -size, `Start on ${from}. Your first hop back lands on ${from - 1}.`); }
    },
    {
      id: 'tens', name: 'Space Tens', icon: '🚀', boss: '👾', bossName: 'Zapp the Invader', prize: '🦄',
      make: [
        d => { const t = ri(1, 1 + d * 2), o = ri(1, 9), v = t * 10 + o; return n('What number do the blocks show?', v, `Count the towers in tens, then add the ones.`, blocks(t, o), [o * 10 + t, v + 10, v - 10, v + 1, t + o]); },
        d => { const t = ri(1, 3 + d * 2), o = ri(0, 9), v = t * 10 + o; return n(`How many tens are in ${v}?`, t, 'The first digit tells you the tens.', big(v), [o, t + 1, t - 1, v]); },
        d => { const t = ri(1, 3 + d * 2), o = ri(1, 9); return n(`What is ${t * 10} add ${o}?`, t * 10 + o, `${tens(t)} and ${ones(o)}.`, big(`${t * 10} + ${o} = ?`), [o * 10 + t, t + o, t * 10 + o + 10]); },
        d => { const v = ri(11, 25 + d * 20), up = Math.random() < .5; return n(`What is 10 ${up ? 'more' : 'less'} than ${v}?`, up ? v + 10 : v - 10, 'Only the tens digit changes. The ones stay the same.', big(v), [v + 10, v - 10, v + 1, v - 1]); },
        d => { const m = [30, 60, 99][d - 1], a = ri(10, m); let b = ri(10, m); if (Math.random() < .5) b = Math.floor(a / 10) + (a % 10) * 10; if (b < 10 || Math.random() < .1) b = a; const s = a > b ? '>' : a < b ? '<' : '='; return w(`Which sign goes between ${a} and ${b}?`, s, ['<', '>', '='].filter(x => x !== s), 'The open mouth always eats the bigger number.', big(`${a} <span class="q">?</span> ${b}`), { '<': '&lt;', '>': '&gt;' }); },
        d => { const a = ri(1, 3 + d), b = ri(1, 9 - a); return n(`What is ${a * 10} add ${b * 10}?`, (a + b) * 10, `${tens(a)} add ${tens(b)}.`, big(`${a * 10} + ${b * 10} = ?`), [a + b, (a + b) * 10 + 10, (a + b) * 10 - 10]); }
      ],
      special: d => { const v = ri(1, 1 + d * 2) * 10 + ri(1, 9); return buildQ(`Load the rocket with ${v}. Use tens and ones.`, [{ v: 10, html: '<span class="rod">10</span>' }, { v: 1, html: '<span class="cube">1</span>' }], v, '', `You need ${tens(Math.floor(v / 10))} and ${ones(v % 10)}.`); }
    },
    {
      id: 'times', name: 'Candy Times Tables', icon: '🍭', boss: '🐲', bossName: 'Fizzle the Dragon', prize: '🐼',
      make: [
        d => { const [e, t] = pick(THINGS), k = ri(2, 2 + d), each = d === 1 ? 2 : pick([2, 5]); return n(`${k} bags with ${each} ${t} in each. How many altogether?`, k * each, `Count in ${each}s: one count for each bag.`, bags(e, k, each)); },
        d => { const t = d === 1 ? pick([2, 10]) : pick([2, 5, 10]), k = ri(1, [5, 10, 12][d - 1]); return n(`What is ${k} times ${t}?`, k * t, `Count in ${t}s, ${k} ${k === 1 ? 'time' : 'times'}.`, big(`${k} × ${t} = ?`), [k * t + t, k * t - t, k + t, k * t + 1]); },
        d => { const t = d === 1 ? pick([2, 10]) : d === 2 ? pick([2, 5, 10]) : pick([2, 3, 5, 10]), s = ri(0, 4), g = ri(2, 4), l = range(5, i => (s + i) * t); const a = l[g]; l[g] = '?'; return n(`Count in ${t}s. Which number is missing?`, a, `Add ${t} each time.`, track(l), [a + 1, a - 1, a + t, a - t]); },
        d => { const k = d === 1 ? 2 : pick([2, 5]), each = ri(2, 2 + d); return n(`Share ${k * each} sweets between ${k} monsters. How many each?`, each, 'Give one to each monster, again and again.', `<div class="join">${group('👹', k)}</div>${group('🍬', k * each)}`); },
        d => { const a = ri(1, [5, 8, 10][d - 1]); return n(`What is half of ${a * 2}?`, a, `What number, doubled, makes ${a * 2}?`, group('🧁', a * 2)); },
        d => { const v = ri(1, [10, 20, 60][d - 1]); return w(`Is ${v} odd or even?`, v % 2 ? 'odd' : 'even', [v % 2 ? 'even' : 'odd'], 'Even numbers end in 0, 2, 4, 6 or 8.', v <= 20 ? group('🍬', v) : big(v)); }
      ],
      special: d => { const t = d === 1 ? 2 : pick([2, 5, 10]), k = ri(2, 4 + d * 2); return buildQ(`Each bag has ${t} sweets. Get ${k * t} sweets.`, [{ v: t, html: `<span class="sweet">🛍️<b>${t}</b></span>` }], k * t, 'sweets', `Count in ${t}s as you tap.`); }
    },
    {
      id: 'shapes', name: 'Castle Shapes & Time', icon: '🏰', boss: '👻', bossName: 'Boo the Ghost', prize: '🦉',
      make: [
        d => { const l = shuffle(Object.keys(SHAPES).slice(0, d === 1 ? 4 : 6)); return w(`Tap the ${l[0]}.`, l[0], l.slice(1, 4), { circle: 'It is round, with no corners.', triangle: 'It has 3 sides.', square: 'It has 4 sides, all the same length.', rectangle: 'It has 2 long sides and 2 short sides.', pentagon: 'It has 5 sides.', hexagon: 'It has 6 sides.' }[l[0]], '', Object.fromEntries(l.map(s => [s, shape(s)]))); },
        d => { const s = pick(['triangle', 'square', 'rectangle', 'pentagon', 'hexagon'].slice(0, d + 2)); return n('How many sides does this shape have?', SHAPES[s][1], 'Slide your finger along each side and count.', shape(s), [3, 4, 5, 6]); },
        d => {
          const h = ri(1, 12), m = pick([[0, 30], [0, 30], [0, 15, 30, 45]][d - 1]);
          const name = (x, y) => { x = (x + 11) % 12 + 1; return y === 0 ? `${x} o'clock` : y === 30 ? `half past ${x}` : y === 15 ? `quarter past ${x}` : `quarter to ${x % 12 + 1}`; };
          const a = name(h, m), wrong = shuffle([name(h + 1, m), name(h, 30 - (m === 30 ? 30 : 0)), name(h + 11, m), d === 3 ? name(h, (m + 30) % 60) : name(h + 6, m)]).filter((x, i, l) => x !== a && l.indexOf(x) === i).slice(0, 3);
          return w('What time is it?', a, wrong, m ? 'The short hand has moved past the hour. Look where the long hand points.' : "When the long hand is on 12, it is o'clock.", clock(h, m));
        },
        d => { const c = range(ri(2, 2 + d), () => pick(d === 1 ? [1, 2, 5] : [1, 2, 5, 10])).sort((x, y) => y - x), t = c.reduce((x, y) => x + y, 0); const q = n('How many pence altogether?', t, 'Start with the biggest coin, then add the others.', `<div class="coins">${c.map(coin).join('')}</div>`, [c.length, t + 1, t - 1, t + 2]); q.opts.forEach(o => { q.art = q.art || {}; q.art[o] = o + 'p'; }); return q; },
        d => { const c = pick(d === 1 ? [[2, 1], [4, 1]] : [[2, 1], [4, 1], [4, 3], [3, 1]]), nm = { 21: 'one half', 41: 'one quarter', 43: 'three quarters', 31: 'one third' }, a = nm[c[0] * 10 + c[1]]; return w('How much of the shape is coloured?', a, Object.values(nm).filter(x => x !== a).slice(0, d === 1 ? 2 : 3), `There are ${c[0]} equal parts. How many are coloured?`, cut(...c)); },
        () => { const D = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], i = ri(0, 6), up = Math.random() < .6, a = D[(i + (up ? 1 : 6)) % 7]; return w(`Which day comes just ${up ? 'after' : 'before'} ${D[i]}?`, a, shuffle(D.filter(x => x !== a && x !== D[i])).slice(0, 3), 'Sing the days of the week in order.', '<div class="hero">📅</div>'); }
      ],
      special: d => { const v = [ri(3, 9), ri(8, 20), ri(15, 40)][d - 1]; return buildQ(`Buy the toy. Pay exactly ${v}p.`, [1, 2, 5, 10].slice(0, d === 1 ? 3 : 4).map(c => ({ v: c, html: coin(c) })), v, 'p', 'Start with the biggest coin that fits.'); }
    }
  ];

  // ---------- Harder worlds, ages 8-9 (same places and bosses) ----------
  const seq = (d, steps, max) => { const s = pick(steps), a = s * ri(0, Math.floor(max / s)), down = d > 1 && Math.random() < .4, l = range(5, i => a + i * s); if (down) l.reverse(); return [s, l, down]; };
  const fr = s => { const [a, b] = s.split('/'); return `<span class="fr"><b>${a}</b><b>${b}</b></span>`; };
  const frQ = (say, a, wrong, hint, pic) => { const l = wrong.filter((x, i) => x !== a && wrong.indexOf(x) === i).slice(0, 3); return w(say, a, l, hint, pic, Object.fromEntries([a, ...l].map(x => [x, fr(x)]))); };
  const val = s => { const [a, b] = s.split('/'); return a / b; };
  const money = p => '£' + (p / 100).toFixed(2);
  const roman = v => { let s = ''; [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([k, r]) => { while (v >= k) { s += r; v -= k; } }); return s; };
  const others = (a, list) => shuffle([...new Set(list)].filter(x => x !== a)).slice(0, 3);
  const TABLES = [[3, 4, 5, 8], [3, 4, 6, 8, 9], [6, 7, 8, 9, 11, 12]];
  const box = (a, b, u, grid) => {
    const c = Math.min(150 / a, 84 / b), W = a * c, H = b * c;
    const lines = grid ? range(a - 1, i => `<line x1="${8 + (i + 1) * c}" y1="6" x2="${8 + (i + 1) * c}" y2="${6 + H}"/>`).join('') + range(b - 1, i => `<line x1="8" y1="${6 + (i + 1) * c}" x2="${8 + W}" y2="${6 + (i + 1) * c}"/>`).join('') : '';
    return `<svg viewBox="0 0 ${W + 56} ${H + 28}" class="boxy" style="width:${(W + 56) * 1.3}px" role="img" aria-label="Rectangle ${a} by ${b}"><rect x="8" y="6" width="${W}" height="${H}"/>${lines}<text x="${8 + W / 2}" y="${H + 23}">${a} ${u}</text><text x="${W + 33}" y="${10 + H / 2}">${b} ${u}</text></svg>`;
  };
  function angle(deg) {
    const t = deg * Math.PI / 180, x = 50 + 44 * Math.cos(t), y = 72 - 44 * Math.sin(t), sq = deg === 90 ? '<path d="M50 60H62V72" class="arc"/>' : `<path d="M66 72A16 16 0 0 0 ${(50 + 16 * Math.cos(t)).toFixed(1)} ${(72 - 16 * Math.sin(t)).toFixed(1)}" class="arc"/>`;
    return `<svg viewBox="0 0 100 84" class="angle" role="img" aria-label="An angle"><path d="M94 72H50L${x.toFixed(1)} ${y.toFixed(1)}"/>${sq}</svg>`;
  }
  const HARD = [
    {
      id: 'h-count', name: 'Meadow Big Numbers',
      make: [
        d => { const v = d === 1 ? ri(102, 999) : ri(1001, 9999), p = 10 ** ri(d === 1 ? 0 : 1, d === 1 ? 2 : 3), g = Math.floor(v / p) % 10; if (!g || String(v).split(g).length > 2) return HARD[0].make[0](d); return w(`In ${v}, what is the digit ${g} worth?`, String(g * p), others(String(g * p), [1, 10, 100, 1000].map(k => String(g * k))), 'Is it in the thousands, hundreds, tens or ones place?', big(v)); },
        d => { const p = pick(d === 1 ? [10, 100] : [10, 100, 1000]), more = Math.random() < .5, v = d === 1 ? ri(110, 890) : ri(1100, 8900), a = more ? v + p : v - p; return n(`What is ${p} ${more ? 'more' : 'less'} than ${v}?`, a, `Change the ${{ 10: 'tens', 100: 'hundreds', 1000: 'thousands' }[p]} digit. Watch out for 9 and 0!`, big(v), [v - p, v + p, a + 10, a - 10, a + 100].filter(x => x !== a)); },
        d => { const p = [10, 100, pick([10, 100, 1000])][d - 1], v = d === 1 ? ri(21, 989) : ri(1050, 8950), a = Math.floor(v / p + .5) * p; if (v % p === 0) return HARD[0].make[2](d); return n(`Round ${v} to the nearest ${p}.`, a, `Find the ${p}s on each side of ${v}. Halfway rounds up.`, big(v), [a + p, a - p, Math.floor(v / p) * p, Math.ceil(v / p) * p]); },
        d => { const [s, l, down] = seq(d, [[50, 100, 4], [25, 50, 6, 8], [25, 1000, 7, 9]][d - 1], [400, 800, 2000][d - 1]), g = ri(1, 4), a = l[g]; l[g] = '?'; return n('Which number is missing?', a, `The numbers go ${down ? 'down' : 'up'} by ${s} each time.`, track(l), [a + s, a - s, a + 10, a - 1]); },
        d => { const m = d === 1 ? 100 : 1000, h = ri(1, 9), l = [...new Set(range(9, () => h * m + ri(0, m - 1)))].slice(0, 4), hi = Math.random() < .5, a = hi ? Math.max(...l) : Math.min(...l); return { kind: 'pick', say: `Which number is the ${hi ? 'biggest' : 'smallest'}?`, pic: '', a: String(a), opts: l.map(String), hint: 'The first digits match, so look at the next digit along.' }; },
        d => { const v = ri([3, 14, 39][d - 1], [20, 50, 100][d - 1]), a = String(v); return w(`Which number is ${roman(v)} in Roman numerals?`, a, others(a, [v + 1, v + 2, v + 5, v + 10, Math.abs(v - 2) || 3].map(String)), 'I is 1, V is 5, X is 10, L is 50 and C is 100. A smaller one in front means take away.', big(roman(v))); }
      ],
      special: d => { const v = d === 1 ? ri(12, 59) * 10 + ri(1, 6) : ri(11, 45) * 100 + ri(0, 6) * 10 + ri(d === 2 ? 0 : 1, 6), s = String(v).padStart(4, '0'); return buildQ(`Make the number ${v}.`, [1000, 100, 10, 1].slice(d === 1 ? 1 : 0).map(k => ({ v: k, html: `<span class="chip p${k}">${k}</span>` })), v, '', `Thousands: ${s[0]}. Hundreds: ${s[1]}. Tens: ${s[2]}. Ones: ${s[3]}.`.replace('Thousands: 0. ', '')); }
    },
    {
      id: 'h-add', name: 'Ocean Big Adding',
      make: [
        d => { const a = d < 3 ? ri(25, 89) : ri(125, 689), b = d < 3 ? ri(12, 89) : ri(115, 299); return n(`What is ${a} add ${b}?`, a + b, `Add the ones, then the tens${d === 3 ? ', then the hundreds' : ''}.`, big(`${a} + ${b} = ?`), [a + b + 10, a + b - 10, a + b + 1, a + b - 100]); },
        d => { const a = ri(120, 780), b = d === 1 ? ri(3, 9) : d === 2 ? ri(2, 9) * 10 : pick([99, 199, 101, 98]); return n(`What is ${a} add ${b}?`, a + b, d === 3 ? `${b} is very close to ${Math.round(b / 100) * 100}. Add that, then fix it.` : 'Count on carefully past the next ten or hundred.', big(`${a} + ${b} = ?`), [a + b + 1, a + b - 1, a + b + 10, a + b - 10]); },
        d => { const t = [100, 100, 1000][d - 1], a = d === 3 ? ri(11, 98) * 10 : ri(11, 89); return n(`What goes with ${a} to make ${t}?`, t - a, `Go up to the next ${d === 3 ? 'hundred' : 'ten'} first, then up to ${t}.`, big(`${a} + ? = ${t}`), [t - a + 10, t - a - 10, t - a + 100]); },
        d => { const who = pick(NAMES), a = ri(20, 60 * d), b = ri(12, 40 * d), c = ri(5, 25); return n(`${who} has ${a} shells. ${who} finds ${b}, then ${c} more. How many now?`, a + b + c, `Do ${a} add ${b} first. Then add ${c}.`, '<div class="hero">🐚</div>', [a + b, a + b + c + 10, a + b + c - 10]); },
        d => { const a = ri(2, 9) * 10 * (d === 3 ? 5 : 1) + (d === 1 ? 0 : 5); return n(`What is double ${a}?`, a * 2, 'Split it up. Double each part, then add them.', big(a), [a * 2 + 10, a * 2 - 10, a + 2, a * 2 + 5]); },
        d => { const a = ri(11, 40 * d), b = ri(11, 40 * d); return n(`I think of a number. I take away ${b} and get ${a}. What was my number?`, a + b, `Do the opposite: add ${b} back on.`, '<div class="hero">💭</div>', [Math.abs(a - b), a + b + 10, a + b - 10]); }
      ],
      special: d => { const s = [10, 5, 25][d - 1], base = s * ri(4, 20), i = ri(1, 9), k = ri(4, 10), from = base + i * s; return Object.assign(hopQ(`The frog is on ${from}. Each hop adds ${s}. Where is it after ${k} hops?`, from, k * s, `${k} hops of ${s} is ${k * s}. Add that to ${from}.`), { step: s, pads: range(20, j => base + j * s) }); }
    },
    {
      id: 'h-sub', name: 'Jungle Big Take Away',
      make: [
        d => { const a = d < 3 ? ri(45, 99) : ri(320, 980), b = d < 3 ? ri(12, a - 11) : ri(115, a - 101); return n(`What is ${a} take away ${b}?`, a - b, `Take away the ${d === 3 ? 'hundreds, then the ' : ''}tens, then the ones.`, big(`${a} − ${b} = ?`), [a - b + 10, a - b - 10, a - b + 1, a - b + 100]); },
        d => { const a = ri(210, 890), b = d === 1 ? ri(3, 9) : d === 2 ? ri(2, 9) * 10 : pick([99, 199, 98]); return n(`What is ${a} take away ${b}?`, a - b, d === 3 ? `Take away ${Math.round(b / 100) * 100}, then add a little back.` : 'Count back carefully past the ten or hundred.', big(`${a} − ${b} = ?`), [a - b + 1, a - b - 1, a - b + 10, a - b - 10]); },
        d => { const b = ri(20, 90 * d), g = ri(12, 30 * d); return n(`What is the difference between ${b + g} and ${b}?`, g, `Count up from ${b} to ${b + g} in jumps.`, track([b, '⋯', b + g]), [g + 10, g - 10, g + 1]); },
        d => { const who = pick(NAMES), t = pick([100, 200, 500].slice(0, d + 1)), a = ri(12, 45), b = ri(11, 45); return n(`${who} picks ${t} bananas, eats ${a} and gives away ${b}. How many are left?`, t - a - b, `Add ${a} and ${b} first. Then take that from ${t}.`, '<div class="hero">🍌</div>', [t - a, t - b, t - a - b + 10]); },
        d => { const a = ri(11, 60 * d), b = ri(11, 40 * d); return n(`Which number is hiding? Something take away ${b} leaves ${a}.`, a + b, `Do the opposite: ${a} add ${b}.`, big(`? − ${b} = ${a}`), [Math.abs(a - b), a + b + 10, a + b - 10]); },
        d => { const a = ri(1, 3 + d), b = a + ri(1, 4 + d), v = a - b; return w(`It is ${a} degrees. It gets ${b} degrees colder. What is the temperature now?`, String(v), others(String(v), [b - a, v - 1, v + 1, -b, v - 2].map(String)), `Count back ${a} to reach 0, then keep going below zero.`, '<div class="hero">🥶</div>'); }
      ],
      special: d => { const from = ri(1, [5, 7, 9][d - 1]), k = from + ri(1, 2 + d * 2); return Object.assign(hopQ(`The frog is on ${from}. It hops back ${k}. Where does it land?`, from, -k, `${from} hops takes you to 0. Then keep going below zero.`), { pads: range(20, j => j - 10) }); }
    },
    {
      id: 'h-tens', name: 'Space Fractions & Decimals',
      make: [
        d => { const b = pick([[2, 3, 4], [3, 4, 5], [5, 6, 8]][d - 1]), a = d === 1 ? 1 : ri(1, b - 1), k = ri(2, 4 + d * 2), t = b * k; return n(`What is ${a}/${b} of ${t}?`, a * k, `Share ${t} into ${b} equal parts. Then take ${a} of them.`, t <= 20 ? group('🪐', t) : '<div class="hero">🪐</div>', [k, t - a * k, a * k + 1, a * k + b]); },
        d => { const [a, b] = pick([[1, 2], [1, 3], [1, 4], [3, 4], [2, 3], [2, 5]].slice(0, d * 2)), k = ri(2, 2 + d); return frQ(`Which fraction is the same as ${a}/${b}?`, `${a * k}/${b * k}`, [`${a * k}/${b * k + 1}`, `${a + k}/${b + k}`, `${a * k + 1}/${b * k}`, `${a}/${b * k}`].filter(x => val(x) !== a / b), 'Multiply the top and the bottom by the same number.'); },
        d => { const l = d === 1 ? (b => shuffle(range(b - 1, i => i + 1)).slice(0, 4).map(a => `${a}/${b}`))(pick([6, 8, 10])) : d === 2 ? shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 4).map(b => `1/${b}`) : shuffle(['1/2', '1/4', '3/4', '1/3', '2/3', '1/5', '9/10', '1/10']).slice(0, 4), a = l.slice().sort((x, y) => val(y) - val(x))[0]; return frQ('Which fraction is the biggest?', a, l, d === 1 ? 'The parts are the same size, so more parts is bigger.' : d === 2 ? 'Sharing between fewer people gives bigger pieces.' : 'Is each one more or less than a half?'); },
        d => { const b = pick([5, 6, 7, 8, 9, 10]), x = ri(1, b - 2), y = ri(1, b - 1 - x), sub = d > 1 && Math.random() < .5, p = sub ? x + y : x, a = sub ? x : x + y; return frQ(`What is ${p}/${b} ${sub ? 'take away' : 'add'} ${y}/${b}?`, `${a}/${b}`, shuffle([`${a}/${b * 2}`, `${a + 1}/${b}`, `${a + 2}/${b}`, `${a}/${b + 1}`]), 'The bottom number stays the same. Only the top changes.', big(`${fr(p + '/' + b)} ${sub ? '−' : '+'} ${fr(y + '/' + b)}`)); },
        d => { const [f, a] = pick([['1/2', '0.5'], ['1/10', '0.1'], ['3/10', '0.3'], ['7/10', '0.7'], ['9/10', '0.9'], ['1/4', '0.25'], ['3/4', '0.75'], ['1/100', '0.01'], ['1/5', '0.2']].slice(0, 3 + d * 2)); return w(`Which decimal is the same as ${f}?`, a, others(a, ['0.5', '0.1', '0.3', '0.7', '0.25', '0.75', '0.4', '0.01']), 'The first place after the point is tenths. The next is hundredths.', big(fr(f))); },
        d => { const x = ri(2, 20 * d), y = ri(2, 9 * d), f = v => (v / 10).toFixed(1), a = f(x + y); return w(`What is ${f(x)} add ${f(y)}?`, a, others(a, [f(x + y + 1), f(x + y + 10), f(x + y - 1), f(x + y + 2)]), 'Ten tenths make one whole.', big(`${f(x)} + ${f(y)}`)); }
      ],
      special: d => { const v = ri(1, 1 + d * 2) * 10 + ri(1, 9), f = t => (t / 10).toFixed(1); return Object.assign(buildQ(`Load ${f(v)} litres of rocket fuel.`, [{ v: 10, html: '<span class="rod">1</span>' }, { v: 1, html: '<span class="cube">0.1</span>' }], v, '', `You need ${ones(Math.floor(v / 10))} and ${v % 10} ${v % 10 === 1 ? 'tenth' : 'tenths'}.`), { fmt: t => f(t) + ' litres' }); }
    },
    {
      id: 'h-times', name: 'Candy Tables Challenge',
      make: [
        d => { const t = pick(TABLES[d - 1]), k = ri(3, 12); return n(`What is ${k} times ${t}?`, k * t, `Use one you know: ${k > 10 ? 10 : k > 5 ? 5 : 2} times ${t} is ${(k > 10 ? 10 : k > 5 ? 5 : 2) * t}.`, big(`${k} × ${t} = ?`), [k * t + t, k * t - t, k * t + 1, k * t - 2]); },
        d => { const t = pick(TABLES[d - 1]), k = ri(2, 12); return n(`What is ${k * t} divided by ${t}?`, k, `How many ${t}s make ${k * t}?`, big(`${k * t} ÷ ${t} = ?`), [k + 1, k - 1, k + 2, t]); },
        d => { const t = pick(TABLES[d - 1]), k = ri(3, 12); return n(`${t} times what makes ${k * t}?`, k, `Count in ${t}s until you reach ${k * t}.`, big(`${t} × ? = ${k * t}`), [k + 1, k - 1, k + 2, k - 2]); },
        d => { const a = ri(12, [19, 39, 89][d - 1]), b = ri(3, [5, 6, 9][d - 1]); return n(`What is ${a} times ${b}?`, a * b, `Do ${Math.floor(a / 10) * 10} times ${b}, then ${a % 10} times ${b}. Add them.`, big(`${a} × ${b} = ?`), [a * b + 10, a * b - 10, a * b + b, a * b - b]); },
        d => { const t = pick(TABLES[d - 1].filter(x => x < 10)), k = ri(3, 9), r = ri(1, t - 1); return n(`${k * t + r} sweets are packed in bags of ${t}. How many are left over?`, r, `${k} bags use ${k * t} sweets.`, '<div class="hero">🍬</div>', [r + 1, k, t, r + 2]); },
        d => { const t = pick(TABLES[d - 1]), a = t * ri(3, 12), l = [a]; while (l.length < 4) { const v = a + ri(-9, 9); if (v > 0 && v % t && !l.includes(v)) l.push(v); } return w(`Which number is in the ${t} times table?`, String(a), l.slice(1).map(String), `Count in ${t}s and see which one you land on.`); }
      ],
      special: d => { const [x, y] = pick([[[3, 5], [4, 5]], [[4, 7], [6, 5], [3, 8]], [[6, 7], [7, 8], [9, 4]]][d - 1]), i = ri(1, 2 + d), j = ri(1, 2 + d), v = x * i + y * j; return buildQ(`Bags hold ${x} or ${y} sweets. Get exactly ${v} sweets.`, [x, y].map(t => ({ v: t, html: `<span class="sweet">🛍️<b>${t}</b></span>` })), v, 'sweets', `Try ${i} ${i === 1 ? 'bag' : 'bags'} of ${x} first.`); }
    },
    {
      id: 'h-shapes', name: 'Castle Shapes, Time & Money',
      make: [
        d => { const b = ri(2, 3 + d * 2), a = b + ri(1, 5); return n('What is the perimeter of this rectangle, in centimetres?', 2 * (a + b), `Go all the way round: ${a} add ${b} add ${a} add ${b}.`, box(a, b, 'cm'), [a + b, a * b, 2 * a + b, 2 * (a + b) + 2]); },
        d => { const b = ri(2, 3 + d), a = b + ri(1, 4); return n('How many squares cover this shape?', a * b, `There are ${b} rows with ${a} in each row.`, box(a, b, '', true), [2 * (a + b), a + b, a * b + a, a * b - b]); },
        d => { const t = pick(['acute', 'right angle', 'obtuse']), g = t === 'acute' ? ri(20, 70) : t === 'obtuse' ? ri(110, 160) : 90; return w('What kind of angle is this?', t, ['acute', 'right angle', 'obtuse'].filter(x => x !== t), 'A right angle is a square corner. Acute is smaller. Obtuse is bigger.', angle(g)); },
        d => { const h = ri(1, 12), m = 5 * ri(1, 11), f = (x, y) => `${(x + 11) % 12 + 1}:${String(y).padStart(2, '0')}`, a = f(h, m); return w('What time does the clock show?', a, others(a, [f(h + 1, m), f(h, (m + 5) % 60), f(h, (m + 30) % 60), f(h + 11, m)]), 'Count in 5s round the clock for the long hand.', clock(h, m)); },
        d => { const h = ri(1, 10), m = 5 * ri(0, 11), k = 5 * ri([3, 6, 9][d - 1], [7, 12, 20][d - 1]), f = t => `${(Math.floor(t / 60) + 11) % 12 + 1}:${String(t % 60).padStart(2, '0')}`, s = h * 60 + m, a = f(s + k); return w(`A film starts at ${f(s)} and lasts ${k} minutes. When does it end?`, a, others(a, [f(s + k + 5), f(s + k - 10), f(s + k + 60), f(s + k + 10)]), 'There are 60 minutes in an hour. Add the minutes a bit at a time.', '<div class="hero">🎬</div>'); },
        d => { const t = [100, 500, 1000][d - 1], c = d === 1 ? 5 * ri(3, 18) : 5 * ri(21, t / 5 - 3), a = money(t - c); return w(`A toy costs ${money(c)}. You pay with ${t === 100 ? '£1' : t === 500 ? '£5' : '£10'}. How much change?`, a, others(a, [t - c + 10, t - c - 10, t - c + 100, t - c + 5].filter(x => x > 0).map(money)), `Count up from ${money(c)} to ${money(t)}.`, '<div class="hero">🧸</div>'); }
      ],
      special: d => { const v = 5 * ri([11, 25, 60][d - 1], [39, 99, 190][d - 1]); return Object.assign(buildQ(`Buy the crown. Pay exactly ${money(v)}.`, [200, 100, 50, 20, 10, 5].map(c => ({ v: c, html: `<span class="coin c${c}">${c >= 100 ? '£' + c / 100 : c + 'p'}</span>` })), v, '', 'Start with the biggest coin that fits.'), { fmt: money }); }
    }
  ].map((h, i) => Object.assign({}, WORLDS[i], h));

  // Makes `count` different questions, sharing them evenly between types.
  function set(W, d, count, special) {
    const out = [], seen = new Set(), last = special ? [W.special] : W.make;
    let order = [];
    for (let tries = 0; out.length < count && tries < 400; tries++) {
      if (!order.length) order = shuffle(last);
      const q = order.pop()(d), key = q.say + q.pic + q.a;
      if (seen.has(key) && tries < 300) continue;
      seen.add(key); out.push(q);
    }
    return out;
  }
  window.Kids = { WORLDS, HARD, fr, set, shuffle, ri, pick };
})();
