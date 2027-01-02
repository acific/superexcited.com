(() => {
  const G = window.GAMES, S = window.SWAG, main = document.querySelector('#main');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const img = p => `<img src="img/${p.photo}.webp" width="1024" height="1536" alt="${p.name}, ${p.color.toLowerCase()}">`;

  const caption = g => `<a class="title ${g.side || ''}" href="#${g.id}"><h2>${g.name}</h2><p>${g.line}</p><p class="hand">${g.kind}. ${g.status}.</p></a>`;
  const shot = (s, i) => `<img style="object-position:${s.pos}" src="img/${s.photo}.webp" width="1672" height="941" alt="${s.alt}"${i ? '' : ' fetchpriority="high"'}>`;
  const slider = () => `<section class="slider" aria-label="Games"><div class="track" tabindex="0">${G.map(shot).join('')}</div><div class="titles">${G.map(caption).join('')}</div>
    <div class="controls"><button data-go="-1" aria-label="Previous game">\u2190</button><button class="play"></button><span class="bars">${G.map((g, i) => `<button data-to="${i}" aria-label="${g.name}"></button>`).join('')}</span><button data-go="1" aria-label="Next game">\u2192</button></div></section>`;

  let stopSlider = () => {}, slide = 0; // slide: the game to come back to
  function startSlider() {
    const box = main.querySelector('.slider'), track = box.querySelector('.track'), bars = box.querySelector('.bars'), play = box.querySelector('.play'), titles = box.querySelector('.titles').children;
    const count = track.children.length;
    let at = slide, playing = !calm.matches, held = false, timer;

    const mark = () => {
      at = Math.round(track.scrollLeft / track.clientWidth);
      slide = at;
      [...titles].forEach((a, i) => { a.classList.toggle('on', i === at); a.inert = i !== at; });
      [...bars.children].forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    };
    track.scrollTo({ left: at * track.clientWidth, behavior: 'instant' });
    let film = calm.matches ? null : window.film(box, track, G);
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
    const id = location.hash.slice(1), list = G.some(g => g.id === id) ? G : S, p = list.find(p => p.id === id);
    document.title = p ? `${p.name} · Super Excited` : 'Super Excited · Games';
    document.body.classList.toggle('home', !p);
    if (!p) {
      main.innerHTML = `${slider()}<section id="line"><h2 class="head">Swag</h2><div class="grid">${S.map(p => `<a href="#${p.id}"><div class="pic">${img(p)}</div><span class="name">${p.name}</span><span class="quiet">${p.status}</span></a>`).join('')}</div></section>`;
      startSlider();
      return;
    }
    const next = list[(list.indexOf(p) + 1) % list.length];
    if (list === G) {
      const wide = (s, pos = '50% 50%') => `<img style="object-position:${pos}" src="img/${s.photo}.webp" width="1672" height="941" alt="${s.alt}">`;
      slide = G.indexOf(p);
      main.innerHTML = `<article class="game"><div class="cover ${p.side || ''}">${wide(p, p.pos)}<h2>${p.name}</h2></div><div class="info"><p class="say">${p.line}</p><div><p>${p.kind}</p><p class="quiet">${p.status}</p></div><a class="next" href="#${next.id}">Next game</a></div>${p.more ? wide(p.more) : ''}</article>`;
      return;
    }
    main.innerHTML = `<article class="item"><div class="pic">${img(p)}</div><div class="info"><h2>${p.name}</h2><p>${p.color}</p><p class="quiet">${p.status}</p><a class="next" href="#${next.id}">Next</a></div></article>`;
  }

  main.addEventListener('click', e => { if (e.target.closest('.grid a, .title')) backTo = scrollY; });
  const isHome = () => document.body.classList.contains('home');
  // Games and Swag in the header are two places on the home page, so from there they only scroll
  const place = () => { const h = location.hash.slice(1); return h === 'swag' ? main.querySelector('#line').offsetTop : h === 'games' ? 0 : null; };
  document.querySelector('header').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a && a.hash === location.hash && isHome()) { e.preventDefault(); scrollTo({ top: place(), behavior: calm.matches ? 'auto' : 'smooth' }); }
  });
  let was = location.hash.slice(1); // the piece we were looking at, if any
  const swap = () => { render(); scrollTo({ top: isHome() ? place() ?? backTo : 0, behavior: 'instant' }); watch(); };
  const photoOf = id => id && main.querySelector(isHome() ? `.grid a[href="#${id}"] img` : '.item img');

  addEventListener('hashchange', () => {
    const now = location.hash.slice(1), home = isHome(), known = [...G, ...S].some(p => p.id === now), id = home ? now : was;
    was = now;
    if (home && !known) return scrollTo({ top: place() ?? backTo, behavior: calm.matches ? 'auto' : 'smooth' });
    if (!document.startViewTransition || calm.matches || document.hidden) return swap();
    // Between the line and a piece, its photo travels. From piece to piece, one burns out of focus into the next.
    const travels = home === known;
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
