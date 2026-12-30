// Question maker for ages 6-7. d is difficulty 1-3.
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

  // Makes `count` different questions, sharing them evenly between types.
  function set(world, d, count, special) {
    const W = WORLDS[world], out = [], seen = new Set(), last = special ? [W.special] : W.make;
    let order = [];
    for (let tries = 0; out.length < count && tries < 400; tries++) {
      if (!order.length) order = shuffle(last);
      const q = order.pop()(d), key = q.say + q.pic + q.a;
      if (seen.has(key) && tries < 300) continue;
      seen.add(key); out.push(q);
    }
    return out;
  }
  window.Kids = { WORLDS, set, shuffle, ri, pick };
})();
