(() => {
  const P = window.PRODUCTS, main = document.querySelector('#main');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const img = p => `<img src="img/${p.photo}.webp" width="1024" height="1536" alt="${p.name}, ${p.color.toLowerCase()}">`;

  const shot = (s, i) => `<img style="object-position:${s.pos}" src="img/${s.photo}.webp" width="1672" height="941" alt="${s.alt}"${i ? '' : ' fetchpriority="high"'}>`;
  const slider = () => `<section class="slider" aria-label="Action photos"><div class="track" tabindex="0">${window.SHOTS.map(shot).join('')}</div>
    <div class="controls"><button data-go="-1" aria-label="Previous photo">\u2190</button><button class="play"></button><span class="bars">${window.SHOTS.map((_, i) => `<button data-to="${i}" aria-label="Photo ${i + 1} of ${window.SHOTS.length}"></button>`).join('')}</span><button data-go="1" aria-label="Next photo">\u2192</button></div></section>`;

  let stopSlider = () => {};
  function startSlider() {
    const box = main.querySelector('.slider'), track = box.querySelector('.track'), bars = box.querySelector('.bars'), play = box.querySelector('.play');
    const count = track.children.length;
    let at = 0, playing = !calm.matches, held = false, timer;

    const mark = () => {
      at = Math.round(track.scrollLeft / track.clientWidth);
      [...bars.children].forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    };
    let film = calm.matches ? null : window.film(box, track, window.SHOTS);
    const go = i => {
      at = i = (i + count) % count;
      if (film?.lost) film = null;
      film?.to(i);
      track.scrollTo({ left: i * track.clientWidth, behavior: film ? 'instant' : calm.matches ? 'auto' : 'smooth' });
    };
    const tick = () => {
      clearInterval(timer);
      play.textContent = playing ? '\u275A\u275A' : '\u25B6\uFE0E';
      play.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
      if (playing && !held) timer = setInterval(() => { if (!document.hidden && scrollY < innerHeight) go(at + 1); }, 6000);
      film?.move(playing);
      document.body.classList.toggle('still', !playing);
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
    track.addEventListener('scroll', () => { mark(); film?.follow(track.scrollLeft / track.clientWidth); }, { passive: true });
    track.addEventListener('pointerdown', () => hold(true));
    ['pointerup', 'pointercancel'].forEach(n => track.addEventListener(n, () => hold(false)));
    track.addEventListener('focus', () => hold(true));
    track.addEventListener('blur', () => hold(false));
    const size = new ResizeObserver(() => track.scrollTo({ left: at * track.clientWidth, behavior: 'instant' }));
    size.observe(track);
    mark(); tick();
    stopSlider = () => { clearInterval(timer); size.disconnect(); film?.stop(); };
  }

  // Things come into focus as they scroll into view
  const focus = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); focus.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  const watch = () => main.querySelectorAll('.grid a').forEach(a => {
    const r = a.getBoundingClientRect();
    if (backTo && r.top < innerHeight && r.bottom > 0) a.classList.add('in'); else focus.observe(a);
  });

  let backTo = 0; // where to return to on the home page after looking at a piece

  function render() {
    stopSlider(); stopSlider = () => {};
    const p = P.find(p => p.id === location.hash.slice(1));
    document.title = p ? `${p.name} · Super Excited` : 'Super Excited';
    document.body.classList.toggle('home', !p);
    if (!p) {
      main.innerHTML = `${slider()}<div class="grid">${P.map(p => `<a href="#${p.id}"><div class="pic">${img(p)}</div><span class="name">${p.name}</span><span class="quiet">${p.status}</span></a>`).join('')}</div>`;
      startSlider();
      return;
    }
    const next = P[(P.indexOf(p) + 1) % P.length];
    main.innerHTML = `<article class="item"><div class="pic">${img(p)}</div><div class="info"><h2>${p.name}</h2><p>${p.color}</p><p class="quiet">${p.status}</p><a class="next" href="#${next.id}">Next</a></div></article>`;
  }

  main.addEventListener('click', e => { if (e.target.closest('.grid a')) backTo = scrollY; });
  document.querySelector('#label').addEventListener('click', () => { backTo = 0; scrollTo(0, 0); });
  let was = location.hash.slice(1); // the piece we were looking at, if any
  const swap = () => { render(); scrollTo({ top: document.body.classList.contains('home') ? backTo : 0, behavior: 'instant' }); watch(); };
  const photoOf = id => id && main.querySelector(document.body.classList.contains('home') ? `.grid a[href="#${id}"] img` : '.item img');

  addEventListener('hashchange', () => {
    const now = location.hash.slice(1), home = document.body.classList.contains('home'), id = home ? now : was;
    was = now;
    if (!document.startViewTransition || calm.matches || document.hidden) return swap();
    // Between the line and a piece, its photo travels. From piece to piece, one burns out of focus into the next.
    const travels = home !== !now;
    const tag = el => { if (el && travels) el.style.viewTransitionName = 'piece'; };
    tag(photoOf(id));
    const change = document.startViewTransition(async () => {
      swap();
      const photo = photoOf(travels ? id : now); tag(photo);
      await Promise.race([photo?.decode().catch(() => {}), new Promise(r => setTimeout(r, 500))]);
    });
    change.ready.catch(() => {}); // skipped, for example because the window changed size: the page has still changed
    change.finished.catch(() => {}).then(() => { const el = photoOf(id); if (el) el.style.viewTransitionName = ''; });
  });

  // Film grain over everything, made here so there is nothing to download
  const grain = document.querySelector('.grain'), tile = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
  const g = tile.getContext('2d'), px = g.createImageData(256, 256);
  for (let i = 0; i < px.data.length; i += 4) {
    const v = (Math.random() + Math.random() + Math.random()) / 1.5 - 1; // mostly soft, a few strong specks
    px.data.fill(v > 0 ? 255 : 0, i, i + 3); px.data[i + 3] = Math.abs(v) * 52;
  }
  g.putImageData(px, 0, 0); grain.style.backgroundImage = `url(${tile.toDataURL()})`;

  // The blur along the top edge waits until you scroll
  const top = document.querySelector('.edge.top'), lift = () => top.classList.toggle('off', scrollY < 40);
  addEventListener('scroll', lift, { passive: true }); lift();

  // The blur along the bottom edge steps aside for the slider buttons and the footer
  const low = document.querySelector('.edge.low'), under = new Set();
  const clear = new IntersectionObserver(es => { es.forEach(e => under[e.isIntersecting ? 'add' : 'delete'](e.target)); [...under].forEach(e => e.isConnected || under.delete(e)); low.classList.toggle('off', under.size > 0); }, { rootMargin: '-82% 0px 0px 0px' });
  clear.observe(document.querySelector('footer'));
  new MutationObserver(() => { const c = main.querySelector('.controls, .info'); if (c) clear.observe(c); }).observe(main, { childList: true });

  swap();
})();
