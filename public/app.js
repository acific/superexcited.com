(() => {
  const P = window.PRODUCTS, main = document.querySelector('#main');
  const img = p => `<img src="img/${p.photo}.webp" width="1024" height="1536" alt="${p.name}, ${p.color.toLowerCase()}">`;

  function render() {
    const p = P.find(p => p.id === location.hash.slice(1));
    document.title = p ? `${p.name} · Super Excited` : 'Super Excited';
    if (!p) {
      main.innerHTML = `<div class="grid">${P.map(p => `<a href="#${p.id}">${img(p)}<span>${p.name}, ${p.color.toLowerCase()}</span><span class="quiet">${p.status}</span></a>`).join('')}</div>`;
      return;
    }
    const next = P[(P.indexOf(p) + 1) % P.length];
    main.innerHTML = `<article class="item${p.close ? ' two' : ''}">${img(p)}${p.close ? `<img src="img/${p.close}.webp" width="1024" height="1536" alt="Close-up of the ${p.name.toLowerCase()}">` : ''}<div class="info"><h2>${p.name}</h2><p>${p.color}</p><p class="quiet">${p.status}</p><a class="next" href="#${next.id}">Next</a></div></article>`;
  }

  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  render();
})();
