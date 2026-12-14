// Each figure can be studied independently. Timers only run on request.
(() => {
  const t = (en, es) => document.documentElement.lang.startsWith('es') ? es : en;
  for (const box of document.querySelectorAll('.sequence')) {
    const one = selector => box.querySelector(selector);
    const all = selector => box.querySelectorAll(selector);
    const notes = all('[data-note]');
    const range = one('input[type="range"]');
    const last = notes.length - 1;
    const play = one('[data-play]');
    let step = 0, variant = 0, timer;
    for (const el of all('[data-alt]')) el.dataset.base = el.textContent;
    function draw() {
      range.value = step + 1;
      one('[data-count]').textContent = (step + 1) + ' / ' + notes.length;
      play.textContent = timer ? t('Ⅱ Pause','Ⅱ Pausa') : step === last ? t('↻ Replay','↻ Repetir') : t('▶ Play','▶ Reproducir');
      one('[data-prev]').disabled = !step;
      one('[data-next]').disabled = step === last;
      box.dataset.variant = variant;
      box.dataset.step = step;
      for (const el of all('[data-alt]')) el.textContent = variant ? el.dataset.alt : el.dataset.base;
      for (const el of all('[data-frame]')) el.hidden = +el.dataset.frame !== step;
      for (const el of all('[data-node]')) {
        el.classList.toggle('now', +el.dataset.node === step);
        el.classList.toggle('past', +el.dataset.node < step);
      }
      all('.seq-switch button').forEach((el,i) => el.setAttribute('aria-pressed', i === variant));
      notes.forEach((el,i) => {
        el.hidden = i !== step;
        el.querySelectorAll('span').forEach((span,j) => span.hidden = j !== variant);
      });
    }
    function pause() { clearInterval(timer); timer = null; box.removeAttribute('data-playing'); }
    function seek(value) {
      pause();
      step = Math.max(0, Math.min(value, last));
      draw();
    }
    all('.seq-switch button').forEach((el,i) => el.onclick = () => {
      variant = i;
      seek(step);
    });
    one('[data-reset]').onclick = () => { variant = 0; seek(0); };
    range.oninput = () => seek(+range.value - 1);
    one('[data-prev]').onclick = () => seek(step - 1);
    one('[data-next]').onclick = () => seek(step + 1);
    play.onclick = () => {
      if (timer) pause();
      else {
        document.querySelectorAll('.sequence[data-playing]').forEach(el => el.dispatchEvent(new Event('halt')));
        if (step === last) step = 0;
        box.setAttribute('data-playing','');
        timer = setInterval(() => {
          if (++step === last) pause();
          draw();
        }, 4200);
      }
      draw();
    };
    box.addEventListener('halt', () => seek(step));
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) seek(step); });
    draw();
    one('.seq-player').hidden = one('.seq-switch').hidden = false;
  }
})();
