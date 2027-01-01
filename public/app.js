(() => {
  const P = window.PRODUCTS, main = document.querySelector('#main');
  const img = p => `<img src="img/${p.photo}.webp" width="1024" height="1536" alt="${p.name}, ${p.color.toLowerCase()}">`;

  const shot = (s, i) => `<img style="object-position:${s.pos}" src="img/${s.photo}.webp" width="1672" height="941" alt="${s.alt}"${i ? '' : ' fetchpriority="high"'}>`;
  const slider = () => `<section class="slider" aria-label="Action photos"><div class="track" tabindex="0">${window.SHOTS.map(shot).join('')}</div>
    <div class="controls"><button data-go="-1" aria-label="Previous photo">\u2190</button><button class="play"></button><span class="bars">${window.SHOTS.map((_, i) => `<button data-to="${i}" aria-label="Photo ${i + 1} of ${window.SHOTS.length}"></button>`).join('')}</span><button data-go="1" aria-label="Next photo">\u2192</button></div></section>`;

  let stopSlider = () => {};
  function startSlider() {
    const box = main.querySelector('.slider'), track = box.querySelector('.track'), bars = box.querySelector('.bars'), play = box.querySelector('.play');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = track.children.length;
    let at = 0, playing = !calm, held = false, timer;

    const mark = () => {
      at = Math.round(track.scrollLeft / track.clientWidth);
      [...bars.children].forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    };
    const go = i => track.scrollTo({ left: (i + count) % count * track.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    const tick = () => {
      clearInterval(timer);
      play.textContent = playing ? '\u275A\u275A' : '\u25B6\uFE0E';
      play.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
      if (playing && !held) timer = setInterval(() => { if (!document.hidden && scrollY < innerHeight) go(at + 1); }, 5000);
    };
    const hold = on => { held = on; tick(); };

    box.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b === play) playing = !playing;
      else go(b.dataset.to ? +b.dataset.to : at + +b.dataset.go);
      tick();
    });
    track.addEventListener('keydown', e => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d) { e.preventDefault(); go(at + d); tick(); }
    });
    track.addEventListener('scroll', mark, { passive: true });
    track.addEventListener('pointerdown', () => hold(true));
    ['pointerup', 'pointercancel'].forEach(n => track.addEventListener(n, () => hold(false)));
    track.addEventListener('focus', () => hold(true));
    track.addEventListener('blur', () => hold(false));
    const size = new ResizeObserver(() => track.scrollTo({ left: at * track.clientWidth, behavior: 'instant' }));
    size.observe(track);
    mark(); tick();
    stopSlider = () => { clearInterval(timer); size.disconnect(); };
  }

  let backTo = 0; // where to return to on the home page after looking at a piece

  function render() {
    stopSlider(); stopSlider = () => {};
    const p = P.find(p => p.id === location.hash.slice(1));
    document.title = p ? `${p.name} · Super Excited` : 'Super Excited';
    document.body.classList.toggle('home', !p);
    if (!p) {
      main.innerHTML = `${slider()}<div class="grid">${P.map(p => `<a href="#${p.id}">${img(p)}<span class="name">${p.name}</span><span class="quiet">${p.status}</span></a>`).join('')}</div>`;
      startSlider();
      return;
    }
    const next = P[(P.indexOf(p) + 1) % P.length];
    main.innerHTML = `<article class="item">${img(p)}<div class="info"><h2>${p.name}</h2><p>${p.color}</p><p class="quiet">${p.status}</p><a class="next" href="#${next.id}">Next</a></div></article>`;
  }

  main.addEventListener('click', e => { if (e.target.closest('.grid a')) backTo = scrollY; });
  document.querySelector('#label').addEventListener('click', () => { backTo = 0; scrollTo(0, 0); });
  addEventListener('hashchange', () => { render(); scrollTo(0, document.body.classList.contains('home') ? backTo : 0); });
  render();
})();
