/* SoftGala — página de reseña: arma el contenido a partir de SG_PROYECTOS y ?p=<id> */
(function(){
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const P = window.SG_PROYECTOS || [];
  const id = new URLSearchParams(location.search).get('p');
  const i = P.findIndex(p => p.id === id);
  if (i < 0){ location.replace('index.html#portafolio'); return; }
  const p = P[i];
  // los que tienen página propia (mapas de plazas) se abren ahí
  if (!/^proyecto\.html/.test(p.url)){ location.replace(p.url); return; }

  const msg = `Hola SoftGala, vi el proyecto ${p.nombre} en su sitio y quiero un sistema así para mi negocio.`;
  document.title = `${p.nombre} | Portafolio SoftGala`;
  const md = $('meta[name="description"]'); if (md) md.content = `${p.nombre}: ${p.tipo}. ${p.desc}`.slice(0, 300);

  const vistaHTML = v => v.tipo === 'img'
    ? `<div class="vista ${v.logo ? 'logo' : ''}" style="${v.fondo ? 'background:' + v.fondo : ''}"><img src="${v.src}" alt="${v.alt}"></div>`
    : `<div class="vista">${v.html}</div>`;
  const miniat = (v, k) => `<button aria-label="Imagen ${k + 1}">${v.tipo === 'img' ? `<img src="${v.src}" alt="">` : `<span>${k + 1}</span>`}</button>`;
  const ant = P[(i - 1 + P.length) % P.length], sig = P[(i + 1) % P.length];
  const pasos = p.pasos || [];
  const prio = (window.SG_PRIORIDAD || {})[p.id];
  const ICP = ['📦', '🧮', '💵'];

  $('#resena').innerHTML = `
  <section class="heroe pr-heroe">
    <div class="contenedor">
      <div>
        <a class="pr-volver" href="index.html#portafolio">← Volver al portafolio</a>
        <div class="pr-id"><img src="${p.mini}" alt=""><span class="etiqueta"><i></i>${p.novedad ? 'Novedad · ' : ''}${p.tipo}</span></div>
        <h1>${p.nombre}</h1>
        <p class="pr-cliente">${p.cliente}</p>
        <p class="lead">${p.desc}</p>
        <div class="pr-chips">${p.tec.map((t, k) => `<span style="--i:${k}">${t}</span>`).join('')}</div>
        <div class="acciones">
          <a class="btn btn-p wa" data-msg="${msg}" href="#">Quiero un sistema así</a>
          ${prio ? '<a class="btn btn-s" href="#prioridad">Inventario, costos y dinero ↓</a>' : ''}
          ${pasos.length ? '<a class="btn btn-s" href="#como-funciona">Cómo funciona ↓</a>' : ''}
          ${p.sitio ? `<a class="btn btn-s" href="${p.sitio}" target="_blank" rel="noopener">¿De qué se trata? ↗</a>` : ''}
        </div>
      </div>
      <div class="pr-gal">
        <div class="galeria" id="pr-galeria" tabindex="0" aria-label="Imágenes de ${p.nombre}">
          ${p.vistas.map(vistaHTML).join('')}
          ${p.vistas.length > 1 ? '<button class="flecha izq" aria-label="Anterior">‹</button><button class="flecha der" aria-label="Siguiente">›</button>' : ''}
        </div>
        ${p.vistas.length > 1 ? `<div class="pr-miniat">${p.vistas.map(miniat).join('')}</div>` : ''}
      </div>
    </div>
  </section>

  ${prio ? `
  <section class="bloque pr-prio-sec" id="prioridad">
    <div class="contenedor">
      <div class="encabezado centro aparece"><span class="kicker">nuestra prioridad</span><h2>Control de inventario, costos y dinero</h2><p>En todo punto de venta de SoftGala lo primero es que sepas qué tienes, cuánto te cuesta y cuánto dinero entra.</p></div>
      <div class="pr-prio">${prio.map((x, k) => `<article class="aparece" style="--i:${k}"><span class="pr-prio-ic">${ICP[k]}</span><h3>${x[0]}</h3><p>${x[1]}</p><ul>${x[2].map(y => `<li>${y}</li>`).join('')}</ul></article>`).join('')}</div>
    </div>
  </section>` : ''}

  ${pasos.length ? `
  <section class="bloque" id="como-funciona">
    <div class="contenedor">
      <div class="encabezado centro aparece"><span class="kicker">cómo funciona</span><h2>Así trabaja ${p.nombre}</h2><p>El recorrido completo, paso a paso.</p></div>
      ${pasos.some(s => s[2]) ? `<ol class="pr-pasos-foto">
        ${pasos.map((s, k) => `<li class="pr-pf aparece" style="--i:${k}"><figure class="pr-pf-img">${s[2] ? `<img src="assets/portafolio/${s[2]}" alt="${s[0]}" loading="lazy">` : ''}</figure><div class="pr-pf-txt"><span class="pr-num">${k + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join('')}
      </ol>` : `<ol class="pr-pasos" style="--n:${Math.min(pasos.length, 5)}">
        ${pasos.map((s, k) => `<li class="pr-paso" style="--i:${k}"><span class="pr-num">${k + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('')}
      </ol>`}
    </div>
  </section>` : ''}

  <section class="bloque" style="padding-top:${pasos.length ? 0 : 90}px">
    <div class="contenedor">
      <div class="encabezado aparece"><span class="kicker">lo que incluye</span><h2>Funciones principales</h2></div>
      <ul class="pr-incluye">${p.puntos.map((x, k) => `<li style="--i:${k}">${x}</li>`).join('')}</ul>
    </div>
  </section>

  <section class="bloque" style="padding-top:0">
    <div class="contenedor">
      <div class="pr-cta aparece">
        <h2>¿Quieres un sistema así para tu negocio?</h2>
        <p>Lo adaptamos a tu forma de trabajar, con instalación, capacitación y soporte incluidos.</p>
        <a class="btn btn-p wa" data-msg="${msg}" href="#">Escríbenos por WhatsApp</a>
      </div>
    </div>
  </section>

  <section class="bloque" style="padding-top:0">
    <div class="contenedor">
      <nav class="pr-nav" aria-label="Otros proyectos">
        <a href="${ant.url}"><img src="${ant.mini}" alt=""><span><small>← Anterior</small><b>${ant.nombre}</b></span></a>
        <a href="${sig.url}"><span><small>Siguiente →</small><b>${sig.nombre}</b></span><img src="${sig.mini}" alt=""></a>
      </nav>
      <div class="encabezado aparece" style="margin-bottom:26px"><span class="kicker">más proyectos</span><h2>Otros sistemas que hemos hecho</h2></div>
      <div class="grid-port grid-mini" id="pr-otros">
        ${P.filter(x => x !== p).slice(0, 12).map((x, k) => `
        <a class="mini" href="${x.url}" style="--i:${k}" aria-label="${x.nombre}. Ver reseña">
          <span class="mini-img"><img src="${x.mini}" alt="${x.nombre}" loading="lazy" width="400" height="400"><span class="mini-ver">Ver reseña →</span></span>
          <span class="mini-txt"><b>${x.nombre}</b><small>${x.tipo}</small></span>
        </a>`).join('')}
      </div>
      <div style="text-align:center;margin-top:34px"><a class="btn btn-s" href="index.html#portafolio">Ver todo el portafolio</a></div>
    </div>
  </section>`;

  /* galería */
  const g = $('#pr-galeria'), vistas = $$('.vista', g), mins = $$('.pr-miniat button');
  let act = 0, timer;
  const ir = k => { act = (k + vistas.length) % vistas.length; vistas.forEach((v, j) => v.classList.toggle('activa', j === act)); mins.forEach((b, j) => b.classList.toggle('activo', j === act)); };
  ir(0);
  const auto = () => { clearInterval(timer); if (vistas.length > 1) timer = setInterval(() => ir(act + 1), 4200); };
  auto();
  mins.forEach((b, j) => b.addEventListener('click', () => { ir(j); auto(); }));
  const iz = $('.izq', g), de = $('.der', g);
  if (iz) iz.addEventListener('click', e => { e.stopPropagation(); ir(act - 1); auto(); });
  if (de) de.addEventListener('click', e => { e.stopPropagation(); ir(act + 1); auto(); });
  g.addEventListener('keydown', e => { if (e.key === 'ArrowRight'){ ir(act + 1); auto(); } if (e.key === 'ArrowLeft'){ ir(act - 1); auto(); } });
  let x0 = null;
  g.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
  g.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40){ ir(act + (dx < 0 ? 1 : -1)); auto(); } });
  const escalar = el => el.style.setProperty('--k', (el.clientWidth / 560).toFixed(4));
  escalar(g); addEventListener('resize', () => escalar(g));
  if ('ResizeObserver' in window) new ResizeObserver(() => escalar(g)).observe(g);

  /* WhatsApp, navegación y apariciones */
  $$('.wa').forEach(a => { a.href = 'https://wa.me/526863194928?text=' + encodeURIComponent(a.dataset.msg || 'Hola SoftGala'); a.target = '_blank'; a.rel = 'noopener'; });
  const nav = $('#nav'), barra = $('#progreso-lectura');
  const alScroll = () => { nav.classList.toggle('solida', scrollY > 20); const h = document.documentElement.scrollHeight - innerHeight; if (barra) barra.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; };
  addEventListener('scroll', alScroll, {passive: true}); alScroll();
  const menu = $('#menu'), ham = $('#hamburguesa');
  ham.addEventListener('click', () => menu.classList.toggle('abierto'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => menu.classList.remove('abierto')));
  // volver al sitio sin repetir la presentación de entrada
  $$('a[href^="index.html"]').forEach(a => a.addEventListener('click', e => {
    try { sessionStorage.setItem('sg-saltar-intro', '1'); } catch (err) {}
    if (a.classList.contains('pr-volver')){
      let mismo = false; try { const r = new URL(document.referrer); mismo = r.host === location.host && /\/(index\.html)?$/.test(r.pathname); } catch (err) {}
      if (mismo && history.length > 1){ e.preventDefault(); history.back(); }
    }
  }));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); } }), {threshold: .12});
  $$('.aparece, .pr-pasos, .pr-incluye, .grid-mini').forEach(el => io.observe(el));
  $$('#pr-otros .mini').forEach(m => {
    const img = $('.mini-img', m);
    m.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = img.getBoundingClientRect(); img.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(2) + 'deg'); img.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - .5) * 14).toFixed(2) + 'deg'); });
    m.addEventListener('pointerleave', () => { img.style.removeProperty('--rx'); img.style.removeProperty('--ry'); });
  });
})();
