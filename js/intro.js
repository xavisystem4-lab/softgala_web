/* SoftGala — presentación de entrada y animaciones extra */
(function(){
  const d = document.documentElement;
  const reducido = false; // las animaciones se muestran siempre
  const intro = document.getElementById('intro');

  /* ---------- presentación ---------- */
  if (intro){
    if (!d.classList.contains('con-intro')){ intro.remove(); }
    else {
      // nombre letra por letra
      const nom = document.getElementById('i-nombre');
      [...'SoftGala'].forEach((c, i) => {
        const s = document.createElement('span'); s.textContent = c; s.className = i < 4 ? 's' : 'g';
        s.style.animationDelay = (1.05 + i * .07) + 's'; nom.appendChild(s);
      });
      // lluvia de código
      const ll = document.getElementById('i-lluvia');
      const trozos = ['const venta = await pos.cobrar()', '<SoftGala/>', 'if (mesa.libre) {', 'SELECT * FROM menu', 'fun enviarComanda()', 'git push origin main', '{ ok: true }', 'npm run build', 'public class Checador', '=> licencia.validar()'];
      const n = Math.min(26, Math.floor(innerWidth / 55));
      for (let i = 0; i < n; i++){
        const s = document.createElement('span'); s.textContent = trozos[i % trozos.length];
        s.style.left = (i / n * 100 + Math.random() * 3) + '%';
        s.style.animationDuration = (2.6 + Math.random() * 2.4) + 's';
        s.style.animationDelay = (Math.random() * 1.2) + 's';
        ll.appendChild(s);
      }
      // lema escrito a máquina
      const lema = document.getElementById('i-lema'), texto = 'Desarrollo de software a la medida';
      let k = 0; setTimeout(function esc(){ lema.textContent = texto.slice(0, ++k); if (k < texto.length) setTimeout(esc, 32); }, 1500);
      // porcentaje y estado
      const pct = document.getElementById('i-pct'), est = document.getElementById('i-estado');
      const estados = ['cargando módulos…', 'conectando servicios…', 'compilando interfaz…', 'listo ✓'];
      const t0 = performance.now() + 1700;
      (function cuenta(t){
        const p = Math.max(0, Math.min(1, (t - t0) / 1300));
        pct.textContent = Math.round(p * 100) + '%';
        est.textContent = estados[Math.min(3, Math.floor(p * 3.99))];
        if (p < 1) requestAnimationFrame(cuenta);
      })(performance.now());

      let fuera = false;
      const salir = () => {
        if (fuera) return; fuera = true;
        intro.classList.add('sale');
        d.classList.add('listo');
        setTimeout(() => { d.classList.remove('con-intro'); intro.remove(); }, 1100);
      };
      setTimeout(salir, 3400);
      document.getElementById('i-saltar').addEventListener('click', salir);
      addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') salir(); }, {once: true});
    }
  }

  /* ---------- barra de progreso de lectura ---------- */
  const barra = document.getElementById('progreso-lectura');
  if (barra) addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    barra.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  }, {passive: true});

  if (reducido) return;

  /* ---------- símbolos de código flotando ---------- */
  const sim = document.getElementById('simbolos');
  if (sim){
    const tokens = ['</>', '{ }', '( )', ';', '=>', '[ ]', '#', '&&', '//', '0101', '++', '!='];
    const n = innerWidth < 760 ? 10 : 22;
    for (let i = 0; i < n; i++){
      const s = document.createElement('span'); s.textContent = tokens[i % tokens.length];
      s.style.left = Math.random() * 100 + '%';
      s.style.fontSize = (14 + Math.random() * 26) + 'px';
      s.style.animationDuration = (22 + Math.random() * 26) + 's';
      s.style.animationDelay = (-Math.random() * 40) + 's';
      sim.appendChild(s);
    }
  }

  /* ---------- títulos que se "decodifican" al aparecer ---------- */
  const signos = '!<>-_\\/[]{}—=+*^?#01';
  document.querySelectorAll('.encabezado h2').forEach(h => {
    const final = h.textContent; let hecho = false;
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting || hecho) return; hecho = true; o.disconnect();
      let f = 0; const total = 26;
      (function paso(){
        const rev = Math.floor(final.length * f / total);
        h.textContent = final.slice(0, rev) + [...final.slice(rev)].map(c => c === ' ' ? ' ' : signos[Math.floor(Math.random() * signos.length)]).join('');
        if (++f <= total) requestAnimationFrame(() => setTimeout(paso, 28)); else h.textContent = final;
      })();
    }, {threshold: .6}).observe(h);
  });

  /* ---------- inclinación 3D de tarjetas del portafolio ---------- */
  if (matchMedia('(hover: hover)').matches){
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.proyecto'); 
      document.querySelectorAll('.proyecto.inclina').forEach(x => { if (x !== c){ x.classList.remove('inclina'); x.style.transform = ''; } });
      if (!c) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.classList.add('inclina');
      c.style.transform = `perspective(1100px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
    });
  }
})();
