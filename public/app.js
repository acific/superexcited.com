(() => {
  const P = window.PRODUCTS, main = document.querySelector('#main');
  const img = p => `<img src="img/${p.photo}.webp" width="1024" height="1536" alt="${p.name}, ${p.color.toLowerCase()}">`;

  const hero = `<a class="hero" href="#hoodie"><picture><source media="(max-aspect-ratio:1/1)" srcset="img/salt-tall.webp" width="1024" height="1536"><img src="img/salt-wide.webp" width="1536" height="1024" fetchpriority="high" alt="The washed black hoodie with the flame patch, worn on a salt flat"></picture></a>`;

  function render() {
    const p = P.find(p => p.id === location.hash.slice(1));
    document.title = p ? `${p.name} · Super Excited` : 'Super Excited';
    if (!p) {
      main.innerHTML = `${hero}<div class="grid">${P.map(p => `<a href="#${p.id}">${img(p)}<span>${p.name}, ${p.color.toLowerCase()}</span><span class="quiet">${p.status}</span></a>`).join('')}</div>`;
      return;
    }
    const next = P[(P.indexOf(p) + 1) % P.length];
    main.innerHTML = `<article class="item${p.close ? ' two' : ''}">${img(p)}${p.close ? `<img src="img/${p.close}.webp" width="1024" height="1536" alt="Close-up of the flame patch on the sleeve">` : ''}<div class="info"><h2>${p.name}</h2><p>${p.color}</p><p class="quiet">${p.status}</p><a class="next" href="#${next.id}">Next</a></div></article>`;
  }

  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  render();
})();
