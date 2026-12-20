/* SoftGala — proyectos (parte 5): productos y clientes de noviembre-diciembre 2026 */
(function(){
  const {win, tel, lado, main, cab, tiles, lista, pill, btn, barras, kpis, ticket, mk, img} = window.SG_MK;
  const logo = (archivo, alt, fondo) => img(archivo, alt, true, fondo || 'radial-gradient(circle,#1b2a44,#0b1222 72%)');
  const firma = `<div class="mk-sub" style="margin-top:auto;text-align:center">Desarrollado por SoftGala · Actualizar versión</div>`;

  window.SG_PROYECTOS.push(
    {
      nombre: 'SYS-BAR', tipo: 'Punto de venta para bares en tablet', cliente: 'Producto SoftGala · MicheLove Drinks',
      novedad: true,
      f: ['pos', 'android', 'web'],
      desc: 'Punto de venta para bares que corre en una tablet Android y además funciona como servidor local para las apps de los meseros. Controla el inventario de bebidas, imprime en térmicas Bluetooth y sincroniza todo con un ERP en la nube, con alertas antifraude y cortes de caja por correo.',
      puntos: ['POS en tablet que también es servidor de los meseros', 'Comandero: toma órdenes e imprime cuentas; cancelar y reimprimir piden PIN de supervisor', 'Impresión térmica Bluetooth de 58 y 80 mm', 'ERP en la nube multisucursal con alertas antifraude', 'Corte de caja al cerrar turno enviado por correo'],
      tec: ['Android', 'Kotlin', 'ERP en la nube', 'Impresión Bluetooth'],
      vistas: [
        logo('sys-bar-logo.webp', 'Ícono de SYS-BAR', 'radial-gradient(circle,#3b1a6e,#0b0820 72%)'),
        mk(win('SYS-BAR · Sucursal Jinetes',
          lado('SYS-BAR', ['Venta', 'Mesas', 'Barra', 'Inventario', 'Corte']) +
          main(cab('Micheladas', 'Mesa 5 · Mesero: Luis') + tiles([['Clásica','$95'],['Clamato','$110'],['Mango','$120'],['Tamarindo','$120'],['Cerveza','$45'],['Torre','$320']], 3, 'c')) +
          `<div style="padding:9px 9px 9px 0;display:flex">${ticket([['2 Clásica','$190'],['1 Torre','$320']], '$510')}</div>`
        ), '#7b2ff7', '#b38bff')
      ]
    },
    {
      nombre: 'SoftGala Check Campo', tipo: 'Checador en la nube para obras', cliente: 'Producto SoftGala · Constructora',
      novedad: true,
      f: ['android', 'web', 'hardware'],
      desc: 'Control de asistencia para empresas con personal en oficina y en obras que cambian de lugar. Cada obra tiene una tablet donde los trabajadores checan con su rostro o con su huella, y la empresa consulta entradas, salidas y retardos en un ERP en la nube.',
      puntos: ['Registro facial desde la cámara de la tablet', 'Checada con el lector de huella del dispositivo', 'Checadas solo desde la tablet de la obra, para evitar trampas', 'ERP en la nube para consultar asistencia de todas las obras', 'Desarrollado por SoftGala con actualización con un botón'],
      tec: ['Android', 'Reconocimiento facial', 'Huella digital', 'ERP en la nube'],
      vistas: [
        logo('check-campo-logo.webp', 'Ícono de SoftGala Check Campo', 'radial-gradient(circle,#3a2a10,#0b0904 72%)'),
        mk(`<div class="mk-duo">${tel(cab('Obra Las Palmas', 'Tablet de checada') + `<div class="mk-tile" style="flex:1;min-height:80px">🙂<em>Mira a la cámara</em></div>` + btn('Checar con huella', true) + `<div class="mk-sub" style="text-align:center">Desarrollado por SoftGala</div>`)}${win('SoftGala Check · ERP', main(cab('Asistencia de hoy', '3 obras · oficina') + kpis([['Presentes', '41'], ['Retardos', '3'], ['Faltas', '2']]) + lista([['Juan P. · Obra Las Palmas', pill('07:02')], ['Rosa M. · Oficina', pill('08:15', 'w')], ['Luis G. · Obra Centro', pill('06:58')]])))}</div>`, '#ffb020', '#ff8a5c')
      ]
    },
    {
      nombre: 'SoftGala Track', tipo: 'Ubicación de flotillas y personal de campo', cliente: 'Producto SoftGala · SaaS',
      novedad: true,
      f: ['android', 'web'],
      desc: 'Plataforma para que las empresas vean en un mapa dónde están sus teléfonos de flotilla y su personal de campo. Cada cliente tiene su propio panel con usuario y contraseña, y la app de Android envía la ubicación de forma continua y protegida con PIN.',
      puntos: ['Mapa en tiempo real de todos los dispositivos', 'Varias empresas en una sola plataforma, cada una con su acceso', 'App Android con PIN para abrirla', 'Historial de recorridos por dispositivo'],
      tec: ['Kotlin · Jetpack Compose', 'React · TypeScript', 'Supabase'],
      vistas: [
        logo('softgala-track-logo.webp', 'Ícono de SoftGala Track'),
        mk(win('SoftGala Track · Panel', lado('TRACK', ['Mapa', 'Dispositivos', 'Recorridos', 'Empresas']) +
          main(cab('Flotilla en ruta', '6 dispositivos activos') + `<div class="mk-tile" style="flex:1;min-height:90px;background:linear-gradient(135deg,#d7efe9,#b9dfd6);position:relative"><em style="position:absolute;left:22%;top:30%">📍 Unidad 3</em><em style="position:absolute;left:60%;top:58%">📍 Unidad 5</em></div>` +
          lista([['Unidad 3 · Moto G24', pill('EN LÍNEA')], ['Unidad 5 · Galaxy A15', pill('EN LÍNEA')], ['Unidad 2 · Redmi 13', pill('SIN SEÑAL', 'w')]])), 'softgala-track-gps.netlify.app'
        ), '#14b8a6', '#5eead4')
      ]
    },
    {
      nombre: 'Chongqing Malatang', tipo: 'Punto de venta con báscula para restaurante', cliente: 'Chongqing Malatang · Mexicali',
      f: ['pos', 'escritorio', 'android', 'hardware'],
      desc: 'Punto de venta para un restaurante oriental donde el cliente arma su bowl y se cobra por peso. La báscula se conecta por USB, el importe se carga a la mesa con un ticket por bowl, y los meseros toman órdenes desde su propia app Android. Opera en el restaurante desde su apertura.',
      puntos: ['Cobro de bowls por peso con báscula conectada por USB', 'Ticket individual por bowl cargado a la mesa', 'Comandero Android para meseros con los colores del restaurante', 'ERP en la nube para consultar ventas'],
      tec: ['Windows', 'Kotlin · Android', 'Firebase', 'Báscula USB'],
      vistas: [
        logo('chongqing-logo.webp', 'Ícono del punto de venta de Chongqing', 'radial-gradient(circle,#5a1414,#14070a 72%)'),
        mk(win('POS Chongqing · Caja 1',
          lado('CAJA', ['Mesas', 'Báscula', 'Bebidas', 'Corte']) +
          main(cab('Báscula', 'Mesa 4 · Bowl 2') + kpis([['Peso', '0.412 kg'], ['Precio', '$53 / 100 g'], ['Importe', '$218.36']]) + btn('Cargar bowl a la mesa', true)) +
          `<div style="padding:9px 9px 9px 0;display:flex">${ticket([['Bowl 1 · 0.380 kg','$201.40'],['Bowl 2 · 0.412 kg','$218.36'],['2 Té frío','$70']], '$489.76')}</div>`
        ), '#e2362b', '#ff8a7a')
      ]
    },
    {
      nombre: 'SoftGala Hoteles', tipo: 'ERP para cadenas de hoteles', cliente: 'Producto SoftGala',
      f: ['escritorio', 'pos'],
      desc: 'Sistema de escritorio para administrar uno o varios hoteles desde una nube central: habitaciones, reservaciones, huéspedes y caja. El punto de venta sigue cobrando aunque se caiga la red interna, y el turno de caja maneja el tipo de cambio del dólar.',
      puntos: ['Varios hoteles y países en una sola nube', 'Punto de venta que sigue cobrando sin red', 'Turno de caja con fondo y tipo de cambio', 'Modo día y modo noche', 'Instalador .exe y actualización con un botón'],
      tec: ['Windows', 'Supabase', 'Instalador .exe'],
      vistas: [
        logo('softgala-hoteles-logo.webp', 'Ícono de SoftGala Hoteles', 'radial-gradient(circle,#1d3f9e,#070b16 72%)'),
        mk(win('SoftGala Hoteles · Recepción',
          lado('HOTELES', ['Habitaciones', 'Reservas', 'Huéspedes', 'Caja', 'Reportes']) +
          main(cab('Ocupación de hoy', 'Hotel Centro · 32 habitaciones') + kpis([['Ocupadas', '24'], ['Llegadas', '6'], ['Salidas', '4']]) +
            tiles([['101','Ocupada'],['102','Libre'],['103','Limpieza'],['104','Ocupada'],['105','Reservada'],['106','Libre']], 3, 'c') + firma)
        ), '#2563eb', '#fbbf24')
      ]
    },
    {
      nombre: 'SoftGala Market', tipo: 'Punto de venta para abarrotes y comercios', cliente: 'Producto SoftGala',
      f: ['pos', 'escritorio'],
      desc: 'Punto de venta para tiendas de abarrotes, mercados y comercios minoristas, hecho a partir del sistema de Farmacia del Sol. Cobra con código de barras, controla inventario y proveedores, y puede importar los respaldos de eleventa con productos e inventario tal como estaban.',
      puntos: ['Cobro rápido con lector de código de barras', 'Inventario, proveedores y cortes de caja', 'Importa respaldos de eleventa', 'Licencia por equipo con Licencias SoftGala'],
      tec: ['Windows', 'Red local', 'Licencias SoftGala'],
      vistas: [
        logo('softgala-market-logo.webp', 'Ícono de SoftGala Market', 'radial-gradient(circle,#14532d,#04120a 72%)'),
        mk(win('SoftGala Market · Caja 1',
          lado('MARKET', ['Venta', 'Productos', 'Inventario', 'Proveedores', 'Corte']) +
          main(cab('Venta en curso', 'Escanea un producto') + lista([['Refresco 600 ml', '$22'], ['Pan de caja', '$48'], ['Leche 1 L', '$29'], ['Huevo 12 pz', '$52']])) +
          `<div style="padding:9px 9px 9px 0;display:flex">${ticket([['4 artículos',''],['Efectivo','$200']], '$151')}</div>`
        ), '#16a34a', '#f97316')
      ]
    },
    {
      nombre: 'Frenos y Suspensiones Los Olivos', tipo: 'Sistema para taller mecánico', cliente: 'Frenos y Suspensiones Los Olivos · En desarrollo',
      f: ['escritorio', 'android', 'pos'],
      desc: 'Sistema integral para un taller de frenos y suspensiones: recepción del vehículo, cotizaciones en PDF, órdenes de trabajo, punto de venta, inventario de refacciones, caja, gastos y reportes. La recepción se hace desde una app Android conectada por el Wi-Fi del taller.',
      puntos: ['Recepción del vehículo desde una app Android', 'Cotizaciones en PDF tamaño carta', 'Órdenes de trabajo y seguimiento', 'Inventario de refacciones, caja y gastos'],
      tec: ['Windows', 'Kotlin · Android', 'Wi-Fi local'],
      vistas: [
        logo('frenos-los-olivos-logo.webp', 'Ícono del sistema del taller Los Olivos', 'radial-gradient(circle,#2b313b,#07090d 72%)'),
        mk(`<div class="mk-duo">${win('Los Olivos · Órdenes', main(cab('Órdenes de trabajo', 'Hoy') + lista([['Sentra 2018 · Balatas', pill('EN PROCESO')], ['Tsuru 2015 · Amortiguadores', pill('COTIZADA', 'w')], ['F-150 2020 · Rectificado', pill('LISTA')]])))}${tel(cab('Recepción', 'Nuevo vehículo') + lista([['Placas', 'BCN-4521'], ['Kilometraje', '84,300'], ['Falla', 'Rechina al frenar']]) + btn('Enviar al taller'))}</div>`, '#e63b2e', '#ffb020')
      ]
    },
    {
      nombre: 'SoftGala Kiosco', tipo: 'Kiosco de autoservicio para restaurantes', cliente: 'Producto SoftGala · En desarrollo',
      f: ['pos', 'hardware'],
      desc: 'Pantalla táctil de autoservicio donde el cliente del restaurante arma su pedido solo: elige platillos con fotos grandes, ve cómo llegan al carrito, paga y recibe su ticket, sin hacer fila en la caja.',
      puntos: ['Menú táctil con fotos grandes', 'Carrito animado y extras por platillo', 'Pago y ticket al terminar', 'Modo día'],
      tec: ['Pantalla táctil', 'Web', 'Impresora térmica'],
      vistas: [
        logo('softgala-kiosco-logo.webp', 'Ícono de SoftGala Kiosco', 'radial-gradient(circle,#7a3a12,#140a04 72%)'),
        mk(`<div class="mk-duo">${tel(cab('¿Qué se te antoja?', 'Toca para agregar') + tiles([['Alitas','$149'],['Boneless','$139'],['Papas','$59'],['Refresco','$35']], 2, 'c') + btn('Ver mi pedido · 2', true))}${tel(cab('Tu pedido', 'Para llevar') + lista([['Alitas BBQ', '$149'], ['Papas gajo', '$59']]) + `<div class="mk-sub">Total $208</div>` + btn('Pagar'))}</div>`, '#ff8a1f', '#ffc27a')
      ]
    },
    {
      nombre: 'Menú Golden Ramen', tipo: 'Menú digital, revista y pantallas', cliente: 'Golden Ramen · Mexicali',
      f: ['web', 'hardware'],
      desc: 'Menú completo para un restaurante de sushi y ramen con dos sucursales: menú impreso, revista digital que se hojea desde el QR de cada mesa y menú animado en las TVs del restaurante, administrado con SoftGala Viewer.',
      puntos: ['Revista digital con efecto de hojear, desde el QR de la mesa', 'Menú impreso rediseñado', 'Menú animado para las TVs del restaurante', 'Las dos sucursales en un solo menú'],
      tec: ['Web', 'Netlify', 'SoftGala Viewer'],
      vistas: [
        logo('golden-ramen-logo.webp', 'Ícono del menú digital de Golden Ramen', 'radial-gradient(circle,#3a2a06,#080600 72%)'),
        mk(`<div class="mk-duo">${tel(cab('Golden Ramen', 'Menú digital') + tiles([['Ramen',''],['Sushi',''],['Bentos',''],['Bebidas','']], 2, 'c') + btn('Hojear el menú'))}${win('TV 1 · Entrada', main(cab('Ramen de la casa', 'Pantalla del restaurante') + barras(8)))}</div>`, '#d4a017', '#fde68a')
      ]
    },
    {
      nombre: 'Administración Miches y Drinks', tipo: 'Sistema administrativo centralizado', cliente: 'Miches del Barrio y MicheLove Drinks',
      novedad: true,
      f: ['web'],
      desc: 'Sistema que junta en un solo lugar las ventas, cortes, ingresos y egresos de dos negocios que usan puntos de venta distintos: SoftGala Centinela y SYS-BAR. Lee la información sin modificar los puntos de venta.',
      puntos: ['Ventas y cortes de todas las sucursales juntas', 'Ingresos y egresos del negocio', 'Conexión de solo lectura a cada punto de venta', 'Independiente de los sistemas de venta'],
      tec: ['Web', 'PostgreSQL', 'Railway'],
      vistas: [
        logo('miches-y-drinks-logo.webp', 'Ícono del sistema administrativo de Miches y Drinks', 'radial-gradient(circle,#0f4a45,#03100e 72%)'),
        mk(win('Administración · Miches y Drinks', lado('ADMIN', ['Resumen', 'Ventas', 'Cortes', 'Egresos']) +
          main(cab('Resumen de la semana', 'Dos negocios') + kpis([['Miches del Barrio', '$84,320'], ['MicheLove Drinks', '$61,950'], ['Egresos', '$23,410']]) + barras(10)), 'admin · miches y drinks'
        ), '#14b8a6', '#a855f7')
      ]
    },
    {
      nombre: 'SoftGala Finanzas', tipo: 'Ingresos, egresos y cotizaciones', cliente: 'Sistema interno de SoftGala',
      f: ['escritorio', 'web'],
      desc: 'App de escritorio con la que SoftGala lleva sus ingresos, egresos con comprobante, aportaciones de socios, agenda de citas y cotizaciones con formato de propuesta económica. Tiene un panel web para consultar y capturar desde cualquier lugar.',
      puntos: ['Ingresos y egresos con comprobante', 'Cotizaciones en formato de propuesta económica', 'Agenda de citas', 'Módulo de inversión de socios', 'Modo oscuro y acceso con usuario y contraseña'],
      tec: ['Windows', 'Firebase', 'Instalador .exe'],
      vistas: [
        logo('softgala-finanzas-logo.webp', 'Ícono de SoftGala Finanzas', 'radial-gradient(circle,#1e3a8a,#050a18 72%)'),
        mk(win('SoftGala Finanzas', lado('FINANZAS', ['Resumen', 'Ingresos', 'Egresos', 'Cotizaciones', 'Agenda']) +
          main(cab('Diciembre', 'Resumen del mes') + kpis([['Ingresos', '$48,500'], ['Egresos', '$12,300'], ['Utilidad', '$36,200']]) + barras(12) + firma)
        ), '#3b82f6', '#22d3ee')
      ]
    },
    {
      nombre: 'SoftGala DevConsole', tipo: 'Entorno de desarrollo con IA y soporte remoto', cliente: 'Herramienta interna de SoftGala',
      f: ['escritorio'],
      desc: 'App de Windows con aspecto de editor de código para trabajar proyectos con inteligencia artificial: muestra el código a un lado y la vista previa en vivo. Incluye SoftGala Asistente, un programa de soporte remoto para atender los equipos de los clientes.',
      puntos: ['Código y vista previa lado a lado', 'Conexión con Claude, Gemini y ChatGPT', 'Soporte remoto a equipos de clientes', 'Instalador y actualización con un botón'],
      tec: ['C# · .NET 8', 'WPF', 'WebView2', 'Railway'],
      vistas: [
        logo('softgala-devconsole-logo.webp', 'Ícono de SoftGala DevConsole', 'radial-gradient(circle,#172033,#03060c 72%)'),
        mk(win('SoftGala DevConsole', lado('PROYECTOS', ['Centinela', 'SYS-BAR', 'Viewer', 'Market']) +
          main(cab('index.html', 'Vista previa a la derecha') + `<div class="mk-tile" style="flex:1;font-family:'JetBrains Mono',monospace;text-align:left;align-items:flex-start;justify-content:flex-start;padding:8px;font-size:9px;line-height:1.5">&lt;section class="menu"&gt;<br>&nbsp;&nbsp;&lt;h1&gt;Hola&lt;/h1&gt;<br>&lt;/section&gt;</div>` + firma)
        ), '#2563eb', '#ff7a1a')
      ]
    }
  );
})();
