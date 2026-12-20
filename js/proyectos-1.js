/* SoftGala — proyectos (parte 1) */
(function(){
  const {win, tel, lado, main, cab, tiles, lista, pill, btn, barras, kpis, ticket, qr, huella, mk, img} = window.SG_MK;
  window.SG_PROYECTOS.push(
    {
      nombre: 'Hangar 421', tipo: 'Punto de venta multisucursal', cliente: 'Hangar 421 Café',
      f: ['pos', 'escritorio', 'android', 'web'],
      desc: 'Plataforma de punto de venta para cafetería que sigue operando aunque se caiga el internet: POS táctil en Windows, app Android para meseros, pantalla de cocina en tiempo real y panel administrativo en la nube.',
      puntos: ['POS para Windows que se instala y funciona de inmediato', 'Comandas del mesero a cocina al instante', 'Cada sucursal con su propio nombre y catálogo', 'Actualizaciones automáticas desde el sistema'],
      tec: ['Windows', 'Android', 'NestJS', 'PostgreSQL'],
      vistas: [
        img('hangar-logo.webp', 'Logotipo de Hangar 421', true, 'radial-gradient(circle,#1b2a44,#0b1222 72%)'),
        mk(win('POS Hangar 421 · Sucursal Benito Juárez',
          lado('HANGAR', ['Venta', 'Mesas', 'Cocina', 'Caja', 'Reportes']) +
          main(cab('Bebidas calientes', 'Mesa 7 · 3 comensales') + tiles([['Americano','$45'],['Latte','$60'],['Capuchino','$62'],['Moka','$68'],['Chai','$65'],['Frappé','$75'],['Croissant','$48'],['Bagel','$55'],['Panini','$95']], 3, 'c')) +
          `<div style="padding:9px 9px 9px 0;display:flex">${ticket([['2 Latte','$120'],['1 Panini','$95'],['1 Croissant','$48']], '$263')}</div>`
        ), '#e8a33d', '#ffc56b'),
        img('hangar-comandero.webp', 'Ícono de la app de meseros de Hangar 421', true, 'radial-gradient(circle,#2d3a3a,#0b1222 72%)')
      ]
    },
    {
      nombre: 'UNIO', tipo: 'Punto de venta con mapa de mesas', cliente: 'Club con canchas y bar',
      f: ['pos', 'web'],
      desc: 'Punto de venta donde la pantalla principal es el croquis real del club: canchas, bar y barra. Se da clic en una mesa para abrir su cuenta y tomar el pedido en segundos.',
      puntos: ['Mapa de mesas del bar y de las canchas', 'Modo claro y modo oscuro', 'Editor de formato de ticket', 'Instalable como app (PWA)'],
      tec: ['Web', 'PWA', 'JavaScript'],
      vistas: [
        img('unio-mapa.webp', 'Mapa de mesas del bar en UNIO'),
        img('unio-logo.webp', 'Logotipo de UNIO', true, 'radial-gradient(circle,#1d2c52,#070b16 70%)')
      ]
    },
    {
      nombre: 'Enlace Móvil SoftGala', tipo: 'Servidor de enlace para SoftRestaurant', cliente: 'Producto SoftGala para restaurantes',
      f: ['escritorio', 'pos', 'hardware'],
      desc: 'App de Windows que se instala en la PC del restaurante y funciona como puente seguro entre SoftRestaurant 11 y los celulares de los meseros: lee mesas, meseros y menú, recibe las comandas y las registra en SoftRestaurant. Los celulares nunca tocan la base de datos.',
      puntos: ['Detecta SoftRestaurant y su base de datos automáticamente', 'Panel con estado del enlace, teléfonos conectados y comandas', 'Ticket configurable y apertura de cajón de dinero', 'Licencia por cliente y actualización con un botón'],
      tec: ['C# · .NET', 'WPF', 'SQL Server', 'Windows'],
      vistas: [
        img('enlace-logo.webp', 'Logotipo de Enlace Móvil', true, 'radial-gradient(circle,#1d4fa8,#070b16 72%)'),
        mk(win('Enlace Móvil SoftGala · v0.9',
          lado('ENLACE', ['Estado', 'Dispositivos', 'Meseros', 'Ticket', 'Licencia']) +
          main(cab('Estado del enlace') + kpis([['SoftRestaurant', 'Conectado'], ['Teléfonos', '4'], ['Comandas hoy', '128']]) +
            lista([['Galaxy A15 · Carlos', pill('ENLACE ACTIVO')], ['Moto G24 · Ana', pill('ENLACE ACTIVO')], ['Redmi 13 · Luis', pill('SIN SEÑAL', 'w')]]) +
            `<div class="mk-sub" style="margin-top:auto;text-align:center">Desarrollado por SoftGala · Actualizar versión</div>`)
        ))
      ]
    },
    {
      nombre: 'Comandero Móvil SoftGala', tipo: 'App Android para meseros', cliente: 'Producto SoftGala para restaurantes',
      f: ['android', 'pos'],
      desc: 'App para el celular de los meseros: ven las mesas abiertas, toman la orden con modificadores y notas, y la mandan a cocina al instante a través de Enlace Móvil. Se conecta sola por la red Wi-Fi del restaurante, sin códigos ni configuraciones.',
      puntos: ['Entrada con la misma contraseña del mesero en SoftRestaurant', 'Productos en lista o cuadrícula, con búsqueda y modificadores', 'Barra de estado del enlace y reconexión automática', 'Sin duplicar comandas aunque falle la señal'],
      tec: ['Kotlin', 'Android', 'Wi-Fi local'],
      vistas: [
        img('comandero-logo.webp', 'Logotipo de Comandero App Meseros', true, 'radial-gradient(circle,#7a3a12,#070b16 72%)'),
        mk(`<div class="mk-duo">${tel(cab('Mesas', 'Mesero: Carlos') + tiles([['Mesa 1',''],['Mesa 2','$340'],['Mesa 3',''],['Mesa 4','$515'],['Barra 1',''],['Terraza','$120']], 2, 'c') + btn('Nueva comanda'))}${tel(cab('Mesa 4', 'Comanda') + lista([['2 Ramen tonkotsu', '$360'], ['1 Gyozas', '$95'], ['2 Té verde', '$60']]) + `<div class="mk-sub">Nota: sin cebollín</div>` + btn('Enviar a cocina'))}</div>`, '#ff7a1a', '#ffa45c')
      ]
    },
    {
      nombre: 'SG-BD', tipo: 'App Android para menús', cliente: 'Producto SoftGala para usuarios de SoftRestaurant',
      f: ['android'],
      desc: 'Crea, edita, importa y exporta menús completos para SoftRestaurant 10 y 11 desde el celular. El menú se puede cargar desde un archivo o con una foto, se revisa y se corrige antes de guardar.',
      puntos: ['Acceso con PIN de 6 dígitos', 'Licencia ligada al dispositivo', 'Actualización desde la propia app'],
      tec: ['Kotlin', 'Jetpack Compose', 'Android'],
      vistas: [
        img('sgbd-logo.webp', 'Logotipo de SG-BD', true, 'radial-gradient(circle,#173a4a,#070b16 70%)'),
        mk(`<div class="mk-duo">${tel(cab('Productos', 'Grupo: Entradas') + lista([['Nachos supremos', '$120'], ['Alitas BBQ', '$145'], ['Papas gajo', '$70'], ['Dedos de queso', '$95']]) + `<div class="mk-row">${btn('Foto', 1)}${btn('Importar', 1)}</div>` + btn('Revisar'))}${tel(`<div style="display:flex;flex-direction:column;align-items:center;flex:1;gap:8px;text-align:center"><div class="mk-h">Ingresa tu PIN</div><div class="mk-row" style="justify-content:center">${'<i style="width:9px;height:9px;border-radius:50%;background:#ff8a3d;display:inline-block"></i>'.repeat(4)}${'<i style="width:9px;height:9px;border-radius:50%;border:1px solid #6fa8ff;display:inline-block"></i>'.repeat(2)}</div><div style="width:100%;flex:1;display:flex">${tiles([['1'],['2'],['3'],['4'],['5'],['6'],['7'],['8'],['9']], 3)}</div><div class="mk-sub">Desarrollado por SoftGala</div></div>`)}</div>`, '#2f6bff', '#ff8a3d')
      ]
    },
    {
      nombre: 'Licencias SoftGala', tipo: 'Activador de licencias', cliente: 'Herramienta propia de SoftGala',
      f: ['escritorio'],
      desc: 'Aplicación de Windows que genera licencias firmadas digitalmente para cada cliente e instalación: mensuales, anuales, permanentes o de prueba, sin necesidad de un servidor.',
      puntos: ['Licencia por cliente con ID único', 'Activa o desactiva funciones por casilla', 'Una licencia de un producto nunca activa otro'],
      tec: ['C# · .NET', 'Firma ECDSA', 'Windows'],
      vistas: [
        img('licencias-icono.webp', 'Ícono de Licencias SoftGala', true, 'radial-gradient(circle,#2b2a57,#070b16 70%)'),
        mk(win('Licencias SoftGala · v1.4',
          lado('PRODUCTOS', ['Enlace Móvil', 'CHECK', 'SG-BD', 'Clientes'], 0) +
          main(cab('Generar licencia', 'Cliente: Restaurante Centro') + `<div class="mk-campo">ID equipo: 7F3A-91C2-44B8-E0D1-6</div>` +
            `<div class="mk-row">${btn('Mensual', 1)}${btn('Anual')}${btn('Permanente', 1)}${btn('Prueba', 1)}</div>` +
            `<div class="mk-grid" style="grid-template-columns:1fr 1fr;flex:none"><span class="mk-check"><i></i>Comandas</span><span class="mk-check"><i></i>Cajón de dinero</span><span class="mk-check"><i></i>Ticket personalizado</span><span class="mk-check"><i class="n"></i>Multisucursal</span></div>` +
            `<div class="mk-campo" style="color:#3ddc97">SG2-••••••••••••••••••••••••A9F2K</div>` + btn('Copiar licencia'))
        ), '#6c5cff', '#a99cff')
      ]
    },
    {
      nombre: 'SOFTGALA CHECK', tipo: 'Asistencia y nómina con huella', cliente: 'Producto SoftGala para empresas',
      f: ['escritorio', 'hardware'],
      desc: 'Sistema de escritorio para registrar entradas y salidas con lector de huella y calcular la nómina con turnos, incidencias y reportes. Funciona sin conexión y se sincroniza con un ERP en la nube.',
      puntos: ['Checadores adicionales conectados por red', 'Nómina configurable y exportación a Excel', 'Usuarios con roles y ERP web para consultar'],
      tec: ['WinUI 3', '.NET 8', 'SQLite', 'Supabase'],
      vistas: [
        img('check-icono.webp', 'Ícono de SOFTGALA CHECK', true, 'radial-gradient(circle,#162f5a,#070b16 70%)'),
        mk(win('SOFTGALA CHECK · Checador',
          main(`<div class="mk-row" style="flex:1;gap:14px"><div style="flex:1;display:grid;place-items:center;gap:6px;text-align:center"><div class="mk-scan" style="border-radius:50%;padding:12px;border:1px solid rgba(111,168,255,.3)">${huella}</div><div class="mk-h">Coloca tu dedo en el lector</div><div class="mk-sub">Jueves · 08:02:17</div></div><div style="flex:1.2;display:flex;flex-direction:column;gap:5px"><div class="mk-h">Últimos registros</div>${lista([['María López', pill('Entrada 08:01')], ['José Ramírez', pill('Entrada 07:58')], ['Ana Torres', pill('Retardo 08:16', 'w')], ['Luis Pérez', pill('Salida 08:00', 'r')]])}</div></div>`)
        ))
      ]
    },
    {
      nombre: 'Beast Mode Gimnasio', tipo: 'Sistema de administración de gimnasio', cliente: 'Beast Mode Gimnasio',
      f: ['web', 'pos', 'hardware'],
      desc: 'Sistema web para la operación diaria del gimnasio: socios con foto y credencial QR, cobro de membresías, kiosco de acceso en la entrada, punto de venta con inventario, caja con cortes y correos automáticos.',
      puntos: ['Kiosco QR que registra entrada y salida', 'Cobro en pesos y dólares', 'Avisos de vencimiento y cumpleaños por correo', 'Reportes exportables y tablero de indicadores'],
      tec: ['React', 'TypeScript', 'Supabase', 'Netlify'],
      vistas: [
        img('gym-logo.webp', 'Logotipo de Beast Mode Gimnasio', true, '#0b0b0d'),
        mk(`<div class="mk-duo">${win('', lado('BEAST MODE', ['Tablero', 'Socios', 'Caja', 'Acceso', 'Reportes']) + main(cab('Tablero de hoy') + kpis([['Socios activos', '312'], ['Entradas hoy', '148'], ['Por vencer', '17']]) + barras(12)), 'beastmode-gimnasio.netlify.app')}<div class="mk-kiosco" style="width:120px;max-height:230px">${main(`<div class="mk-h" style="text-align:center">Registro de asistencia</div><div class="mk-scan" style="display:grid;place-items:center;border-radius:8px">${qr(11)}</div>${pill('ENTRADA · Juan R.')}`)}</div></div>`, '#e5322d', '#ff7a6e')
      ]
    }
  );
})();
