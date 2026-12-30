// Сцена: печать слова, занавес, картинка, финал.
window.Game = (function () {
  const $ = id => document.getElementById(id), body = document.body, board = $('board'), pause = $('pause');
  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  // --- правила, которые легко поменять ---
  const HINT_MS = 8000;          // подсказка, если он спокойно думает столько времени
  const TOGETHER_MS = 45;        // клавиши, нажатые почти одновременно, не считаются
  const AFTER_WRONG_MS = 300;    // буква сразу после ошибки — это клацанье
  const MASH_COUNT = 4, MASH_MS = 2500;   // столько ошибок за это время — игра замирает
  const FREEZE_MS = 2000, CALM_MS = 1200; // минимум паузы и сколько должно быть тихо

  let name = '', list = [], order = [], index = 0, pos = 0, canNext = false, onExit = null, sel = 0, endReady = false;
  let timers = [], hintT = 0, pendT = 0, pend = null, wrongs = [], lastWrong = -1e9, frozen = 0, lastPress = 0, freezeT = 0, okCode = '';
  const held = new Map();
  const screen = () => body.dataset.screen, show = s => { body.dataset.screen = s; };
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const word = () => order[index], voice = (d = 0) => Sound.say(word().dir + word().id + '.mp3', d, word().word);

  // ---------- где остановились ----------
  const key = () => 'palabras.lugar.' + name;
  const save = i => { try { i < order.length ? localStorage.setItem(key(), JSON.stringify({ ids: order.map(w => w.id), i })) : localStorage.removeItem(key()); } catch (e) {} };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function restore() {
    let s = null; try { s = JSON.parse(localStorage.getItem(key())); } catch (e) {}
    if (!s || !Array.isArray(s.ids)) { order = shuffle(list); index = 0; return; }
    const find = id => list.find(w => w.id === id), done = s.ids.slice(0, s.i).map(find).filter(Boolean), rest = s.ids.slice(s.i).map(find).filter(Boolean);
    const fresh = shuffle(list.filter(w => !s.ids.includes(w.id)));       // новые слова попадают в конец
    order = [...done, ...rest, ...fresh]; index = done.length;
    if (index >= order.length) { order = shuffle(list); index = 0; }
  }

  // ---------- картинка ----------
  const tint = () => name === 'colores' && window.COLOR && COLOR[word().id];      // цвет вместо картинки
  const CURL = '<svg viewBox="0 0 100 100"><path d="M8 92V34Q8 8 34 8H92M8 70Q34 70 34 46Q34 32 22 32Q13 32 14 42Q16 50 24 46M70 8Q70 34 46 34Q32 34 32 22Q32 13 42 14Q50 16 46 24M50 50q9 -14 22 -6q-4 16 -22 6zM92 20q-8 7 -14 0M20 92q7 -8 0 -14"/></svg>';
  function paintAll(c) {                                   // цветное полотно в рамке с завитушками; линии светлые на тёмном и тёмные на светлом
    const [r, g, b] = c.match(/\w\w/g).map(v => parseInt(v, 16)), f = $('fill');
    f.style.background = c; f.style.setProperty('--line', r * .3 + g * .59 + b * .11 > 150 ? '#2b1a2f73' : '#fff3d6b0'); if (!f.children.length) f.innerHTML = CURL.repeat(4);
  }
  function picture(w) {
    const img = $('pic'), ext = ['webp', 'jpg', 'png', 'svg']; let k = 0;
    const set = () => { img.src = w.dir + w.id + '.' + ext[k]; };
    const fig = $('fig'), live = ['verbos', 'tiempo'].includes(name) && Figura.has(w.id);     // человечек: рядом с картинкой или вместо неё
    Figura.stop(); fig.innerHTML = ''; fig.hidden = !live; fig.className = 'fig ' + (window.FIG_AT && FIG_AT[w.id] || '');
    img.dataset.id = w.id; img.alt = w.word; img.hidden = false; $('nopic').textContent = '';
    img.onload = () => { $('scene').style.setProperty('--bg', `url("${img.src}")`); };
    img.onerror = () => { if (++k < ext.length) set(); else { img.hidden = true; $('scene').style.removeProperty('--bg'); if (live) fig.className = 'fig solo'; else $('nopic').textContent = w.word; } };
    if (tint()) { img.hidden = true; img.removeAttribute('src'); $('scene').style.removeProperty('--bg'); } else set();
  }

  // ---------- слово ----------
  function paint() {
    [...board.children].forEach((e, i) => { e.classList.toggle('done', i < pos); e.classList.toggle('now', i === pos); });
    const n = $('bulbs').children, lit = Math.round(pos / Math.max(1, word().word.length) * n.length);
    [...n].forEach((b, i) => b.classList.toggle('lit', i < lit));
    $('spot').style.setProperty('--power', pos / word().word.length);
  }
  const dots = () => [...$('dots').children].forEach((d, i) => { d.className = i < index || (i === index && screen() !== 'typing') ? 'won' : i === index ? 'here' : ''; });
  function clear() { timers.forEach(clearTimeout); timers = []; [hintT, pendT, freezeT].forEach(clearTimeout); pend = null; frozen = 0; wrongs = []; lastWrong = -1e9; okCode = ''; body.classList.remove('frozen'); }
  function startWord() {
    clear(); Sound.stopVoice(); pos = 0; canNext = false;
    const w = word(), chars = [...w.word];
    board.style.setProperty('--n', chars.length); board.setAttribute('aria-label', w.word);
    board.innerHTML = chars.map(c => c === ' ' ? '<div class="gap"></div>' : `<div class="tile">${letterSVG(c)}</div>`).join('');
    show('typing'); skipSpace(); paint(); dots(); armHint();
    later(() => picture(w), 650);          // картинка меняется, когда занавес уже закрыт
    voice(750);
    if (order[index + 1]) Sound.preload(order[index + 1].dir + order[index + 1].id + '.mp3');
  }
  const skipSpace = () => { while (word().word[pos] === ' ') pos++; };
  function hint(on) {
    $('floor').classList.toggle('keys-on', on);
    const t = on ? plain(word().word[pos] || '') : '';
    $('keys').querySelectorAll('kbd').forEach(k => k.classList.toggle('hit', on && k.dataset.k === t));
  }
  function armHint() { clearTimeout(hintT); hintT = setTimeout(() => { if (screen() === 'typing' && !frozen) hint(true); }, HINT_MS); }

  // ---------- ошибка и клацанье ----------
  function wrong(foreign) {
    const now = performance.now(); lastWrong = now; wrongs = wrongs.filter(t => now - t < MASH_MS); wrongs.push(now);
    if (foreign) { const b = $('lang'); b.classList.remove('look'); void b.offsetWidth; b.classList.add('look'); }
    if (wrongs.length >= MASH_COUNT) { freeze(); return; }
    Sound.fx('casi', .7);
    if (!$('floor').classList.contains('keys-on')) armHint();
  }
  function freeze() {
    frozen = performance.now(); wrongs = []; hint(false); clearTimeout(hintT); body.classList.add('frozen');
    const check = () => {
      const now = performance.now();
      if (now - frozen >= FREEZE_MS && now - lastPress >= CALM_MS) { frozen = 0; lastWrong = -1e9; body.classList.remove('frozen'); armHint(); }
      else freezeT = setTimeout(check, 100);
    };
    clearTimeout(freezeT); freezeT = setTimeout(check, FREEZE_MS);
  }
  // Подходит сама буква; вместо Ñ, Ó, Ü можно нажать обычную N, O, U. Чужая раскладка не подходит.
  const fits = (k, ch) => k === ch || k === plain(ch);
  function press(e) {
    const now = performance.now(), k = e.key.normalize('NFC').toUpperCase();
    for (const [c, t] of held) if (now - t > 4000) held.delete(c);
    const others = [...held.keys()].filter(c => c !== e.code && c !== okCode).length;
    held.set(e.code, now); lastPress = now;
    if (frozen || pos >= word().word.length) return;
    if (pend) { clearTimeout(pendT); pend = null; wrong(false); return; }
    if (others || now - lastWrong < AFTER_WRONG_MS || !fits(k, word().word[pos])) { wrong(/[^\u0000-\u024f]/.test(k)); return; }
    pend = e.code; pendT = setTimeout(() => { okCode = pend; pend = null; accept(); }, TOGETHER_MS);
  }
  // У каждой буквы своя постоянная нота. Ó звучит как O, а Ñ — отдельная буква со своей нотой.
  const note = ch => 'letra_' + (ch === 'Ñ' ? 'nn' : plain(ch).toLowerCase());
  [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'].forEach(c => Sound.preload(`audio/sonidos/${note(c)}.mp3`));
  function accept() {
    Sound.fx(note(word().word[pos])); pos++; wrongs = []; skipSpace(); hint(false); paint();
    if (pos >= word().word.length) { clearTimeout(hintT); later(sing, 450); } else armHint();
  }
  // Слово целиком: буквы загораются по очереди, каждая со своей нотой. Всё вместе не дольше полутора секунд.
  function sing() {
    const chars = [...word().word], step = Math.max(130, Math.min(230, 1300 / chars.length));
    chars.forEach((c, i) => later(() => { if (c === ' ') return; Sound.fx(note(c)); board.children[i].classList.add('sing'); }, i * step));
    later(reveal, chars.length * step + 250);
  }
  function reveal() {
    if ($('pic').dataset.id !== word().id) picture(word());
    if (!$('fig').hidden) Figura.play($('fig'), word().id);
    const full = tint(); body.classList.toggle('tint', !!full); if (full) paintAll(full);
    show('reveal'); dots(); save(index + 1);
    if (full) { voice(500); later(() => { canNext = true; }, 1100); return; }
    Sound.fx('telon', .8);
    later(() => Sound.fx('sorpresa', .8), 450); voice(1000);
    later(() => { canNext = true; }, 1100);
  }
  function next() {
    if (screen() !== 'reveal' || !canNext) return;
    if (++index < order.length) startWord(); else finish();
  }

  // ---------- финал ----------
  function choose(i) { sel = i; $('endLib').classList.toggle('sel', i === 0); $('endStop').classList.toggle('sel', i === 1); }
  function finish() {
    clear(); Sound.stopVoice(); endReady = false; choose(0); show('end'); $('final').classList.remove('ready', 'dark'); Sound.fx('telon');
    later(() => { Figura.stop(); Sound.fx('final'); $('final').classList.add('dark'); }, 1300);
    Sound.say('audio/voz/bravo.mp3', 2300); later(() => Fireworks.start(), 2500);
    later(() => { endReady = true; $('final').classList.add('ready'); }, 6500);
  }
  function bye() {
    if (screen() !== 'end' || !endReady) return;
    clear(); endReady = false; Fireworks.stop(); $('final').classList.remove('dark'); show('bye'); Sound.say('audio/voz/hastaluego.mp3', 1300);
    later(() => { endReady = true; $('final').classList.add('door'); }, 5000);
  }
  function exit() {
    clear(); Figura.stop(); Sound.stopVoice(); Fireworks.clear(); if (pause.open) pause.close(); hint(false);
    $('final').classList.remove('ready', 'door', 'dark'); held.clear(); onExit();
  }

  // ---------- пауза ----------
  const sliders = [...pause.querySelectorAll('input')], paintS = () => sliders.forEach(s => { s.value = Sound.get(s.dataset.vol) * 100; s.style.setProperty('--v', s.value + '%'); });
  sliders.forEach(s => { s.addEventListener('input', () => { Sound.set(s.dataset.vol, s.value / 100); paintS(); }); s.addEventListener('change', () => s.dataset.vol === 'voz' ? voice() : Sound.fx('nota3')); });
  function openPause() {
    if (pause.open || !['typing', 'reveal'].includes(screen())) return;
    clear(); hint(false); Sound.stopVoice(); paintS(); pause.showModal();
  }
  pause.addEventListener('close', () => {
    held.clear(); if (document.activeElement) document.activeElement.blur();
    if (screen() === 'typing') { if (pos >= word().word.length) reveal(); else armHint(); }
    else if (screen() === 'reveal') canNext = true;
  });

  // Кнопка срабатывает от самого нажатия мышки, даже если рука сдвинулась.
  const tap = (id, f) => { const b = $(id); b.addEventListener('pointerdown', e => { if (e.button === 0) { e.preventDefault(); f(); } }); b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', e => { if (e.detail === 0) f(); }); };
  tap('toLib', exit); tap('btnPause', openPause); tap('btnResume', () => pause.close()); tap('btnHear', () => voice()); tap('btnNext', next);
  tap('endLib', () => { if (endReady) exit(); }); tap('endStop', bye); tap('byeLib', () => { if (endReady && screen() === 'bye') exit(); });
  ['endLib', 'endStop'].forEach((id, i) => $(id).addEventListener('pointerenter', () => choose(i)));

  addEventListener('keyup', e => held.delete(e.code)); addEventListener('blur', () => held.clear());
  addEventListener('keydown', e => {
    const s = screen(); if (!['typing', 'reveal', 'end', 'bye'].includes(s) || pause.open || e.ctrlKey || e.metaKey || (e.altKey && !e.getModifierState('AltGraph'))) return;
    const go = e.key === ' ' || e.key === 'Enter';
    if (go || e.key.startsWith('Arrow')) e.preventDefault();
    if (e.repeat) return;
    if (e.key === 'Escape') { openPause(); return; }
    if (s === 'end') { if (!endReady) return; if (e.key === 'ArrowLeft') choose(0); else if (e.key === 'ArrowRight') choose(1); else if (go) sel ? bye() : exit(); return; }
    if (s === 'bye') { if (endReady && go) exit(); return; }
    if (go) { next(); return; }
    if (s === 'typing' && [...e.key].length === 1) { e.preventDefault(); press(e); }
  });

  $('bulbs').innerHTML = '<i></i>'.repeat(17);
  $('keys').innerHTML = ROWS.map(r => '<div>' + [...r].map(k => `<kbd data-k="${k}">${k}</kbd>`).join('') + '</div>').join('');
  return {
    has: n => !!(window.TEMAS[n] && TEMAS[n].length),
    start(n, exitTo) { name = n; list = TEMAS[n]; onExit = exitTo; restore(); $('dots').innerHTML = '<i></i>'.repeat(order.length); startWord(); }
  };
})();
