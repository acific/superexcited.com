(() => {
  const P = window.PRODUCTS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main'), bagEl = $('#bag'), still = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 640px)');
  const money = n => '$' + n, src = p => `img/${p.id}.webp`;
  const steps = () => small.matches ? [1, 2, 3] : [2, 3, 5];
  let zoom = small.matches ? 1 : 2, bag = [];
  try { bag = JSON.parse(localStorage.getItem('bag') || '[]').filter(l => P.some(p => p.id === l.id)); } catch {}

  const route = () => { const h = location.hash.slice(1); return P.find(p => p.id === h) || (h === 'list' ? 'list' : 'grid'); };

  function render() {
    const r = route(), item = typeof r === 'object';
    document.body.dataset.view = item ? 'item' : r;
    $('#view').textContent = r === 'grid' ? 'List' : 'Grid';
    document.title = item ? `${r.name} · Super Excited` : 'Super Excited';
    if (item) {
      const i = P.indexOf(r), at = d => P[(i + d + P.length) % P.length];
      main.innerHTML = `<article class="item">
        <div class="stage"><img src="${src(r)}" width="1000" height="1000" alt="${r.name} in ${r.color.toLowerCase()}" style="view-transition-name:hero">${r.back ? '<button type="button" class="turn">Back</button>' : ''}</div>
        <form class="info"><h2>${r.name}, ${r.color}</h2><p>${money(r.price)}</p>
          <fieldset class="sizes" aria-label="Size">${r.sizes.map((s, n) => `<label><input type="radio" name="size" value="${s}" aria-label="Size ${s}" ${n ? '' : 'checked'}><span>${s}</span></label>`).join('')}</fieldset>
          <button class="add">Add to bag</button></form>
        <a class="step prev" href="#${at(-1).id}" aria-label="Previous: ${at(-1).name}">←</a>
        <a class="step next" href="#${at(1).id}" aria-label="Next: ${at(1).name}">→</a></article>`;
      const turn = $('.turn', main), img = $('.stage img', main);
      if (turn) { new Image().src = `img/${r.id}-back.webp`; turn.onclick = () => { const b = turn.textContent === 'Back'; img.src = b ? `img/${r.id}-back.webp` : src(r); img.alt = `${r.name} in ${r.color.toLowerCase()}${b ? ', back' : ''}`; turn.textContent = b ? 'Front' : 'Back'; }; }
      $('form', main).onsubmit = e => { e.preventDefault(); add(r, new FormData(e.target).get('size')); };
    } else if (r === 'list') {
      main.innerHTML = `<ul class="list">${P.map(p => `<li><a href="#${p.id}" data-id="${p.id}">${p.name}<small>${money(p.price)}</small></a></li>`).join('')}</ul><img id="peek" alt="">`;
      const peek = $('#peek');
      $$('.list a').forEach(a => {
        a.onmouseenter = () => { peek.src = `img/${a.dataset.id}.webp`; peek.style.visibility = 'visible'; };
        a.onmouseleave = () => { peek.style.visibility = 'hidden'; };
      });
    } else {
      main.innerHTML = `<div class="grid">${P.map(p => `<a href="#${p.id}" data-id="${p.id}"><img src="${src(p)}" width="1000" height="1000" alt=""><span>${p.name}</span></a>`).join('')}</div>`;
      setZoom();
    }
  }

  const setZoom = () => {
    const g = $('.grid'), s = steps(); if (!g) return;
    g.style.setProperty('--cols', s[zoom]);
    $('[data-z="1"]').disabled = zoom === s.length - 1; $('[data-z="-1"]').disabled = zoom === 0;
  };

  // Morph the tapped product between the grid and its page.
  let last = route(), y = 0;
  addEventListener('hashchange', () => {
    const next = route(), id = typeof next === 'object' ? next.id : last.id, tile = () => $(`.grid a[data-id="${id}"] img`);
    if (last === 'grid') y = scrollY;
    const go = () => { render(); scrollTo(0, next === 'grid' ? y : 0); const t = typeof next === 'string' && tile(); if (t) t.style.viewTransitionName = 'hero'; };
    const from = last === 'grid' && tile(); if (from) from.style.viewTransitionName = 'hero';
    last = next;
    if (!document.startViewTransition || still.matches) return go();
    document.startViewTransition(go).finished.finally(() => $$('.grid img').forEach(i => i.style.viewTransitionName = ''));
  });

  $('#view').onclick = () => { location.hash = route() === 'grid' ? 'list' : ''; };
  $('#zoom').onclick = e => {
    const d = +e.target.dataset.z; if (!d) return;
    zoom = Math.max(0, Math.min(steps().length - 1, zoom + d));
    setZoom();
  };
  small.onchange = () => { zoom = small.matches ? 1 : 2; setZoom(); };

  // Press the label. Everything gets excited.
  const jump = (el, delay = 0, h = 1) => still.matches || el.animate([
    { transform: 'none' },
    { transform: 'scale(1.1,.86)', offset: .14 },
    { transform: `translateY(${-26 * h}%) scale(.93,1.1) rotate(${(Math.random() * 16 - 8) * h}deg)`, offset: .42, easing: 'ease-in' },
    { transform: 'scale(1.13,.84)', offset: .7 },
    { transform: `translateY(${-5 * h}%) scale(.98,1.03)`, offset: .84 },
    { transform: 'none' }], { duration: 720, delay, easing: 'ease-out' });
  $('#label').onclick = () => $$('.grid img, .stage img, .list a').forEach((el, i) => jump(el, i * 38, el.matches('a') ? .25 : 1));

  function add(p, size) {
    const l = bag.find(l => l.id === p.id && l.size === size);
    l ? l.n++ : bag.push({ id: p.id, size, n: 1 });
    save(); jump($('.stage img'), 0, .4);
    const b = $('.add', main); b.textContent = 'Added'; clearTimeout(add.t); add.t = setTimeout(() => b.textContent = 'Add to bag', 1200);
  }
  function save() { try { localStorage.setItem('bag', JSON.stringify(bag)); } catch {} count(); }
  const count = () => $('#count').textContent = bag.reduce((s, l) => s + l.n, 0);

  function drawBag() {
    const rows = bag.map((l, i) => { const p = P.find(p => p.id === l.id);
      return `<li><img src="${src(p)}" alt=""><div>${p.name}, ${p.color}${l.size ? `<br>Size ${l.size}` : ''}${l.n > 1 ? `<br>× ${l.n}` : ''}</div><span>${money(p.price * l.n)}</span><button type="button" data-rm="${i}" aria-label="Remove ${p.name}">Remove</button></li>`; }).join('');
    const total = bag.reduce((s, l) => s + l.n * P.find(p => p.id === l.id).price, 0);
    bagEl.innerHTML = `<div class="sheet"><div class="top"><span>Bag</span><button type="button" data-close>Close</button></div>
      ${bag.length ? `<h2>Good choice</h2><ul>${rows}</ul><p class="total"><span>Total</span><span>${money(total)}</span></p><button class="add" disabled>Checkout isn’t open yet</button>`
                   : `<h2>Nothing yet</h2>`}</div>`;
  }
  $('#bagbtn').onclick = () => { drawBag(); bagEl.showModal(); };
  bagEl.onclick = e => {
    if (e.target.matches('[data-close]')) bagEl.close();
    if (e.target.dataset.rm) { bag.splice(+e.target.dataset.rm, 1); save(); drawBag(); $('[data-close]', bagEl).focus(); }
  };
  addEventListener('keydown', e => {
    if (bagEl.open || document.body.dataset.view !== 'item' || e.target.matches('input')) return;
    if (e.key === 'ArrowLeft') $('.prev').click();
    if (e.key === 'ArrowRight') $('.next').click();
    if (e.key === 'Escape') location.hash = '';
  });
  count(); render();
})();
