// Два независимых канала: «voz» и «sonidos». Общая кнопка выключает оба.
window.Sound = (function () {
  const KEY = 'palabras.volumen', vol = { voz: .9, sonidos: .5, mudo: false }, files = {};
  try { Object.assign(vol, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(vol)); } catch (e) {} };
  let voice = null, timer = 0;
  const get = src => files[src] || (files[src] = Object.assign(new Audio(src), { preload: 'auto' }));
  function play(src, v, onfail) {
    if (vol.mudo || !v) return null;
    const a = get(src); a.volume = Math.min(1, v); a.currentTime = 0;
    const p = a.play(); if (p) p.catch(e => { if (onfail && a.error) onfail(); });
    return a;
  }
  // если запись ещё не сделана, слово читает украинский голос компьютера; если его нет, подойдёт голос из браузера Edge (ему нужен интернет)
  function robot(text) {
    if (!text || !window.speechSynthesis) return;
    const vs = speechSynthesis.getVoices().filter(v => /^uk/i.test(v.lang)), v = vs.find(v => v.localService) || vs[0]; if (!v) return;
    const u = new SpeechSynthesisUtterance(text.toLowerCase()); u.voice = v; u.lang = v.lang; u.rate = .8; u.volume = vol.voz; speechSynthesis.speak(u);
  }
  function stopVoice() { clearTimeout(timer); if (voice) voice.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); }
  ['nota1', 'nota2', 'nota3', 'nota4', 'nota5', 'telon', 'sorpresa', 'boton', 'casi', 'final', 'pum1', 'pum2', 'pum3', 'silbido', 'chispas'].forEach(n => get(`audio/sonidos/${n}.mp3`));
  return {
    fx: (n, k = 1) => play(`audio/sonidos/${n}.mp3`, vol.sonidos * k),
    say(src, delay = 0, text = '') { stopVoice(); timer = setTimeout(() => { voice = play(src, vol.voz, () => robot(text)); }, delay); },
    preload: get, stopVoice, get: c => vol[c],
    set(c, v) { vol[c] = v; if (c === 'mudo' && v) { stopVoice(); for (const k in files) files[k].pause(); } if (voice && c === 'voz') voice.volume = v; save(); }
  };
})();
