/* SoftGala — Rediseño 2.0: editor de código animado de la portada */
(function(){
  const cod = document.getElementById('ed-cod'), num = document.getElementById('ed-num'),
        tabs = document.querySelectorAll('.ed-tabs button'), est = document.getElementById('ed-est');
  if (!cod) return;

  // Fragmentos reales del tipo de código que hace SoftGala (resaltado con marcas simples)
  const A = {
    'Centinela.cs': [
      '<c>// Conector Centinela: vigila el punto de venta</c>',
      '<k>public async</k> <t>Task</t> <f>RevisarTurnoAsync</f>(<t>Turno</t> turno)',
      '{',
      '    <k>var</k> eventos = <k>await</k> _pos.<f>LeerCancelacionesAsync</f>(turno.Id);',
      '    <k>foreach</k> (<k>var</k> e <k>in</k> eventos.<f>Where</f>(x => x.Monto > <n>0</n>))',
      '    {',
      '        <k>await</k> _central.<f>EnviarAlertaAsync</f>(<k>new</k> <t>Alerta</t>',
      '        {',
      '            Tipo = <s>"Cancelación"</s>,',
      '            Mesero = e.Mesero,',
      '            Monto = e.Monto',
      '        });',
      '    }',
      '    <k>await</k> _avisos.<f>TelegramAsync</f>(<s>"✓ Turno revisado"</s>);',
      '}'
    ],
    'Comanda.kt': [
      '<c>// APK de meseros: envía la comanda a cocina</c>',
      '<k>fun</k> <f>enviarComanda</f>(mesa: <t>Int</t>, items: <t>List</t>&lt;<t>Item</t>&gt;) {',
      '    viewModelScope.<f>launch</f> {',
      '        <k>val</k> orden = <t>Orden</t>(mesa, items, mesero.id)',
      '        <k>val</k> r = enlace.<f>post</f>(<s>"/comandas"</s>, orden)',
      '        <k>if</k> (r.ok) {',
      '            impresora.<f>imprimir</f>(orden.<f>ticketCocina</f>())',
      '            estado.value = <t>Estado</t>.<f>Enviada</f>',
      '        } <k>else</k> {',
      '            cola.<f>guardarOffline</f>(orden)',
      '        }',
      '    }',
      '}'
    ],
    'asistencia.sql': [
      '<c>-- Checador: horas trabajadas por empleado</c>',
      '<k>select</k> e.nombre,',
      '       <f>count</f>(<k>distinct</k> r.fecha)       <k>as</k> dias,',
      '       <f>sum</f>(r.salida - r.entrada) <k>as</k> horas',
      '  <k>from</k> registros r',
      '  <k>join</k> empleados e <k>on</k> e.id = r.empleado_id',
      ' <k>where</k> r.fecha <k>between</k> <s>\'2026-12-01\'</s> <k>and</k> <s>\'2026-12-15\'</s>',
      '   <k>and</k> r.origen = <s>\'huella\'</s>',
      ' <k>group by</k> e.nombre',
      ' <k>order by</k> horas <k>desc</k>;'
    ]
  };
  const estados = {'Centinela.cs': 'C# · .NET 8', 'Comanda.kt': 'Kotlin · Android', 'asistencia.sql': 'PostgreSQL · Supabase'};
  const tag = s => s.replace(/<(k|t|s|c|f|n)>/g, '<span class="$1">').replace(/<\/(k|t|s|c|f|n)>/g, '</span>');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actual = 'Centinela.cs', timer = 0, auto = 0;

  function pintar(lineas, n){
    // muestra las primeras n letras visibles respetando las etiquetas
    let quedan = n, out = [];
    for (const l of lineas){
      const html = tag(l); let vis = 0, i = 0, res = '';
      while (i < html.length){
        if (html[i] === '<'){ const j = html.indexOf('>', i); res += html.slice(i, j + 1); i = j + 1; continue; }
        if (html[i] === '&'){ const j = html.indexOf(';', i); if (quedan <= 0) break; res += html.slice(i, j + 1); i = j + 1; quedan--; vis++; continue; }
        if (quedan <= 0) break;
        res += html[i]; i++; quedan--; vis++;
      }
      const abiertos = (res.match(/<span/g) || []).length - (res.match(/<\/span>/g) || []).length;
      out.push(res + '</span>'.repeat(Math.max(0, abiertos)));
      if (quedan <= 0) break;
      quedan--; // salto de línea
    }
    return out;
  }

  function escribir(nombre){
    clearTimeout(timer); actual = nombre;
    tabs.forEach(b => b.classList.toggle('on', b.dataset.f === nombre));
    const lineas = A[nombre];
    const total = lineas.map(l => l.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, 'x')).join('\n').length;
    num.textContent = lineas.map((_, i) => i + 1).join('\n');
    est.innerHTML = 'compilando… <b>' + estados[nombre] + '</b>';
    let n = quieto ? total : 0;
    const paso = () => {
      n = Math.min(total, n + 2 + Math.round(Math.random() * 2));
      cod.innerHTML = pintar(lineas, n).join('\n') + '<span class="ed-cur"></span>';
      if (n < total) timer = setTimeout(paso, 26);
      else { est.innerHTML = '<span><b>✓</b> listo · sin errores</span><span>' + estados[nombre] + '</span>'; programar(); }
    };
    paso();
  }
  function programar(){
    clearTimeout(auto);
    if (quieto) return;
    auto = setTimeout(() => { const k = Object.keys(A); escribir(k[(k.indexOf(actual) + 1) % k.length]); }, 4200);
  }
  tabs.forEach(b => b.addEventListener('click', () => { clearTimeout(auto); escribir(b.dataset.f); }));

  // arranca cuando termina la presentación (o de inmediato si no hay)
  const html = document.documentElement;
  const go = () => html.classList.contains('con-intro') && !html.classList.contains('listo') ? setTimeout(go, 200) : escribir(actual);
  go();
})();

/* Vista previa en ventana grande: portafolio de Javier y su CV */
(function(){
  const vp = document.getElementById('vp'); if (!vp) return;
  const cuerpo = document.getElementById('vp-cuerpo'), titulo = document.getElementById('vp-titulo');
  const abrir = document.getElementById('vp-abrir'), descargar = document.getElementById('vp-descargar');
  let previo = null;
  const VISTAS = {
    portafolio: {t: 'Portafolio · Francisco Javier Alva Galaviz', html: u => `<iframe src="${u}" title="Portafolio de Francisco Javier Alva Galaviz"></iframe>`},
    cv: {t: 'CV · Francisco Javier Alva Galaviz', pdf: true, html: () => `<div class="vp-paginas">
      <img src="javier/img/cv-pagina-1.webp" alt="CV de Francisco Javier Alva Galaviz, página 1">
      <img src="javier/img/cv-pagina-2.webp" alt="CV de Francisco Javier Alva Galaviz, página 2" loading="lazy"></div>`}
  };
  function mostrar(tipo, url){
    const v = VISTAS[tipo]; if (!v) return;
    previo = document.activeElement;
    titulo.textContent = v.t; cuerpo.innerHTML = v.html(url);
    abrir.href = url; descargar.hidden = !v.pdf; if (v.pdf) descargar.href = url;
    vp.hidden = false; document.body.classList.add('vp-abierto');
    vp.querySelector('.vp-cerrar').focus();
  }
  function cerrar(){
    vp.hidden = true; cuerpo.innerHTML = ''; document.body.classList.remove('vp-abierto');
    if (previo) previo.focus();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-vista]');
    if (a){ e.preventDefault(); mostrar(a.dataset.vista, a.getAttribute('href')); return; }
    if (e.target.closest('[data-cerrar]')) cerrar();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !vp.hidden) cerrar(); });
})();
