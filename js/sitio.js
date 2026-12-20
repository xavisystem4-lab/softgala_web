/* SoftGala — interacciones y animaciones del sitio */
(function(){
  const WA = '526863194928';
  const reducido = false; // las animaciones se muestran siempre
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* WhatsApp en todos los botones */
  $$('.wa').forEach(a => {
    a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(a.dataset.msg || 'Hola SoftGala');
    a.target = '_blank'; a.rel = 'noopener';
  });
  const anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();

  /* navegación */
  const nav = $('#nav'), menu = $('#menu'), ham = $('#hamburguesa');
  const alScroll = () => nav && nav.classList.toggle('solida', scrollY > 20);
  addEventListener('scroll', alScroll, {passive: true}); alScroll();
  if (ham) ham.addEventListener('click', () => menu.classList.toggle('abierto'));
  $$('#menu a').forEach(a => a.addEventListener('click', () => menu.classList.remove('abierto')));

  /* red de nodos en el héroe */
  const cv = $('#red');
  if (cv && !reducido){
    const ctx = cv.getContext('2d'); let W, H, nodos = [], raton = {x: -999, y: -999};
    const ajustar = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.min(90, Math.floor(W * H / 16000));
      nodos = Array.from({length: n}, () => ({x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6}));
    };
    ajustar(); addEventListener('resize', ajustar);
    cv.parentElement.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); raton = {x: e.clientX - r.left, y: e.clientY - r.top}; });
    let visible = true;
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cv);
    (function cuadro(){
      requestAnimationFrame(cuadro);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of nodos){
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        const dx = p.x - raton.x, dy = p.y - raton.y, dr = Math.hypot(dx, dy);
        if (dr < 120){ p.x += dx / dr * .8; p.y += dy / dr * .8; }
      }
      for (let i = 0; i < nodos.length; i++){
        const a = nodos[i];
        for (let j = i + 1; j < nodos.length; j++){
          const b = nodos[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130){ ctx.strokeStyle = `rgba(111,168,255,${(1 - d / 130) * .35})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        ctx.fillStyle = 'rgba(156,194,255,.85)'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 7); ctx.fill();
      }
    })();
  }

  /* palabras que rotan en el título */
  const rot = $('#rotar');
  if (rot){
    const palabras = ['mapas interactivos', 'puntos de venta', 'apps Android', 'sistemas web', 'apps de escritorio', 'comanderos'];
    let i = 0;
    if (reducido) rot.textContent = palabras[0];
    else (async function ciclo(){
      const p = palabras[i++ % palabras.length];
      for (let k = 0; k <= p.length; k++){ rot.textContent = p.slice(0, k); await espera(55); }
      await espera(1800);
      for (let k = p.length; k >= 0; k--){ rot.textContent = p.slice(0, k); await espera(28); }
      await espera(250); ciclo();
    })();
  }
  function espera(ms){ return new Promise(r => setTimeout(r, ms)); }

  /* editor de código que se escribe solo + terminal */
  const codigo = $('#codigo'), term = $('#terminal'), archivo = $('#archivo');
  const programas = [
    {archivo: 'venta.ts', lineas: [
      '<span class="c">// Cobro de una cuenta en el punto de venta</span>',
      '<span class="k">async function</span> <span class="f">cobrar</span>(mesa: <span class="k">Mesa</span>) {',
      '  <span class="k">const</span> cuenta = <span class="k">await</span> pos.<span class="f">cuenta</span>(mesa.id);',
      '  <span class="k">const</span> total = cuenta.<span class="f">total</span>({ propina: <span class="n">0.10</span> });',
      '  <span class="k">await</span> caja.<span class="f">registrar</span>(total, <span class="s">\'tarjeta\'</span>);',
      '  <span class="k">await</span> impresora.<span class="f">ticket</span>(cuenta);',
      '  cocina.<span class="f">notificar</span>(<span class="s">\'mesa libre\'</span>, mesa);',
      '  <span class="k">return</span> { ok: <span class="k">true</span>, total };',
      '}'],
      salida: ['<span class="p">$</span> softgala build --pos', '<span class="ok">✓</span> 214 módulos compilados', '<span class="ok">✓</span> pruebas 48/48 superadas', '<span class="ok">✓</span> instalador listo · v2.4.0']},
    {archivo: 'Checador.cs', lineas: [
      '<span class="c">// Registro de asistencia con huella</span>',
      '<span class="k">public async</span> Task <span class="f">AlChecar</span>(Huella h) {',
      '  <span class="k">var</span> emp = <span class="k">await</span> _db.<span class="f">BuscarPorHuella</span>(h);',
      '  <span class="k">var</span> tipo = emp.<span class="f">YaEntro</span>() ? <span class="s">"Salida"</span> : <span class="s">"Entrada"</span>;',
      '  <span class="k">await</span> _db.<span class="f">Guardar</span>(<span class="k">new</span> Checada(emp, tipo));',
      '  _nube.<span class="f">Sincronizar</span>(); <span class="c">// aunque no haya internet</span>',
      '  Pantalla.<span class="f">Mostrar</span>(<span class="s">$"¡Hola {emp.Nombre}!"</span>);',
      '}'],
      salida: ['<span class="p">$</span> dotnet publish -c Release', '<span class="ok">✓</span> SoftGalaCheck.exe generado', '<span class="ok">✓</span> licencia verificada', '<span class="ok">✓</span> sincronizado con la nube']},
    {archivo: 'Comanda.kt', lineas: [
      '<span class="c">// App Android del mesero</span>',
      '<span class="k">fun</span> <span class="f">enviarComanda</span>(mesa: <span class="k">Int</span>, items: List&lt;Item&gt;) {',
      '  <span class="k">val</span> op = Operacion(mesa, items, id = <span class="f">uuid</span>())',
      '  enlace.<span class="f">enviar</span>(op)          <span class="c">// sin duplicados</span>',
      '    .<span class="f">alConfirmar</span> { <span class="f">vibrar</span>(); <span class="f">aviso</span>(<span class="s">"En cocina"</span>) }',
      '    .<span class="f">alFallar</span>  { cola.<span class="f">reintentar</span>(op) }',
      '}'],
      salida: ['<span class="p">$</span> ./gradlew assembleRelease', '<span class="ok">✓</span> app-release.apk firmada', '<span class="ok">✓</span> enlace activo · 12 ms', '<span class="ok">✓</span> comanda enviada a cocina']}
  ];
  if (codigo && term){
    if (reducido){
      codigo.innerHTML = programas[0].lineas.map(l => `<span class="ln">${l}</span>`).join('');
      term.innerHTML = programas[0].salida.join('<br>');
    } else (async function escribir(n = 0){
      const pr = programas[n % programas.length];
      archivo.textContent = pr.archivo; codigo.innerHTML = ''; term.innerHTML = '';
      for (const l of pr.lineas){
        const ln = document.createElement('span'); ln.className = 'ln'; codigo.appendChild(ln);
        // escribe la línea respetando las etiquetas de color
        const tmp = document.createElement('div'); tmp.innerHTML = l;
        const texto = tmp.textContent; let visibles = 0;
        while (visibles < texto.length){
          visibles = Math.min(texto.length, visibles + 2);
          ln.innerHTML = recortar(l, visibles);
          await espera(18);
        }
        await espera(90);
      }
      for (const s of pr.salida){ term.innerHTML += (term.innerHTML ? '<br>' : '') + s; await espera(520); }
      await espera(2600); escribir(n + 1);
    })();
  }
  /* recorta HTML con colores a N caracteres visibles */
  function recortar(html, n){
    let out = '', vis = 0, i = 0;
    while (i < html.length && vis < n){
      if (html[i] === '<'){ const f = html.indexOf('>', i); out += html.slice(i, f + 1); i = f + 1; }
      else if (html[i] === '&'){ const f = html.indexOf(';', i); out += html.slice(i, f + 1); i = f + 1; vis++; }
      else { out += html[i++]; vis++; }
    }
    // cerrar spans abiertos
    const ab = (out.match(/<span/g) || []).length, ce = (out.match(/<\/span>/g) || []).length;
    return out + '</span>'.repeat(Math.max(0, ab - ce));
  }

  /* contador de cifras */
  $$('[data-cuenta]').forEach(el => {
    const fin = +el.dataset.cuenta;
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      let v = 0; const t = setInterval(() => { el.textContent = ++v + (v === fin ? '' : ''); if (v >= fin) clearInterval(t); }, 70);
    }).observe(el);
  });

  /* brillo que sigue al cursor en tarjetas */
  document.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest('.tarjeta');
    if (!t) return; const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  /* ===== portafolio ===== */
  const grid = $('#grid-port');
  const vistaHTML = v => v.tipo === 'img'
    ? `<div class="vista ${v.logo ? 'logo' : ''}" style="${v.fondo ? 'background:' + v.fondo : ''}"><img src="${v.src}" alt="${v.alt}" loading="lazy"></div>`
    : `<div class="vista">${v.html}</div>`;
  if (grid && window.SG_PROYECTOS){
    /* cuadros pequeños: cada uno lleva a la reseña del proyecto */
    grid.classList.add('grid-mini');
    grid.innerHTML = SG_PROYECTOS.map((p, i) => `
      <a class="mini" href="${p.url}" data-f="${p.f.join(' ')}" style="--i:${i}" aria-label="${p.nombre}. Ver reseña y cómo funciona">
        <span class="mini-img"><img src="${p.mini}" alt="${p.nombre}" loading="lazy" width="400" height="400"><span class="mini-ver">Ver reseña →</span>${p.novedad ? '<span class="mini-nuevo">Nuevo</span>' : ''}</span>
        <span class="mini-txt"><b>${p.nombre}</b><small>${p.tipo}</small></span>
      </a>`).join('');
    const minis = $$('.mini', grid);
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting){ grid.classList.add('visible'); o.disconnect(); } }), {threshold: .08}).observe(grid);
    /* inclinación 3D siguiendo el cursor */
    minis.forEach(m => {
      const img = $('.mini-img', m);
      m.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        img.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); img.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
      });
      m.addEventListener('pointerleave', () => { img.style.removeProperty('--rx'); img.style.removeProperty('--ry'); });
    });
    $$('#filtros button').forEach(b => b.addEventListener('click', () => {
      $$('#filtros button').forEach(x => x.classList.toggle('activo', x === b));
      const f = b.dataset.f; let k = 0;
      minis.forEach(c => {
        const ver = f === 'todos' || c.dataset.f.split(' ').includes(f);
        c.classList.toggle('oculto', !ver); c.classList.remove('re');
        if (ver){ c.style.setProperty('--i', k++); void c.offsetWidth; c.classList.add('re'); }
      });
    }));
  }
  function enPantalla(el){ const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }

  /* escala de las pantallas de muestra al ancho de cada galería */
  const escalar = el => el.style.setProperty('--k', (el.clientWidth / 560).toFixed(4));
  const ro = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => escalar(e.target))) : null;
  $$('.galeria').forEach(g => { escalar(g); ro && ro.observe(g); });
  addEventListener('resize', () => $$('.galeria, .visor .caja').forEach(escalar));

  /* visor ampliado */
  const visor = $('#visor'), caja = $('#visor-caja'), vtit = $('#visor-titulo');
  let vp = 0, vk = 0;
  function pintarVisor(){
    const p = SG_PROYECTOS[vp]; const v = p.vistas[vk];
    caja.innerHTML = vistaHTML(v).replace('class="vista', 'class="vista activa');
    const im = $('img', caja); if (im && v.logo) im.style.cssText = 'width:auto;height:auto;max-width:70%;max-height:80%;object-fit:contain';
    vtit.textContent = `${p.nombre} · ${vk + 1}/${p.vistas.length}`;
    escalar(caja);
  }
  function abrirVisor(p, k){ vp = p; vk = k; pintarVisor(); visor.classList.add('abierto'); document.body.style.overflow = 'hidden'; }
  function cerrarVisor(){ visor.classList.remove('abierto'); document.body.style.overflow = ''; }
  if (visor){
    $('#visor-cerrar').addEventListener('click', cerrarVisor);
    visor.addEventListener('click', e => { if (e.target === visor) cerrarVisor(); });
    caja.addEventListener('click', () => { vk = (vk + 1) % SG_PROYECTOS[vp].vistas.length; pintarVisor(); });
    addEventListener('keydown', e => {
      if (!visor.classList.contains('abierto')) return;
      const n = SG_PROYECTOS[vp].vistas.length;
      if (e.key === 'Escape') cerrarVisor();
      if (e.key === 'ArrowRight'){ vk = (vk + 1) % n; pintarVisor(); }
      if (e.key === 'ArrowLeft'){ vk = (vk - 1 + n) % n; pintarVisor(); }
    });
  }

  /* aparición al hacer scroll */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); } }), {threshold: .04, rootMargin: '0px 0px -30px 0px'});
  $$('.aparece').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });

  /* línea de progreso del proceso */
  const log = $('#gitlog'), prog = $('#progreso'), commits = $$('.commit');
  if (log && prog){
    const act = () => {
      const r = log.getBoundingClientRect(), centro = innerHeight * .55;
      const h = Math.max(0, Math.min(r.height - 12, centro - r.top));
      prog.style.height = h + 'px';
      commits.forEach(c => { const cr = c.getBoundingClientRect(); c.classList.toggle('on', cr.top < centro && cr.bottom > centro - 40); });
    };
    addEventListener('scroll', act, {passive: true}); act();
  }

  /* duplicar la cinta para un desplazamiento continuo */
  const pista = $('#pista'); if (pista) pista.innerHTML += pista.innerHTML;
})();
