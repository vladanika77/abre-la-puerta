// Читает список слов темы. Строка: СЛОВО или СЛОВО = имя_файла.
// Имя файла по умолчанию получается из слова само: PINGÜINO -> pinguino, MAÑANA -> manana.
window.TEMAS = {};
window.plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
window.tema = (name, text) => {
  const seen = new Set();
  TEMAS[name] = text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => {
    const [w, f] = l.split('=').map(s => s.trim()), word = w.normalize('NFC').toUpperCase();
    return { word, id: f || plain(word).toLowerCase().replace(/ /g, '_'), dir: `temas/${name}/` };
  }).filter(w => {
    const good = [...w.word].every(hasLetter) && !seen.has(w.id);
    if (!good) console.warn('Слово пропущено:', w.word);
    seen.add(w.id); return good;
  });
};
