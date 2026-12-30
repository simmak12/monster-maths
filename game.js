// Screens, levels, rewards, sound and saving. Works offline with no libraries.
(function () {
  'use strict';
  const KEY = 'monster-maths-v1', { WORLDS, HARD, fr, set, ri, pick } = window.Kids;
  const STARTERS = ['🐶', '🐱', '🦊', '🐸', '🐵', '🦁'];
  const EGGS = ['🐰', '🐻', '🐨', '🐯', '🐮', '🐷', '🐔', '🐧', '🐢', '🐳', '🦖', '🦕', '🐝', '🐌', '🦀', '🐘', '🦒', '🦔', '🐺', '🐴'];
  const EGG_COST = 20;
  const LEVELS = [['pick', 1], ['special', 1], ['pop', 2], ['pick', 2], ['special', 3], ['boss', 3]];
  const ICON = { pick: '🎯', special: '🧺', pop: '🎈', boss: '👑' };
  const PRAISE = ['Super!', 'Brilliant!', 'You did it!', 'Wow!', 'Great job!', 'Amazing!'];
  const app = document.getElementById('app');
  const $ = s => app.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  // ---------- Saving ----------
  let db = { kids: [], sound: true, voice: true };
  try { db = Object.assign(db, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* storage full or blocked */ } };
  let kid = null, game = null, newPet = STARTERS[0], newAge = '8', gate = 0;

  // Players choose an age. Ages 8-9 is the default, also for older saves.
  const young = k => k.age === '6', bank = k => young(k) ? WORLDS : HARD;
  const lid = (k, w, l) => (young(k) ? '' : 'h') + w + '-' + l;
  const PARTS = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 100: 'hundredth' };
  const aloud = s => s.replace(/(\d+)p\b/g, '$1 pence').replace(/(\d+)\/(\d+)/g, (m, a, b) => `${a} ${b === '2' && a !== '1' ? 'halve' : PARTS[b] || 'over ' + b}${a === '1' ? '' : 's'}`);
  const nice = s => esc(s).replace(/^-(?=\d)/, '−');

  // ---------- Sound and voice ----------
  let ac = null;
  function tune(notes, type) {
    if (!db.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .1;
        o.type = type || 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.15, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .24);
      });
    } catch (e) { /* no sound available */ }
  }
  const SFX = { tap: () => tune([440]), good: () => tune([523, 659, 784]), bad: () => tune([260, 220], 'sine'), hop: () => tune([600]), win: () => tune([523, 659, 784, 1047, 784, 1047]) };
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    if (!db.voice) return;
    const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices();
    u.lang = 'en-GB'; u.rate = .9;
    const v = vs.find(x => /^en.GB/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }

  // ---------- Screens ----------
  function show(html, cls) { app.className = cls || ''; app.innerHTML = html; window.scrollTo(0, 0); }
  const btn = (act, label, cls, extra) => `<button class="${cls || 'btn'}" data-act="${act}" ${extra || ''}>${label}</button>`;
  const starsOf = k => Object.values(k.stars).reduce((a, b) => a + b, 0);

  function home() {
    game = null; kid = null; speak('');
    show(`<h1><span class="wob">👾</span> Monster Maths</h1><p class="lead">Who is playing?</p>
      <div class="kids">${db.kids.map((k, i) => btn('play', `<span class="face">${k.pet}</span><b>${esc(k.name)}</b><small>⭐ ${starsOf(k)}</small>`, 'kid', `data-i="${i}"`)).join('')}
      ${db.kids.length < 6 ? btn('new', '<span class="face">➕</span><b>New player</b>', 'kid add') : ''}</div>
      ${btn('gate', '🔒 Grown-ups', 'link')}`);
  }
  function newKid() {
    show(`<h1>Hello!</h1><form id="nk"><label for="nm" class="lead">What is your name?</label>
      <input id="nm" maxlength="12" autocomplete="off"><p class="lead">Pick your buddy</p>
      <div class="pets">${STARTERS.map(p => btn('starter', p, 'pet' + (p === newPet ? ' on' : ''), `data-p="${p}" type="button"`)).join('')}</div>
      <p class="lead">How old are you?</p><div class="pets">${[['6', '6–7'], ['8', '8–9']].map(([a, t]) => btn('age', t, 'agebtn' + (a === newAge ? ' on' : ''), `data-a="${a}" type="button"`)).join('')}</div>
      <button class="btn go">Let's go!</button> ${btn('home', 'Back', 'link', 'type="button"')}</form>`);
  }
  const bar = back => `<header>${btn(back, '⬅️', 'round', 'aria-label="Back"')}<span class="pill">⭐ ${starsOf(kid)}</span><span class="pill">🪙 ${kid.coins}</span>${btn('sound', db.sound ? '🔊' : '🔇', 'round', 'aria-label="Sound on or off"')}</header>`;

  function map() {
    game = null; speak('');
    show(`${bar('home')}<h1><span class="wob">${kid.pet}</span> ${esc(kid.name)}'s map</h1>
      ${btn('pets', '🥚 My pets', 'btn pets-btn')}
      ${bank(kid).map((W, w) => {
        let open = true;
        return `<section class="world w${w}"><h2>${W.icon} ${W.name}</h2><div class="path">${LEVELS.map(([m], l) => {
          const s = kid.stars[lid(kid, w, l)] || 0, can = open; open = s > 0;
          return btn('level', `<span>${can ? (m === 'boss' ? W.boss : s ? l + 1 : ICON[m]) : '🔒'}</span><small>${can ? '⭐'.repeat(s) || (m === 'boss' ? 'Boss!' : 'Play') : ''}</small>`,
            `node${s ? ' done' : can ? ' next' : ''}`, `data-w="${w}" data-l="${l}" ${can ? '' : 'disabled'} aria-label="Level ${l + 1}${can ? '' : ', locked'}"`);
        }).join('')}</div></section>`;
      }).join('')}`, 'map');
  }
  function pets(msg) {
    const all = [...STARTERS, ...EGGS, ...WORLDS.map(W => W.prize)], left = EGGS.filter(p => !kid.pets.includes(p));
    show(`${bar('map')}<h1>My pets</h1><p class="lead">${msg || 'Tap a pet to make it your buddy.'}</p>
      ${left.length ? btn('egg', `🥚 Hatch an egg — 🪙 ${EGG_COST}`, 'btn go', kid.coins < EGG_COST ? 'disabled' : '') : '<p>You hatched every egg!</p>'}
      ${left.length && kid.coins < EGG_COST ? `<p>${EGG_COST - kid.coins} more coins for an egg.</p>` : ''}
      <div class="pets">${all.map(p => kid.pets.includes(p) ? btn('buddy', p, 'pet' + (p === kid.pet ? ' on' : ''), `data-p="${p}"`) : '<span class="pet off">?</span>').join('')}</div>
      <p>Beat a boss to win its special pet.</p>`);
  }
  function askGate() {
    const a = ri(6, 9), b = ri(6, 9); gate = a * b;
    show(`<h1>Grown-ups only</h1><form id="gt"><label class="lead" for="ga">What is ${a} × ${b}?</label><input id="ga" inputmode="numeric" autocomplete="off"><button class="btn go">OK</button> ${btn('home', 'Back', 'link', 'type="button"')}</form>`);
  }
  function grown() {
    show(`<h1>Grown-ups</h1><p>${btn('sound2', 'Sounds: ' + (db.sound ? 'on' : 'off'))} ${btn('voice', 'Read aloud: ' + (db.voice ? 'on' : 'off'))}</p>
      ${db.kids.map((k, i) => `<div class="card"><h2>${k.pet} ${esc(k.name)}</h2>${btn('swap', `Questions: ages ${young(k) ? '6–7' : '8–9'} (tap to change)`, 'btn', `data-i="${i}"`)}<table><tr><th>World</th><th>Right first time</th><th>Stars</th></tr>
      ${bank(k).map((W, w) => {
        const t = k.log[W.id] || [0, 0]; let s = 0; LEVELS.forEach((x, l) => { s += k.stars[lid(k, w, l)] || 0; });
        return `<tr><td>${W.icon} ${W.name}</td><td>${t[1] ? `${t[0]} of ${t[1]} (${Math.round(100 * t[0] / t[1])}%)` : 'Not tried'}</td><td>${s} of 18</td></tr>`;
      }).join('')}</table>${btn('del', 'Delete player', 'link', `data-i="${i}"`)}</div>`).join('') || '<p>No players yet.</p>'}
      ${btn('home', 'Done', 'btn go')}`);
  }

  // ---------- Playing a level ----------
  function start(w, l) {
    const [mode, d] = LEVELS[l], count = mode === 'special' ? 6 : 8;
    game = { w, l, mode, qs: set(bank(kid)[w], d, count, mode === 'special'), i: 0, first: 0, run: 0, best: 0, coins: 0, hp: count };
    question();
  }
  function question() {
    const g = game, q = g.qs[g.i], W = bank(kid)[g.w];
    g.miss = 0; g.lock = false; g.tray = [];
    let body;
    if (q.kind === 'hop') {
      body = `<div class="pond">${(q.pads || Array.from({ length: 20 }, (_, i) => i + 1)).map(v => btn('ans', nice(v), 'pad', `data-v="${v}" ${v === q.from ? 'disabled' : ''}`)).join('')}<span id="frog">🐸</span></div>`;
    } else if (q.kind === 'build') {
      body = `<div class="tray" id="tray" aria-live="polite"></div><p class="small">Tap to add. Tap one in the box to take it out.</p>
        <div class="pieces">${q.pieces.map((p, i) => btn('add', p.html, 'piece', `data-i="${i}" aria-label="Add ${p.v}"`)).join('')}</div>${btn('done', 'Done ✔', 'btn go')}`;
    } else {
      const pop = g.mode === 'pop';
      body = `<div class="${pop ? 'sky' : 'opts'}">${q.opts.map((o, i) => btn('ans', q.art && q.art[o] || nice(o), (pop ? 'balloon b' : 'opt o') + i + (o.length > 5 && !(q.art && q.art[o]) ? ' long' : ''), `data-v="${esc(o)}" ${q.art && /svg/.test(q.art[o]) ? `aria-label="Shape ${i + 1}"` : ''}`)).join('')}</div>`;
    }
    const boss = g.mode === 'boss' ? `<div class="boss"><span id="boss">${W.boss}</span><div><b>${W.bossName}</b><div class="hp"><i style="width:${100 * g.hp / g.qs.length}%"></i></div></div></div>` : '';
    show(`<header>${btn('map', '✖️', 'round', 'aria-label="Leave level"')}<div class="prog"><i style="width:${100 * g.i / g.qs.length}%"></i></div><span class="pill">🪙 ${g.coins}</span></header>
      ${boss}<div class="card ask"><p class="say">${esc(q.say).replace(/\d+\/\d+/g, fr)} ${btn('say', '🔈', 'round', 'aria-label="Read it to me"')}</p>${q.pic || ''}</div>
      <p id="msg" role="status"></p>${body}<div id="buddy">${kid.pet}</div>`, 'play w' + g.w);
    if (q.kind === 'hop') placeFrog(q.from);
    if (q.kind === 'build') drawTray();
    speak(aloud(q.say));
  }
  function placeFrog(v) {
    const p = app.querySelector(`.pad[data-v="${v}"]`), f = $('#frog');
    if (p && f) { f.style.left = p.offsetLeft + p.offsetWidth / 2 + 'px'; f.style.top = p.offsetTop + 'px'; }
  }
  function drawTray() {
    const q = game.qs[game.i];
    $('#tray').innerHTML = game.tray.map((p, i) => btn('undo', q.pieces[p].html, 'bit', `data-i="${i}" aria-label="Take out ${q.pieces[p].v}"`)).join('') || '<span class="small">Empty</span>';
  }
  const again = (el, c) => { if (el) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); } };

  function wrong(msg) {
    const g = game;
    g.miss++; g.run = 0; SFX.bad(); again($('#buddy'), 'shake'); again($('#boss'), 'giggle');
    $('#msg').className = 'try'; $('#msg').textContent = msg; speak(msg);
  }
  function right() {
    const g = game, q = g.qs[g.i], W = bank(kid)[g.w], log = kid.log[W.id] = kid.log[W.id] || [0, 0];
    g.lock = true; log[1]++;
    if (!g.miss) { g.first++; g.run++; log[0]++; g.coins++; if (g.run % 4 === 0) g.coins += 2; }
    save();
    let word = pick(PRAISE);
    if (!g.miss && g.run % 4 === 0) word = `🔥 ${g.run} in a row! Bonus coins!`;
    if (g.mode === 'boss') { g.hp--; again($('#boss'), 'hit'); $('.hp i').style.width = 100 * g.hp / g.qs.length + '%'; }
    let wait = 1300;
    if (q.kind === 'hop') {
      const step = Math.sign(q.size) * (q.step || 1), k = Math.abs(q.size / step); wait += k * 260;
      for (let i = 1; i <= k; i++) setTimeout(() => { if (game === g) { placeFrog(q.from + i * step); SFX.hop(); } }, i * 260);
    }
    SFX.good(); again($('#buddy'), 'jump');
    $('#msg').className = 'yes'; $('#msg').textContent = word; speak(word.replace('🔥 ', ''));
    setTimeout(() => { if (game !== g) return; g.i++; if (g.i < g.qs.length) question(); else finish(); }, wait);
  }
  function answer(el) {
    const g = game, q = g.qs[g.i];
    if (g.lock || el.disabled) return;
    if (el.dataset.v === q.a) { el.classList.add('ok'); right(); } else { el.disabled = true; el.classList.add('no'); wrong('Try again! ' + q.hint); }
  }
  function checkTray() {
    const g = game, q = g.qs[g.i], t = g.tray.reduce((s, p) => s + q.pieces[p].v, 0);
    if (g.lock) return;
    if (t === q.target) return right();
    const u = q.unit === 'p' ? 'p' : q.unit ? ' ' + q.unit : '';
    wrong(t ? `You have ${q.fmt ? q.fmt(t) : t + u}. ${t < q.target ? 'You need more!' : 'That is too much. Take some out!'}` : 'Tap to put some in. ' + q.hint);
  }
  function finish() {
    const g = game, W = bank(kid)[g.w], n = g.qs.length, id = lid(kid, g.w, g.l);
    const s = g.first >= n * .85 ? 3 : g.first >= n * .5 ? 2 : 1, got = g.coins + s * 2;
    const prize = g.mode === 'boss' && !kid.pets.includes(W.prize);
    kid.stars[id] = Math.max(s, kid.stars[id] || 0); kid.coins += got;
    if (prize) kid.pets.push(W.prize);
    save(); SFX.win();
    const title = g.mode === 'boss' ? `You beat ${W.bossName}!` : 'Level done!';
    show(`<div class="confetti" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="left:${ri(0, 98)}%;animation-delay:${ri(0, 15) / 10}s;background:hsl(${i * 47} 85% 60%)"></i>`).join('')}</div>
      <h1>${title}</h1><div class="hero wob">${kid.pet}</div>
      <div class="stars">${[1, 2, 3].map(i => `<span class="${i <= s ? 'on' : ''}" style="animation-delay:${i * .25}s">⭐</span>`).join('')}</div>
      <p class="lead">${g.first} of ${n} right first time<br>You won 🪙 ${got}</p>
      ${prize ? `<div class="card"><p class="lead">New pet!</p><div class="hero">${W.prize}</div></div>` : ''}
      <p>${g.l < LEVELS.length - 1 ? btn('nextlevel', 'Next level ➡️', 'btn go') : ''} ${btn('replay', 'Play again')} ${btn('map', 'Map')}</p>
      ${kid.coins >= EGG_COST && EGGS.some(p => !kid.pets.includes(p)) ? btn('pets', '🥚 You can hatch an egg!', 'btn pets-btn') : ''}`, 'end');
    speak(`${title} You got ${s} ${s === 1 ? 'star' : 'stars'}.`);
  }

  // ---------- Taps ----------
  const act = {
    home, map, pets: () => pets(), gate: askGate,
    new: () => { newPet = STARTERS[0]; newAge = '8'; newKid(); $('#nm').focus(); },
    starter: b => { newPet = b.dataset.p; app.querySelectorAll('.pet').forEach(x => x.classList.toggle('on', x === b)); },
    age: b => { newAge = b.dataset.a; app.querySelectorAll('.agebtn').forEach(x => x.classList.toggle('on', x === b)); },
    swap: b => { const k = db.kids[b.dataset.i]; k.age = young(k) ? '8' : '6'; save(); grown(); },
    play: b => { kid = db.kids[b.dataset.i]; map(); },
    level: b => start(+b.dataset.w, +b.dataset.l),
    replay: () => start(game.w, game.l), nextlevel: () => start(game.w, game.l + 1),
    ans: answer, done: checkTray,
    say: () => { const v = db.voice; db.voice = true; speak(aloud(game.qs[game.i].say)); db.voice = v; },
    add: b => { if (!game.lock && game.tray.length < 40) { game.tray.push(+b.dataset.i); drawTray(); } },
    undo: b => { if (!game.lock) { game.tray.splice(+b.dataset.i, 1); drawTray(); } },
    sound: () => { db.sound = !db.sound; save(); $('[data-act=sound]').textContent = db.sound ? '🔊' : '🔇'; },
    sound2: () => { db.sound = !db.sound; save(); grown(); }, voice: () => { db.voice = !db.voice; save(); grown(); },
    egg: () => {
      const left = EGGS.filter(p => !kid.pets.includes(p));
      if (kid.coins < EGG_COST || !left.length) return;
      const p = pick(left); kid.coins -= EGG_COST; kid.pets.push(p); save(); SFX.win();
      pets(`<span class="hero wob">${p}</span><br>A new pet hatched!`);
    },
    buddy: b => { kid.pet = b.dataset.p; save(); pets(); },
    del: b => { const k = db.kids[b.dataset.i]; if (confirm(`Delete ${k.name} and all their stars and pets?`)) { db.kids.splice(b.dataset.i, 1); save(); grown(); } }
  };
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    if (!['ans', 'done'].includes(b.dataset.act)) SFX.tap();
    act[b.dataset.act](b);
  });
  app.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'nk') {
      const name = $('#nm').value.trim();
      if (!name) { $('#nm').focus(); return; }
      kid = { name, age: newAge, pet: newPet, pets: [newPet], coins: 0, stars: {}, log: {} };
      db.kids.push(kid); save(); map();
    } else if (+$('#ga').value === gate) grown(); else askGate();
  });
  window.addEventListener('resize', () => {
    if (game && !game.lock && $('#frog')) placeFrog(game.qs[game.i].from);
  });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  home();
})();
