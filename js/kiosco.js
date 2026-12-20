/* SoftGala — dos kioscos interactivos en la portada (Plaza La Cachanilla y Plaza Sendero) */
(function(){
  const escenas = document.querySelectorAll('.kiosco-escena[data-plaza]');
  if (!escenas.length) return;
  const R = 'assets/kiosco/';
  // espera = tiempo que se muestra la pantalla; toque = dónde "toca" la persona (% ancho, % alto)
  const guiones = {
    cac: [
      {img: 'cac-1', espera: 1600, toque: [48.9, 44.3], txt: 'Toca una zona'},
      {img: 'cac-2', espera: 2400, txt: 'Ve sus tiendas'},
      {img: 'cac-3', espera: 1400, toque: [50, 90.6], txt: 'Elige tu destino'},
      {img: 'cac-4', espera: 2300, txt: 'La mascota te guía'},
      {img: 'cac-5', espera: 2600, txt: 'Ruta paso a paso'}
    ],
    sen: [
      {img: 'sen-1', espera: 1700, toque: [50, 66], txt: 'Toca para explorar'},
      {img: 'sen-2', espera: 1900, toque: [38, 66], txt: 'Mapa en 3D'},
      {img: 'sen-3', espera: 1700, toque: [52, 80.5], txt: 'Busca por categoría'},
      {img: 'sen-4', espera: 3200, txt: 'Cómo llegar en 3D'}
    ]
  };
  const espera = ms => new Promise(r => setTimeout(r, ms));

  escenas.forEach((esc, n) => {
    const pasos = guiones[esc.dataset.plaza]; if (!pasos) return;
    const pant = esc.querySelector('.k-pantalla'), dedo = esc.querySelector('.k-dedo'), onda = esc.querySelector('.k-onda'), paso = esc.querySelector('.k-paso');
    const caps = pasos.map((s, k) => { const im = new Image(); if (k === 0){ im.fetchPriority = 'high'; im.loading = 'eager'; } im.src = R + s.img + '.webp'; im.alt = ''; im.className = 'k-cap'; im.decoding = 'async'; pant.insertBefore(im, pant.firstChild); return im; });
    let visible = true, actual = null, capa = 1;
    // la primera pantalla se ve desde el inicio, sin esperar a que arranque la animación
    caps[0].classList.add('on'); caps[0].style.zIndex = ++capa; actual = 0; paso.textContent = pasos[0].txt;
    // las demás capturas se cargan de una vez para que no haya huecos
    caps.forEach(im => { if (im.decode) im.decode().catch(() => {}); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(esc);
    const esperaVisible = async () => { while (!visible || document.hidden) await espera(400); };

    function mostrar(k, origen){
      const im = caps[k];
      im.style.transformOrigin = origen ? origen[0] + '% ' + origen[1] + '%' : '50% 50%';
      im.classList.toggle('desde-toque', !!origen);
      void im.offsetWidth;
      im.style.zIndex = ++capa;
      im.classList.add('on');
      if (actual !== null && actual !== k){ const prev = caps[actual]; setTimeout(() => prev.classList.remove('on', 'desde-toque'), 650); }
      actual = k; paso.textContent = pasos[k].txt;
    }
    async function tocar(x, y){
      dedo.style.left = x + '%'; dedo.style.top = y + '%'; dedo.classList.add('ver');
      await espera(850);
      dedo.classList.add('presiona');
      onda.style.left = x + '%'; onda.style.top = y + '%';
      onda.classList.remove('va'); void onda.offsetWidth; onda.classList.add('va');
      await espera(220); dedo.classList.remove('presiona');
    }
    (async function ciclo(){
      // en cuanto termina la presentación (o se salta) los kioscos ya están en movimiento
      const html = document.documentElement;
      while (html.classList.contains('con-intro') && !html.classList.contains('listo')) await espera(100);
      await espera(150 + n * 700);
      let i = 0;
      while (true){
        await esperaVisible();
        const s = pasos[i];
        await espera(s.espera);
        await esperaVisible();
        const sig = (i + 1) % pasos.length;
        if (s.toque){ await tocar(s.toque[0], s.toque[1]); mostrar(sig, s.toque); await espera(300); }
        else if (sig === 0){ dedo.classList.remove('ver'); pant.classList.add('barrido'); await espera(380); mostrar(0); await espera(420); pant.classList.remove('barrido'); }
        else mostrar(sig);
        if (!pasos[sig].toque) setTimeout(() => dedo.classList.remove('ver'), 500);
        i = sig;
      }
    })();
  });
})();

/* ===== ampliar un kiosco al tocarlo ===== */
(function(){
  const escenas = document.querySelectorAll('.kioscos .kiosco-escena');
  if (!escenas.length) return;
  const fondo = document.createElement('div'); fondo.className = 'k-fondo';
  const cerrar = document.createElement('button'); cerrar.className = 'k-cerrar'; cerrar.type = 'button'; cerrar.setAttribute('aria-label', 'Cerrar'); cerrar.textContent = '×';
  const titulo = document.createElement('div'); titulo.className = 'k-etq k-titulo';
  const ver = document.createElement('a'); ver.className = 'k-ver';
  const proyectos = {cac: ['plaza-cachanilla.html', 'assets/mapas/logo-cachanilla.webp'], sen: ['plaza-sendero.html', 'assets/sendero/logo.webp']};
  document.body.append(fondo, cerrar, titulo, ver);
  const ABAJO = 92; // espacio para el botón "Ver proyecto" 
  let abierto = null, hueco = null, ocupado = false;

  const capa = document.createElement('div'); capa.className = 'kioscos k-capa'; document.body.appendChild(capa);
  function abrir(esc){
    if (abierto || ocupado) return; ocupado = true;
    const r = esc.getBoundingClientRect(), kw = esc.querySelector('.kiosco').getBoundingClientRect().width;
    hueco = document.createElement('div'); hueco.style.cssText = `width:${r.width}px;height:${r.height}px;flex:none`;
    esc.parentNode.insertBefore(hueco, esc);
    capa.appendChild(esc);
    esc.querySelector('.kiosco').style.width = kw + 'px';
    Object.assign(esc.style, {position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: 0, zIndex: 302, transition: 'none', transformOrigin: '0 0', transform: 'none'});
    esc.classList.add('ampliado');
    // se escala para que el kiosco ocupe toda la altura (o el ancho) de la pantalla
    const kr = esc.querySelector('.kiosco').getBoundingClientRect();
    const alto = innerHeight - ABAJO;
    const s = Math.min((alto - 16) / kr.height, innerWidth * 0.96 / kr.width);
    const ox = kr.left - r.left, oy = kr.top - r.top;
    const dx = (innerWidth - kr.width * s) / 2 - (r.left + ox * s), dy = (alto - kr.height * s) / 2 - (r.top + oy * s);
    const pr = proyectos[esc.dataset.plaza];
    if (pr){ const nom = (esc.querySelector('.k-etq b') || {}).textContent || ''; ver.href = pr[0]; ver.innerHTML = `<img src="${pr[1]}" alt="">Ver proyecto<em> de ${nom}</em> <span>→</span>`; ver.classList.add('ver'); }
    titulo.innerHTML = esc.querySelector('.k-etq').innerHTML; titulo.style.cssText = esc.querySelector('.k-etq').getAttribute('style') || '';
    void esc.offsetWidth;
    requestAnimationFrame(() => {
      esc.style.transition = 'transform .65s cubic-bezier(.2,.8,.2,1)';
      esc.style.transform = `translate(${dx}px,${dy}px) scale(${s})`;
    });
    fondo.classList.add('ver'); cerrar.classList.add('ver'); titulo.classList.add('ver');
    document.documentElement.classList.add('k-abierto');
    abierto = esc; setTimeout(() => { ocupado = false; }, 680);
  }
  function cerrarK(rapido){
    if (!abierto || (ocupado && !rapido)) return; ocupado = true;
    const esc = abierto, h = hueco;
    const r = h.getBoundingClientRect();
    esc.style.left = r.left + 'px'; esc.style.top = r.top + 'px';
    esc.style.transition = rapido ? 'none' : 'transform .6s cubic-bezier(.2,.8,.2,1)';
    esc.style.transform = 'none';
    fondo.classList.remove('ver'); cerrar.classList.remove('ver'); titulo.classList.remove('ver'); ver.classList.remove('ver');
    setTimeout(() => {
      esc.classList.remove('ampliado');
      esc.removeAttribute('style'); esc.querySelector('.kiosco').style.width = '';
      h.parentNode.insertBefore(esc, h); h.remove(); hueco = null;
      document.documentElement.classList.remove('k-abierto');
      abierto = null; ocupado = false;
    }, rapido ? 0 : 620);
  }
  escenas.forEach(esc => {
    esc.setAttribute('role', 'button'); esc.setAttribute('tabindex', '0');
    esc.setAttribute('aria-label', 'Ampliar el kiosco de ' + (esc.querySelector('.k-etq b') || {}).textContent);
    esc.addEventListener('click', () => abierto === esc ? cerrarK() : abrir(esc));
    esc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); abierto ? cerrarK() : abrir(esc); } });
  });
  fondo.addEventListener('click', cerrarK);
  cerrar.addEventListener('click', cerrarK);
  addEventListener('keydown', e => { if (e.key === 'Escape') cerrarK(); });
  addEventListener('resize', () => { if (abierto) cerrarK(true); });
})();
