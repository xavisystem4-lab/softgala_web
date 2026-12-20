/* SoftGala — ventana emergente de Navidad: aparece al entrar al sitio con una transición y, al cerrarla, queda el botón FELIZ NAVIDAD */
(function(){
  let visto = false;
  try { visto = sessionStorage.getItem('sg-nav-2026') === '1'; } catch (e) {}
  // al recargar la página el aviso vuelve a salir aunque ya lo hayan cerrado
  try { const nav = performance.getEntriesByType('navigation')[0]; if (nav && nav.type === 'reload') visto = false; } catch (e) {}
  const soloBoton = document.currentScript && document.currentScript.dataset.soloBoton === '1';
  const tel = '526863194928', msg = 'Hola SoftGala, vi su promoción navideña. ¿Qué ofertas de fin de año tienen?';
  const wa = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';
  const capa = document.createElement('div');
  capa.className = 'bf-capa'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Navidad SoftGala');
  capa.innerHTML = `<div class="bf"><button class="bf-cerrar" type="button" aria-label="Cerrar">×</button>
    <span class="bf-luces" aria-hidden="true"></span>
    <span class="bf-sello"><span><b>🎁</b>regalo</span></span>
    <div class="bf-in">
      <img class="bf-logo" src="assets/logo-sg.webp" alt="SoftGala">
      <span class="bf-etq"><i></i>temporada navideña</span>
      <h2><span class="b1">FELIZ</span><span class="b2">NAVIDAD</span></h2>
      <p><b>¡Regálale a tu negocio</b> el software que necesita! Pregunta por nuestras <b>ofertas de fin de año</b> y arranca 2027 con todo.</p>
      <div class="bf-lista"><span>🧾 Puntos de venta</span><span>📱 Apps Android</span><span>🌐 Sitios web</span><span>🗺️ Mapas interactivos</span></div>
      <a class="bf-btn" href="https://wa.me/${tel}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${wa}Quiero mi Oferta</a>
    </div></div>`;
  const caja = capa.querySelector('.bf');
  // copos de nieve que caen
  const copos = ['❄', '❅', '❆', '•'];
  for (let i = 0; i < 22; i++){
    const c = document.createElement('i'); c.className = 'bf-chispa'; c.textContent = copos[i % copos.length];
    c.style.cssText = `left:${Math.random() * 100}%;font-size:${9 + Math.random() * 12}px;animation-duration:${6 + Math.random() * 6}s;animation-delay:${-Math.random() * 12}s`;
    caja.insertBefore(c, caja.firstChild);
  }
  document.body.appendChild(capa);
  // botón flotante que parpadea "Oferta navideña" para quien la rechazó y luego se anima
  const boton = document.createElement('button');
  boton.type = 'button'; boton.className = 'bf-flot'; boton.setAttribute('aria-label', 'Ver oferta navideña');
  boton.innerHTML = '<span class="bf-flot-ico">🎄</span><span class="bf-flot-txt"><small>Feliz Navidad</small><b>OFERTA NAVIDEÑA</b></span>';
  document.body.appendChild(boton);
  const mostrarBoton = () => boton.classList.add('ver');
  function abrir(auto){
    boton.classList.remove('ver'); capa.classList.add('ver'); document.documentElement.classList.add('bf-abierto');
  }
  let reloj = null, tocada = false;
  function cerrar(minimizar){
    clearTimeout(reloj);
    if (!capa.classList.contains('ver')) return;
    if (minimizar === true){
      // la ventana se encoge hacia el botón OFERTA de abajo a la izquierda
      capa.classList.add('minimiza');
      setTimeout(() => capa.classList.remove('minimiza'), 700);
    }
    capa.classList.remove('ver'); document.documentElement.classList.remove('bf-abierto');
    try { sessionStorage.setItem('sg-nav-2026', '1'); } catch (e) {}
    setTimeout(mostrarBoton, 350);
  }
  boton.addEventListener('click', () => abrir(false));
  capa.querySelector('.bf-cerrar').addEventListener('click', () => cerrar(true));
  capa.querySelector('.bf-btn').addEventListener('click', () => setTimeout(cerrar, 300));
  capa.addEventListener('click', e => { if (e.target === capa) cerrar(true); });
  addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(true); });
  // momento en que aparece la ventana
  const html = document.documentElement;
  // se cuentan 5 s desde que la persona entró al sitio, aunque cambie de página
  let inicio = Date.now();
  try { const g = +sessionStorage.getItem('sg-nav-inicio'); if (g && Date.now() - g < 36e5) inicio = g; else sessionStorage.setItem('sg-nav-inicio', String(inicio)); } catch (e) {}
  const enIntro = () => html.classList.contains('con-intro') && !html.classList.contains('listo');
  // si ya la cerró en esta visita (o no es la página de inicio) solo se muestra el botón
  if (visto || soloBoton){ (function e(){ if (enIntro()) return setTimeout(e, 200); setTimeout(mostrarBoton, 600); })(); return; }
  (function espera(){
    // aparece en cuanto entran: justo al terminar la presentación del logo (o al cargar, en las otras páginas)
    if (enIntro() || Date.now() - inicio < 300 || html.classList.contains('k-abierto')) return setTimeout(espera, 120);
    setTimeout(() => abrir(true), html.classList.contains('con-intro') ? 350 : 0);
  })();
})();
