// Игра всегда помещается на экран. Если страницу случайно увеличили (это не сбрасывается даже по F5),
// игра уменьшается ровно во столько же раз и встаёт на видимую часть экрана.
(function () {
  const v = window.visualViewport; if (!v) return;
  const s = document.body.style, pause = document.getElementById('pause').style;
  const fit = () => {
    const on = Math.abs(v.scale - 1) > .002, t = on ? `translate(${v.offsetLeft}px,${v.offsetTop}px) scale(${1 / v.scale})` : '';
    s.transformOrigin = on ? '0 0' : ''; s.transform = t;
    pause.transform = on ? `translate(${v.offsetLeft + v.width / 2 - innerWidth / 2}px,${v.offsetTop + v.height / 2 - innerHeight / 2}px) scale(${1 / v.scale})` : '';      // окно паузы живёт отдельно от страницы
  };
  v.addEventListener('resize', fit); v.addEventListener('scroll', fit); addEventListener('resize', fit); fit();
})();
