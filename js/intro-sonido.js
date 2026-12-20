/* SoftGala — sonido de la presentación (opción A: cinemático cálido), sintetizado con Web Audio */
/* Bancos de sonido para la presentación SoftGala (Web Audio). */
window.SG_SONIDOS = function(ctx, salida, opcion){
  // reverb generada
  const conv = ctx.createConvolver(), L = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, L, ctx.sampleRate);
  for (let c = 0; c < 2; c++){ const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/L, 3.2); }
  conv.buffer = ir;
  const seco = ctx.createGain(), humedo = ctx.createGain(); seco.gain.value = .85; humedo.gain.value = .45;
  const bus = ctx.createGain(); bus.connect(seco).connect(salida); bus.connect(conv).connect(humedo).connect(salida);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
  const M = comp; comp.connect(bus);
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function env(g, t, a, s, r, v){ g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + a + s); g.gain.exponentialRampToValueAtTime(0.0001, t + a + s + r); }
  function ruido(dur){ const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1; const s = ctx.createBufferSource(); s.buffer = b; return s; }
  function pad(t, notas, dur, vol, f1 = 300, f2 = 2200){
    const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.Q.value = .7;
    lp.frequency.setValueAtTime(f1, t); lp.frequency.exponentialRampToValueAtTime(f2, t + dur * .7);
    env(g, t, dur * .55, dur * .1, dur * .35, vol); lp.connect(g).connect(M);
    notas.forEach(n => [-7, 0, 7].forEach(dt => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = dt; const og = ctx.createGain(); og.gain.value = .25; o.connect(og).connect(lp); o.start(t); o.stop(t + dur + .1); }));
  }
  function campana(t, n, vol, dur = 2.4){ [1, 2.0, 3.01, 4.2, 5.4].forEach((m, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = hz(n) * m; env(g, t, .004, 0, dur / (1 + i * .8), vol / (1 + i)); o.connect(g).connect(M); o.start(t); o.stop(t + dur + .1); }); }
  function pluck(t, n, vol, tipo = 'triangle', dur = .5, corte = 3000){ const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = tipo; o.frequency.value = hz(n); lp.type = 'lowpass'; lp.frequency.setValueAtTime(corte, t); lp.frequency.exponentialRampToValueAtTime(400, t + dur); env(g, t, .005, 0, dur, vol); o.connect(lp).connect(g).connect(M); o.start(t); o.stop(t + dur + .05); }
  function boom(t, vol, f = 70){ const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 2.2, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .9); env(g, t, .01, .05, 1.1, vol); o.connect(g).connect(M); o.start(t); o.stop(t + 1.3);
    const n = ruido(.5), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 900; env(ng, t, .005, 0, .35, vol * .35); n.connect(lp).connect(ng).connect(M); n.start(t); n.stop(t + .5); }
  function riser(t, dur, vol, f1 = 400, f2 = 6000){ const n = ruido(dur + .1), bp = ctx.createBiquadFilter(), g = ctx.createGain(); bp.type = 'bandpass'; bp.Q.value = 2; bp.frequency.setValueAtTime(f1, t); bp.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .95); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .08); n.connect(bp).connect(g).connect(M); n.start(t); n.stop(t + dur + .1); }
  function swoosh(t, dur, vol, f1 = 3000, f2 = 200){ const n = ruido(dur + .1), bp = ctx.createBiquadFilter(), g = ctx.createGain(); bp.type = 'bandpass'; bp.Q.value = 1; bp.frequency.setValueAtTime(f1, t); bp.frequency.exponentialRampToValueAtTime(f2, t + dur); env(g, t, dur * .3, 0, dur * .7, vol); n.connect(bp).connect(g).connect(M); n.start(t); n.stop(t + dur + .1); }
  function glide(t, n1, n2, dur, vol){ const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(hz(n1), t); o.frequency.exponentialRampToValueAtTime(hz(n2), t + dur); env(g, t, .02, dur * .6, dur * .4 + .3, vol); o.connect(g).connect(M); o.start(t); o.stop(t + dur + .4); }

  if (opcion === 'A') return [   // Cinemático cálido
    [0.05, t => { pad(t, [48, 55, 59, 62, 64], 3.0, .16); riser(t + .1, .95, .10, 300, 3500); }],
    [1.05, t => { boom(t, .75, 55); campana(t, 76, .18); campana(t + .02, 79, .12); campana(t + .04, 83, .1); }],
    ...[72, 76, 79, 83, 86, 88, 91, 95].map((n, i) => [1.15 + i * .075, t => pluck(t, n, .07, 'sine', .7, 5000)]),
    [1.75, t => pad(t, [53, 60, 64, 67, 69], 1.6, .08, 500, 2600)],
    [3.00, t => { campana(t, 84, .14, 2.6); campana(t + .08, 91, .08, 2.4); pluck(t, 60, .12, 'sine', 1.6, 1200); }],
    [3.40, t => swoosh(t, 1.0, .10, 2400, 180)]
  ];
  // B — Tecnológico moderno
  const arp = [60, 67, 72, 74, 60, 67, 72, 76, 62, 69, 74, 77, 62, 69, 74, 79];
  return [
    [0.05, t => { glide(t, 24, 36, .9, .22); }],
    ...arp.map((n, i) => [0.1 + i * .058, t => pluck(t, n, .05 + i * .004, 'square', .16, 1200 + i * 220)]),
    [1.02, t => riser(t - .45, .45, .07, 1500, 9000)],
    [1.05, t => { boom(t, .85, 48); pad(t, [36, 48, 55, 62, 67], 2.1, .12, 1800, 900); campana(t, 79, .1, 1.6); }],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [1.12 + i * .07, t => pluck(t, [84, 86, 88, 91, 93, 96, 98, 100][i], .045, 'triangle', .22, 7000)]),
    ...[0, 1, 2, 3].map(i => [1.7 + i * .32, t => { boom(t, .22, 40); }]),
    [1.70, t => glide(t, 55, 79, 1.3, .035)],
    [3.00, t => { pluck(t, 79, .13, 'sawtooth', .35, 4500); pluck(t + .1, 86, .12, 'sawtooth', .6, 4500); campana(t + .1, 91, .07, 1.8); }],
    [3.40, t => { swoosh(t, .8, .12, 5000, 300); glide(t, 48, 36, .7, .15); }]
  ];
};

(function(){
  const intro = document.getElementById('intro');
  if (!intro || !document.documentElement.classList.contains('con-intro')) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  const t0 = performance.now();
  let ctx = null, master = null, sonando = false, silenciado = false, programado = false, bloqueado = false;
  try { silenciado = localStorage.getItem('sg_sonido') === 'off'; } catch (e) {}

  function arrancar(){
    if (sonando || silenciado) return;
    try {
      if (!ctx){ ctx = new AC(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination); }
    } catch (e) { return; }
    const go = () => {
      if (ctx.state !== 'running' || sonando || silenciado) return;
      sonando = true; actualizar();
      const ahora = (performance.now() - t0) / 1000, base = ctx.currentTime + .02;
      if (programado || ahora > 3.6) return;         // ya programado o la animación terminó
      programado = true;
      window.SG_SONIDOS(ctx, master, 'A').forEach(([s, fn]) => { if (s >= ahora - .08) fn(base + Math.max(0, s - ahora)); });
    };
    if (ctx.state === 'running') go(); else ctx.resume().then(go).catch(() => {});
    // si el navegador no dejó sonar, avisa en el botón
    setTimeout(() => { bloqueado = !!ctx && ctx.state !== 'running' && !silenciado; actualizar(); }, 350);
  }

  /* botón: muestra que el sonido está activado; un toque lo silencia */
  const btn = document.createElement('button');
  btn.className = 'i-sonido'; btn.type = 'button';
  intro.appendChild(btn);
  function actualizar(){
    if (sonando) bloqueado = false;
    btn.classList.toggle('bloqueado', bloqueado && !silenciado);
    btn.innerHTML = silenciado ? '🔇 Sonido apagado' : bloqueado ? '🔈 Toca para activar sonido' : '🔊 Sonido activado';
    btn.setAttribute('aria-label', silenciado ? 'Activar sonido' : 'Silenciar sonido');
    btn.classList.toggle('pulsa', !silenciado && !sonando);
  }
  actualizar();
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (bloqueado && !silenciado){ arrancar(); return; }
    if (!silenciado){
      silenciado = true; sonando = false;
      if (master) master.gain.setTargetAtTime(0, ctx.currentTime, .04);
    } else {
      silenciado = false;
      if (master) master.gain.setTargetAtTime(.9, ctx.currentTime, .04);
      arrancar();
    }
    try { localStorage.setItem('sg_sonido', silenciado ? 'off' : 'on'); } catch (e) {}
    actualizar();
  });

  // intenta sonar en cuanto carga; si el navegador lo bloquea, suena con el primer toque, clic o tecla
  arrancar();
  const primera = e => { if (e && e.target && e.target.closest && e.target.closest('.i-sonido')) return; arrancar(); };
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, primera, {once: true, passive: true}));
})();
