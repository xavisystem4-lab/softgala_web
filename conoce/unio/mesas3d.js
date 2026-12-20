/*
 * mesas3d.js — Mapa de Mesas en 3D para el POS de UNIO.
 *
 * Dibuja el croquis del club (canchas, Dodge Ball, Sillones, Kiosko, Zona
 * VIP), el Bar y la Terraza en 3D con Three.js, con las MISMAS posiciones del
 * mapa 2D. Tocar una mesa hace exactamente lo mismo que en el 2D: cada objeto
 * trae su propio onClick desde index.html.
 *
 * El framework del POS reconstruye el DOM en cada render, así que el lienzo
 * 3D NO vive dentro de la plantilla: es una capa fija en <body> que cada
 * cuadro se acomoda encima del <div id="mesas3d-host"> que sí está en la
 * plantilla. Si ese div no existe (otra pantalla, vista 2D), la capa se oculta
 * y el ciclo de dibujo se detiene.
 *
 * API: window.UnioMesas3D.update(desc), .recenter(), .supported()
 *   desc = { visible, view: 'club'|'bar'|'terraza', dark, items: [...], onFail }
 *   item = { key, group, kind, x1, y1, x2, y2, status, color, label, sub, title, onClick }
 */
(function () {
  'use strict';

  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js';
  var ORBIT_URL = 'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js';
  var HOST_ID = 'mesas3d-host';

  // Cada grupo es un "mundo" con su propia escala (px de su mapa 2D → unidades
  // 3D) y su posición en la escena; la cámara vuela de uno a otro.
  // Altura del segundo piso: la Terraza está arriba de la Zona VIP (como en
  // el club real), sobre postes naranjas y con escaleras de pasto sintético.
  var FLOOR2 = 4.2;
  var GROUPS = {
    club:    { srcW: 1300, srcH: 944,  scale: 0.1,   origin: [0, 0, 0],      unit: 1.0 },
    bar:     { srcW: 2976, srcH: 1520, scale: 0.04,  origin: [-230, 0, 0],   unit: 1.6 },
    terraza: { srcW: 1800, srcH: 871,  scale: 0.06,  origin: [0, 0, 190],    unit: 1.5 },
  };
  // Cada vista: punto al que mira, ángulo de la cámara y tamaño (ancho W,
  // fondo D) que debe caber completo en pantalla; la distancia se calcula
  // según la proporción del área (PC, tablet o celular).
  var VIEWS = {
    club:    { target: [0, 0, 7],      phi: 0.70, theta: 0, W: 116, D: 88 },
    bar:     { target: [-230, 0, 2],   phi: 0.74, theta: 0, W: 128, D: 68 },
    terraza: { target: [18, 0, 194],   phi: 0.82, theta: 0, W: 76,  D: 52 },
  };
  function savedPose(view) {
    try { var raw = localStorage.getItem('unio_mapa_3d_vista_' + view); if (!raw) return null; var o = JSON.parse(raw); return o && o.pos && o.target ? o : null; } catch (e) { return null; }
  }
  function viewPose(v, view) {
    var T = window.THREE, cam = S.camera;
    var sp = view && savedPose(view);
    if (sp) return { pos: new T.Vector3(sp.pos[0], sp.pos[1], sp.pos[2]), target: new T.Vector3(sp.target[0], sp.target[1], sp.target[2]) };
    var vt = Math.tan((cam.fov * Math.PI / 180) / 2), ht = vt * Math.max(0.3, cam.aspect);
    // Pantalla vertical (celular): el mapa se gira 90° para llenar la pantalla a lo alto.
    var portrait = cam.aspect < 0.85, W = portrait ? v.D : v.W, D = portrait ? v.W : v.D;
    var theta = v.theta + (portrait ? Math.PI / 2 : 0);
    var r = Math.max((W / 2) / ht, (D / 2) / vt * Math.cos(v.phi) * 1.25) * (portrait ? 1.4 : 1.04);
    var target = new T.Vector3(v.target[0], v.target[1], v.target[2]);
    var pos = new T.Vector3().setFromSpherical(new T.Spherical(r, v.phi, theta)).add(target);
    return { pos: pos, target: target };
  }

  var S = {
    loading: null, ready: false, failed: false,
    renderer: null, scene: null, camera: null, controls: null,
    layer: null, labelsLayer: null, tooltip: null,
    items: Object.create(null), statics: Object.create(null),
    desc: null, view: null, dark: null, running: false,
    hoverKey: null, flight: null, lastSize: '', lights: null,
    pointer: { down: false, x: 0, y: 0, moved: false },
    clock: 0, lastT: 0,
  };

  // ---------------------------------------------------------------------
  // Carga y soporte
  // ---------------------------------------------------------------------
  // Revisa UNA sola vez si hay WebGL y libera el contexto de prueba. Antes se
  // creaba un contexto nuevo en cada actualización de la pantalla; el navegador
  // solo permite unos cuantos y terminaba apagando el mapa 3D ("se queda en blanco").
  var SUPPORTED = null;
  function supported() {
    if (SUPPORTED !== null) return SUPPORTED;
    try {
      var c = document.createElement('canvas');
      var gl = window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'));
      SUPPORTED = !!gl;
      try { var ext = gl && gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); } catch (e2) {}
    } catch (e) { SUPPORTED = false; }
    return SUPPORTED;
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.async = true; s.onload = res; s.onerror = function () { rej(new Error('No cargó ' + src)); };
      document.head.appendChild(s);
    });
  }
  function ensureLoaded() {
    if (S.loading) return S.loading;
    S.loading = (window.THREE ? Promise.resolve() : loadScript(THREE_URL))
      .then(function () { return window.THREE.OrbitControls ? null : loadScript(ORBIT_URL); })
      .then(function () { init(); S.ready = true; })
      .catch(function (e) { S.failed = true; console.error('[Mapa 3D]', e); throw e; });
    return S.loading;
  }

  // ---------------------------------------------------------------------
  // Utilidades
  // ---------------------------------------------------------------------
  function g2w(groupName, px, py) {
    var g = GROUPS[groupName];
    return [g.origin[0] + (px - g.srcW / 2) * g.scale, g.origin[2] + (py - g.srcH / 2) * g.scale];
  }
  function rectW(groupName, x1, y1, x2, y2) {
    var a = g2w(groupName, x1, y1), b = g2w(groupName, x2, y2);
    return { cx: (a[0] + b[0]) / 2, cz: (a[1] + b[1]) / 2, w: Math.abs(b[0] - a[0]), d: Math.abs(b[1] - a[1]) };
  }
  function mat(color, opts) {
    var T = window.THREE;
    var m = new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.75, metalness: 0.05 }, opts || {}));
    return m;
  }
  function box(w, h, d, material) {
    var T = window.THREE;
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), material);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function cyl(rt, rb, h, material, seg) {
    var T = window.THREE;
    var m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 24), material);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function canvasTex(w, h, draw, repeat) {
    var T = window.THREE;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c);
    t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace; else t.encoding = T.sRGBEncoding;
    return t;
  }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // Texturas compartidas (se crean una vez)
  var TEX = {};
  function textures() {
    if (TEX.ready) return TEX;
    TEX.grass = canvasTex(256, 256, function (g, w, h) {
      for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3f7d3a' : '#468a40'; g.fillRect(0, i * h / 8, w, h / 8); }
      for (var k = 0; k < 900; k++) { g.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.05) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 1, 2); }
    }, [1, 6]);
    TEX.court = canvasTex(512, 340, function (g, w, h) {
      g.fillStyle = '#1d4f93'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffffff'; g.lineWidth = 5;
      g.strokeRect(18, 18, w - 36, h - 36);
      g.beginPath(); g.moveTo(w * 0.27, 18); g.lineTo(w * 0.27, h - 18); g.moveTo(w * 0.73, 18); g.lineTo(w * 0.73, h - 18);
      g.moveTo(w * 0.27, h / 2); g.lineTo(w * 0.73, h / 2); g.stroke();
    });
    // Dodge Ball según las fotos de la cancha real: pasto sintético azul, dos
    // franjas rojas al centro separadas por una franja azul con la línea
    // blanca central, y una línea blanca cerca de cada extremo.
    TEX.dodge = canvasTex(1024, 420, function (g, w, h) {
      g.fillStyle = '#1f4fbf'; g.fillRect(0, 0, w, h);
      for (var k = 0; k < 6000; k++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(10,30,90,0.18)' : 'rgba(120,160,255,0.10)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      var cx = w / 2, band = w * 0.07, mid = w * 0.05;
      g.fillStyle = '#e8424a';
      g.fillRect(cx - mid / 2 - band, 0, band, h);
      g.fillRect(cx + mid / 2, 0, band, h);
      for (var k2 = 0; k2 < 1500; k2++) { g.fillStyle = 'rgba(120,20,30,0.15)'; var rx = Math.random() < 0.5 ? cx - mid / 2 - band : cx + mid / 2; g.fillRect(rx + Math.random() * band, Math.random() * h, 2, 2); }
      g.fillStyle = '#f2f2ee';
      g.fillRect(cx - 3, 0, 6, h);                 // línea central
      g.fillRect(w * 0.13 - 4, 0, 8, h);           // línea cerca de cada extremo
      g.fillRect(w * 0.87 - 4, 0, 8, h);
    });
    TEX.wood = canvasTex(256, 256, function (g, w, h) {
      for (var i = 0; i < 16; i++) {
        var c = 120 + Math.floor(Math.random() * 25);
        g.fillStyle = 'rgb(' + c + ',' + Math.floor(c * 0.68) + ',' + Math.floor(c * 0.42) + ')';
        g.fillRect(0, i * h / 16, w, h / 16 - 1);
      }
      g.strokeStyle = 'rgba(0,0,0,0.18)';
      for (var j = 0; j < 30; j++) { var y = Math.random() * h; g.beginPath(); g.moveTo(Math.random() * w, y); g.lineTo(Math.random() * w, y); g.stroke(); }
    }, [6, 3]);
    TEX.deck = canvasTex(256, 256, function (g, w, h) {
      for (var i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#4a3a2a' : '#56432f'; g.fillRect(i * w / 12, 0, w / 12 - 2, h); }
    }, [5, 3]);
    TEX.terrazaPad = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#223f29'; g.fillRect(0, 0, w, h);
      g.save(); g.translate(w / 2, h / 2); g.rotate(-0.7); g.fillStyle = '#2b4b32';
      for (var i = -12; i < 12; i++) g.fillRect(i * 22, -w, 11, w * 2);
      g.restore();
    }, [3, 1.2]);
    TEX.vip = canvasTex(256, 128, function (g, w, h) {
      g.fillStyle = '#ff7a00'; g.fillRect(0, 0, w, h);
      g.save(); g.translate(w / 2, h / 2); g.rotate(-0.7); g.fillStyle = '#ff9a33';
      for (var i = -12; i < 12; i++) g.fillRect(i * 22, -w, 11, w * 2);
      g.restore();
      g.fillStyle = '#ffffff'; g.font = 'bold 30px Lexend, sans-serif'; g.textAlign = 'center'; g.fillText('ZONA VIP', w / 2, h / 2 + 10);
    });
    TEX.ready = true;
    return TEX;
  }

  // ---------------------------------------------------------------------
  // Sonido de entrada (sintetizado con Web Audio: no usa archivos)
  // ---------------------------------------------------------------------
  var AUDIO = { ctx: null };
  function soundOn() { try { return localStorage.getItem('unio_mapa_3d_sonido') !== '0'; } catch (e) { return true; } }
  function audioCtx() {
    if (!AUDIO.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { AUDIO.ctx = new AC(); } catch (e) { return null; }
    }
    if (AUDIO.ctx.state === 'suspended') { try { AUDIO.ctx.resume(); } catch (e) {} }
    return AUDIO.ctx;
  }
  // Los navegadores solo permiten sonido después de un toque/clic: se
  // "desbloquea" con la primera interacción en cualquier parte del POS.
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function unlock() { audioCtx(); document.removeEventListener(ev, unlock, true); }, true);
  });
  function playIntroSound(dur) {
    if (!soundOn()) return;
    var ctx = audioCtx(); if (!ctx || ctx.state !== 'running') return;
    var t0 = ctx.currentTime + 0.02, master = ctx.createGain();
    master.gain.value = 0.22; master.connect(ctx.destination);

    // 1) "Whoosh": ruido filtrado que barre de grave a agudo y baja al aterrizar.
    var len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var noise = ctx.createBufferSource(); noise.buffer = buf;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(220, t0);
    bp.frequency.exponentialRampToValueAtTime(2400, t0 + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(500, t0 + dur * 0.95);
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.exponentialRampToValueAtTime(0.9, t0 + dur * 0.4);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(bp); bp.connect(ng); ng.connect(master);
    noise.start(t0); noise.stop(t0 + dur);

    // 2) Zumbido grave que acompaña el descenso.
    var sub = ctx.createOscillator(), sg = ctx.createGain();
    sub.type = 'sine'; sub.frequency.setValueAtTime(90, t0); sub.frequency.exponentialRampToValueAtTime(55, t0 + dur * 0.9);
    sg.gain.setValueAtTime(0.0001, t0); sg.gain.exponentialRampToValueAtTime(0.35, t0 + dur * 0.5); sg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    sub.connect(sg); sg.connect(master); sub.start(t0); sub.stop(t0 + dur);

    // 3) Acorde suave al aterrizar (Mi mayor, arpegiado).
    var land = t0 + dur * 0.86;
    [659.25, 830.61, 987.77, 1318.5].forEach(function (f, k) {
      var o = ctx.createOscillator(), g = ctx.createGain(), at = land + k * 0.07;
      o.type = k === 3 ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(k === 3 ? 0.12 : 0.2, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + 1.5);
    });
  }

  // ---------------------------------------------------------------------
  // Escena
  // ---------------------------------------------------------------------
  function init() {
    var T = window.THREE;
    var layer = document.createElement('div');
    layer.id = 'mesas3d-layer';
    layer.style.cssText = 'position:fixed; left:0; top:0; width:10px; height:10px; z-index:5; display:none; border-radius:14px; overflow:hidden; touch-action:none; background:#0b0e14;';
    document.body.appendChild(layer);
    S.layer = layer;

    var renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = T.SRGBColorSpace; else renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.domElement.style.cssText = 'display:block; width:100%; height:100%; cursor:grab; outline:none;';
    renderer.domElement.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      console.warn('[Mapa 3D] el navegador apagó el 3D; se reconstruye');
      S.running = false;
      setTimeout(hardReset, 400);
    }, false);
    layer.appendChild(renderer.domElement);
    S.renderer = renderer;

    var labels = document.createElement('div');
    labels.style.cssText = 'position:absolute; inset:0; pointer-events:none; overflow:hidden; font-family:Lexend, Inter, sans-serif;';
    layer.appendChild(labels);
    S.labelsLayer = labels;

    var tip = document.createElement('div');
    tip.style.cssText = 'position:absolute; pointer-events:none; display:none; padding:6px 10px; border-radius:8px; background:rgba(15,18,24,0.92); color:#fff; font:600 12px Lexend, sans-serif; white-space:nowrap; box-shadow:0 6px 18px rgba(0,0,0,0.35); z-index:3;';
    layer.appendChild(tip);
    S.tooltip = tip;

    var hint = document.createElement('div');
    hint.style.cssText = 'position:absolute; left:12px; bottom:10px; pointer-events:none; padding:5px 10px; border-radius:8px; background:rgba(15,18,24,0.6); color:#e9edf3; font:500 11px Lexend, sans-serif;';
    hint.textContent = 'Arrastra para girar · pellizca o rueda para acercar · toca una mesa para abrirla · arrastra la pelota 🎾 y suéltala para aventársela al perrito';
    layer.appendChild(hint);
    S.hint = hint;
    setTimeout(applyClientMode, 0);

    var snd = document.createElement('div');
    snd.style.cssText = 'position:absolute; right:12px; top:12px; width:34px; height:34px; border-radius:10px; background:rgba(15,18,24,0.6); color:#fff; display:flex; align-items:center; justify-content:center; font-size:16px; cursor:pointer; user-select:none; z-index:4;';
    var paintSnd = function () { snd.textContent = soundOn() ? '🔊' : '🔇'; snd.title = soundOn() ? 'Silenciar sonido del mapa' : 'Activar sonido del mapa'; };
    paintSnd();
    snd.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    snd.addEventListener('click', function (e) {
      e.stopPropagation();
      try { localStorage.setItem('unio_mapa_3d_sonido', soundOn() ? '0' : '1'); } catch (err) {}
      paintSnd();
      if (soundOn()) { audioCtx(); }
    });
    layer.appendChild(snd);

    var btnCss = 'position:absolute; right:12px; height:34px; padding:0 12px; border-radius:10px; background:rgba(15,18,24,0.6); color:#fff; display:flex; align-items:center; justify-content:center; font:600 12px Lexend, sans-serif; cursor:pointer; user-select:none; z-index:4; white-space:nowrap;';
    var pin = document.createElement('div');
    pin.style.cssText = btnCss + ' top:54px;';
    pin.textContent = '📌 Guardar vista';
    pin.title = 'La animación de entrada y Recentrar terminarán en esta posición';
    var resetV = document.createElement('div');
    resetV.style.cssText = btnCss + ' top:96px;';
    resetV.textContent = '↺ Vista original';
    resetV.title = 'Volver a la posición predeterminada';
    var toast = document.createElement('div');
    toast.style.cssText = 'position:absolute; left:50%; top:14px; transform:translateX(-50%); padding:7px 14px; border-radius:9px; background:rgba(47,158,99,0.95); color:#fff; font:700 12.5px Lexend, sans-serif; pointer-events:none; opacity:0; transition:opacity .25s; z-index:5;';
    var showToast = function (msg) { toast.textContent = msg; toast.style.opacity = '1'; clearTimeout(S.toastT); S.toastT = setTimeout(function () { toast.style.opacity = '0'; }, 1800); };
    S.paintPin = function () { resetV.style.display = S.view && savedPose(S.view) ? 'flex' : 'none'; };
    [pin, resetV].forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); });
    pin.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!S.view) return;
      var c = S.camera.position, t = S.controls.target;
      try { localStorage.setItem('unio_mapa_3d_vista_' + S.view, JSON.stringify({ pos: [c.x, c.y, c.z], target: [t.x, t.y, t.z] })); } catch (err) {}
      S.paintPin(); showToast('Vista guardada');
    });
    resetV.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!S.view) return;
      try { localStorage.removeItem('unio_mapa_3d_vista_' + S.view); } catch (err) {}
      S.paintPin(); flyTo(S.view, false, false, true); showToast('Vista original');
    });
    // Botón para ir con el perrito (la cámara vuela y lo sigue unos segundos)
    var dogBtn = document.createElement('div');
    dogBtn.style.cssText = btnCss + ' top:auto; bottom:12px; background:rgba(255,77,0,0.9); font-family:Lexend, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif;';
    dogBtn.textContent = '🐶 Ver perrito';
    dogBtn.title = 'Lleva la cámara con el perrito del club';
    dogBtn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    dogBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!DOG) return;
      if (S.view !== 'club') { showToast('El perrito anda en el croquis del club'); return; }
      S.flight = null; S.userMoved = true; S.dogCam = { t: 0 };
    });
    S.dogBtn = dogBtn;
    S.pinBtn = pin; S.resetBtn = resetV;
    layer.appendChild(pin); layer.appendChild(resetV); layer.appendChild(toast); layer.appendChild(dogBtn);

    var scene = new T.Scene();
    S.scene = scene;
    var camera = new T.PerspectiveCamera(42, 1, 0.5, 2000);
    camera.position.set(0, 220, 260);
    S.camera = camera;

    var controls = new T.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.08;
    controls.touches = { ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_ROTATE };   // 1 dedo gira la cámara; el pellizco lo maneja zoomAt
    renderer.domElement.style.touchAction = 'none';
    controls.maxPolarAngle = 1.32; controls.minPolarAngle = 0.25;
    controls.minDistance = 3; controls.maxDistance = 320;
    controls.screenSpacePanning = false;
    controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.9; controls.panSpeed = 0.8;
    controls.addEventListener('start', function () { S.flight = null; S.dogCam = null; S.userMoved = true; renderer.domElement.style.cursor = 'grabbing'; });
    controls.addEventListener('end', function () { renderer.domElement.style.cursor = S.hoverKey ? 'pointer' : 'grab'; });
    S.controls = controls;

    // Luces
    var hemi = new T.HemisphereLight(0xdfe8ff, 0x2a2f22, 0.9);
    scene.add(hemi);
    var sun = new T.DirectionalLight(0xffffff, 1.2);
    sun.position.set(-60, 120, 70);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    var sc = sun.shadow.camera; sc.left = -300; sc.right = 140; sc.top = 280; sc.bottom = -120; sc.near = 10; sc.far = 500;
    sun.shadow.bias = -0.0008;
    scene.add(sun); scene.add(sun.target);
    S.lights = { hemi: hemi, sun: sun, lamps: [] };

    buildStatics();
    bindPointer();
    bindZoomToCursor(renderer.domElement);
  }

  function setTheme(dark) {
    if (S.dark === dark) return;
    S.dark = dark;
    var T = window.THREE;
    S.scene.background = new T.Color(dark ? 0x0b0e14 : 0xcfe3f2);
    if (S.layer) S.layer.style.background = dark ? '#0b0e14' : '#cfe3f2';
    S.scene.fog = new T.Fog(dark ? 0x0b0e14 : 0xcfe3f2, 260, 520);
    S.lights.hemi.intensity = dark ? 0.45 : 0.95;
    S.lights.hemi.color.set(dark ? 0x9fb4ff : 0xdfe8ff);
    S.lights.sun.intensity = dark ? 0.35 : 1.25;
    S.lights.sun.color.set(dark ? 0x9fb8ff : 0xfff4e0);
    S.lights.lamps.forEach(function (l) { l.halo.visible = dark; l.bulb.material.color.set(dark ? 0xffe9b0 : 0xd9d4c6); });
    S.renderer.toneMappingExposure = dark ? 1.15 : 1.0;
    if (S.statics.ground) S.statics.ground.material.color.set(dark ? 0x1a1e26 : 0xe7dcc4);
  }

  function addLamp(parent, x, z, h) {
    var T = window.THREE;
    var pole = cyl(0.15, 0.2, h, mat(0x2a2d33)); pole.position.set(x, h / 2, z); parent.add(pole);
    var bulb = new T.Mesh(new T.SphereGeometry(0.55, 12, 8), new T.MeshBasicMaterial({ color: 0xfff1c9 }));
    bulb.position.set(x, h + 0.3, z); parent.add(bulb);
    // Halo de luz en el piso (en vez de una luz real, que es muy pesada)
    var halo = new T.Mesh(new T.CircleGeometry(7, 24), new T.MeshBasicMaterial({ color: 0xffc977, transparent: true, opacity: 0.12, depthWrite: false }));
    halo.rotation.x = -Math.PI / 2; halo.position.set(x, 0.09, z); parent.add(halo);
    S.lights.lamps.push({ halo: halo, bulb: bulb });
  }

  function label3D(parent, text, x, y, z, size, color) {
    var T = window.THREE;
    var tex = canvasTex(512, 128, function (g, w, h) {
      g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h);
      var fs = 64; g.font = 'bold ' + fs + 'px Lexend, sans-serif';
      while (g.measureText(text).width > w * 0.94 && fs > 18) { fs -= 2; g.font = 'bold ' + fs + 'px Lexend, sans-serif'; }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = color || '#ffffff'; g.fillText(text, w / 2, h / 2);
    });
    var m = new T.Mesh(new T.PlaneGeometry(size * 4, size), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  // ---------------------------------------------------------------------
  // Pantalla gigante de la Terraza (video wall 3x2 con bocinas)
  // ---------------------------------------------------------------------
  var SCREEN = null;
  function screenTex() {
    if (SCREEN) return SCREEN;
    var T = window.THREE, c = document.createElement('canvas'); c.width = 768; c.height = 320;
    var tex = new T.CanvasTexture(c);
    if ('colorSpace' in tex) tex.colorSpace = T.SRGBColorSpace; else tex.encoding = T.sRGBEncoding;
    SCREEN = { canvas: c, ctx: c.getContext('2d'), tex: tex, last: -1 };
    drawScreen(0);
    return SCREEN;
  }
  // Contenido animado: nubes de color rosa/morado que se mueven, el logo de
  // UNIO al centro y un ecualizador. (No reproduce contenido de terceros.)
  function drawScreen(t) {
    var g = SCREEN.ctx, w = SCREEN.canvas.width, h = SCREEN.canvas.height;
    g.fillStyle = '#fff4fa'; g.fillRect(0, 0, w, h);
    var blobs = [[0.15, 0.3, '#ff2f8f'], [0.85, 0.35, '#ff4fa8'], [0.5, 0.8, '#e0007a'], [0.3, 0.75, '#ff7ac0'], [0.7, 0.15, '#c2189b'], [0.95, 0.85, '#ff2f8f']];
    blobs.forEach(function (b, i) {
      var x = (b[0] + Math.sin(t * 0.5 + i) * 0.06) * w, y = (b[1] + Math.cos(t * 0.4 + i * 1.7) * 0.08) * h, rad = h * (0.42 + 0.08 * Math.sin(t * 0.8 + i));
      var gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, b[2]); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    var pulse = 1 + Math.sin(t * 3.2) * 0.04;
    g.save(); g.translate(w / 2, h * 0.47); g.scale(pulse, pulse);
    g.font = '900 120px Lexend, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = 'rgba(120,0,70,0.35)'; g.strokeText('UNIO', 0, 0);
    g.fillStyle = '#ffffff'; g.fillText('UNIO', 0, 0);
    g.restore();
    for (var k = 0; k < 28; k++) {
      var bh = (0.3 + 0.7 * Math.abs(Math.sin(t * 4 + k * 0.7) * Math.cos(t * 2.3 + k * 0.31))) * h * 0.16;
      g.fillStyle = k % 2 ? '#2ad4e8' : '#ff3fa0';
      g.fillRect(w * 0.2 + k * (w * 0.6 / 28), h * 0.92 - bh, w * 0.6 / 28 - 3, bh);
    }
    // Uniones entre los 6 paneles (3x2)
    g.fillStyle = 'rgba(20,20,30,0.55)';
    g.fillRect(w / 3 - 2, 0, 4, h); g.fillRect(2 * w / 3 - 2, 0, 4, h); g.fillRect(0, h / 2 - 2, w, 4);
    SCREEN.tex.needsUpdate = true;
  }
  function buildVideoWall(parent, cx, cz, width, u, withLight) {
    var T = window.THREE, g = new T.Group();
    var sw = width * 0.62, sh = sw * (320 / 768);              // pantalla
    var fw = width, fh = sh + 3.6 * u, depth = 2.2 * u;       // marco blanco
    var white = mat(0xf2f2f2, { roughness: 0.6 }), dark = mat(0x15161b, { roughness: 0.9 });
    var back = box(fw - 0.6 * u, fh - 0.4 * u, 0.3 * u, dark); back.position.set(0, (fh - 0.4 * u) / 2, -depth / 2 + 0.15 * u); g.add(back);
    var pL = box(0.55 * u, fh, depth, white); pL.position.set(-fw / 2 + 0.27 * u, fh / 2, 0); g.add(pL);
    var pR = pL.clone(); pR.position.x = fw / 2 - 0.27 * u; g.add(pR);
    var topB = box(fw, 0.55 * u, depth + 0.3 * u, white); topB.position.set(0, fh, 0.15 * u); g.add(topB);
    var scr = new T.Mesh(new T.PlaneGeometry(sw, sh), new T.MeshBasicMaterial({ map: screenTex().tex, toneMapped: false }));
    scr.position.set(0, fh - 0.55 * u - sh / 2 - 0.35 * u, -depth / 2 + 0.32 * u); g.add(scr);
    var bezel = box(sw + 0.3 * u, sh + 0.3 * u, 0.12 * u, mat(0x0a0a0d)); bezel.position.set(0, scr.position.y, scr.position.z - 0.08 * u); g.add(bezel);
    // Bocinas negras inclinadas a los lados de la pantalla
    var spkM = mat(0x111214, { roughness: 0.5 }), grill = mat(0x2a2c31, { roughness: 0.95 });
    [-1, 1].forEach(function (sd) {
      var spk = new T.Group();
      var cab = box(1.5 * u, 2.3 * u, 1.3 * u, spkM); spk.add(cab);
      var gr = box(1.3 * u, 2.0 * u, 0.06 * u, grill); gr.position.z = 0.66 * u; spk.add(gr);
      var cone = cyl(0.42 * u, 0.42 * u, 0.06 * u, mat(0x050505), 18); cone.rotation.x = Math.PI / 2; cone.position.set(0, -0.35 * u, 0.7 * u); spk.add(cone);
      spk.position.set(sd * (sw / 2 + 1.25 * u), scr.position.y + sh * 0.18, -depth / 2 + 1.0 * u);
      spk.rotation.y = -sd * 0.35; spk.rotation.x = 0.12;
      g.add(spk);
    });
    // Bocina de piso (subwoofer) y banco al lado, como en la foto
    var sub = box(2.0 * u, 1.6 * u, 1.4 * u, spkM); sub.position.set(fw / 2 - 2.0 * u, 0.8 * u, -depth / 2 + 1.1 * u); g.add(sub);
    if (withLight) {
      var glow = new T.Mesh(new T.PlaneGeometry(fw * 1.1, 9 * u), new T.MeshBasicMaterial({ color: 0xff4fb0, transparent: true, opacity: 0.16, depthWrite: false }));
      glow.rotation.x = -Math.PI / 2; glow.position.set(0, 0.1, 5 * u); g.add(glow);
      S.screenGlow = glow;
    }
    g.traverse(function (o) { if (o.isMesh && o !== scr) { o.castShadow = true; o.receiveShadow = true; } });
    g.position.set(cx, 0, cz);
    parent.add(g);
    return g;
  }

  // Decoración fija (no clickeable) de cada mundo.
  function buildStatics() {
    var T = window.THREE, tx = textures(), scene = S.scene;

    var ground = new T.Mesh(new T.PlaneGeometry(1400, 1400), new T.MeshStandardMaterial({ color: 0x1a1e26, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true;
    scene.add(ground); S.statics.ground = ground;

    // --- Club ---
    var club = new T.Group(); scene.add(club);
    var base = new T.Mesh(new T.PlaneGeometry(130, 94.4), new T.MeshStandardMaterial({ color: 0x2b2f38, roughness: 0.95 }));
    base.rotation.x = -Math.PI / 2; base.receiveShadow = true; club.add(base);
    var f = rectW('club', 573, 0, 1213, 917);
    var grass = new T.Mesh(new T.PlaneGeometry(f.w, f.d), new T.MeshStandardMaterial({ map: tx.grass, roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.position.set(f.cx, 0.02, f.cz); grass.receiveShadow = true; club.add(grass);
    // Caminos y bardas perimetrales
    var wallMat = mat(0x3a3f4b);
    [[0, -47.6, 130, 0.8], [0, 47.6, 130, 0.8], [-65.4, 0, 0.8, 96], [65.4, 0, 0.8, 96]].forEach(function (w) {
      var b = box(w[2], 1.4, w[3], wallMat); b.position.set(w[0], 0.7, w[1]); club.add(b);
    });
    // Árboles decorativos en el pasto entre canchas
    var trunkMat = mat(0x5b3a22), leafMat = mat(0x2f6b34, { roughness: 0.9 });
    [[1250, 900], [520, 30], [520, 420]].forEach(function (p) {
      var w = g2w('club', p[0], p[1]);
      var tr = cyl(0.35, 0.45, 2.6, trunkMat, 8); tr.position.set(w[0], 1.3, w[1]); club.add(tr);
      var lf = new T.Mesh(new T.IcosahedronGeometry(2.1, 0), leafMat); lf.position.set(w[0], 3.8, w[1]); lf.castShadow = true; club.add(lf);
    });
    // Pasillo entre canchas (como el club): palmeras con luz morada abajo,
    // salas blancas de exterior y un ajedrez gigante sobre el pasto.
    var palmTrunk = mat(0x9b7b55, { roughness: 1 }), palmLeaf = mat(0x6f8a3a, { roughness: 1, side: T.DoubleSide });
    var palm = function (px, py, h) {
      var w = g2w('club', px, py);
      var tr2 = cyl(0.32, 0.55, h, palmTrunk, 8); tr2.position.set(w[0], h / 2, w[1]); club.add(tr2);
      for (var i = 0; i < 10; i++) {
        var a = i / 10 * Math.PI * 2, lfp = box(2.8, 0.06, 0.6, palmLeaf);
        lfp.position.set(w[0] + Math.cos(a) * 1.3, h - 0.2, w[1] + Math.sin(a) * 1.3); lfp.rotation.y = -a; lfp.rotation.z = -0.5; club.add(lfp);
      }
      var up = new T.Mesh(new T.CircleGeometry(1.4, 20), new T.MeshBasicMaterial({ color: 0x8a5cff, transparent: true, opacity: 0.35, depthWrite: false }));
      up.rotation.x = -Math.PI / 2; up.position.set(w[0], 0.08, w[1]); club.add(up);
    };
    [[888, 100], [888, 270], [880, 560], [900, 640], [882, 740], [895, 905]].forEach(function (p, i) { palm(p[0], p[1], 6.5 + (i % 3) * 0.8); });
    // (Las salas blancas y el ajedrez gigante van en el área de Sillones, ver case 'sillones')
    // Contenedores azules del lado derecho del club (según el recorrido en video):
    // gimnasio abierto con barras, oficina/recepción azul claro con ventanas,
    // mini golf con palmera y contenedor azul fuerte con puertas de vidrio y refri.
    (function () {
      var C = function (x1, y1, x2, y2) { var a = g2w('club', x1, y1), b = g2w('club', x2, y2); return { cx: (a[0] + b[0]) / 2, cz: (a[1] + b[1]) / 2, w: Math.abs(b[0] - a[0]), d: Math.abs(b[1] - a[1]) }; };
      var H = 3.0, glassC = mat(0x15181d, { roughness: 0.2, metalness: 0.3 }), frameW = mat(0x7a4a2a, { roughness: 0.7 });
      var cont = function (r, color, openSide) {
        var m = mat(color, { roughness: 0.65, emissive: (color & 0x0f0f0f) });
        if (openSide) {   // estructura abierta (gimnasio): techo, piso y postes
          var roofG = box(r.w, 0.25, r.d, m); roofG.position.set(r.cx, H - 0.12, r.cz); club.add(roofG);
          var backG = box(0.2, H, r.d, m); backG.position.set(r.cx + r.w / 2 - 0.1, H / 2, r.cz); club.add(backG);
          for (var k = 0; k <= 3; k++) { var pz = r.cz - r.d / 2 + k * r.d / 3; var pst = box(0.25, H, 0.25, m); pst.position.set(r.cx - r.w / 2 + 0.15, H / 2, pz); club.add(pst); }
          var fl = box(r.w, 0.1, r.d, mat(0xe8e8e8)); fl.position.set(r.cx, 0.05, r.cz); club.add(fl);
        } else {
          var b = box(r.w, H, r.d, m); b.position.set(r.cx, H / 2, r.cz); b.castShadow = true; club.add(b);
          for (var rr = -r.d / 2 + 0.3; rr < r.d / 2; rr += 0.45) { var rib = box(0.06, H * 0.9, 0.06, mat(color)); rib.position.set(r.cx - r.w / 2 - 0.03, H / 2, r.cz + rr); club.add(rib); }
        }
      };
      var winW = function (r, zs, wd) { zs.forEach(function (z) { var fr = box(0.1, 1.3, wd + 0.2, frameW); fr.position.set(r.cx - r.w / 2 - 0.06, 1.7, r.cz + z); club.add(fr); var g = box(0.12, 1.1, wd, glassC); g.position.set(r.cx - r.w / 2 - 0.08, 1.7, r.cz + z); club.add(g); }); };
      // 1) Gimnasio (azul fuerte, abierto) con barra de dominadas y escalera
      var gym = C(1245, 30, 1285, 230); cont(gym, 0x1f3f8f, true);
      [[-4, 0x333333], [0, 0x8b1a1a], [4, 0x333333]].forEach(function (e) { var mq = box(1.2, 1.1, 0.6, mat(e[1])); mq.position.set(gym.cx, 0.6, gym.cz + e[0]); club.add(mq); });
      var bar1 = box(0.12, 2.6, 0.12, mat(0x222222)); bar1.position.set(gym.cx - gym.w / 2 - 1.2, 1.3, gym.cz + gym.d / 2 + 0.6); club.add(bar1);
      var bar2 = bar1.clone(); bar2.position.z += 1.6; club.add(bar2);
      var barT = box(0.1, 0.1, 1.7, mat(0x222222)); barT.position.set(bar1.position.x, 2.6, bar1.position.z + 0.8); club.add(barT);
      // 2) Oficina / recepción (azul claro) con frente gris, ventanas con marco de madera
      var ofi = C(1250, 300, 1285, 520); cont(ofi, 0x4f8fc8, false);
      var endG = box(ofi.w + 0.05, H, 0.3, mat(0xb9bcc0)); endG.position.set(ofi.cx, H / 2, ofi.cz - ofi.d / 2); club.add(endG);
      winW(ofi, [-ofi.d * 0.3, -ofi.d * 0.05, ofi.d * 0.18], 2.4);
      var doorO = box(0.1, 2.2, 1.2, glassC); doorO.position.set(ofi.cx - ofi.w / 2 - 0.06, 1.1, ofi.cz + ofi.d * 0.4); club.add(doorO);
      makePalm(club, g2w('club', 1265, 545)[0], g2w('club', 1265, 545)[1], 6.5);
      // 3) Mini golf (pasto más claro con hoyos, marcos naranjas y palmera)
      var mg = C(1200, 570, 1295, 700);
      var green = new T.Mesh(new T.PlaneGeometry(mg.w, mg.d), mat(0x5fb85a, { roughness: 1 })); green.rotation.x = -Math.PI / 2; green.position.set(mg.cx, 0.09, mg.cz); club.add(green);
      [[-2, -3], [2, 0], [-1, 4]].forEach(function (h) { var hole = new T.Mesh(new T.CircleGeometry(0.25, 12), mat(0x111111)); hole.rotation.x = -Math.PI / 2; hole.position.set(mg.cx + h[0], 0.11, mg.cz + h[1]); club.add(hole); });
      var orangeF = mat(0xf08a1c, { roughness: 0.6 });
      [[-3, 0], [3, 2]].forEach(function (f) { [-1, 1].forEach(function (sd) { var p = box(0.15, 2.4, 0.15, orangeF); p.position.set(mg.cx + f[0] + sd, 1.2, mg.cz + f[1]); club.add(p); }); var t = box(2.2, 0.15, 0.15, orangeF); t.position.set(mg.cx + f[0], 2.4, mg.cz + f[1]); club.add(t); });
      makePalm(club, mg.cx + 2.5, mg.cz - 3.5, 6.0);
      // 4) Contenedor azul fuerte con puertas corredizas de vidrio, minisplit y refri
      var cb = C(1250, 730, 1285, 925); cont(cb, 0x1f4fa0, false);
      winW(cb, [-cb.d * 0.25, cb.d * 0.05], 2.8);
      var acU = box(0.5, 0.7, 1.0, mat(0xeeeeee)); acU.position.set(cb.cx - cb.w / 2 - 0.3, H - 0.4, cb.cz - cb.d * 0.4); club.add(acU);
      var fridge = box(0.8, 1.9, 0.8, mat(0xf2d64b, { emissive: 0x332a00 })); fridge.position.set(cb.cx - cb.w / 2 - 0.6, 0.95, cb.cz + cb.d / 2 - 0.8); club.add(fridge);
      // salas blancas frente a los contenedores
      sofaMesh(club, { cx: ofi.cx - ofi.w / 2 - 2.2, cz: ofi.cz + ofi.d / 2 - 1.5, w: 1.1, d: 2.6 }, 0.75, 0xefe9dc);
      sofaMesh(club, { cx: gym.cx - gym.w / 2 - 2.4, cz: gym.cz + gym.d / 2 + 4.5, w: 1.1, d: 2.6 }, 0.75, 0xefe9dc);
    })();
    // Lámparas
    [[560, 180], [560, 650], [1225, 180], [1225, 650], [40, 480], [520, 700]].forEach(function (p) { var w = g2w('club', p[0], p[1]); addLamp(club, w[0], w[1], 7); });
    S.statics.club = club;

    // --- Bar (igual al plano original: assets/bar-mapa.webp, 2976x1520) ---
    var bar = new T.Group(); scene.add(bar);
    var bo = GROUPS.bar.origin, bw = GROUPS.bar.srcW * GROUPS.bar.scale, bd = GROUPS.bar.srcH * GROUPS.bar.scale;
    var B = function (px, py) { return g2w('bar', px, py); };
    var plane = function (x1, y1, x2, y2, material, y) {
      var a = B(x1, y1), b2 = B(x2, y2);
      var m = new T.Mesh(new T.PlaneGeometry(Math.abs(b2[0] - a[0]), Math.abs(b2[1] - a[1])), material);
      m.rotation.x = -Math.PI / 2; m.position.set((a[0] + b2[0]) / 2, y, (a[1] + b2[1]) / 2); m.receiveShadow = true; bar.add(m); return m;
    };
    // Patio / área de fumar (afuera, arriba del muro): piso de concreto
    plane(-40, -40, 3016, 376, mat(0x34373d, { roughness: 1 }), 0.02);
    // Interior del bar: piso oscuro
    plane(160, 376, 2910, 1490, mat(0x1b1b1e, { roughness: 0.55, metalness: 0.05 }), 0.03);
    // Muros (mismos tramos que el plano: entrada arriba a la derecha)
    var bWall = mat(0x8e9299, { roughness: 0.7 });
    var wallSeg = function (x1, y1, x2, y2) {
      var a = B(x1, y1), b2 = B(x2, y2), len = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
      var w = box(len + 0.5, 2.6, 0.5, bWall); w.position.set((a[0] + b2[0]) / 2, 1.3, (a[1] + b2[1]) / 2);
      w.rotation.y = -Math.atan2(b2[1] - a[1], b2[0] - a[0]); bar.add(w);
    };
    wallSeg(160, 376, 2550, 376);    // muro de arriba (hacia el patio)
    wallSeg(160, 376, 160, 1490);    // izquierdo
    wallSeg(160, 1490, 2910, 1490);  // abajo
    wallSeg(2910, 365, 2910, 1490);  // derecho
    wallSeg(1888, 975, 2910, 975);   // muro interior del cuarto de las Mesas Real
    // Puerta de entrada desde el patio (hueco del muro de arriba, a la derecha)
    var doorFrame = mat(0x5a5e66, { roughness: 0.6 }), doorLeaf = mat(0x3b2a1c, { roughness: 0.7 });
    var d1 = B(2550, 376), d2 = B(2910, 376);
    [d1, d2].forEach(function (p) { var post = box(0.6, 3.4, 0.6, doorFrame); post.position.set(p[0], 1.7, p[1]); bar.add(post); });
    var lintel = box(Math.abs(d2[0] - d1[0]) + 0.6, 0.4, 0.6, doorFrame); lintel.position.set((d1[0] + d2[0]) / 2, 3.4, d1[1]); bar.add(lintel);
    var doorW = Math.abs(d2[0] - d1[0]) / 2 - 0.2;
    var leaf = new T.Group(); var lf2 = box(doorW, 3.0, 0.15, doorLeaf); lf2.position.set(doorW / 2, 1.5, 0); leaf.add(lf2);
    var knob = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), mat(0xd4af37, { metalness: 0.8 })); knob.position.set(doorW - 0.3, 1.5, 0.12); leaf.add(knob);
    leaf.position.set(d1[0] + 0.3, 0, d1[1]); leaf.rotation.y = -1.1; bar.add(leaf);          // hoja abierta hacia adentro
    var leafB = leaf.clone(); leafB.position.set(d2[0] - 0.3, 0, d2[1]); leafB.rotation.y = Math.PI + 1.1; bar.add(leafB);
    var mat2 = new T.Mesh(new T.PlaneGeometry(Math.abs(d2[0] - d1[0]) - 1, 1.6), mat(0x22252b)); mat2.rotation.x = -Math.PI / 2; mat2.position.set((d1[0] + d2[0]) / 2, 0.05, d1[1] + 1.1); bar.add(mat2);
    // Marco en la entrada al cuarto de las Mesas Real (extremo libre del muro interior)
    var pr = B(1888, 975); var postR = box(0.6, 3.0, 0.6, doorFrame); postR.position.set(pr[0], 1.5, pr[1]); bar.add(postR);
    // Divisiones bajas (guiones) debajo de cada booth
    var dashM = mat(0x8e9299);
    [[195, 501], [543, 849], [921, 1227], [1297, 1603], [1671, 1977], [2041, 2347]].forEach(function (b3) {
      [[b3[0], b3[0] + 115], [b3[1] - 115, b3[1]]].forEach(function (seg) {
        var a = B(seg[0], 760), c = B(seg[1], 760);
        var d = box(Math.abs(c[0] - a[0]), 0.5, 0.25, dashM); d.position.set((a[0] + c[0]) / 2, 0.25, a[1]); bar.add(d);
      });
    });
    // Luces neón cian (como en el plano)
    var neon = function (x1, y1, x2, y2, color) {
      var a = B(x1, y1), b2 = B(x2, y2), len = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
      var n = new T.Mesh(new T.BoxGeometry(len, 0.25, 0.45), new T.MeshBasicMaterial({ color: color }));
      n.position.set((a[0] + b2[0]) / 2, 0.35, (a[1] + b2[1]) / 2); n.rotation.y = -Math.atan2(b2[1] - a[1], b2[0] - a[0]); bar.add(n);

    };
    neon(190, 1315, 190, 1450, 0x56d8ff);
    neon(1300, 1430, 1445, 1430, 0x56d8ff);
    neon(2722, 932, 2866, 932, 0x56d8ff);
    neon(2800, 1455, 2870, 1375, 0x56d8ff);
    label3D(bar, 'BAR', B(1040, 890)[0], 0.07, B(1040, 890)[1], 4.2, 'rgba(255,255,255,0.9)');
    label3D(bar, 'PATIO / ÁREA DE FUMAR', B(2620, 205)[0], 0.07, B(2620, 205)[1], 4.2, 'rgba(255,255,255,0.9)');
    [[90, 120], [2950, 120]].forEach(function (p) { var w = B(p[0], p[1]); addLamp(bar, w[0], w[1], 6); });
    S.statics.bar = bar;

    // --- Terraza ---
    var ter = new T.Group(); scene.add(ter);
    var to = GROUPS.terraza.origin, tw = GROUPS.terraza.srcW * GROUPS.terraza.scale, td = GROUPS.terraza.srcH * GROUPS.terraza.scale;
    var deck = new T.Mesh(new T.PlaneGeometry(tw * 0.62, td * 0.82), mat(0x2f8f3a, { roughness: 1 })); // piso de pasto sintético, como el club real
    var dc = g2w('terraza', 1205, 495);
    deck.rotation.x = -Math.PI / 2; deck.position.set(dc[0], 0.03, dc[1]); deck.receiveShadow = true; ter.add(deck);
    var tgrass = new T.Mesh(new T.PlaneGeometry(tw + 10, td + 10), new T.MeshStandardMaterial({ map: tx.grass, roughness: 1 }));
    tgrass.rotation.x = -Math.PI / 2; tgrass.position.set(to[0], 0.01, to[2]); tgrass.receiveShadow = true; ter.add(tgrass);
    var potMat = mat(0x6d4c41), plantMat = mat(0x2e7d32, { roughness: 0.9 });
    [[640, 180], [1780, 180], [640, 840], [1780, 840]].forEach(function (p) {
      var w = g2w('terraza', p[0], p[1]);
      var pot = cyl(1.1, 0.8, 1.6, potMat, 12); pot.position.set(w[0], 0.8, w[1]); ter.add(pot);
      var pl = new T.Mesh(new T.IcosahedronGeometry(1.6, 0), plantMat); pl.position.set(w[0], 2.6, w[1]); pl.castShadow = true; ter.add(pl);
    });
    label3D(ter, 'TERRAZA', dc[0] + tw * 0.25, 0.06, dc[1] - td * 0.43, 3.4, 'rgba(232,240,234,0.85)');
    var vw = g2w('terraza', 1205, 92); // detrás del deck, centrada respecto a la Terraza
    buildVideoWall(ter, vw[0], vw[1], 24, 1.5, true);
    [[700, 260], [1760, 260], [700, 800], [1760, 800]].forEach(function (p) { var w = g2w('terraza', p[0], p[1]); addLamp(ter, w[0], w[1], 5.5); });
    S.statics.terraza = ter;
    buildDog(scene);

    setTheme(true);
  }

  // ---------------------------------------------------------------------
  // Objetos clickeables
  // ---------------------------------------------------------------------
  function statusRing(r, round, color) {
    var T = window.THREE, geo;
    if (round) {
      var rad = Math.max(r.w, r.d) / 2 + 0.6;
      geo = new T.RingGeometry(rad, rad + 0.45, 40);
    } else {
      var w = r.w + 1.2, d = r.d + 1.2, th = 0.45;
      var shape = new T.Shape();
      shape.moveTo(-w / 2, -d / 2); shape.lineTo(w / 2, -d / 2); shape.lineTo(w / 2, d / 2); shape.lineTo(-w / 2, d / 2); shape.lineTo(-w / 2, -d / 2);
      var hole = new T.Path();
      hole.moveTo(-w / 2 + th, -d / 2 + th); hole.lineTo(-w / 2 + th, d / 2 - th); hole.lineTo(w / 2 - th, d / 2 - th); hole.lineTo(w / 2 - th, -d / 2 + th); hole.lineTo(-w / 2 + th, -d / 2 + th);
      shape.holes.push(hole);
      geo = new T.ShapeGeometry(shape);
    }
    var m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(r.cx, 0.08, r.cz);
    m.renderOrder = 2;
    return m;
  }
  function glowDisc(r, round, color) {
    var T = window.THREE;
    var geo = round ? new T.CircleGeometry(Math.max(r.w, r.d) / 2 + 0.5, 40) : new T.PlaneGeometry(r.w + 1, r.d + 1);
    var m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.18, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(r.cx, 0.06, r.cz);
    return m;
  }

  function chair(parent, x, z, u, rotY, seatColor) {
    var c = new window.THREE.Group();
    var seat = box(1.1 * u, 0.18 * u, 1.1 * u, mat(seatColor || 0x37474f)); seat.position.y = 0.9 * u; c.add(seat);
    var back = box(1.1 * u, 1.0 * u, 0.15 * u, mat(seatColor || 0x37474f)); back.position.set(0, 1.45 * u, -0.48 * u); c.add(back);
    var leg = cyl(0.07 * u, 0.07 * u, 0.9 * u, mat(0x1c1f24), 6); leg.position.y = 0.45 * u; c.add(leg);
    c.position.set(x, 0, z); c.rotation.y = rotY; parent.add(c);
  }
  function stoolMesh(parent, x, z, u, h, seatColor) {
    var seat = cyl(0.5 * u, 0.5 * u, 0.2 * u, mat(seatColor || 0xb71c1c, { roughness: 0.5 }), 16); seat.position.set(x, h * u, z); parent.add(seat);
    var pole = cyl(0.08 * u, 0.12 * u, h * u, mat(0x9e9e9e, { metalness: 0.7, roughness: 0.3 }), 8); pole.position.set(x, h * u / 2, z); parent.add(pole);
    var foot = cyl(0.4 * u, 0.4 * u, 0.06 * u, mat(0x9e9e9e, { metalness: 0.7, roughness: 0.3 }), 16); foot.position.set(x, 0.03, z); parent.add(foot);
  }
  // Palmera de dátil con luz morada en el piso (como las del club)
  function makePalm(parent, x, z, h) {
    var T = window.THREE;
    var tr2 = cyl(0.3, 0.52, h, mat(0x9b7b55, { roughness: 1 }), 8); tr2.position.set(x, h / 2, z); parent.add(tr2);
    var leafM = mat(0x6f8a3a, { roughness: 1, side: T.DoubleSide });
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * Math.PI * 2, lfp = box(2.6, 0.06, 0.55, leafM);
      lfp.position.set(x + Math.cos(a) * 1.2, h - 0.2, z + Math.sin(a) * 1.2); lfp.rotation.y = -a; lfp.rotation.z = -0.5; parent.add(lfp);
    }
    var up = new T.Mesh(new T.CircleGeometry(1.3, 20), new T.MeshBasicMaterial({ color: 0x8a5cff, transparent: true, opacity: 0.4, depthWrite: false }));
    up.rotation.x = -Math.PI / 2; up.position.set(x, 0.1, z); parent.add(up);
  }
  // Ajedrez gigante sobre el pasto
  function makeChess(parent, cx, cz, sq) {
    var T = window.THREE;
    for (var ix = 0; ix < 8; ix++) for (var iz = 0; iz < 8; iz++) {
      var tile = new T.Mesh(new T.PlaneGeometry(sq, sq), mat((ix + iz) % 2 ? 0x2e6b33 : 0x3f8a45, { roughness: 1 }));
      tile.rotation.x = -Math.PI / 2; tile.position.set(cx + (ix - 3.5) * sq, 0.12, cz + (iz - 3.5) * sq); parent.add(tile);
    }
    var whiteP = mat(0xf4f4f0, { roughness: 0.4 }), blackP = mat(0x141414, { roughness: 0.4 });
    [[0, whiteP], [1, whiteP], [6, blackP], [7, blackP]].forEach(function (row) {
      for (var ix2 = 0; ix2 < 8; ix2++) {
        var big = row[0] === 0 || row[0] === 7, hP = (big ? 0.75 : 0.5) * sq / 0.42;
        var pc = cyl(0.11 * sq / 0.42, 0.16 * sq / 0.42, hP, row[1], 10); pc.position.set(cx + (ix2 - 3.5) * sq, hP / 2 + 0.12, cz + (row[0] - 3.5) * sq); parent.add(pc);
        var hd = new T.Mesh(new T.SphereGeometry((big ? 0.13 : 0.1) * sq / 0.42, 10, 8), row[1]); hd.position.set(pc.position.x, hP + 0.2, pc.position.z); parent.add(hd);
      }
    });
  }
  function sofaMesh(parent, r, u, color) {
    var vertical = r.d > r.w * 1.2;
    var len = vertical ? r.d : r.w, dep = vertical ? r.w : r.d;
    var g = new window.THREE.Group();
    var cm = mat(color || 0xefe9dc, { roughness: 0.95 });
    var seat = box(len * 0.92, 0.55 * u, dep * 0.9, cm); seat.position.y = 0.45 * u; g.add(seat);
    var back = box(len * 0.92, 0.9 * u, dep * 0.22, cm); back.position.set(0, 0.95 * u, -dep * 0.36); g.add(back);
    var armA = box(dep * 0.18, 0.75 * u, dep * 0.9, cm); armA.position.set(-len * 0.46, 0.65 * u, 0); g.add(armA);
    var armB = armA.clone(); armB.position.x = len * 0.46; g.add(armB);
    var cushion = box(len * 0.85, 0.12 * u, dep * 0.6, mat(0xd7ccb6)); cushion.position.set(0, 0.78 * u, 0.05 * dep); g.add(cushion);
    g.position.set(r.cx, 0, r.cz);
    if (vertical) g.rotation.y = Math.PI / 2;
    parent.add(g);
  }

  // ---------------------------------------------------------------------
  // Partido de pádel animado (dobles) dentro de una cancha
  // ---------------------------------------------------------------------
  // Coordenadas locales de la cancha: X a lo largo (la red está en x = 0),
  // Z a lo ancho. Lado A (x < 0) contra lado B (x > 0).
  var SHIRTS = [[0xff7900, 0x1f2a44], [0x2f9e63, 0xf5f5f5], [0xd64545, 0x20242b], [0x1e88e5, 0xffffff]];
  var SKINS = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
  function buildPlayer(team, idx, u) {
    var T = window.THREE, g = new T.Group();
    var shirt = mat(SHIRTS[team][0]), shorts = mat(SHIRTS[team][1]), skin = mat(SKINS[(team * 2 + idx) % SKINS.length]);
    var legL = new T.Group(), legR = new T.Group();
    var lg = box(0.26 * u, 0.9 * u, 0.26 * u, skin); lg.position.y = -0.45 * u; legL.add(lg);
    var lg2 = lg.clone(); legR.add(lg2);
    var shoeM = mat(0xffffff);
    var sh1 = box(0.3 * u, 0.14 * u, 0.42 * u, shoeM); sh1.position.set(0, -0.9 * u, 0.06 * u); legL.add(sh1);
    var sh2 = sh1.clone(); legR.add(sh2);
    legL.position.set(0, 0.95 * u, -0.17 * u); legR.position.set(0, 0.95 * u, 0.17 * u);
    g.add(legL); g.add(legR);
    var hips = box(0.34 * u, 0.32 * u, 0.6 * u, shorts); hips.position.y = 1.05 * u; g.add(hips);
    var torso = box(0.36 * u, 0.75 * u, 0.62 * u, shirt); torso.position.y = 1.55 * u; g.add(torso);
    var head = new T.Mesh(new T.SphereGeometry(0.25 * u, 14, 10), skin); head.position.y = 2.15 * u; head.castShadow = true; g.add(head);
    var cap = new T.Mesh(new T.SphereGeometry(0.26 * u, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), shorts); cap.position.y = 2.2 * u; g.add(cap);
    // Brazo izquierdo (libre)
    var armL = new T.Group(); var al = box(0.18 * u, 0.7 * u, 0.18 * u, skin); al.position.y = -0.35 * u; armL.add(al);
    armL.position.set(0, 1.85 * u, -0.42 * u); armL.rotation.x = -0.25; g.add(armL);
    // Brazo derecho con raqueta (gira en el hombro para golpear)
    var armR = new T.Group(); var ar = box(0.18 * u, 0.7 * u, 0.18 * u, skin); ar.position.y = -0.35 * u; armR.add(ar);
    var handle = cyl(0.05 * u, 0.05 * u, 0.32 * u, mat(0x222222), 6); handle.position.y = -0.82 * u; armR.add(handle);
    var rk = cyl(0.3 * u, 0.3 * u, 0.06 * u, mat(team ? 0x1e88e5 : 0xff7900, { roughness: 0.4 }), 18);
    rk.rotation.z = Math.PI / 2; rk.position.y = -1.22 * u; armR.add(rk);
    armR.position.set(0, 1.85 * u, 0.42 * u); g.add(armR);
    g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    return { g: g, armR: armR, armL: armL, legL: legL, legR: legR, team: team, goal: new T.Vector3(), swing: 9, run: 0 };
  }
  function buildPadelMatch(parent, r) {
    var T = window.THREE, u = 1.6;
    var m = { group: new T.Group(), players: [], ball: null, shot: null, t: Math.random() * 2, W: r.w, D: r.d, u: u, started: false };
    for (var team = 0; team < 2; team++) {
      for (var i = 0; i < 2; i++) {
        var pl = buildPlayer(team, i, u);
        var side = team === 0 ? -1 : 1;
        pl.home = new T.Vector3(side * r.w * (i === 0 ? 0.32 : 0.2), 0, (i === 0 ? -1 : 1) * r.d * 0.22);
        pl.g.position.copy(pl.home); pl.goal.copy(pl.home);
        pl.g.rotation.y = side < 0 ? 0 : Math.PI; // de frente a la red
        m.players.push(pl); m.group.add(pl.g);
      }
    }
    var ball = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), new T.MeshStandardMaterial({ color: 0xe6ff3a, emissive: 0x9acd32, emissiveIntensity: 0.35, roughness: 0.5 }));
    ball.castShadow = true; m.ball = ball; m.group.add(ball);
    var shadow = new T.Mesh(new T.CircleGeometry(0.22, 12), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.27; m.ballShadow = shadow; m.group.add(shadow);
    m.group.visible = false;
    parent.add(m.group);
    return m;
  }
  function racketPoint(pl, u) {
    // Punto aproximado donde la raqueta toca la pelota (al costado, a la altura de la cintura-pecho).
    var side = pl.team === 0 ? 1 : -1;
    return new window.THREE.Vector3(pl.g.position.x + side * 0.4 * u, 1.3 * u, pl.g.position.z + (pl.team === 0 ? 1 : -1) * 0.6 * u);
  }
  function newShot(m, hitterIdx) {
    var T = window.THREE, hitter = m.players[hitterIdx];
    var rivals = m.players.filter(function (p) { return p.team !== hitter.team; });
    var target = rivals[Math.random() < 0.5 ? 0 : 1];
    var side = target.team === 0 ? -1 : 1;
    // El rival corre a una posición nueva dentro de su mitad de cancha.
    var nz = Math.max(-m.D * 0.38, Math.min(m.D * 0.38, target.home.z + (Math.random() - 0.5) * m.D * 0.35));
    var nx = side * m.W * (0.18 + Math.random() * 0.2);
    target.goal.set(nx, 0, nz);
    var from = racketPoint(hitter, m.u);
    var toPlayerPos = new T.Vector3(nx, 0, nz);
    var end = new T.Vector3(nx - side * 0.4 * m.u, 1.3 * m.u, nz + (target.team === 0 ? 1 : -1) * 0.6 * m.u);
    // Rebote en el piso del rival, un poco antes de donde lo espera.
    var bounce = new T.Vector3(from.x + (end.x - from.x) * 0.72, 0.2, from.z + (end.z - from.z) * 0.72);
    m.shot = { from: from, bounce: bounce, end: end, dur: 1.05 + Math.random() * 0.35, t: 0, hitter: hitterIdx, target: m.players.indexOf(target), toPlayerPos: toPlayerPos, windup: false };
    hitter.swing = 0; // golpe del que pega
  }
  function updateMatch(m, dt, active) {
    m.group.visible = active;
    if (!active) { m.started = false; return; }
    if (!m.started) { m.started = true; m.players.forEach(function (p) { p.g.position.copy(p.home); p.goal.copy(p.home); }); newShot(m, Math.floor(Math.random() * 4)); }
    var S1 = m.shot; S1.t += dt;
    var k = Math.min(1, S1.t / S1.dur), kb = 0.62, bp = m.ball.position;
    if (k < kb) {
      // Vuelo alto por encima de la red hasta el rebote
      var a = k / kb; bp.lerpVectors(S1.from, S1.bounce, a); bp.y = S1.from.y + (S1.bounce.y - S1.from.y) * a + Math.sin(Math.PI * a) * 2.4;
    } else {
      // Después del rebote sube un poco hacia la raqueta del rival
      var b2 = (k - kb) / (1 - kb); bp.lerpVectors(S1.bounce, S1.end, b2); bp.y = S1.bounce.y + (S1.end.y - S1.bounce.y) * b2 + Math.sin(Math.PI * b2) * 1.1;
    }
    m.ballShadow.position.set(bp.x, 0.27, bp.z);
    var receiver = m.players[S1.target];
    if (!S1.windup && S1.dur - S1.t < 0.32) { S1.windup = true; receiver.swing = -0.32; } // prepara el golpe
    if (k >= 1) newShot(m, S1.target); // devuelve la pelota: el peloteo sigue

    m.players.forEach(function (p) {
      // Correr hacia su posición
      var dx = p.goal.x - p.g.position.x, dz = p.goal.z - p.g.position.z, dist = Math.hypot(dx, dz);
      var spd = 7 * dt;
      if (dist > 0.05) { var st = Math.min(1, spd / dist); p.g.position.x += dx * st; p.g.position.z += dz * st; p.run += dt * 14; }
      else p.run *= 0.9;
      var moving = dist > 0.05;
      var stride = moving ? Math.sin(p.run) * 0.7 : 0;
      p.legL.rotation.z = stride; p.legR.rotation.z = -stride;
      p.armL.rotation.z = -stride * 0.6;
      p.g.position.y = moving ? Math.abs(Math.sin(p.run)) * 0.12 : 0;
      // Golpe: impulso hacia atrás y luego hacia adelante
      p.swing += dt;
      var sw = p.swing, ang;
      if (sw < 0) ang = 1.3 * (1 + sw / 0.32);                    // preparación (hacia atrás)
      else if (sw < 0.16) ang = 1.3 - (sw / 0.16) * 3.0;           // golpe rápido hacia adelante
      else if (sw < 0.6) ang = -1.7 + ((sw - 0.16) / 0.44) * 1.45; // regreso
      else ang = -0.25;                                            // en espera
      // (cada jugador ya está girado hacia la red, así que el signo es el mismo para ambos equipos)
      p.armR.rotation.z = -ang;
      p.armR.rotation.x = -0.35;
    });
  }

  // Terraza de afuera del Bar: del lado que ve a la cancha de Dodge Ball
  // (muro norte). Franja de grava con mesas altas de madera y bancos de
  // metal pegados al muro con ventanas, estructura negra con malla sombra y
  // lona beige del lado de la cancha.
  function buildBarTerrace(grp, r) {
    var T = window.THREE;
    var zw = -r.d / 2, D2 = 2.9, x1 = -r.w / 2 + 0.3, x2 = r.w / 2 - 0.3; // todo el ancho del Bar
    var wallN = box(x2 - x1 + 0.6, 2.4, 0.4, mat(0xf08a1c, { roughness: 0.6, emissive: 0x5a2600 })); wallN.position.set((x1 + x2) / 2, 1.2, zw + 0.2); grp.add(wallN);
    var glassN = mat(0x15181d, { roughness: 0.2, metalness: 0.3 });
    var nW = Math.floor((x2 - 2.6 - x1) / 3); for (var wi = 0; wi < nW; wi++) { var wn = box(2.0, 1.1, 0.08, glassN); wn.position.set(x1 + 1.5 + wi * 3.0, 1.6, zw - 0.03); grp.add(wn); }
    var gravel = new T.Mesh(new T.PlaneGeometry(x2 - x1, D2), mat(0x8c857a, { roughness: 1 }));
    gravel.rotation.x = -Math.PI / 2; gravel.position.set((x1 + x2) / 2, 0.09, zw - D2 / 2); gravel.receiveShadow = true; grp.add(gravel);
    var wood = mat(0x8a5a32, { roughness: 0.6 }), black = mat(0x16181c, { roughness: 0.6, metalness: 0.4 });
    var xT2 = x2 - 2.4;   // deja libre la entrada de la puerta en la esquina
    var n = 6, step = (xT2 - x1) / n; // 6 mesas repartidas a lo largo
    for (var i = 0; i < n; i++) {
      var x = x1 + step * (i + 0.5);
      var top = box(0.8, 0.1, 1.7, wood); top.position.set(x, 1.1, zw - 1.0); grp.add(top);
      [[-0.3, 0.25], [0.3, 0.25], [-0.3, 1.75], [0.3, 1.75]].forEach(function (l) { var lg = box(0.06, 1.1, 0.06, black); lg.position.set(x + l[0], 0.55, zw - l[1]); grp.add(lg); });
      [-0.75, 0.75].forEach(function (dx) { [0.6, 1.4].forEach(function (dz) { stoolMesh(grp, x + dx, zw - dz, 0.55, 1.4, 0x3a3d42); }); });
    }
    var zo = zw - D2 - 0.1, H = 3.1;
    for (var k = 0; k <= n; k++) {
      var xp = x1 + step * k;
      var post = box(0.14, H, 0.14, black); post.position.set(xp, H / 2, zo); grp.add(post);
      var beam = box(0.1, 0.1, D2 + 0.1, black); beam.position.set(xp, H, zw - (D2 + 0.1) / 2); grp.add(beam);
    }
    var rail = box(x2 - x1, 0.1, 0.1, black); rail.position.set((x1 + x2) / 2, H, zo); grp.add(rail);
    var net = new T.Mesh(new T.PlaneGeometry(x2 - x1, D2), new T.MeshStandardMaterial({ color: 0x111111, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
    net.rotation.x = -Math.PI / 2; net.position.set((x1 + x2) / 2, H - 0.05, zw - D2 / 2); grp.add(net);
    var canvas = new T.Mesh(new T.PlaneGeometry(x2 - x1, 1.3), new T.MeshStandardMaterial({ color: 0xd8c9a8, roughness: 0.9, side: T.DoubleSide }));
    canvas.position.set((x1 + x2) / 2, H - 0.7, zo - 0.05); grp.add(canvas);
  }

  // Estructura del segundo piso de la Terraza, armada con coordenadas del
  // croquis (px del lienzo 1300x944) para que coincida con el club real:
  // - Escalera 1 recargada en el muro del Bar que ve a las canchas.
  // - Terraza arriba con piso de pasto, barandal negro y vela naranja.
  // - Abajo: contenedor azul (minisplits, HIELO) y el contenedor largo
  //   naranja de las Oficinas, que sigue junto al andador de las canchas.
  function buildTerrazaStructure(grp, r, tx) {
    var T = window.THREE, H = FLOOR2;
    var L = function (px, py) { var w = g2w('club', px, py); return [w[0] - r.cx, w[1] - r.cz]; };
    var orange = mat(0xf08a1c, { roughness: 0.55, metalness: 0.2, emissive: 0x4a2000 }), black = mat(0x1c1f24, { roughness: 0.6, metalness: 0.4 });
    var turf = mat(0x1f8a35, { roughness: 1, emissive: 0x06200b });
    var offO = mat(0xf08a1c, { roughness: 0.6, emissive: 0x5a2600 }), offB = mat(0x2a5ea8, { roughness: 0.6, emissive: 0x0a1a3a }), glassO = mat(0x15181d, { roughness: 0.2, metalness: 0.3 });
    var hw = r.w / 2, hd = r.d / 2;
    var boxAt = function (x1, y1, x2, y2, h, m, y0) {
      var a = L(x1, y1), b = L(x2, y2);
      var bx = box(Math.abs(b[0] - a[0]), h, Math.abs(b[1] - a[1]), m); bx.position.set((a[0] + b[0]) / 2, (y0 || 0) + h / 2, (a[1] + b[1]) / 2); grp.add(bx); return bx;
    };
    // Piso de adoquín del patio y debajo de la Terraza
    var pa = L(400, 676), pb = L(548, 862);
    var pave0 = new T.Mesh(new T.PlaneGeometry(pb[0] - pa[0], pb[1] - pa[1]), mat(0x9a948a, { roughness: 1 }));
    pave0.rotation.x = -Math.PI / 2; pave0.position.set((pa[0] + pb[0]) / 2, 0.06, (pa[1] + pb[1]) / 2); pave0.receiveShadow = true; grp.add(pave0);
    // Losa, vigas y postes
    var slab = box(r.w, 0.3, r.d, mat(0x2b2d31)); slab.position.y = H - 0.15; slab.receiveShadow = true; grp.add(slab);
    [[0, -hd, r.w, 0.35], [0, hd, r.w, 0.35], [-hw, 0, 0.35, r.d], [hw, 0, 0.35, r.d]].forEach(function (g) {
      var bm = box(g[2], 0.45, g[3], orange); bm.position.set(g[0], H - 0.35, g[1]); grp.add(bm);
    });
    [-hw + 0.3, -hw / 3, hw / 3, hw - 0.3].forEach(function (x) {
      [-hd + 0.3, hd - 0.3].forEach(function (z) { var pst = box(0.32, H, 0.32, orange); pst.position.set(x, H / 2, z); grp.add(pst); });
    });
    // Barandal negro con huecos donde llegan las dos escaleras
    var railH = 1.1;
    var rail = function (x1, z1, x2, z2) {
      var len = Math.hypot(x2 - x1, z2 - z1); if (len < 0.3) return;
      var t2 = box(len, 0.1, 0.1, black); t2.position.set((x1 + x2) / 2, H + railH, (z1 + z2) / 2); t2.rotation.y = -Math.atan2(z2 - z1, x2 - x1); grp.add(t2);
      var mid = t2.clone(); mid.position.y = H + railH * 0.5; grp.add(mid);
      var n = Math.max(2, Math.round(len / 1.6));
      for (var i = 0; i <= n; i++) { var px = box(0.08, railH, 0.08, black); px.position.set(x1 + (x2 - x1) * i / n, H + railH / 2, z1 + (z2 - z1) * i / n); grp.add(px); }
    };
    var g1a = L(447, 690)[0], g1b = L(471, 690)[0];
    rail(-hw, -hd, g1a, -hd); rail(g1b, -hd, hw, -hd);
    rail(-hw, hd, hw, hd); rail(-hw, -hd, -hw, hd); rail(hw, -hd, hw, hd);
    // Vela de sombra naranja
    var poleA = cyl(0.12, 0.12, H + 6, black, 8); poleA.position.set(-hw + 0.2, (H + 6) / 2, -hd + 0.2); grp.add(poleA);
    var poleB = cyl(0.12, 0.12, H + 4.5, black, 8); poleB.position.set(hw - 0.2, (H + 4.5) / 2, hd - 0.2); grp.add(poleB);
    var sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.Float32BufferAttribute([-hw + 0.2, H + 6, -hd + 0.2, hw - 0.5, H + 3.2, -hd + 0.8, hw - 0.2, H + 4.5, hd - 0.2, -hw + 0.5, H + 3.0, hd - 0.8], 3));
    sg.setIndex([0, 1, 2, 0, 2, 3]); sg.computeVertexNormals();
    grp.add(new T.Mesh(sg, new T.MeshStandardMaterial({ color: 0xc8651b, roughness: 0.9, side: T.DoubleSide, transparent: true, opacity: 0.38, depthWrite: false })));
    // Planta baja: contenedor azul (minisplits) y contenedor largo de Oficinas
    var oH = 3.0;
    // Contenedor azul (puertas hacia las canchas) con 3 minisplits encima
    boxAt(426, 698, 470, 762, oH, offB);
    var doorL = L(471, 730); var dB = box(0.08, oH * 0.9, 3.2, mat(0x24508f, { roughness: 0.7 })); dB.position.set(doorL[0], oH * 0.45, doorL[1]); grp.add(dB);
    [712, 728, 744].forEach(function (py) { var p = L(466, py); var ac = box(0.9, 1.1, 1.4, mat(0xeeeeee)); ac.position.set(p[0], oH + 0.55, p[1]); grp.add(ac);
      var fan = new T.Mesh(new T.CircleGeometry(0.4, 16), mat(0x9aa0a6)); fan.rotation.y = Math.PI / 2; fan.position.set(p[0] + 0.46, oH + 0.55, p[1]); grp.add(fan); });
    // Máquina de HIELO debajo de la escalera, junto al contenedor azul
    var icep = L(462, 682); var ice = box(1.1, 2.0, 0.9, mat(0x111317)); ice.position.set(icep[0], 1.0, icep[1]); grp.add(ice);
    var iceT = box(0.12, 1.6, 0.3, new T.MeshBasicMaterial({ color: 0x3fa9ff })); iceT.position.set(icep[0] + 0.58, 1.0, icep[1]); grp.add(iceT);
    boxAt(472, 702, 538, 860, oH, offO);
    var ex = L(538, 0)[0] + 0.06;
    [720, 760, 800, 835].forEach(function (py, i) {
      var z = L(0, py)[1];
      var wn = box(0.1, 1.3, 2.6, glassO); wn.position.set(ex, 1.75, z); grp.add(wn);
      if (i % 2 === 0) { var lg = box(0.12, 0.6, 0.7, new T.MeshBasicMaterial({ color: 0x4fa3ff })); lg.position.set(ex + 0.03, 1.8, z); grp.add(lg); }
    });
    var sofp = L(452, 774); sofaMesh(grp, { cx: sofp[0], cz: sofp[1], w: 2.0, d: 1.1 }, 0.9, 0xeee4dc); // sillón junto al contenedor azul
    // Palmera en el patio, frente al Bar
    var pp = L(505, 688);
    var trunk = cyl(0.45, 0.6, 8.5, mat(0x9b7b55, { roughness: 1 }), 8); trunk.position.set(pp[0], 4.25, pp[1]); grp.add(trunk);
    var leafM = mat(0x6f8a3a, { roughness: 1, side: T.DoubleSide });
    for (var i = 0; i < 9; i++) {
      var a = i / 9 * Math.PI * 2;
      var leaf = box(3.2, 0.08, 0.7, leafM); leaf.position.set(pp[0] + Math.cos(a) * 1.5, 8.3, pp[1] + Math.sin(a) * 1.5);
      leaf.rotation.y = -a; leaf.rotation.z = -0.45; grp.add(leaf);
    }
    // Escaleras (escalones de pasto, estructura naranja)
    var flight = function (ax, az, bx, bz, y0, y1, steps, w) {
      var g = new T.Group(), len = Math.hypot(bx - ax, bz - az), rise = y1 - y0;
      g.position.set(ax, 0, az); g.rotation.y = -Math.atan2(bz - az, bx - ax);
      for (var i = 0; i < steps; i++) {
        var tread = box(len / steps + 0.05, 0.12, w, turf); tread.position.set(len * (i + 0.5) / steps, y0 + rise * (i + 1) / steps, 0); g.add(tread);
      }
      var slen = Math.hypot(len, rise), ang = Math.atan2(rise, len);
      [-w / 2, w / 2].forEach(function (z) {
        var str = box(slen, 0.3, 0.14, orange); str.position.set(len / 2, (y0 + y1) / 2, z); str.rotation.z = ang; g.add(str);
        var hr = box(slen, 0.08, 0.08, orange); hr.position.set(len / 2, (y0 + y1) / 2 + 1.0, z); hr.rotation.z = ang; g.add(hr);
        [[0, y0], [len, y1]].forEach(function (q) { var p2 = box(0.1, 1.0, 0.1, orange); p2.position.set(q[0], q[1] + 0.5, z); g.add(p2); });
      });
      grp.add(g);
    };
    var hLand = H * 0.25;   // descanso bajo (4 escalones), a la altura de la base del ventanal
    // Escalera 1: tramo corto desde el andador hacia el muro del Bar, descanso
    // pegado al muro y tramo largo junto al muro hasta la Terraza.
    var xs = L(459, 0)[0], zl1 = L(0, 541)[1], zl2 = L(0, 563)[1];   // descanso pegado a la esquina   // descanso junto a la ventana del neón (al lado de la puerta del Bar)
    flight(L(497, 0)[0], (zl1 + zl2) / 2, xs + 1.0, (zl1 + zl2) / 2, 0, hLand, 4, zl2 - zl1);
    var land = box(2.2, 0.2, zl2 - zl1, turf); land.position.set(xs, hLand, (zl1 + zl2) / 2); grp.add(land);
    [[xs - 1, zl1], [xs + 1, zl1], [xs - 1, zl2], [xs + 1, zl2]].forEach(function (p) { var lp = box(0.16, hLand, 0.16, orange); lp.position.set(p[0], hLand / 2, p[1]); grp.add(lp); });
    flight(xs, zl2, xs, -hd - 0.2, hLand, H, 14, 2.0);
  }

  // Zona VIP: la palapa/pérgola al final del contenedor de Oficinas, junto al
  // andador y las canchas: asador de piedra, mesas, sala y muros naranjas.
  function buildVipGround(grp, r, tx) {
    var T = window.THREE, hw = r.w / 2, hd = r.d / 2;
    var pave = new T.Mesh(new T.PlaneGeometry(r.w, r.d), mat(0xb08a5a, { roughness: 0.9 }));
    pave.rotation.x = -Math.PI / 2; pave.position.y = 0.08; pave.receiveShadow = true; grp.add(pave);
    var wallM = mat(0xe0661c, { roughness: 0.6, emissive: 0x4a1a00 }), wood = mat(0x3a2a20, { roughness: 0.8 }), stone = mat(0x4a4d52, { roughness: 0.9 });
    var H = 3.2;
    var wW = box(0.3, H, r.d, wallM); wW.position.set(-hw + 0.15, H / 2, 0); grp.add(wW);
    var wS = box(r.w, H, 0.3, wallM); wS.position.set(0, H / 2, hd - 0.15); grp.add(wS);
    // Techo de pérgola (listones)
    for (var i = 0; i < 9; i++) { var sl = box(r.w, 0.12, 0.25, wood); sl.position.set(0, H + 0.1, -hd + 0.5 + i * (r.d - 1) / 8); grp.add(sl); }
    [[-hw + 0.3, -hd + 0.3], [hw - 0.3, -hd + 0.3], [hw - 0.3, hd - 0.3]].forEach(function (p) { var pst = box(0.25, H, 0.25, wood); pst.position.set(p[0], H / 2, p[1]); grp.add(pst); });
    // Asador de piedra
    var grill = box(1.2, 1.0, 3.2, stone); grill.position.set(-hw + 1.4, 0.5, -0.6); grp.add(grill);
    var bbq = box(0.9, 0.5, 1.2, mat(0x2a2a2a, { metalness: 0.7, roughness: 0.4 })); bbq.position.set(-hw + 1.4, 1.25, -1.0); grp.add(bbq);
    // Mesas con bancas
    [[0.8, -1.2], [0.8, 1.6]].forEach(function (p) {
      var tb = box(2.4, 0.12, 1.1, mat(0x8a6a4a)); tb.position.set(p[0], 1.0, p[1]); grp.add(tb);
      var lg = box(0.2, 1.0, 0.2, wood); lg.position.set(p[0], 0.5, p[1]); grp.add(lg);
      [-0.9, 0.9].forEach(function (dz) { var bn = box(2.2, 0.12, 0.4, wood); bn.position.set(p[0], 0.6, p[1] + dz); grp.add(bn); });
    });
    sofaMesh(grp, { cx: hw - 1.3, cz: 0.6, w: 1.4, d: 3.4 }, 0.9, 0xeee4dc);
    var sign = new T.Mesh(new T.PlaneGeometry(3.6, 0.9), new T.MeshStandardMaterial({ map: tx.vip, roughness: 0.7 }));
    sign.position.set(0, 2.6, hd - 0.32); sign.rotation.y = Math.PI; grp.add(sign);
    var lamp = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.15, 16), new T.MeshBasicMaterial({ color: 0xfff1c9 })); lamp.position.set(0.5, H - 0.2, 0); grp.add(lamp);
  }

  function buildItemMesh(it) {
    var T = window.THREE;
    var grp = new T.Group();
    var u = GROUPS[it.group].unit;
    var r = rectW(it.group, it.x1, it.y1, it.x2, it.y2);
    var round = false, hitY0 = 0, ringY = 0, labelSouth = false;
    var top = 1.5 * u; // altura del ancla de la etiqueta
    var local = { cx: 0, cz: 0, w: r.w, d: r.d };
    var tx = textures();

    switch (it.kind) {
      case 'court': {
        var slab = new T.Mesh(new T.BoxGeometry(r.w, 0.25, r.d), [mat(0x1a3f75), mat(0x1a3f75), new T.MeshStandardMaterial({ map: tx.court, roughness: 0.8 }), mat(0x1a3f75), mat(0x1a3f75), mat(0x1a3f75)]);
        slab.position.y = 0.125; slab.receiveShadow = true; grp.add(slab);
        var net = box(0.12, 1.0, r.d * 0.9, mat(0x0b0e14, { transparent: true, opacity: 0.85 })); net.position.y = 0.75; grp.add(net);
        var glass = new T.MeshStandardMaterial({ color: 0xbfe3ff, transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0.1, depthWrite: false });
        [[0, -r.d / 2, r.w, 0.12], [0, r.d / 2, r.w, 0.12], [-r.w / 2, 0, 0.12, r.d], [r.w / 2, 0, 0.12, r.d]].forEach(function (g) {
          var wl = new T.Mesh(new T.BoxGeometry(g[2], 3, g[3]), glass); wl.position.set(g[0], 1.6, g[1]); grp.add(wl);
        });
        var frame = mat(0x20242b, { metalness: 0.6, roughness: 0.4 });
        [[-r.w / 2, -r.d / 2], [r.w / 2, -r.d / 2], [-r.w / 2, r.d / 2], [r.w / 2, r.d / 2]].forEach(function (p) { var pst = box(0.3, 3.2, 0.3, frame); pst.position.set(p[0], 1.6, p[1]); grp.add(pst); });
        // Jugadores de pádel jugando dentro de la cancha.
        grp.userData.match = buildPadelMatch(grp, r);
        top = 3.6;
        break;
      }
      case 'dodge': {
        var dEdge = mat(0x173c94);
        var ds = new T.Mesh(new T.BoxGeometry(r.w, 0.25, r.d), [dEdge, dEdge, new T.MeshStandardMaterial({ map: tx.dodge, roughness: 0.95 }), dEdge, dEdge, dEdge]);
        ds.position.y = 0.125; ds.receiveShadow = true; grp.add(ds);
        var netM = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false });
        [[0, -r.d / 2, r.w, 0.1], [0, r.d / 2, r.w, 0.1], [-r.w / 2, 0, 0.1, r.d]].forEach(function (g) {
          var wl = new T.Mesh(new T.BoxGeometry(g[2], 4, g[3]), netM); wl.position.set(g[0], 2, g[1]); grp.add(wl);
        });
        // Red negra del lado que ve a las canchas de pádel (como en el club):
        // torres de armadura metálica y la red colgando en curva entre ellas.
        (function () {
          var xN = r.w / 2 + 0.6, hTop = 8.5, hSag = 5.2, steel = mat(0x4a4f57, { metalness: 0.6, roughness: 0.45 });
          var towersZ = [-r.d / 2 - 0.4, 0, r.d / 2 + 0.4];
          towersZ.forEach(function (z) {
            [-0.35, 0.35].forEach(function (dx) { var pole = box(0.16, hTop, 0.16, steel); pole.position.set(xN + dx, hTop / 2, z); grp.add(pole); });
            for (var k = 0; k < 5; k++) {
              var yb = 1 + k * (hTop - 1.4) / 4;
              var rung = box(0.7, 0.1, 0.1, steel); rung.position.set(xN, yb, z); grp.add(rung);
              var diag = box(0.1, (hTop - 1.4) / 4 * 1.15, 0.08, steel); diag.position.set(xN, yb + (hTop - 1.4) / 8, z); diag.rotation.z = (k % 2 ? 1 : -1) * 0.55; grp.add(diag);
            }
            var base = box(1.0, 0.35, 0.8, mat(0xb9b4aa)); base.position.set(xN, 0.17, z); grp.add(base);
          });
          var L2 = r.d + 0.8, segZ = 48, segY = 16;
          var ng = new T.PlaneGeometry(L2, 1, segZ, segY), pa = ng.attributes.position;
          for (var i = 0; i < pa.count; i++) {
            var zz = pa.getX(i), v = pa.getY(i) + 0.5;                 // v: 0 abajo, 1 arriba
            var half = L2 / 2, tSeg = (zz + half) / (L2 / 2) % 1;        // 0..1 dentro de cada claro entre torres
            var topY = hSag + (hTop - hSag) * Math.pow(2 * tSeg - 1, 2);   // curva (catenaria) entre torres
            pa.setXYZ(i, zz, v * topY, 0);
          }
          ng.computeVertexNormals();
          var net = new T.Mesh(ng, new T.MeshBasicMaterial({ color: 0x0d0f12, wireframe: true, transparent: true, opacity: 0.75 }));
          net.rotation.y = Math.PI / 2; net.position.set(xN, 0, 0); grp.add(net);
          var shade = new T.Mesh(ng, new T.MeshBasicMaterial({ color: 0x0d0f12, transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false }));
          shade.rotation.y = Math.PI / 2; shade.position.set(xN, 0, 0); grp.add(shade);
        })();
        // Bancas de madera con patas azules a lo largo de los lados (como en la cancha real)
        var benchWood = mat(0x9c6b3e, { roughness: 0.8 }), benchLeg = mat(0x2f6fb5, { metalness: 0.4, roughness: 0.5 });
        [-0.28, 0.12].forEach(function (fx) {
          [-1, 1].forEach(function (sd) {
            var bz = sd * (r.d / 2 + 1.3);
            var seatB = box(r.w * 0.22, 0.14, 0.7, benchWood); seatB.position.set(fx * r.w, 0.9, bz); grp.add(seatB);
            [-0.45, 0.45].forEach(function (lx) { var lgB = box(0.12, 0.85, 0.6, benchLeg); lgB.position.set(fx * r.w + lx * r.w * 0.2, 0.43, bz); grp.add(lgB); });
          });
        });
        // Pelotas
        [-0.2, 0, 0.2].forEach(function (k, idx) {
          var ball = new T.Mesh(new T.SphereGeometry(0.45, 16, 12), mat([0xe53935, 0xfdd835, 0x1e88e5][idx], { roughness: 0.5 }));
          ball.position.set(k * r.w * 0.3, 0.7, (idx - 1) * 1.6); ball.castShadow = true; ball.userData.bounce = idx * 1.3; grp.add(ball);
          grp.userData.balls = (grp.userData.balls || []).concat([ball]);
        });
        top = 4.4;
        break;
      }
      case 'zone-bar': {
        // Miniatura fiel del Bar grande: el mismo plano 3D (muros, booths,
        // barra, bancos, Mesas Real y el patio con sombrillas) en chico. Se
        // arma en ensureBarMini() cuando ya existen las piezas del Bar.
        var floorB = new T.Mesh(new T.PlaneGeometry(r.w, r.d), mat(0x2a2d33, { roughness: 0.9 }));
        floorB.rotation.x = -Math.PI / 2; floorB.position.y = 0.1; floorB.receiveShadow = true; grp.add(floorB);
        grp.userData.barMini = { built: false, w: r.w, d: r.d };
        // Muro naranja del Bar que ve a las canchas (ahí se recarga la
        // escalera de la Terraza), con el letrero de neón.
        var bwall = box(0.4, 2.4, r.d, mat(0xf08a1c, { roughness: 0.6, emissive: 0x5a2600 }));
        bwall.position.set(r.w / 2 - 0.2, 1.2, 0); grp.add(bwall);
        var bwallTop = box(0.4, 0.8, 3.6, mat(0xf08a1c, { roughness: 0.6, emissive: 0x5a2600 })); bwallTop.position.set(r.w / 2 - 0.2, 2.8, -r.d / 2 + 1.8); grp.add(bwallTop);
        // Letrero de neón "barra-o-ke" del club (dibujado en canvas, brilla de noche)
        var neonTex = canvasTex(512, 384, function (g, w, h) {
          g.clearRect(0, 0, w, h);
          g.fillStyle = 'rgba(20,24,30,0.35)'; g.fillRect(0, 0, w, h);
          var glow = function (col, fn) { g.save(); g.strokeStyle = col; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 30; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; fn(); g.restore(); };
          glow('#ff5a3c', function () { g.beginPath(); g.ellipse(95, 95, 38, 52, -0.5, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(70, 140); g.lineTo(40, 200); g.stroke(); });
          glow('#56d8ff', function () { g.beginPath(); g.moveTo(170, 150); g.lineTo(250, 70); g.stroke(); g.beginPath(); g.arc(258, 62, 20, 0, Math.PI * 2); g.stroke(); });
          glow('#56d8ff', function () { g.beginPath(); g.moveTo(300, 80); g.lineTo(380, 80); g.lineTo(340, 135); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(340, 135); g.lineTo(340, 200); g.moveTo(318, 205); g.lineTo(362, 205); g.stroke(); g.beginPath(); g.moveTo(318, 30); g.lineTo(318, 55); g.stroke(); g.beginPath(); g.arc(310, 58, 7, 0, Math.PI * 2); g.fill(); });
          glow('#ff5a3c', function () { g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 9 : 22; g.lineTo(415 + Math.cos(a) * rr, 55 + Math.sin(a) * rr); } g.closePath(); g.stroke(); });
          glow('#56d8ff', function () { g.font = 'bold 92px Lexend, Arial, sans-serif'; g.textBaseline = 'alphabetic'; g.lineWidth = 4; g.strokeText('barra-o-', 70, 255); });
          glow('#ff5a3c', function () { g.beginPath(); g.arc(110, 320, 24, 0, Math.PI * 2); g.stroke(); g.font = 'bold 96px Lexend, Arial, sans-serif'; g.lineWidth = 4; g.strokeText('-ke', 150, 352); });
        });
        // Arriba del descanso de la escalera, en la esquina (como en la foto); brilla con un halo
        var neonB = new T.Mesh(new T.PlaneGeometry(1.0, 0.75), new T.MeshBasicMaterial({ map: neonTex, transparent: true, toneMapped: false }));
        neonB.rotation.y = Math.PI / 2; neonB.position.set(r.w / 2 + 0.06, 2.79, -r.d / 2 + 0.95); grp.add(neonB);
        var neonGlow = new T.Mesh(new T.PlaneGeometry(1.0, 0.75), new T.MeshBasicMaterial({ map: neonTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
        neonGlow.rotation.y = Math.PI / 2; neonGlow.position.set(r.w / 2 + 0.08, 2.79, -r.d / 2 + 0.95); neonGlow.scale.set(1.08, 1.08, 1); grp.add(neonGlow);
        var halo = new T.Mesh(new T.PlaneGeometry(1.6, 1.2), new T.MeshBasicMaterial({ color: 0x66c8ff, transparent: true, opacity: 0.14, blending: T.AdditiveBlending, depthWrite: false }));
        halo.rotation.y = Math.PI / 2; halo.position.set(r.w / 2 + 0.05, 2.79, -r.d / 2 + 0.95); grp.add(halo);
        // Puerta del Bar: a la vuelta de la esquina, en la pared de las mesas de afuera (lado Dodge Ball)
        var doorBar = box(1.4, 2.1, 0.1, mat(0x15181d, { roughness: 0.2, metalness: 0.3 })); doorBar.position.set(r.w / 2 - 1.1, 1.05, -r.d / 2 - 0.04); grp.add(doorBar);
        var doorFr = box(1.6, 2.25, 0.06, mat(0x0a0a0a)); doorFr.position.set(r.w / 2 - 1.1, 1.12, -r.d / 2 - 0.01); grp.add(doorFr);
        var handle = box(0.06, 0.5, 0.08, mat(0x222222, { metalness: 0.6 })); handle.position.set(r.w / 2 - 1.6, 1.05, -r.d / 2 - 0.12); grp.add(handle);
        // Ventanal grande detrás del descanso: vidrio oscuro que deja ver las luces
        // del Bar por dentro, marco negro delgado y tira metálica arriba (como la foto)
        var winTex = canvasTex(512, 200, function (g, w, h) {
          var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1324'); gr.addColorStop(1, '#05070d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
          [[120, 60, '#3b7bff'], [250, 40, '#ffffff'], [330, 120, '#2ee58c'], [420, 70, '#ff4fa3'], [70, 140, '#ffd84a']].forEach(function (d) {
            g.save(); g.shadowColor = d[2]; g.shadowBlur = 16; g.fillStyle = d[2]; g.fillRect(d[0], d[1], 14, 6); g.restore();
          });
          g.fillStyle = 'rgba(255,255,255,0.06)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(140, 0); g.lineTo(60, h); g.lineTo(-40, h); g.fill();
        });
        var wz = -r.d / 2 + 1.45, wW = 1.9, wY0 = 1.05, wY1 = 2.2, wx = r.w / 2 + 0.03;
        var glassW = new T.Mesh(new T.PlaneGeometry(wW, wY1 - wY0), new T.MeshBasicMaterial({ map: winTex, toneMapped: false }));
        glassW.rotation.y = Math.PI / 2; glassW.position.set(wx + 0.01, (wY0 + wY1) / 2, wz); grp.add(glassW);
        var frK = mat(0x0b0b0b, { roughness: 0.4, metalness: 0.5 });
        [[0, wY1 + 0.03, wW + 0.12, 0.07], [0, wY0 - 0.03, wW + 0.12, 0.07]].forEach(function (f) { var fb = box(0.06, f[3], f[2], frK); fb.position.set(wx + 0.02, f[1], wz + f[0]); grp.add(fb); });
        [-wW / 2 - 0.03, wW / 2 + 0.03, 0].forEach(function (dz) { var fv = box(0.06, wY1 - wY0 + 0.1, 0.06, frK); fv.position.set(wx + 0.02, (wY0 + wY1) / 2, wz + dz); grp.add(fv); });
        var strip = box(0.05, 0.08, wW + 0.2, mat(0xb9bec4, { metalness: 0.8, roughness: 0.3 })); strip.position.set(wx + 0.03, wY1 + 0.12, wz); grp.add(strip);
        buildBarTerrace(grp, r);
        top = 2.6;
        break;
      }
      case 'zone-terraza': {
        // Miniatura fiel de la Terraza grande: mismo deck, mesas T1–T5 y los
        // 20 sillones en sus posiciones reales (it.mini viene de index.html con
        // las coordenadas del mapa de la Terraza). Lo ocupado se marca en rojo.
        // Segundo piso: todo lo de la Terraza va en "up", a FLOOR2 de altura.
        var up = new T.Group(); up.position.y = FLOOR2; grp.add(up);
        buildTerrazaStructure(grp, r, tx);
        // Si el recuadro del croquis es vertical, la miniatura se gira 90° para
        // que la Terraza quede a lo largo (pantalla del lado izquierdo).
        var vertT = r.d > r.w, rT = vertT ? { w: r.d, d: r.w } : r, gT = up;
        if (vertT) { gT = new T.Group(); gT.rotation.y = Math.PI / 2; up.add(gT); }
        var mini = it.mini || { bx1: 647, by1: 138, bx2: 1763, by2: 852, spots: [] };
        var cw = mini.bx2 - mini.bx1, ch = mini.by2 - mini.by1;
        var sy = (rT.d * 0.86) / ch, sx = Math.min((rT.w * 0.96) / cw, sy * 1.4);
        var mu = Math.max(0.28, ((sx + sy) / 2) / GROUPS.terraza.scale * GROUPS.terraza.unit * 0.95);
        var mx = function (px) { return (px - (mini.bx1 + cw / 2)) * sx; };
        var mz = function (py) { return (py - (mini.by1 + ch / 2)) * sy + rT.d * 0.05; };
        buildVideoWall(gT, mx(1205), mz(118), 400 * sx, mu * 0.55, false);
        var deckM = new T.Mesh(new T.PlaneGeometry(rT.w, rT.d), mat(0x2f8f3a, { roughness: 1 })); // piso de pasto sintético
        deckM.rotation.x = -Math.PI / 2; deckM.position.y = 0.16; deckM.receiveShadow = true; gT.add(deckM);
        [[mini.bx1, mini.by1], [mini.bx2, mini.by1], [mini.bx1, mini.by2], [mini.bx2, mini.by2]].forEach(function (p) {
          var pot = cyl(0.38 * mu, 0.28 * mu, 0.55 * mu, mat(0x6d4c41), 10); pot.position.set(mx(p[0]), 0.28 * mu, mz(p[1])); gT.add(pot);
          var pl = new T.Mesh(new T.IcosahedronGeometry(0.55 * mu, 0), mat(0x2e7d32, { roughness: 0.9 })); pl.position.set(mx(p[0]), 0.9 * mu, mz(p[1])); pl.castShadow = true; gT.add(pl);
        });
        (mini.spots || []).forEach(function (sp) {
          var rr = { cx: mx((sp.x1 + sp.x2) / 2), cz: mz((sp.y1 + sp.y2) / 2), w: (sp.x2 - sp.x1) * sx, d: (sp.y2 - sp.y1) * sy };
          if (sp.busy) {
            var mark = new T.Mesh(new T.PlaneGeometry(rr.w * 1.15, rr.d * 1.15), new T.MeshBasicMaterial({ color: 0xd64545, transparent: true, opacity: 0.55, depthWrite: false }));
            mark.rotation.x = -Math.PI / 2; mark.position.set(rr.cx, 0.2, rr.cz); gT.add(mark);
          }
          if (sp.kind === 'ttable') {
            var trd2 = Math.min(rr.w, rr.d) / 2;
            var mt = cyl(trd2 * 0.75, trd2 * 0.75, 0.12 * mu, mat(0xf0ece4), 18); mt.position.set(rr.cx, 1.0 * mu, rr.cz); gT.add(mt);
            var ml = cyl(0.08 * mu, 0.08 * mu, 1.0 * mu, mat(0x333333), 6); ml.position.set(rr.cx, 0.5 * mu, rr.cz); gT.add(ml);
            for (var q = 0; q < 4; q++) { var aq = q * Math.PI / 2; chair(gT, rr.cx + Math.cos(aq) * trd2 * 1.05, rr.cz + Math.sin(aq) * trd2 * 1.05, mu * 0.6, -aq - Math.PI / 2, 0x546e7a); }
          } else {
            sofaMesh(gT, rr, mu * 0.8, sp.busy ? 0xf3c9c9 : undefined);
          }
        });
        top = FLOOR2 + 2.6; hitY0 = FLOOR2 - 0.3; ringY = FLOOR2 + 0.05;
        break;
      }
      case 'vip': {
        // Zona VIP en planta baja, debajo de la Terraza: contenedor naranja con
        // ventanas, contenedor azul con los minisplits, patio de adoquín con la
        // palmera y el refri de HIELO (como en las fotos del club).
        buildVipGround(grp, r, tx);
        top = FLOOR2 - 0.6; labelSouth = true;
        break;
      }
      case 'sillones': {
        // Como en la foto del club: pasto con ajedrez gigante, palmeras con
        // luz morada y salas blancas de exterior (marco negro) alrededor.
        var turfS = new T.Mesh(new T.PlaneGeometry(r.w, r.d), mat(0x2f8f3a, { roughness: 1 }));
        turfS.rotation.x = -Math.PI / 2; turfS.position.y = 0.1; turfS.receiveShadow = true; grp.add(turfS);
        makeChess(grp, -r.w / 2 + 2.3, 0, 0.5);
        var frameS = mat(0x26282c, { metalness: 0.5, roughness: 0.5 });
        [-r.w * 0.12, r.w * 0.2, r.w * 0.42].forEach(function (px, i) {
          makePalm(grp, px, 0, 6.2 + (i % 2) * 0.8);
          [-1, 1].forEach(function (sd) {
            sofaMesh(grp, { cx: px - 1.6, cz: sd * 2.6, w: 2.6, d: 1.1 }, 0.75, 0xefe9dc);
            var fr = box(2.7, 0.08, 1.2, frameS); fr.position.set(px - 1.6, 0.06, sd * 2.6); grp.add(fr);
          });
          var tbl = box(1.0, 0.3, 1.0, mat(0x2b2d31)); tbl.position.set(px - 1.6, 0.28, 0); grp.add(tbl);
        });
        top = 3.0;
        break;
      }
      case 'kiosko': {
        // Como el kiosko real: barra en "U" con frente de tablas de madera y
        // base de piedra oscura, cubierta de piedra gris, 4 postes con techo
        // plano blanco iluminado, bocinas arriba y bancos altos negros.
        var KW = r.w * 0.78, KD = r.d * 0.62, cT = 1.05, wood = mat(0x9a5f38, { roughness: 0.8 }), stone = mat(0x3b3d42, { roughness: 0.95 });
        var slabM = mat(0x8f949a, { roughness: 0.6 }), blackK = mat(0x15171b, { roughness: 0.5, metalness: 0.4 });
        var side = function (cx, cz, w, d) {
          var base = box(w + 0.25, 0.55, d + 0.25, stone); base.position.set(cx, 0.28, cz); grp.add(base);
          var front = box(w, 0.75, d, wood); front.position.set(cx, 0.9, cz); grp.add(front);
          var topS = box(w + 0.5, 0.12, d + 0.5, slabM); topS.position.set(cx, 1.34, cz); grp.add(topS);
        };
        side(0, -KD / 2, KW, cT); side(0, KD / 2, KW, cT); side(-KW / 2, 0, cT, KD - cT); side(KW / 2, 0, cT, KD - cT);
        // tablas verticales del frente
        for (var tb = -KW / 2 + 0.3; tb < KW / 2; tb += 0.42) { var pl = box(0.04, 0.72, 0.04, mat(0x6e4126)); pl.position.set(tb, 0.9, KD / 2 + cT / 2 + 0.01); grp.add(pl); }
        var postsK = [[-KW / 2 + 0.3, -KD / 2 + 0.3], [KW / 2 - 0.3, -KD / 2 + 0.3], [-KW / 2 + 0.3, KD / 2 - 0.3], [KW / 2 - 0.3, KD / 2 - 0.3]];
        postsK.forEach(function (p) { var po = box(0.25, 3.3, 0.25, mat(0x3a3a3e)); po.position.set(p[0], 1.65, p[1]); grp.add(po); });
        var roofW = box(KW + 1.2, 0.5, KD + 1.2, mat(0xf2ecd9, { roughness: 0.6, emissive: 0x3a2f10 })); roofW.position.y = 3.5; roofW.castShadow = true; grp.add(roofW);
        var glowR = box(KW + 1.25, 0.12, KD + 1.25, new T.MeshBasicMaterial({ color: 0xffe6a8 })); glowR.position.y = 3.22; grp.add(glowR);
        // bocinas en su poste
        var mast = box(0.12, 2.4, 0.12, mat(0x6b3f1f)); mast.position.set(KW / 4, 4.9, 0); grp.add(mast);
        [-0.55, 0.55].forEach(function (dz, i) { var spk = box(0.7, 1.0, 0.6, blackK); spk.position.set(KW / 4, 5.6 + i * 0.25, dz); spk.rotation.y = i ? 0.4 : -0.4; grp.add(spk); });
        // bancos altos negros alrededor (lado de enfrente y lados)
        for (var sb = 0; sb < 4; sb++) stoolMesh(grp, -KW / 2 + 0.9 + sb * (KW - 1.8) / 3, KD / 2 + cT / 2 + 0.9, 0.75, 1.35, 0x15171b);
        [-1, 1].forEach(function (sd) { for (var sc = 0; sc < 2; sc++) stoolMesh(grp, sd * (KW / 2 + cT / 2 + 0.9), -KD / 6 + sc * KD / 3, 0.75, 1.35, 0x15171b); });
        top = 4.6;
        break;
      }
      case 'booth': {
        // Como el plano: mesa gris al centro, bancas azules a izquierda y
        // derecha, y una luz neón de color arriba de cada booth.
        var tt = box(r.w * 0.44, 0.2 * u, r.d * 0.58, mat(0xb9b9b9, { roughness: 0.5 })); tt.position.y = 1.0 * u; grp.add(tt);
        var tl = box(0.3 * u, 1.0 * u, 0.3 * u, mat(0x1c1f24)); tl.position.y = 0.5 * u; grp.add(tl);
        var lampT = new T.Mesh(new T.SphereGeometry(0.22 * u, 12, 8), new T.MeshBasicMaterial({ color: 0x8eeaff }));
        lampT.position.set(0, 1.2 * u, -r.d * 0.24); grp.add(lampT);
        var blueM = mat(0x1e47a8, { roughness: 0.8 });
        [-1, 1].forEach(function (sd) {
          var seat = box(r.w * 0.17, 0.55 * u, r.d * 0.82, blueM); seat.position.set(sd * r.w * 0.36, 0.45 * u, 0); grp.add(seat);
          var back = box(r.w * 0.06, 1.0 * u, r.d * 0.82, blueM); back.position.set(sd * r.w * 0.43, 1.0 * u, 0); grp.add(back);
        });
        var num = parseInt(String(it.label).replace(/\D/g, ''), 10);
        var NEON = { 16: 0xa64dff, 15: 0xff9a2e, 14: 0xa64dff, 13: 0x3d7bff, 12: 0xff3030, 11: 0xa64dff };
        var nc = NEON[num] || 0xa64dff;
        var strip = new T.Mesh(new T.BoxGeometry(r.w * 0.42, 0.22, 0.4), new T.MeshBasicMaterial({ color: nc }));
        strip.position.set(0, 2.0, -r.d / 2 - 1.6); grp.add(strip); // neón montado en el muro
        var sl = new T.Mesh(new T.PlaneGeometry(r.w * 0.6, 3), new T.MeshBasicMaterial({ color: nc, transparent: true, opacity: 0.22, depthWrite: false }));
        sl.rotation.x = -Math.PI / 2; sl.position.set(0, 0.06, -r.d / 2 - 0.4); grp.add(sl);
        top = 2.4 * u;
        break;
      }
      case 'umbrella': {
        // Patio / área de fumar: mesa redonda oscura con sombrilla café y bancos.
        round = true;
        var rad = Math.min(r.w, r.d) / 2;
        var rt = cyl(rad * 0.62, rad * 0.62, 0.15 * u, mat(0x2a2a2d, { roughness: 0.4 }), 24); rt.position.y = 1.0 * u; grp.add(rt);
        var rl = cyl(0.08 * u, 0.08 * u, 1.0 * u, mat(0x111111), 8); rl.position.y = 0.5 * u; grp.add(rl);
        var pole2 = cyl(0.06 * u, 0.06 * u, 2.8 * u, mat(0x6b5a4c), 8); pole2.position.y = 1.4 * u; grp.add(pole2);
        var canopy = new T.Mesh(new T.SphereGeometry(rad * 0.95, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), new T.MeshStandardMaterial({ color: 0x6f5b4b, roughness: 0.85, side: T.DoubleSide }));
        canopy.position.y = 2.35 * u; canopy.castShadow = true; grp.add(canopy);
        grp.userData.spin = canopy;
        [-1, 1].forEach(function (sd) { var st2 = cyl(rad * 0.28, rad * 0.28, 0.6 * u, mat(0x6b5a4c), 14); st2.position.set(0, 0.3 * u, sd * rad * 1.15); grp.add(st2); });
        top = 3.2 * u;
        break;
      }
      case 'counter': {
        // Barra en "L" color cobre (tramo de arriba + tramo a la derecha), como el plano.
        var copper = mat(0xb87a4b, { roughness: 0.45, metalness: 0.2 }), copperDark = mat(0x8a5532, { roughness: 0.6 });
        var horD = r.d * 0.28, verW = r.w * (it.label === 'Barra 1' ? 0.27 : 0.11);
        var hb = box(r.w - verW, 1.5 * u, horD, copperDark); hb.position.set(-verW / 2, 0.75 * u, -r.d / 2 + horD / 2); grp.add(hb);
        var ht2 = box(r.w - verW + 0.2, 0.14 * u, horD + 0.3, copper); ht2.position.set(-verW / 2, 1.55 * u, -r.d / 2 + horD / 2); grp.add(ht2);
        var vb = box(verW, 1.5 * u, r.d, copperDark); vb.position.set(r.w / 2 - verW / 2, 0.75 * u, 0); grp.add(vb);
        var vt = box(verW + 0.3, 0.14 * u, r.d + 0.2, copper); vt.position.set(r.w / 2 - verW / 2, 1.55 * u, 0); grp.add(vt);
        top = 2.4 * u;
        break;
      }
      case 'hightop': {
        var woodH = mat(0x6d4a2f, { roughness: 0.6 });
        var htop = box(r.w * 0.38, 0.18 * u, r.d * 0.75, woodH); htop.position.y = 1.9 * u; grp.add(htop);
        [-1, 1].forEach(function (sz) { var lgH = box(0.18 * u, 1.9 * u, 0.18 * u, woodH); lgH.position.set(0, 0.95 * u, sz * r.d * 0.32); grp.add(lgH); });
        [-1, 1].forEach(function (sd) {
          [-0.2, 0.2].forEach(function (zz) {
            var ch2 = new T.Group();
            var seatH = box(0.9 * u, 0.12 * u, 0.9 * u, woodH); seatH.position.y = 1.3 * u; ch2.add(seatH);
            var backH = box(0.12 * u, 1.3 * u, 0.9 * u, woodH); backH.position.set(sd * 0.42 * u, 1.95 * u, 0); ch2.add(backH);
            [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(function (lp) { var lgC = box(0.08 * u, 1.3 * u, 0.08 * u, woodH); lgC.position.set(lp[0] * u, 0.65 * u, lp[1] * u); ch2.add(lgC); });
            ch2.position.set(sd * r.w * 0.36, 0, zz * r.d * 1.4); grp.add(ch2);
          });
        });
        top = 2.8 * u;
        break;
      }
      case 'stool': {
        round = true;
        stoolMesh(grp, 0, 0, u * 1.1, 1.3, 0x2b2b2e);
        var ringS = new T.Mesh(new T.TorusGeometry(0.42 * u * 1.1, 0.05 * u, 8, 24), mat(0x5a4636)); ringS.rotation.x = Math.PI / 2; ringS.position.y = 1.31 * u * 1.1 + 0.1; grp.add(ringS);
        top = 2.0 * u;
        break;
      }
      case 'ttable': {
        round = true;
        var trd = Math.min(r.w, r.d) / 2;
        var tt2 = cyl(trd * 0.75, trd * 0.75, 0.15 * u, mat(0xf0ece4), 24); tt2.position.y = 1.0 * u; grp.add(tt2);
        var tl2 = cyl(0.1 * u, 0.1 * u, 1.0 * u, mat(0x333333), 8); tl2.position.y = 0.5 * u; grp.add(tl2);
        for (var c3 = 0; c3 < 4; c3++) { var a3 = c3 * Math.PI / 2; chair(grp, Math.cos(a3) * trd * 1.05, Math.sin(a3) * trd * 1.05, u * 0.6, -a3 - Math.PI / 2, 0x546e7a); }
        top = 2.2 * u;
        break;
      }
      case 'sofa': {
        sofaMesh(grp, local, u * 0.8);
        top = 1.6 * u;
        break;
      }
      default: {
        var gb = box(r.w * 0.8, 1, r.d * 0.8, mat(0x607d8b)); gb.position.y = 0.5; grp.add(gb);
        top = 1.6;
      }
    }

    grp.traverse(function (o) { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.userData.itemKey = it.key; } });
    grp.position.set(r.cx, 0, r.cz);

    var holder = new T.Group();
    holder.add(grp);
    var ring = statusRing({ cx: r.cx, cz: r.cz, w: r.w, d: r.d }, round, it.color || 0x2f9e63);
    var disc = glowDisc({ cx: r.cx, cz: r.cz, w: r.w, d: r.d }, round, it.color || 0x2f9e63);
    ring.userData.itemKey = it.key; disc.userData.itemKey = it.key;
    holder.add(disc); holder.add(ring);
    if (ringY) { ring.position.y += ringY; disc.position.y += ringY; }

    // Caja invisible un poco más grande para atinarle fácil con el dedo.
    var hit = new T.Mesh(new T.BoxGeometry(r.w + 0.8, top - hitY0, r.d + 0.8), new T.MeshBasicMaterial({ visible: false }));
    hit.position.set(r.cx, hitY0 + (top - hitY0) / 2, r.cz); hit.userData.itemKey = it.key; holder.add(hit);

    S.scene.add(holder);

    var lab = document.createElement('div');
    lab.style.cssText = 'position:absolute; left:0; top:0; transform:translate(-50%,-100%); pointer-events:none; text-align:center; white-space:nowrap; will-change:transform;';
    S.labelsLayer.appendChild(lab);

    return { holder: holder, body: grp, ring: ring, disc: disc, hit: hit, top: top, center: new T.Vector3(r.cx, top + 0.4, labelSouth ? r.cz + r.d / 2 : r.cz), rect: [it.x1, it.y1, it.x2, it.y2].join(','), label: lab, lift: 0, pop: 0, status: null, labelHtml: '', appear: 9, group: it.group };
  }

  function colorOf(it) { return it.color || '#2F9E63'; }

  function syncItems(list) {
    var T = window.THREE, seen = Object.create(null);
    list.forEach(function (it) {
      seen[it.key] = true;
      var e = S.items[it.key];
      // La miniatura de la Terraza se rehace cuando cambia algún estado.
      var rectKey = [it.x1, it.y1, it.x2, it.y2].join(',') + (it.mini ? '|' + it.mini.spots.map(function (q) { return q.busy ? 1 : 0; }).join('') : '');
      if (e && e.rect !== rectKey) { destroyItem(it.key); e = null; }
      if (!e) { e = buildItemMesh(it); S.items[it.key] = e; }
      e.data = it;
      var col = new T.Color(colorOf(it));
      e.ring.material.color.copy(col); e.disc.material.color.copy(col);
      if (e.status !== null && e.status !== it.status) e.pop = 1; // rebote al cambiar de estado
      e.status = it.status;
      // Las zonas (Bar, Terraza, Zona VIP) llevan el nombre más grande.
      var html = it.big
        ? '<div style="display:inline-block; padding:4px 12px; border-radius:9px; background:' + colorOf(it) + '; color:#fff; font-weight:800; font-size:15px; letter-spacing:0.5px; box-shadow:0 5px 16px rgba(0,0,0,0.45); border:2px solid rgba(255,255,255,0.85);">' + esc(it.label) + '</div>' +
          (it.sub ? '<div style="margin-top:3px; font-size:11.5px; font-weight:700; color:#fff; text-shadow:0 1px 4px rgba(0,0,0,0.9);">' + esc(it.sub) + '</div>' : '')
        : '<div style="display:inline-block; padding:3px 9px; border-radius:7px; background:' + colorOf(it) + '; color:#fff; font-weight:700; font-size:11.5px; box-shadow:0 3px 10px rgba(0,0,0,0.35);">' + esc(it.label) + '</div>' +
          (it.sub ? '<div style="margin-top:2px; font-size:10.5px; font-weight:600; color:#fff; text-shadow:0 1px 3px rgba(0,0,0,0.8);">' + esc(it.sub) + '</div>' : '');
      if (html !== e.labelHtml) { e.label.innerHTML = html; e.labelHtml = html; }
    });
    Object.keys(S.items).forEach(function (k) { if (!seen[k]) destroyItem(k); });
  }
  // Arma (una sola vez) la miniatura del Bar dentro de su recuadro del croquis
  // del club, copiando el plano 3D del Bar y sus mesas. Las copias comparten
  // geometrías y materiales con el original, así que el color de estado de
  // cada mesa (verde/rojo) se actualiza solo.
  function ensureBarMini() {
    var T = window.THREE;
    if (!S.statics || !S.statics.bar) return;
    var zone = null, barItems = [];
    Object.keys(S.items).forEach(function (k) {
      var e = S.items[k];
      if (e.body && e.body.userData.barMini) zone = e;
      else if (e.group === 'bar' && !(e.data && e.data.kind === 'umbrella')) barItems.push(e); // el patio va afuera del Bar
    });
    if (!zone || zone.body.userData.barMini.built || !barItems.length) return;
    var info = zone.body.userData.barMini;
    var inner = new T.Group();
    // Sin el patio de arriba del plano (en el club real esas mesas están
    // afuera, junto a las canchas; se dibujan en buildBarTerrace).
    var stat = S.statics.bar.clone(true), zCut = g2w('bar', 0, 360)[1];
    stat.children.slice().forEach(function (c) { if (c.position.z < zCut) stat.remove(c); });
    inner.add(stat);
    barItems.forEach(function (e) {
      inner.add(e.body.clone(true));
      inner.add(e.disc.clone()); inner.add(e.ring.clone());
    });
    var drop = [];
    inner.traverse(function (o) {
      if (o.isLight) drop.push(o);
      o.visible = true;
      o.userData = Object.assign({}, o.userData, { miniShared: true, itemKey: zone.data ? zone.data.key : undefined });
      if (o.isMesh) o.castShadow = false;
    });
    drop.forEach(function (o) { if (o.parent) o.parent.remove(o); });
    var bo = GROUPS.bar.origin, bw = GROUPS.bar.srcW * GROUPS.bar.scale, bd = (1520 - 360) * GROUPS.bar.scale;
    inner.position.set(-bo[0], 0, -g2w('bar', 0, 940)[1]);
    var outer = new T.Group();
    // Se estira un poco a lo ancho (máx. 35%) para aprovechar el recuadro.
    var scZ = Math.min(info.w / bw, info.d / bd) * 0.98, scX = Math.min((info.w * 0.96) / bw, scZ * 1.35);
    outer.scale.set(scX, scZ, scZ);
    outer.position.y = 0.12;
    outer.add(inner);
    zone.body.add(outer);
    info.built = true;
  }
  function destroyItem(k) {
    var e = S.items[k]; if (!e) return;
    S.scene.remove(e.holder);
    e.holder.traverse(function (o) { if (o.geometry && !o.userData.miniShared) o.geometry.dispose(); });
    if (e.label && e.label.parentNode) e.label.parentNode.removeChild(e.label);
    delete S.items[k];
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------------------------------------------------------------------
  // Cámara
  // ---------------------------------------------------------------------
  function flyTo(view, instant, intro, noStagger) {
    S.userMoved = false;
    var T = window.THREE, pose = viewPose(VIEWS[view] || VIEWS.club, view);
    var toPos = pose.pos, toTarget = pose.target;
    if (instant) { S.camera.position.copy(toPos); S.controls.target.copy(toTarget); S.controls.update(); S.flight = null; return; }
    var fromTarget = intro ? toTarget.clone() : S.controls.target.clone();
    var toS = new T.Spherical().setFromVector3(toPos.clone().sub(toTarget));
    var fromS = intro
      // Entrada: desde muy alto y girada casi media vuelta, baja en espiral.
      ? new T.Spherical(toS.radius * 1.9, 0.3, toS.theta - Math.PI * 0.85)
      : new T.Spherical().setFromVector3(S.camera.position.clone().sub(fromTarget));
    var dTheta = toS.theta - fromS.theta;
    while (dTheta > Math.PI) dTheta -= Math.PI * 2;
    while (dTheta < -Math.PI) dTheta += Math.PI * 2;
    if (intro) dTheta = Math.PI * 0.85;
    S.flight = {
      t: 0, dur: intro ? 2.8 : 1.6, fromTarget: fromTarget, toTarget: toTarget, fromS: fromS, toS: toS, dTheta: dTheta,
      // Al cambiar de zona: sube en arco y se ladea un poco a mitad del vuelo.
      arc: intro ? 0 : 38, wobble: intro ? 0 : 0.45,
    };
    // Las mesas de la zona destino "brotan" escalonadas cuando la cámara llega.
    if (!noStagger) stagger(view, intro ? 0.9 : S.flight.dur * 0.55);
  }

  // Aparición escalonada: del centro de la zona hacia afuera.
  function stagger(groupName, startDelay) {
    var v = VIEWS[groupName] || VIEWS.club, list = [], maxD = 1;
    Object.keys(S.items).forEach(function (k) {
      var e = S.items[k];
      if (e.group !== groupName) return;
      var d = Math.hypot(e.center.x - v.target[0], e.center.z - v.target[2]);
      maxD = Math.max(maxD, d); list.push([e, d]);
    });
    list.forEach(function (p) { p[0].appear = -(startDelay + (p[1] / maxD) * 0.9); });
  }
  function easeOutBack(x) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }

  // ---------------------------------------------------------------------
  // Recorrido de cámara al entrar a la Terraza o al Bar: en lugar de "brincar"
  // a otro lugar del mapa, la cámara camina hasta la escalera y la sube (o
  // entra por la puerta del Bar) y con un fundido aparece el mapa detallado.
  // ---------------------------------------------------------------------
  function C3(px, py, y) { var w = g2w('club', px, py); return new window.THREE.Vector3(w[0], y, w[1]); }
  function tourFade() {
    if (!S.fadeEl) {
      S.fadeEl = document.createElement('div');
      S.fadeEl.style.cssText = 'position:absolute; inset:0; background:#0b0d12; opacity:0; pointer-events:none; z-index:6; transition:opacity .32s ease;';
      S.layer.appendChild(S.fadeEl);
    }
    return S.fadeEl;
  }
  function startTour(view) {
    var T = window.THREE, H = FLOOR2, keys;
    if (view === 'terraza') {
      keys = [
        { pos: C3(575, 590, 7), target: C3(500, 552, 1.2) },          // llega frente a la escalera
        { pos: C3(500, 545, 3.2), target: C3(462, 552, 1.6) },        // tramo corto hacia el descanso
        { pos: C3(462, 549, 3.4), target: C3(459, 640, H * 0.75) },   // en el descanso, mira hacia arriba
        { pos: C3(459, 640, H * 0.9), target: C3(459, 720, H + 1) },  // subiendo
        { pos: C3(462, 694, H + 2.0), target: C3(482, 790, H + 0.4) } // arriba: vista de la Terraza
      ];
    } else {
      keys = [
        { pos: C3(520, 520, 6), target: C3(450, 545, 1.6) },          // da la vuelta a la esquina del Bar
        { pos: C3(436, 512, 2.3), target: C3(436, 545, 1.5) },        // frente a la puerta (lado de las mesas de afuera)
        { pos: C3(436, 552, 2.0), target: C3(330, 600, 1.4) }         // entra al Bar
      ];
    }
    var pts = [S.camera.position.clone()].concat(keys.map(function (k) { return k.pos; }));
    var tgs = [S.controls.target.clone()].concat(keys.map(function (k) { return k.target; }));
    S.flight = null; S.dogCam = null; S.controls.enabled = false;
    S.tour = { view: view, t0: null, dur: view === 'terraza' ? 5.0 : 3.4, pos: new T.CatmullRomCurve3(pts), tgt: new T.CatmullRomCurve3(tgs), phase: 'move' };
  }
  function returnTour(fromView) {
    // Regreso al croquis: desde la Terraza la cámara BAJA por la escalera; desde
    // el Bar SALE por la puerta. Al llegar al piso se aleja poco a poco hasta
    // quedar otra vez en la vista aérea del club.
    var T = window.THREE, H = FLOOR2, hl = H * 0.25;
    var walkP, walkT;
    if (fromView === 'terraza') {
      walkP = [C3(462, 704, H + 1.7), C3(459, 640, H * 0.62 + 1.7), C3(459, 568, hl + 1.7), C3(484, 552, hl * 0.5 + 1.7), C3(518, 552, 1.7)];
      walkT = [C3(459, 620, H * 0.45), C3(459, 570, hl + 0.6), C3(500, 552, 0.6), C3(540, 552, 0.9), C3(570, 565, 1.0)];
    } else {
      walkP = [C3(436, 590, 1.7), C3(436, 552, 1.7), C3(436, 512, 1.7), C3(452, 490, 2.0)];
      walkT = [C3(436, 512, 1.4), C3(436, 480, 1.3), C3(440, 460, 1.1), C3(520, 470, 1.0)];
    }
    var aerial = viewPose(VIEWS.club, 'club');
    var g = walkP[walkP.length - 1], gt = walkT[walkT.length - 1];
    var mid = g.clone().lerp(aerial.pos, 0.45); mid.y = Math.max(mid.y, g.y + (aerial.pos.y - g.y) * 0.6);
    var f = tourFade(); f.style.opacity = '1'; S.labelsLayer.style.opacity = '0';
    S.flight = null; S.dogCam = null; S.controls.enabled = false;
    setTimeout(function () {
      S.camera.position.copy(walkP[0]); S.controls.target.copy(walkT[0]); S.camera.lookAt(S.controls.target);
      S.tour = {
        view: 'club', ret: true, t0: null, leg: 0, phase: 'move',
        legs: [
          { dur: fromView === 'terraza' ? 4.2 : 2.8, pos: new T.CatmullRomCurve3(walkP), tgt: new T.CatmullRomCurve3(walkT), ease: 'inout' },
          { dur: 3.2, pos: new T.CatmullRomCurve3([g, mid, aerial.pos.clone()]), tgt: new T.CatmullRomCurve3([gt, gt.clone().lerp(aerial.target, 0.5), aerial.target.clone()]), ease: 'out' }
        ]
      };
      f.style.opacity = '0';
    }, 330);
  }
  function easeF(k, kind) { return kind === 'out' ? 1 - Math.pow(1 - k, 3) : (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); }
  function stepTour(now) {
    var R = S.tour; if (!R) return;
    if (R.t0 == null) R.t0 = now;
    if (R.legs) {
      var L = R.legs[R.leg], k2 = Math.min(1, (now - R.t0) / 1000 / L.dur), e2 = easeF(k2, L.ease);
      S.camera.position.copy(L.pos.getPoint(e2)); S.controls.target.copy(L.tgt.getPoint(e2)); S.camera.lookAt(S.controls.target);
      if (k2 >= 1) {
        if (R.leg < R.legs.length - 1) { R.leg++; R.t0 = now; if (R.leg === R.legs.length - 1) S.labelsLayer.style.opacity = '1'; }
        else { S.tour = null; S.controls.enabled = true; S.labelsLayer.style.opacity = '1'; S.controls.update(); }
      }
      return;
    }
    var k = Math.min(1, (now - R.t0) / 1000 / R.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    S.camera.position.copy(R.pos.getPoint(e)); S.controls.target.copy(R.tgt.getPoint(e)); S.camera.lookAt(S.controls.target);
    if (k >= 1 && R.phase === 'move') {
      R.phase = 'fade';
      var f = tourFade(); f.style.opacity = '1'; S.labelsLayer.style.opacity = '0';
      setTimeout(function () {
        var v = R.view;
        S.tour = null; S.controls.enabled = true;
        S.view = v; flyTo(v, true); stagger(v, 0.15);
        f.style.opacity = '0'; S.labelsLayer.style.opacity = '1';
      }, 340);
    }
  }

  function recenter() { if (S.ready && S.view) flyTo(S.view, false, false, true); }


  // ---------------------------------------------------------------------
  // Perrito del club (schnauzer gris con chaleco naranja reflejante) que
  // pasea por todo el deportivo. Se puede agarrar la pelota, aventarla y él
  // corre por ella, la trae de regreso y espera a que se la vuelvan a tirar.
  // ---------------------------------------------------------------------
  var DOG = null;
  var CLUB_MIN_X = -63, CLUB_MAX_X = 63, CLUB_MIN_Z = -45, CLUB_MAX_Z = 45;
  // Textura "sal y pimienta" del pelo de schnauzer (canvas, sin archivos)
  function furTex(base, spread) {
    return canvasTex(128, 128, function (g, w, h) {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 3000; i++) {
        var a = (0.06 + Math.random() * spread * 0.012).toFixed(2);
        g.fillStyle = Math.random() < 0.5 ? 'rgba(25,27,30,' + a + ')' : 'rgba(240,241,243,' + a + ')';
        var sz = 1 + Math.random() * 1.5; g.fillRect(Math.random() * w, Math.random() * h, sz, sz);
      }
    });
  }
  function buildDog(scene) {
    var T = window.THREE;
    var furD = new T.MeshStandardMaterial({ map: furTex('#5c6066', 9), roughness: 1 });     // lomo (más oscuro)
    var furM = new T.MeshStandardMaterial({ map: furTex('#868a90', 9), roughness: 1 });     // costados / cabeza
    var furL = new T.MeshStandardMaterial({ map: furTex('#c9cbce', 6), roughness: 1 });     // barba, cejas y patas
    var vestM = mat(0xff4d00, { roughness: 0.65, emissive: 0x3a0c00 });
    var refl = mat(0xe8eef2, { roughness: 0.25, metalness: 0.7, emissive: 0x404040 });
    var blackM = mat(0x0c0c0e, { roughness: 0.35 }), eyeM = mat(0x050505, { roughness: 0.1, metalness: 0.3 });
    var cap = function (r, len, m) { return new T.Mesh(new T.CapsuleGeometry(r, len, 6, 12), m); };
    var sph = function (r, m) { return new T.Mesh(new T.SphereGeometry(r, 16, 12), m); };
    var g = new T.Group(), body = new T.Group(); g.add(body);
    // Tronco: cápsula horizontal, pecho más ancho, lomo oscuro
    var trunk = cap(0.27, 0.62, furM); trunk.rotation.z = Math.PI / 2; trunk.position.y = 0.74; body.add(trunk);
    var back = cap(0.2, 0.55, furD); back.rotation.z = Math.PI / 2; back.position.set(-0.02, 0.86, 0); back.scale.set(1, 1, 1.15); body.add(back);
    var chest = sph(0.27, furL); chest.position.set(0.36, 0.7, 0); chest.scale.set(1, 1.05, 0.95); body.add(chest);
    var rump = sph(0.25, furM); rump.position.set(-0.4, 0.76, 0); body.add(rump);
    // Chaleco naranja con franjas reflejantes (envuelve el tronco)
    var vest = new T.Mesh(new T.CylinderGeometry(0.305, 0.3, 0.62, 20, 1, true), vestM); vest.material.side = T.DoubleSide;
    vest.rotation.z = Math.PI / 2; vest.position.set(0.02, 0.76, 0); vest.scale.set(1, 1, 1.02); body.add(vest);
    [-0.14, 0.17].forEach(function (x) { var st = new T.Mesh(new T.CylinderGeometry(0.312, 0.312, 0.06, 20, 1, true), refl); st.rotation.z = Math.PI / 2; st.position.set(x, 0.76, 0); body.add(st); });
    // Cuello y collar
    var neck = new T.Group(); neck.position.set(0.42, 0.88, 0); body.add(neck);
    var nk = cap(0.15, 0.16, furM); nk.rotation.z = -0.4; nk.position.set(0.05, 0.08, 0); neck.add(nk);
    var collar = new T.Mesh(new T.TorusGeometry(0.15, 0.022, 6, 16), blackM); collar.rotation.y = Math.PI / 2; collar.rotation.z = 0.4; collar.position.set(0.02, 0.02, 0); neck.add(collar);
    // Cabeza de schnauzer: cráneo plano, hocico largo, cejas y barba
    var head = new T.Group(); head.position.set(0.13, 0.22, 0); neck.add(head);
    var skull = sph(0.17, furM); skull.scale.set(1.15, 0.95, 0.9); head.add(skull);
    var muzzle = cap(0.1, 0.2, furM); muzzle.rotation.z = Math.PI / 2; muzzle.position.set(0.24, -0.04, 0); head.add(muzzle);
    var beard = new T.Mesh(new T.ConeGeometry(0.13, 0.26, 10), furL); beard.position.set(0.24, -0.16, 0); beard.rotation.z = Math.PI; beard.scale.set(1.5, 1, 1.05); head.add(beard);
    var moust = sph(0.1, furL); moust.scale.set(1.3, 0.8, 1.3); moust.position.set(0.3, -0.08, 0); head.add(moust);
    var nose = sph(0.045, blackM); nose.scale.set(0.8, 0.8, 1.1); nose.position.set(0.42, -0.02, 0); head.add(nose);
    [-0.075, 0.075].forEach(function (z) {
      var eye = sph(0.025, eyeM); eye.position.set(0.13, 0.04, z * 1.05); head.add(eye);
      var brow = new T.Mesh(new T.ConeGeometry(0.05, 0.13, 6), furL); brow.rotation.z = -Math.PI / 2 + 0.3; brow.position.set(0.15, 0.085, z); head.add(brow);
      var ear = new T.Mesh(new T.ConeGeometry(0.08, 0.17, 3), furD); ear.scale.set(1, 1, 0.3); ear.rotation.set(z > 0 ? 0.35 : -0.35, 0, -2.5); ear.position.set(0.07, 0.13, z * 1.45); head.add(ear); // orejas dobladas hacia adelante
    });
    // Patas con dos segmentos (muslo + caña) y "flecos" claros
    var legs = [], knees = [];
    [[0.32, 0.13, true], [0.32, -0.13, true], [-0.36, 0.13, false], [-0.36, -0.13, false]].forEach(function (p) {
      var hip = new T.Group(); hip.position.set(p[0], 0.68, p[1]);
      var up = cap(p[2] ? 0.075 : 0.1, 0.22, p[2] ? furL : furM); up.position.y = -0.16; hip.add(up);
      var knee = new T.Group(); knee.position.y = -0.32; hip.add(knee);
      var lo = cap(0.065, 0.2, furL); lo.position.y = -0.14; knee.add(lo);
      var paw = sph(0.075, furL); paw.scale.set(1.4, 0.6, 1.1); paw.position.set(0.03, -0.31, 0); knee.add(paw);
      body.add(hip); legs.push(hip); knees.push({ g: knee, front: p[2] });
    });
    // Cola corta y parada
    var tail = new T.Group(); tail.position.set(-0.6, 0.9, 0); body.add(tail);
    var tl = cap(0.05, 0.16, furD); tl.position.y = 0.11; tail.add(tl); tail.rotation.z = 0.35;
    g.userData.knees = knees; g.userData.neck = neck;
    g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    g.scale.setScalar(1.3);
    var start = g2w('club', 560, 820);
    g.position.set(start[0], 0, start[1]);
    scene.add(g);
    // Pelotas de tenis (3) para aventárselas
    var balls = [[575, 830], [565, 880], [590, 660]].map(function (pp) {
      var bm = new T.Mesh(new T.SphereGeometry(0.22, 16, 12), new T.MeshStandardMaterial({ color: 0xd9f23a, roughness: 0.7, emissive: 0x2a3300 }));
      bm.castShadow = true;
      var bs = g2w('club', pp[0], pp[1]); bm.position.set(bs[0], 0.22, bs[1]);
      scene.add(bm);
      var gb = new T.Mesh(new T.SphereGeometry(1.4, 8, 6), new T.MeshBasicMaterial({ visible: false })); bm.add(gb);
      var hl = new T.Mesh(new T.RingGeometry(0.4, 0.58, 24), new T.MeshBasicMaterial({ color: 0xd9f23a, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false }));
      hl.rotation.x = -Math.PI / 2; scene.add(hl);
      return { mesh: bm, grab: gb, halo: hl, vel: new T.Vector3() };
    });
    DOG = {
      g: g, body: body, head: head, legs: legs, tail: tail, balls: balls, ball: balls[0].mesh, grab: balls[0].grab, halo: balls[0].halo,
      vel: new T.Vector3(), ballVel: balls[0].vel, state: 'wander', target: null, wait: 0,
      phase: 0, speed: 0, heading: 0, carrying: false, home: null, dragging: false, hist: [], barked: 0
    };
  }
  // Canchas (px del croquis 1300x944): el perrito no se mete y la pelota
  // rebota en sus mallas/vidrios.
  var COURTS_PX = [[590, 11, 834, 172], [590, 193, 834, 354], [590, 477, 834, 638], [590, 695, 834, 856],
                   [943, 11, 1187, 172], [943, 193, 1187, 354], [943, 477, 1187, 638], [943, 695, 1187, 856],
                   [41, 505, 447, 672],      // Bar (con su terraza de mesas de afuera)
                   [424, 698, 540, 860],     // contenedores debajo de la Terraza (azul y Oficinas)
                   [1245, 30, 1290, 230], [1250, 300, 1290, 520], [1250, 730, 1290, 925]];  // contenedores azules del lado derecho
  // La cancha de Dodge Ball sí es zona libre para el perrito.
  var COURTS_W = null;
  function courtsW() {
    if (!COURTS_W) COURTS_W = COURTS_PX.map(function (c) { var a = g2w('club', c[0], c[1]), b = g2w('club', c[2], c[3]); return [a[0], a[1], b[0], b[1]]; });
    return COURTS_W;
  }
  function inCourt(x, z, m) {
    var cs = courtsW();
    for (var i = 0; i < cs.length; i++) { var c = cs[i]; if (x > c[0] - m && x < c[2] + m && z > c[1] - m && z < c[3] + m) return c; }
    return null;
  }
  // Busca un punto despejado (sin mesas, canchas, zonas ni edificios) cerca
  // del punto dado, para que la pelota quede donde se pueda agarrar con el
  // mouse sin seleccionar otra cosa.
  function clearSpot(x, z) {
    var T = window.THREE;
    var boxes = Object.keys(S.items).map(function (k) { return S.items[k]; })
      .filter(function (e) { return e.data && e.data.group === 'club' && e.hit; })
      .map(function (e) { return new T.Box3().setFromObject(e.hit); });
    var bad = function (px, pz) {
      if (px < CLUB_MIN_X + 1 || px > CLUB_MAX_X - 1 || pz < CLUB_MIN_Z + 1 || pz > CLUB_MAX_Z - 1) return true;
      if (inCourt(px, pz, 1.4)) return true;
      for (var i = 0; i < boxes.length; i++) { var b = boxes[i]; if (px > b.min.x - 1.6 && px < b.max.x + 1.6 && pz > b.min.z - 1.6 && pz < b.max.z + 1.6) return true; }
      return false;
    };
    if (!bad(x, z)) return { x: x, z: z };
    for (var rr = 1.5; rr < 60; rr += 1.5) {
      for (var a = 0; a < Math.PI * 2; a += Math.PI / 10) {
        var cx = x + Math.cos(a) * rr, cz = z + Math.sin(a) * rr;
        if (!bad(cx, cz)) return { x: cx, z: cz };
      }
    }
    return { x: x, z: z };
  }

  // Ruta de la escalera a la Terraza (px del croquis y altura): andador →
  // tramo corto → descanso pegado al Bar → tramo largo → piso de la Terraza.
  function stairPath(up) {
    var hl = FLOOR2 * 0.25, P = function (px, py, y) { var w = g2w('club', px, py); return { x: w[0], z: w[1], y: y }; };
    var pts = [P(505, 552, 0), P(470, 552, hl), P(459, 552, hl), P(459, 565, hl), P(459, 688, FLOOR2), P(462, 704, FLOOR2)];
    return up ? pts : pts.reverse();
  }
  function deckPoint() {
    var w = g2w('club', 432 + Math.random() * 96, 705 + Math.random() * 145);
    return { x: w[0], z: w[1], y: FLOOR2 };
  }
  function dogPickTarget() {
    // Paseo por todo el deportivo: andadores, pasto, Dodge Ball, patio y la Terraza
    var D = DOG;
    if (D && D.level === 'up') {
      if (Math.random() < 0.55) { var dp = deckPoint(); return new window.THREE.Vector3(dp.x, FLOOR2, dp.z); }
      D.path = stairPath(false); D.prevWp = null; D.pathLevel = 'ground';
    } else if (D && Math.random() < 0.22) {
      D.path = stairPath(true).concat([deckPoint()]); D.prevWp = null; D.pathLevel = 'up';
      return null;
    }
    var pts = [[565, 820], [565, 420], [565, 120], [565, 640], [880, 440], [880, 900], [880, 180], [1225, 450], [1225, 100], [1225, 860], [760, 450], [1050, 460], [620, 930], [1000, 930],
               [250, 350], [120, 300], [400, 400], [300, 470], [200, 220], [480, 600], [250, 850], [350, 920], [100, 700]];
    var p = pts[Math.floor(Math.random() * pts.length)], w = g2w('club', p[0] + (Math.random() - 0.5) * 24, p[1] + (Math.random() - 0.5) * 30);
    return new window.THREE.Vector3(w[0], 0, w[1]);
  }
  function dogBark() {
    if (!soundOn()) return;
    var ctx = audioCtx(); if (!ctx || ctx.state !== 'running') return;
    [0, 0.18].forEach(function (d) {
      var t0 = ctx.currentTime + d, o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(520, t0); o.frequency.exponentialRampToValueAtTime(260, t0 + 0.12);
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.08, t0 + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      o.connect(gn); gn.connect(ctx.destination); o.start(t0); o.stop(t0 + 0.16);
    });
  }
  function groundPoint(clientX, clientY, y) {
    var T = window.THREE, rect = S.renderer.domElement.getBoundingClientRect();
    var ndc = new T.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    var ray = new T.Raycaster(); ray.setFromCamera(ndc, S.camera);
    var p = new T.Vector3();
    return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -y), p) ? p : null;
  }
  function bindBallPointer(el) {
    var T = window.THREE;
    el.addEventListener('pointerdown', function (e) {
      if (!DOG || S.view !== 'club') return;
      var rect = el.getBoundingClientRect();
      var ndc = new T.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      var ray = new T.Raycaster(); ray.setFromCamera(ndc, S.camera);
      var hitB = null, bestD = 1e9;
      DOG.balls.forEach(function (b) { var hs = ray.intersectObject(b.grab, false); if (hs.length && hs[0].distance < bestD) { bestD = hs[0].distance; hitB = b; } });
      if (!hitB) return;
      e.stopImmediatePropagation(); e.preventDefault();
      // Si traía otra pelota en el hocico, la suelta ahí y agarra la nueva
      if (DOG.carrying && DOG.ball !== hitB.mesh) { DOG.ball.position.y = 0.22; DOG.ballVel.set(0, 0, 0); }
      DOG.ball = hitB.mesh; DOG.grab = hitB.grab; DOG.halo = hitB.halo; DOG.ballVel = hitB.vel;
      DOG.dragging = true; DOG.carrying = false; DOG.hist = [];
      S.controls.enabled = false; el.style.cursor = 'grabbing';
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      DOG.downAt = performance.now(); DOG.downXY = [e.clientX, e.clientY];
      if (DOG.state === 'return' || DOG.state === 'wait') DOG.state = 'watch';
    }, true);
    el.addEventListener('pointermove', function (e) {
      if (!DOG || !DOG.dragging) return;
      e.stopImmediatePropagation();
      var p = groundPoint(e.clientX, e.clientY, 2.2); if (!p) return;
      p.x = Math.max(CLUB_MIN_X, Math.min(CLUB_MAX_X, p.x)); p.z = Math.max(CLUB_MIN_Z, Math.min(CLUB_MAX_Z, p.z));
      DOG.ball.position.copy(p);
      DOG.hist.push({ t: performance.now(), p: p.clone() }); if (DOG.hist.length > 8) DOG.hist.shift();
    }, true);
    var release = function (e) {
      if (!DOG || !DOG.dragging) return;
      e.stopImmediatePropagation();
      DOG.dragging = false; S.controls.enabled = true; el.style.cursor = 'grab';
      var v = new T.Vector3(), h = DOG.hist, now = performance.now();
      var recent = h.filter(function (q) { return now - q.t < 140; });
      if (recent.length >= 2) {
        var a = recent[0], b = recent[recent.length - 1], dtm = Math.max(0.016, (b.t - a.t) / 1000);
        v.subVectors(b.p, a.p).divideScalar(dtm).multiplyScalar(1.4);
      }
      var tap = Math.hypot(e.clientX - DOG.downXY[0], e.clientY - DOG.downXY[1]) < 8;
      if (tap || v.length() < 4) {
        // Un toque a la pelota: la avienta lejos hacia donde mira la cámara
        var fw = new T.Vector3(); S.camera.getWorldDirection(fw); fw.y = 0; fw.normalize();
        var side = new T.Vector3(-fw.z, 0, fw.x).multiplyScalar((Math.random() - 0.5) * 14);
        v.copy(fw).multiplyScalar(26 + Math.random() * 10).add(side);
      }
      var sp = Math.min(70, Math.hypot(v.x, v.z));
      var hz = new T.Vector2(v.x, v.z); if (hz.length() > 0) hz.setLength(sp);
      DOG.ballVel.set(hz.x, 9 + sp * 0.18, hz.y);
      DOG.home = DOG.g.position.clone(); DOG.home.y = 0;
      DOG.home.lerp(new T.Vector3(DOG.ball.position.x, 0, DOG.ball.position.z), 0.6);
      var cs = clearSpot(DOG.home.x, DOG.home.z); DOG.home.x = cs.x; DOG.home.z = cs.z;   // entrega en un lugar despejado
      DOG.state = 'chase'; DOG.carrying = false;
      dogBark();
    };
    el.addEventListener('pointerup', release, true);
    el.addEventListener('pointercancel', release, true);
  }
  function updateDog(dt, t) {
    if (!DOG) return;
    var T = window.THREE, D = DOG, pos = D.g.position, ball = D.ball, bv = D.ballVel;
    // Física de las pelotas (la que trae en el hocico o se está arrastrando no)
    D.balls.forEach(function (bb) {
      if (bb.mesh === D.ball && (D.dragging || D.carrying)) return;
      var ball = bb.mesh, bv = bb.vel;
      bv.y -= 28 * dt;
      var nx = ball.position.x + bv.x * dt, nz = ball.position.z + bv.z * dt, low = ball.position.y < 3.2;
      if (low && inCourt(nx, ball.position.z, 0.25) && !inCourt(ball.position.x, ball.position.z, 0.25)) { bv.x = -bv.x * 0.5; nx = ball.position.x; }
      if (low && inCourt(nx, nz, 0.25) && !inCourt(nx, ball.position.z, 0.25)) { bv.z = -bv.z * 0.5; nz = ball.position.z; }
      ball.position.x = nx; ball.position.z = nz; ball.position.y += bv.y * dt;
      // Si de todos modos cayó dentro de una cancha, la saca a la orilla
      var bc = !D.dragging && ball.position.y < 0.5 && inCourt(ball.position.x, ball.position.z, 0.25);
      if (bc) { var bo2 = [[bc[0] - 0.4, ball.position.z], [bc[2] + 0.4, ball.position.z], [ball.position.x, bc[1] - 0.4], [ball.position.x, bc[3] + 0.4]];
        bo2.sort(function (a, b) { return Math.hypot(a[0] - ball.position.x, a[1] - ball.position.z) - Math.hypot(b[0] - ball.position.x, b[1] - ball.position.z); });
        ball.position.x = bo2[0][0]; ball.position.z = bo2[0][1]; }
      if (ball.position.y < 0.22) {
        ball.position.y = 0.22;
        if (Math.abs(bv.y) > 2) { bv.y = -bv.y * 0.55; bv.x *= 0.82; bv.z *= 0.82; } else { bv.y = 0; }
        var fr = Math.max(0, 1 - 2.2 * dt); bv.x *= fr; bv.z *= fr;
      }
      if (ball.position.x < CLUB_MIN_X || ball.position.x > CLUB_MAX_X) { bv.x = -bv.x * 0.6; ball.position.x = Math.max(CLUB_MIN_X, Math.min(CLUB_MAX_X, ball.position.x)); }
      if (ball.position.z < CLUB_MIN_Z || ball.position.z > CLUB_MAX_Z) { bv.z = -bv.z * 0.6; ball.position.z = Math.max(CLUB_MIN_Z, Math.min(CLUB_MAX_Z, ball.position.z)); }
      ball.rotation.x += bv.z * dt * 2; ball.rotation.z -= bv.x * dt * 2;
    });
    var bspeed = Math.hypot(bv.x, bv.z);
    // Comportamiento
    var goal = null, speed = 0;
    // Si anda en la Terraza y le avientan la pelota, primero baja por la escalera
    if ((D.state === 'chase' || D.state === 'return') && D.level === 'up' && !(D.path && D.path.length)) {
      D.path = stairPath(false); D.prevWp = null; D.pathLevel = 'ground';
    }
    if (D.path && D.path.length && !(D.state === 'wander' && D.wait > 0)) {
      var wp = D.path[0];
      goal = new T.Vector3(wp.x, 0, wp.z); speed = D.state === 'wander' ? 3.0 : 6.5;
      if (Math.hypot(wp.x - pos.x, wp.z - pos.z) < 0.35) {
        D.prevWp = D.path.shift();
        if (!D.path.length) { D.level = D.pathLevel; D.prevWp = null; if (D.state === 'wander') { D.target = null; D.wait = 1.5 + Math.random() * 3; } }
      }
    } else if (D.state === 'wander') {
      if (!D.target) D.target = dogPickTarget();
      if (D.wait > 0) { D.wait -= dt; } else if (D.target) { goal = D.target; speed = 3.6; }
      if (D.target && Math.hypot(D.target.x - pos.x, D.target.z - pos.z) < 0.8) { D.target = null; D.wait = 1.5 + Math.random() * 3; }
    } else if (D.state === 'chase' || D.state === 'watch') {
      if (D.state === 'watch' && !D.dragging) D.state = 'chase';
      goal = new T.Vector3(ball.position.x, 0, ball.position.z);
      speed = D.state === 'watch' ? 0 : 12;
      if (D.state === 'chase' && pos.distanceTo(goal) < 1.0 && ball.position.y < 0.9 && bspeed < 14) {
        D.carrying = true; D.state = 'return'; bv.set(0, 0, 0);
      }
    } else if (D.state === 'return') {
      goal = D.home || pos; speed = 7.5;
      if (Math.hypot(goal.x - pos.x, goal.z - pos.z) < 0.9) {
        D.carrying = false; D.state = 'wait'; D.wait = 6;
        // La suelta en el punto despejado y él se hace a un lado para no taparla
        ball.position.set(goal.x, 0.22, goal.z); bv.set(0, 0, 0);
        var away = new T.Vector3(pos.x - goal.x, 0, pos.z - goal.z); if (away.lengthSq() < 0.01) away.set(1, 0, 0);
        away.normalize(); pos.x = goal.x + away.x * 1.6; pos.z = goal.z + away.z * 1.6;
        D.heading = Math.atan2(-(goal.z - pos.z), goal.x - pos.x);
        dogBark();
      }
    } else if (D.state === 'wait') {
      D.wait -= dt;
      if (D.wait <= 0) { D.state = 'wander'; D.target = null; D.wait = 0; }
    }
    var moving = false;
    if (goal && speed > 0) {
      var dx = goal.x - pos.x, dz = goal.z - pos.z, dist = Math.hypot(dx, dz);
      if (dist > 0.05) {
        var want = Math.atan2(-dz, dx), da = want - D.heading;
        while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
        D.heading += da * Math.min(1, dt * 7);
        var stepLen = Math.min(dist, speed * dt * (Math.abs(da) > 1.4 ? 0.3 : 1));
        pos.x += Math.cos(D.heading) * stepLen; pos.z -= Math.sin(D.heading) * stepLen;
        moving = true;
      }
    } else if (goal) {
      var w2 = Math.atan2(-(goal.z - pos.z), goal.x - pos.x), d2 = w2 - D.heading;
      while (d2 > Math.PI) d2 -= Math.PI * 2; while (d2 < -Math.PI) d2 += Math.PI * 2;
      D.heading += d2 * Math.min(1, dt * 5);
    }
    pos.x = Math.max(CLUB_MIN_X, Math.min(CLUB_MAX_X, pos.x)); pos.z = Math.max(CLUB_MIN_Z, Math.min(CLUB_MAX_Z, pos.z));
    // No se mete a las canchas: si quedó dentro, lo saca por la orilla más cercana
    var onPath = D.path && D.path.length, cc = (D.level !== 'up' && D.g.position.y < 0.1 && !(onPath && D.prevWp)) ? inCourt(pos.x, pos.z, 0.9) : null;
    if (D.level === 'up' && !onPath) {
      var da1 = g2w('club', 426, 696), da2 = g2w('club', 534, 854);
      pos.x = Math.max(da1[0], Math.min(da2[0], pos.x)); pos.z = Math.max(da1[1], Math.min(da2[1], pos.z));
    }
    // Altura: sube y baja siguiendo la escalera; arriba camina sobre la Terraza
    var gy = D.level === 'up' ? FLOOR2 : 0;
    if (onPath) {
      var w1 = D.path[0], w0 = D.prevWp || { x: pos.x, z: pos.z, y: D.g.position.y };
      var segL = Math.hypot(w1.x - w0.x, w1.z - w0.z), rem = Math.hypot(w1.x - pos.x, w1.z - pos.z);
      var fr2 = segL > 0.01 ? Math.max(0, Math.min(1, 1 - rem / segL)) : 1;
      gy = w0.y + (w1.y - w0.y) * fr2;
    }
    pos.y = gy;
    if (cc) {
      var m2 = 0.9, opts = [[cc[0] - m2 - pos.x, 0], [cc[2] + m2 - pos.x, 0], [0, cc[1] - m2 - pos.z], [0, cc[3] + m2 - pos.z]];
      opts.sort(function (a, b) { return Math.abs(a[0]) + Math.abs(a[1]) - Math.abs(b[0]) - Math.abs(b[1]); });
      pos.x += opts[0][0]; pos.z += opts[0][1];
      if (D.state === 'wander' && Math.random() < 0.02) D.target = dogPickTarget();
    }
    D.g.rotation.y = D.heading;
    // Animación: patas, rebote, cola y cabeza
    var run = moving ? speed : 0;
    D.phase += dt * (run > 8 ? 16 : 9) * (moving ? 1 : 0);
    var amp = moving ? (run > 8 ? 0.9 : 0.55) : 0;
    // Trote (diagonales) o galope al correr; rodillas que se doblan al levantar
    var gallop = run > 8, ph = D.phase;
    var swing = [Math.sin(ph), Math.sin(ph + Math.PI), Math.sin(ph + (gallop ? 0.6 : Math.PI)), Math.sin(ph + (gallop ? 0.6 + Math.PI : 0))];
    var sitting = D.state === 'wait' && !moving;
    D.sit = (D.sit || 0) + ((sitting ? 1 : 0) - (D.sit || 0)) * Math.min(1, dt * 4);
    var kn = D.g.userData.knees;
    for (var li = 0; li < 4; li++) {
      var sw = swing[li] * amp, front = li < 2;
      var sitRot = front ? 0 : D.sit * 1.3;
      D.legs[li].rotation.z = sw * (front ? 1 : 0.9) + sitRot;
      var lift = Math.max(0, front ? -swing[li] : swing[li]) * amp;
      kn[li].g.rotation.z = (front ? lift * 0.9 : -lift * 1.1) - (front ? 0 : D.sit * 2.2);
    }
    D.body.rotation.z = D.sit * 0.42 + (gallop && moving ? Math.sin(ph) * 0.06 : 0);
    D.body.position.y = moving ? Math.abs(Math.sin(ph)) * (gallop ? 0.16 : 0.05) : -D.sit * 0.12;
    D.body.position.x = -D.sit * 0.1;
    var happy = D.state === 'wait' || D.state === 'watch' || D.state === 'chase' || D.carrying;
    D.tail.rotation.x = Math.sin(t * (happy ? 22 : 6)) * (happy ? 0.6 : 0.25);
    var sniff = D.state === 'wander' && D.wait > 0;
    var nkG = D.g.userData.neck;
    nkG.rotation.z = sniff ? -0.7 + Math.sin(t * 6) * 0.06 : (D.state === 'watch' ? 0.25 : (moving ? Math.sin(D.phase * 2) * 0.05 : Math.sin(t * 0.8) * 0.04));
    D.head.rotation.y = sniff ? Math.sin(t * 2.5) * 0.35 : 0;
    D.head.rotation.z = D.state === 'wait' ? Math.sin(t * 1.7) * 0.12 : 0;
    D.g.updateMatrixWorld();
    if (D.carrying) {
      var m = new T.Vector3(0.36, -0.13, 0); D.head.localToWorld(m); ball.position.copy(m);
    }
    // Aro de "agárrame" bajo la pelota cuando está quieta en el piso
    // Cámara que vuela con el perrito (botón "Ver perrito")
    if (S.dogCam) {
      S.dogCam.t += dt;
      var tgt = new T.Vector3(pos.x, 1, pos.z), dir = S.camera.position.clone().sub(S.controls.target);
      dir.y = 0; if (dir.lengthSq() < 0.01) dir.set(0, 0, 1); dir.normalize().multiplyScalar(16); dir.y = 11;
      var k2 = Math.min(1, dt * 3);
      S.controls.target.lerp(tgt, k2); S.camera.position.lerp(tgt.clone().add(dir), k2);
      if (S.dogCam.t > 3) S.dogCam = null;
    }
    // Etiqueta 🐶 encima del perrito para encontrarlo en el mapa
    if (!D.label && S.labelsLayer) {
      D.label = document.createElement('div');
      D.label.style.cssText = 'position:absolute; left:0; top:0; pointer-events:none; white-space:nowrap; padding:2px 8px; border-radius:8px 8px 8px 2px; background:rgba(255,77,0,0.92); color:#fff; font:700 11.5px Lexend, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif; box-shadow:0 3px 10px rgba(0,0,0,0.35);';
      S.labelsLayer.appendChild(D.label);
    }
    if (D.label) {
      var lv = new T.Vector3(pos.x, pos.y + 1.6, pos.z).project(S.camera);
      var lvis = S.view === 'club' && lv.z < 1 && Math.abs(lv.x) < 1.05 && Math.abs(lv.y) < 1.05 && (D.state === 'chase' || D.carrying || D.state === 'wait');
      D.label.style.display = lvis ? 'block' : 'none';
      if (lvis) {
        var txt = D.state === 'chase' ? '¡Voy!' : D.carrying ? '¡La traigo! 🎾' : D.state === 'wait' ? '¡Aviéntala otra vez!' : '';
        if (D.label.textContent !== txt) D.label.textContent = txt;
        D.label.style.transform = 'translate(' + ((lv.x + 1) / 2 * S.layer.clientWidth + 18).toFixed(1) + 'px,' + ((1 - lv.y) / 2 * S.layer.clientHeight - 6).toFixed(1) + 'px) translate(0,-100%)';
      }
    }
    if (S.dogBtn) S.dogBtn.style.display = S.view === 'club' ? 'flex' : 'none';
    D.balls.forEach(function (bb) {
      var bm = bb.mesh, sp2 = Math.hypot(bb.vel.x, bb.vel.z);
      var idle = !(bm === D.ball && (D.dragging || D.carrying)) && bm.position.y <= 0.23 && sp2 < 0.5;
      bb.halo.visible = idle;
      if (idle) { bb.halo.position.set(bm.position.x, 0.1, bm.position.z); var hs = 1 + Math.sin(t * 4) * 0.15; bb.halo.scale.set(hs, hs, 1); }
    });
  }

  // ---------------------------------------------------------------------
  // Puntero
  // ---------------------------------------------------------------------
  function pick(clientX, clientY) {
    var T = window.THREE, rect = S.renderer.domElement.getBoundingClientRect();
    var ndc = new T.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    var ray = new T.Raycaster(); ray.setFromCamera(ndc, S.camera);
    var hits = Object.keys(S.items).map(function (k) { return S.items[k]; })
      .filter(function (e) { return e.data && e.data.group === S.view; }).map(function (e) { return e.hit; });
    var res = ray.intersectObjects(hits, false);
    return res.length ? res[0].object.userData.itemKey : null;
  }
  // Zoom hacia donde está el mouse (o el centro de los dos dedos): la cámara
  // se acerca a ese punto, así se puede llegar a cualquier rincón del mapa
  // (la orilla de Dodge Ball, el fondo del Bar, etc.).
  function zoomToward(clientX, clientY, zoomIn) {
    var T = window.THREE;
    var p = groundPoint(clientX, clientY, 0);
    if (!p) return;
    var k = zoomIn ? 0.22 : -0.08;
    var shift = p.clone().sub(S.controls.target).multiplyScalar(k); shift.y = 0;
    S.controls.target.add(shift); S.camera.position.add(shift);
    S.flight = null; S.dogCam = null; S.userMoved = true;
  }
  // Zoom fijo en un punto de la pantalla: acerca/aleja la cámara hacia ese
  // punto del piso sin girarla ni moverla de lado (el punto se queda bajo los dedos).
  function zoomAt(clientX, clientY, scale) {
    var p = groundPoint(clientX, clientY, 0); if (!p) return;
    var cam = S.camera.position, tgt = S.controls.target, dist = cam.distanceTo(tgt);
    var nd = Math.max(3, Math.min(320, dist * scale)), sc = nd / dist;
    if (Math.abs(sc - 1) < 1e-4) return;
    cam.sub(p).multiplyScalar(sc).add(p);
    tgt.sub(p).multiplyScalar(sc).add(p);
    S.camera.lookAt(tgt); S.userMoved = true;
  }
  function bindZoomToCursor(el) {
    el.addEventListener('wheel', function (e) {
      if (S.tour) return;
      zoomToward(e.clientX, e.clientY, e.deltaY < 0);
    }, { passive: true });
    // Pantalla táctil: con UN dedo se gira la cámara (OrbitControls); con DOS
    // dedos solo se hace zoom hacia el punto que se pellizca, sin desplazar el
    // mapa a los lados. Se escucha en "captura" en el contenedor para que el
    // segundo dedo no le llegue a OrbitControls (que lo convertiría en arrastre).
    var host = el.parentNode || el, touches = {}, pinch = null;
    var count = function () { return Object.keys(touches).length; };
    var pinchInfo = function () {
      var k = Object.keys(touches), a = touches[k[0]], b = touches[k[1]];
      return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    };
    host.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch') return;
      touches[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (count() >= 2) {
        e.stopPropagation();
        S.controls.enabled = false; S.flight = null; S.dogCam = null;
        pinch = pinchInfo();
      }
    }, true);
    host.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'touch' || !touches[e.pointerId]) return;
      touches[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (!pinch || count() < 2 || S.tour) return;
      e.stopPropagation();
      var cur = pinchInfo();
      if (cur.d > 10 && pinch.d > 10) zoomAt(pinch.x, pinch.y, pinch.d / cur.d);
      pinch.d = cur.d;
    }, true);
    var lift = function (e) {
      if (e.pointerType !== 'touch') return;
      delete touches[e.pointerId];
      if (count() < 2) pinch = null;
      if (count() === 0 && !S.tour) S.controls.enabled = true;
    };
    host.addEventListener('pointerup', lift, true);
    host.addEventListener('pointercancel', lift, true);
  }
  function bindPointer() {
    var el = S.renderer.domElement, P = S.pointer;
    bindBallPointer(el);
    el.addEventListener('pointerdown', function (e) { P.down = true; P.x = e.clientX; P.y = e.clientY; P.moved = false; });
    el.addEventListener('pointermove', function (e) {
      if (P.down && (Math.abs(e.clientX - P.x) + Math.abs(e.clientY - P.y)) > 8) P.moved = true;
      if (e.pointerType === 'mouse' && !P.down) {
        var k = pick(e.clientX, e.clientY);
        setHover(k, e.clientX, e.clientY);
      }
    });
    el.addEventListener('pointerleave', function () { setHover(null); });
    el.addEventListener('pointerup', function (e) {
      var wasTap = P.down && !P.moved; P.down = false;
      if (!wasTap) return;
      var k = pick(e.clientX, e.clientY);
      var it = k && S.items[k] && S.items[k].data;
      if (it && typeof it.onClick === 'function') {
        S.items[k].pop = 1;
        try { it.onClick(); } catch (err) { console.error('[Mapa 3D] click', err); }
      }
    });
  }
  function setHover(k, x, y) {
    S.hoverKey = k;
    S.renderer.domElement.style.cursor = k ? 'pointer' : 'grab';
    var it = k && S.items[k] && S.items[k].data;
    if (it && it.title) {
      var lr = S.layer.getBoundingClientRect();
      S.tooltip.textContent = it.title;
      S.tooltip.style.display = 'block';
      S.tooltip.style.left = Math.min(lr.width - 10, (x - lr.left) + 14) + 'px';
      S.tooltip.style.top = ((y - lr.top) + 14) + 'px';
    } else S.tooltip.style.display = 'none';
  }

  // ---------------------------------------------------------------------
  // Ciclo de dibujo
  // ---------------------------------------------------------------------
  function applyClientMode() {
    var desc = S.desc; if (!S.layer || !desc) return;
    var cm = !!desc.clientMode;
    if (S.pinBtn) S.pinBtn.style.display = cm ? 'none' : '';
    if (S.resetBtn) S.resetBtn.style.display = cm ? 'none' : '';
    if (S.hint) {
      S.hint.textContent = cm
        ? 'Toca tu cancha, mesa o área · arrastra para girar · pellizca para acercar'
        : 'Arrastra para girar · pellizca o rueda para acercar · toca una mesa para abrirla · arrastra la pelota 🎾 y suéltala para aventársela al perrito';
      S.hint.style.right = cm ? '130px' : '';
    }
  }
  function placeLayer() {
    var host = document.getElementById(HOST_ID);
    if (!host || !host.isConnected) return false;
    var r = host.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return false;
    var L = S.layer;
    L.style.display = 'block';
    L.style.left = r.left + 'px'; L.style.top = r.top + 'px'; L.style.width = r.width + 'px'; L.style.height = r.height + 'px';
    // Recorta lo que quede fuera del área con scroll del POS (encabezado fijo, etc.).
    var sc = document.getElementById('dc-main-scroll');
    if (sc) {
      var cr = sc.getBoundingClientRect();
      var t = Math.max(0, cr.top - r.top), b = Math.max(0, r.bottom - cr.bottom), l = Math.max(0, cr.left - r.left), rr = Math.max(0, r.right - cr.right);
      L.style.clipPath = (t || b || l || rr) ? 'inset(' + t + 'px ' + rr + 'px ' + b + 'px ' + l + 'px round 14px)' : '';
    }
    // Si hay un modal abierto encima, la capa no debe tapar ni recibir toques.
    // (Se revisa cada ~8 cuadros; hay modales que siempre existen pero ocultos.)
    S.modalCheck = (S.modalCheck || 0) + 1;
    if (S.modalCheck % 8 === 1) {
      var fixedEls = document.querySelectorAll('#dc-app-container div[style*="position:fixed"][style*="inset:0"]');
      var open = false;
      for (var i = 0; i < fixedEls.length && !open; i++) if (fixedEls[i].offsetWidth > 0 && fixedEls[i].offsetHeight > 0) open = true;
      S.modalOpen = open;
    }
    L.style.visibility = S.modalOpen ? 'hidden' : 'visible';
    var key = Math.round(r.width) + 'x' + Math.round(r.height);
    if (key !== S.lastSize) {
      S.lastSize = key;
      S.renderer.setSize(r.width, r.height, false);
      S.camera.aspect = r.width / r.height; S.camera.updateProjectionMatrix();
      // Si giran la tablet o cambia el tamaño, reencuadra (salvo que el
      // usuario ya haya movido la cámara a mano).
      if (S.view && !S.flight && !S.userMoved) flyTo(S.view, true);
    }
    return true;
  }

  function frame(now) {
    if (!S.running) return;
    requestAnimationFrame(frame);
    if (!S.desc || !S.desc.visible || !placeLayer()) { S.layer.style.display = 'none'; return; }
    if (S.layer.style.visibility === 'hidden') return;
    // rawDt = tiempo real (los vuelos de cámara duran lo mismo aunque el
    // equipo dibuje a pocos cuadros por segundo); dt = acotado para animaciones.
    var rawDt = Math.min(0.3, Math.max(0, ((now || 0) - S.lastT) / 1000)) || 0.016;
    var dt = Math.min(0.05, rawDt); S.lastT = now || 0; S.clock += dt;
    if (S.prevNow == null) S.prevNow = now;
    var t = S.clock, T = window.THREE;

    if (S.flight) {
      var F = S.flight; if (F.t0 == null) F.t0 = now; F.t = Math.min(1, (now - F.t0) / 1000 / F.dur);
      var k = easeInOut(F.t), bump = Math.sin(Math.PI * k);
      S.controls.target.lerpVectors(F.fromTarget, F.toTarget, k);
      var sph = new T.Spherical(
        F.fromS.radius + (F.toS.radius - F.fromS.radius) * k + bump * F.arc,
        F.fromS.phi + (F.toS.phi - F.fromS.phi) * k - bump * 0.12 * (F.arc ? 1 : 0),
        F.fromS.theta + F.dTheta * k + bump * F.wobble
      );
      S.camera.position.setFromSpherical(sph).add(S.controls.target);
      S.camera.lookAt(S.controls.target);
      if (F.t >= 1) S.flight = null;
    }
    S.controls.update();
    if (S.tour) stepTour(now);

    var w = S.layer.clientWidth, h = S.layer.clientHeight, v = new T.Vector3();
    Object.keys(S.items).forEach(function (key) {
      var e = S.items[key], it = e.data;
      var active = it.group === S.view;
      var busy = it.status && it.status !== 'libre';
      var hover = S.hoverKey === key;
      // Elevación al pasar el mouse y rebote al tocar / cambiar de estado
      e.lift += ((hover ? 0.6 : 0) - e.lift) * 0.18;
      if (e.pop > 0) e.pop = Math.max(0, e.pop - dt * 1.6);
      var bounce = Math.sin(e.pop * Math.PI) * 0.5;
      // Aparición (brotan del suelo con rebote)
      var ap = 1;
      if (e.appear < 1) {
        e.appear += Math.min(0.2, ((now || 0) - (S.prevNow || now || 0)) / 1000) || 0.016;
        ap = e.appear <= 0 ? 0 : Math.min(1, e.appear / 0.55);
        var f = ap <= 0 ? 0.001 : Math.max(0.001, easeOutBack(ap));
        e.body.scale.set(f, f, f);
        if (ap >= 1) { e.body.scale.set(1, 1, 1); e.appear = 9; }
      }
      e.body.position.y = e.lift + bounce;
      // Pulso del aro de estado: ocupadas laten, "cuenta" late más rápido
      var isZone = it.status === 'zona';
      if (isZone) busy = false;
      var speed = it.status === 'cuenta' ? 7 : busy ? 3.5 : 1.2;
      var amp = busy ? 0.35 : 0.1;
      e.ring.material.opacity = (isZone ? 0.75 : 0.62 + Math.sin(t * speed) * amp) * ap;
      e.disc.material.opacity = isZone ? 0 : ((busy ? 0.28 : 0.12) + Math.sin(t * speed) * (busy ? 0.12 : 0.03) + (hover ? 0.15 : 0)) * ap;
      var sc = 1 + (busy ? Math.sin(t * speed) * 0.025 : 0) + (hover ? 0.03 : 0);
      e.ring.scale.set(sc, sc, 1);
      if (e.body.userData.spin) e.body.userData.spin.rotation.y += dt * (busy ? 0.6 : 0.15);
      // Jugadores de pádel en todas las canchas (lo ocupado lo indica el aro rojo y el cronómetro).
      if (e.body.userData.match) updateMatch(e.body.userData.match, dt, it.group === S.view);
      if (e.body.userData.balls) e.body.userData.balls.forEach(function (b) { b.position.y = 0.7 + Math.abs(Math.sin(t * 2.2 + b.userData.bounce)) * 1.4; });

      // Etiqueta HTML proyectada
      if (!active) { if (e.label.style.display !== 'none') e.label.style.display = 'none'; return; }
      v.copy(e.center); v.y += e.lift + bounce;
      v.project(S.camera);
      var vis = v.z < 1 && v.x > -1.1 && v.x < 1.1 && v.y > -1.1 && v.y < 1.1;
      if (!vis) { e.label.style.display = 'none'; return; }
      e.label.style.display = 'block';
      var dist = S.camera.position.distanceTo(e.center);
      var scl = it.big ? Math.max(0.8, Math.min(1.1, 85 / dist)) : Math.max(0.62, Math.min(1.15, 70 / dist));
      e.label.style.transform = 'translate(' + ((v.x + 1) / 2 * w).toFixed(1) + 'px,' + ((1 - v.y) / 2 * h).toFixed(1) + 'px) translate(-50%,-100%) scale(' + scl.toFixed(3) + ')';
      e.label.style.zIndex = String(1000 - Math.round(dist));
      e.label.style.opacity = String((hover ? 1 : 0.95) * ap);
    });

    if (S.reveal) {
      if (S.reveal.t0 == null) S.reveal.t0 = now;
      var rp = Math.min(1, (now - S.reveal.t0) / 1000 / S.reveal.dur), re = 1 - Math.pow(1 - rp, 3);
      S.renderer.domElement.style.clipPath = rp >= 1 ? '' : 'circle(' + (re * 78).toFixed(2) + '% at 50% 55%)';
      S.labelsLayer.style.opacity = rp >= 1 ? '1' : String(Math.max(0, (rp - 0.5) * 2));
      if (rp >= 1) S.reveal = null;
    }
    if (SCREEN && (S.view === 'terraza' || S.view === 'club')) {
      SCREEN.frameN = (SCREEN.frameN || 0) + 1;
      if (SCREEN.frameN % 3 === 0) drawScreen(t);
      if (S.screenGlow) S.screenGlow.material.opacity = (S.dark ? 0.2 : 0.08) * (0.75 + 0.25 * Math.sin(t * 3.2));
    }
    updateDog(dt, t);
    S.prevNow = now;
    try { S.renderer.render(S.scene, S.camera); } catch (err) { console.error('[Mapa 3D] render', err); }
    // Mide la fluidez en los primeros cuadros; si va lento, baja la calidad.
    if (!S.lowQ) {
      S.perf = S.perf || { n: 0, sum: 0 };
      S.perf.n++; S.perf.sum += rawDt;
      if (S.perf.n === 45 && S.perf.sum / 45 > 0.045) lowerQuality();
    }
  }

  // Reconstruye todo el 3D desde cero (nuevo lienzo y contexto). Si falla
  // varias veces seguidas, el POS regresa al mapa 2D en vez de quedarse en blanco.
  function hardReset() {
    S.running = false;
    try { if (S.renderer) { S.renderer.dispose(); S.renderer.forceContextLoss && S.renderer.forceContextLoss(); } } catch (e) {}
    if (S.layer && S.layer.parentNode) S.layer.parentNode.removeChild(S.layer);
    S.items = Object.create(null); S.statics = Object.create(null);
    Object.keys(TEX).forEach(function (k) { delete TEX[k]; });
    SCREEN = null; S.screenGlow = null; S.fadeEl = null; S.tour = null; DOG = null;
    S.loading = null; S.ready = false; S.view = null; S.shown = false; S.lastSize = ''; S.dark = null; S.flight = null; S.reveal = null; S.perf = null;
    S.lostCount = (S.lostCount || 0) + 1;
    if (S.lostCount >= 3) { S.failed = true; if (S.desc && S.desc.onFail) S.desc.onFail(); return; }
    if (S.desc && S.desc.visible) update(S.desc);
  }
  // Si el equipo dibuja lento, baja la calidad (sin sombras, menos resolución).
  function lowerQuality() {
    if (S.lowQ) return; S.lowQ = true;
    S.renderer.shadowMap.enabled = false;
    S.renderer.setPixelRatio(1);
    S.lastSize = '';
    S.scene.traverse(function (o) { if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; }); } });
    console.info('[Mapa 3D] calidad reducida para este equipo');
  }

  // ---------------------------------------------------------------------
  // API pública
  // ---------------------------------------------------------------------
  function update(desc) {
    S.desc = desc;
    // Modo cliente (app "Pedir desde tu mesa"): sin botones de administración
    // y con un texto de ayuda para el socio.
    applyClientMode();
    if (!desc || !desc.visible) {
      if (S.layer) S.layer.style.display = 'none';
      S.running = false;
      S.shown = false;
      return;
    }
    if (S.failed) { if (desc.onFail) desc.onFail(); return; }
    if (!supported()) { S.failed = true; if (desc.onFail) desc.onFail(); return; }
    ensureLoaded().then(function () {
      var d = S.desc;
      if (!d || !d.visible) return;
      setTheme(!!d.dark);
      syncItems(d.items || []);
      ensureBarMini();
      placeLayer(); // fija tamaño y proporción antes de calcular el encuadre
      // Entrada animada cada vez que se abre el Mapa de Mesas (no solo la
      // primera vez); al cambiar de zona, vuelo hacia ella.
      var entering = !S.shown;
      if (entering) {
        // El mapa no se ve hasta que la animación lo descubre: arranca tapado
        // y se abre en círculo mientras la cámara baja en espiral.
        S.reveal = { t: 0, dur: 1.5 };
        S.renderer.domElement.style.clipPath = 'circle(0% at 50% 55%)';
        S.labelsLayer.style.opacity = '0';
        playIntroSound(3.0);
      }
      if (S.tour && S.tour.view === d.view) {
        // ya va en camino (recorrido de cámara)
      } else if (!entering && S.view === 'club' && (d.view === 'terraza' || d.view === 'bar')) {
        startTour(d.view);       // recorrido: sube la escalera / entra por la puerta del Bar
        setHover(null);
      } else if (!entering && S.view !== d.view && d.view === 'club' && (S.view === 'terraza' || S.view === 'bar')) {
        returnTour(S.view);      // sale como "caminando" de regreso al croquis
        S.view = d.view; setHover(null);
      } else if (entering || S.view !== d.view) {
        S.tour = null;
        flyTo(d.view, false, entering);
        S.view = d.view;
        setHover(null);
      }
      S.shown = true;
      if (S.paintPin) S.paintPin();
      if (!S.running) { S.running = true; S.lastT = performance.now(); requestAnimationFrame(frame); }
    }).catch(function () { if (desc.onFail) desc.onFail(); });
  }

  window.UnioMesas3D = { update: update, recenter: recenter, supported: supported,
    _look: function (p, t) { S.flight = null; S.userMoved = true; S.camera.position.set(p[0], p[1], p[2]); S.controls.target.set(t[0], t[1], t[2]); S.controls.update(); },
    _debug: function () { return { view: S.view, flight: !!S.flight, cam: S.camera && S.camera.position.toArray().map(Math.round), target: S.controls && S.controls.target.toArray().map(Math.round), items: Object.keys(S.items).length }; } };
})();
