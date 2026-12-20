/* SoftGala — proyectos (parte 1) */
(function(){
  const {win, tel, lado, main, cab, tiles, lista, pill, btn, barras, kpis, ticket, qr, huella, mk, img} = window.SG_MK;
  window.SG_PROYECTOS.push(
    {
      nombre: 'Hangar 421', sitio: 'conoce/hangar-421.html', tipo: 'Punto de venta multisucursal para cafetería', cliente: 'Hangar 421 Café · Mexicali',
      f: ['pos', 'android', 'web'],
      desc: 'Plataforma de punto de venta para cafetería que sigue operando aunque se caiga el internet: POS en tablet que recibe también los pedidos de DiDi, app Android para meseros, pantalla de cocina en tiempo real y un ERP en la nube con The Hang, un asistente con inteligencia artificial. Cada sucursal tiene su nombre y catálogo.',
      puntos: ['POS en tablet que sigue vendiendo sin internet', 'Pedidos de DiDi en la misma tablet', 'Comandas del mesero a cocina al instante', 'ERP multisucursal con asistente de IA "The Hang"', 'Correos automáticos y actualización con un botón'],
      tec: ['Android', 'NestJS', 'PostgreSQL', 'Railway'],
      vistas: [
        img('pf-hg-pos.webp', 'Punto de venta de Hangar 421 con la cuenta de una mesa'),
        img('pf-hg-meseros.webp', 'App de meseros de Hangar 421 con el mapa de mesas'),
        img('pf-hg-cocina.webp', 'Pantalla de cocina y barra de Hangar 421 con comandas en tiempo real'),
        img('pf-hg-erp.webp', 'ERP de Hangar 421 con el asistente de IA The Hang'),
        img('pf-hg-acceso.webp', 'Pantalla de acceso real del ERP de Hangar 421')
      ]
    },
    {
      nombre: 'UNIO', sitio: 'conoce/unio.html', tipo: 'Punto de venta con mapa de mesas en 3D', cliente: 'Club deportivo con canchas, bar y terraza',
      novedad: true,
      f: ['pos', 'web'],
      desc: 'Punto de venta de un club deportivo donde la pantalla principal es el mapa del club en 3D: canchas, Dodge Ball, Sillones, Kiosko, Zona VIP, Bar y la Terraza en el segundo piso. Se toca una cancha o una mesa para abrir su cuenta y tomar el pedido. Lleva también renta de canchas, cocina, insumos con recetas, inventarios, membresías y cortes de caja. Los clientes pueden pedir solos escaneando el código QR de su mesa, y la alerta llega al mesero y al bartender.',
      puntos: ['Mapa de mesas en 3D interactivo: girar, acercar y tocar', 'Pedidos por código QR desde la mesa, con alerta al mesero y al bartender', 'Bar y Terraza con cada mesa, booth, banco y sillón', 'Renta de canchas y venta rápida', 'Insumos con recetas, conteos de inventario y reportes en PDF o Excel', 'Membresías, editor de ticket y modo claro u oscuro', 'Instalable como app (PWA)'],
      tec: ['Web', 'Three.js', 'PWA', 'JavaScript'],
      vistas: [
        img('pf-unio-3d-club.webp', 'Mapa 3D del club en UNIO con canchas, Dodge Ball y Zona VIP'),
        img('pf-unio-3d-bar.webp', 'Mapa 3D del Bar en UNIO'),
        img('pf-unio-3d-terraza.webp', 'Mapa 3D de la Terraza en UNIO'),
        img('pf-unio-qr.webp', 'Pedido por código QR: el cliente pide y avisa al mesero y al bartender'),
        img('unio-mapa.webp', 'Mapa de mesas 2D del bar en UNIO')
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
      nombre: 'Beast Mode Gimnasio', sitio: 'conoce/beast-mode.html', tipo: 'Sistema de administración de gimnasio', cliente: 'Beast Mode Gimnasio · Mexicali',
      f: ['web', 'pos', 'hardware'],
      desc: 'Sistema web para la operación diaria del gimnasio: socios con foto y credencial QR, cobro de membresías, Registro de Asistencia en la entrada con lector QR, punto de venta con inventario, caja con cortes por turno y correos automáticos. La recepción trabaja en un iPad y la entrada en una PC con lector QR.',
      puntos: ['Registro de Asistencia con credencial QR: entrada y salida automáticas', 'Cobro de membresías: día, semana, mes y estudiante', 'Punto de venta con inventario, costos y existencias', 'Corte de caja por turno, con dólares aparte', 'Avisos de vencimiento, cumpleaños y recibos por correo', 'Roles, permisos, turnos y bitácora'],
      tec: ['React', 'TypeScript', 'Supabase', 'Netlify'],
      vistas: [
        img('pf-bm-inicio.webp', 'Inicio de Beast Mode con indicadores, caja y vencimientos'),
        img('pf-bm-asistencia.webp', 'Registro de Asistencia en la entrada con credencial QR'),
        img('pf-bm-socios.webp', 'Lista de socios con número BM y estado de membresía'),
        img('pf-bm-credencial.webp', 'Credencial del socio con foto y código QR'),
        img('pf-bm-membresia.webp', 'Cobro de membresía con los planes del gimnasio'),
        img('pf-bm-pos.webp', 'Punto de venta de la tienda del gimnasio'),
        img('pf-bm-inventario.webp', 'Inventario con costo, precio y existencias'),
        img('pf-bm-corte.webp', 'Corte de caja por turno'),
        img('pf-bm-correos.webp', 'Correos automáticos a los socios'),
        img('pf-bm-acceso.webp', 'Pantalla real de acceso al sistema de Beast Mode')
      ]
    }
  );
})();
