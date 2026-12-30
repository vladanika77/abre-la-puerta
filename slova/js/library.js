(function () {
  const $ = id => document.getElementById(id), N = DOORS.length;
  let cur = 0, step = 0, busy = false;

  const play = (n, k) => Sound.fx(n, k);
  const say = (n, delay) => Sound.say(`audio/voz/${n}.mp3`, delay, n === 'biblioteca' ? 'Бібліотека' : (DOORS.find(d => d.voice === n) || { word: '' }).word.replace('|', ' '));
  DOORS.forEach(d => Sound.preload(`audio/voz/${d.voice}.mp3`));

  // ---------- двери ----------
  const els = DOORS.map(d => {
    const e = document.createElement('div');
    e.className = 'door'; e.style.setProperty('--c', d.color);
    e.innerHTML = `<div class="lamp"></div><div class="frame"><div class="inside"></div><div class="leaf"><div class="panes">${d.pics.map(p => `<span>${picHTML(p)}</span>`).join('')}</div><div class="panel"></div><i class="knob"></i></div></div>`;
    $('doors').append(e); return e;
  });
  const spell = (el, w) => {
    const rows = w.split('|'); el.classList.toggle('two', rows.length > 1); el.classList.toggle('long', rows.length === 1 && w.length > 11);
    el.innerHTML = rows.map(r => [...r].map(letterSVG).join('')).map(r => rows.length > 1 ? `<div>${r}</div>` : r).join(''); el.setAttribute('aria-label', rows.join(' '));
  };

  function place(animate) {
    els.forEach((e, i) => {
      const half = Math.floor(N / 2), o = ((i - cur + half) % N + N) % N - half, old = +e.dataset.o;
      // дверь, которая переходит с одного конца круга на другой, переставляем незаметно
      e.classList.toggle('jump', !animate || Math.abs(o - old) > 1);
      e.dataset.o = o; e.style.setProperty('--o', o); e.style.setProperty('--a', Math.abs(o));
      e.classList.toggle('now', o === 0);
    });
    $('hall').style.setProperty('--pos', step);
    spell($('word'), DOORS[cur].word);
  }
  function turn(d) {
    if (busy) return;
    cur = (cur + d + N) % N; step += d;
    place(true); play('nota' + (cur % 5 + 1), .7); say(DOORS[cur].voice, 380);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function open() {
    if (busy) return; busy = true;
    const d = DOORS[cur];
    spell($('title'), d.word);
    $('cards').innerHTML = d.pics.map(p => `<span>${picHTML(p)}</span>`).join('');
    Sound.stopVoice(); play('telon', .7);
    els[cur].classList.add('open');
    await wait(750); $('hall').classList.add('enter');
    await wait(550);
    if (d.tema && Game.has(d.tema)) { busy = false; Game.start(d.tema, back); return; }
    document.body.dataset.screen = 'room';
    play('sorpresa', .8); say(d.voice, 500);
    await wait(900); busy = false;
  }
  async function back() {
    if (busy) return; busy = true;
    play('boton', .8); document.body.dataset.screen = 'hall';
    $('hall').classList.remove('enter'); say('biblioteca', 350);
    await wait(600); els[cur].classList.remove('open');
    await wait(650); busy = false;
  }

  // ---------- клавиши ----------
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const go = e.key === 'Enter' || e.key === ' ', screen = document.body.dataset.screen, hall = screen === 'hall';
    if (!hall && screen !== 'room') return;            // на сцене клавиши слушает game.js
    if (go || e.key.startsWith('Arrow')) e.preventDefault();
    if (e.repeat) return;                       // клавиша, которую держат, считается одним нажатием
    if (hall) {
      if (e.key === 'ArrowLeft') turn(-1);
      else if (e.key === 'ArrowRight') turn(1);
      else if (go) open();
    } else if (go || e.key === 'Escape') back();
  });

  // ---------- мышка ----------
  // Срабатывает само нажатие, даже если рука при этом сдвинулась.
  // Попадать точно не нужно: середина открывает дверь, всё слева и справа листает.
  const onDoor = x => { const r = els[cur].querySelector('.frame').getBoundingClientRect(), m = r.width * .08; return x > r.left - m && x < r.right + m; };
  const middle = () => { const r = els[cur].querySelector('.frame').getBoundingClientRect(); return (r.left + r.right) / 2; };
  const zone = x => onDoor(x) ? 'open' : x < middle() ? 'prev' : 'next';
  // Два пальца на тачпаде или Ctrl + колёсико случайно увеличивают страницу. Увеличить нельзя, уменьшить обратно можно.
  addEventListener('wheel', e => { if (e.ctrlKey && e.deltaY < 0) e.preventDefault(); }, { passive: false });
  $('hall').addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    const arrow = e.target.closest('.arrow'), z = arrow ? arrow.id : zone(e.clientX);
    if (z === 'open') open(); else turn(z === 'prev' ? -1 : 1);
  });
  $('hall').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const a = e.target.closest('.arrow'); $('hall').dataset.aim = a ? a.id : zone(e.clientX); } });
  $('hall').addEventListener('pointerleave', () => { $('hall').dataset.aim = ''; });
  $('back').addEventListener('pointerdown', e => { if (e.button === 0) back(); });
  $('sound').addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    Sound.set('mudo', !Sound.get('mudo')); paintSound();
  });
  addEventListener('contextmenu', e => e.preventDefault());

  const paintSound = () => $('sound').classList.toggle('off', Sound.get('mudo'));
  paintSound(); place(false);
})();
