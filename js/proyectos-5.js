/* SoftGala — proyectos (parte 5): productos y clientes de noviembre-diciembre 2026 */
(function(){
  const {img} = window.SG_MK;

  window.SG_PROYECTOS.push(
    {
      nombre: 'SYS-BAR', sitio: 'conoce/sys-bar.html', tipo: 'Punto de venta para bares en tablet', cliente: 'Producto SoftGala · MicheLove Drinks',
      novedad: true,
      f: ['pos', 'android', 'web'],
      desc: 'Punto de venta para bares que corre en una tablet Android y además funciona como servidor local para las apps de los meseros. Controla el inventario de bebidas, imprime en térmicas Bluetooth y sincroniza todo con un ERP en la nube, con alertas antifraude y cortes de caja por correo.',
      puntos: ['POS en tablet que también es servidor de los meseros', 'Comandero: toma órdenes e imprime cuentas; cancelar y reimprimir piden PIN de supervisor', 'Impresión térmica Bluetooth de 58 y 80 mm', 'ERP en la nube multisucursal con alertas antifraude', 'Corte de caja al cerrar turno enviado por correo'],
      tec: ['Android', 'Kotlin', 'ERP en la nube', 'Impresión Bluetooth'],
      vistas: [
        img('pf-sysbar-pos.webp', 'Punto de venta SYS-BAR en tablet con la cuenta de una mesa'),
        img('pf-sysbar-meseros.webp', 'App de meseros de SYS-BAR: acceso con PIN y mapa de mesas'),
        img('pf-sysbar-erp.webp', 'Alertas antifraude en el ERP de SYS-BAR'),
        img('pf-sysbar-corte.webp', 'Corte de caja de turno en el ERP de SYS-BAR'),
        img('pf-sysbar-acceso.webp', 'Pantalla de acceso real del ERP de SYS-BAR para MicheLove Drinks')
      ]
    },
    {
      nombre: 'SoftGala Check Campo', sitio: 'conoce/check-campo.html', tipo: 'Checador en la nube para obras', cliente: 'Producto SoftGala · Constructora',
      novedad: true,
      f: ['android', 'web', 'hardware'],
      desc: 'Control de asistencia para empresas con personal en oficina y en obras que cambian de lugar. Cada obra tiene una tablet donde los trabajadores checan con su rostro o con su huella, y la empresa consulta entradas, salidas y retardos en un ERP en la nube.',
      puntos: ['Registro facial desde la cámara de la tablet', 'Checada con el lector de huella del dispositivo', 'Checadas solo desde la tablet de la obra, para evitar trampas', 'ERP en la nube para consultar asistencia de todas las obras', 'Desarrollado por SoftGala con actualización con un botón'],
      tec: ['Android', 'Reconocimiento facial', 'Huella digital', 'ERP en la nube'],
      vistas: [
        img('pf-cc-erp.webp', 'ERP de SoftGala Check con la asistencia de todas las obras'),
        img('pf-cc-checada.webp', 'Tablet de la obra confirmando la entrada de un trabajador'),
        img('pf-cc-registro.webp', 'Registro del rostro y la huella de un trabajador en la tablet de la obra')
      ]
    },
    {
      nombre: 'SoftGala Track', sitio: 'conoce/softgala-track.html', tipo: 'Ubicación de flotillas y personal de campo', cliente: 'Producto SoftGala · SaaS',
      novedad: true,
      f: ['android', 'web'],
      desc: 'Plataforma para que las empresas vean en un mapa dónde están sus teléfonos de flotilla y su personal de campo. Cada cliente tiene su propio panel con usuario y contraseña, y la app de Android envía la ubicación de forma continua y protegida con PIN.',
      puntos: ['Mapa en tiempo real de todos los dispositivos', 'Varias empresas en una sola plataforma, cada una con su acceso', 'App Android con PIN para abrirla', 'Historial de recorridos por dispositivo'],
      tec: ['Kotlin · Jetpack Compose', 'React · TypeScript', 'Supabase'],
      vistas: [
        img('pf-track-mapa.webp', 'Mapa en vivo del panel de SoftGala Track con las unidades de una flotilla'),
        img('pf-track-app.webp', 'App de SoftGala Track en un teléfono enviando su ubicación'),
        img('pf-track-empresas.webp', 'Panel MASTER de SoftGala Track con las empresas cliente'),
        img('pf-track-acceso.webp', 'Pantalla de acceso real del panel de SoftGala Track')
      ]
    },
    {
      nombre: 'Chongqing Malatang', sitio: 'conoce/chongqing.html', tipo: 'Punto de venta con báscula para restaurante', cliente: 'Chongqing Malatang · Mexicali',
      f: ['pos', 'escritorio', 'android', 'hardware'],
      desc: 'Punto de venta para un restaurante oriental donde el cliente arma su bowl y se cobra por peso. La báscula se conecta por USB, el importe se carga a la mesa con un ticket por bowl, y los meseros toman órdenes desde su propia app Android. Opera en el restaurante desde su apertura.',
      puntos: ['Cobro de bowls por peso con báscula conectada por USB', 'Ticket individual por bowl cargado a la mesa', 'Comandero Android para meseros con los colores del restaurante', 'ERP en la nube para consultar ventas'],
      tec: ['Windows', 'Kotlin · Android', 'Firebase', 'Báscula USB'],
      vistas: [
        img('pf-cq-bascula.webp', 'Punto de venta de Chongqing pesando un bowl en la báscula'),
        img('pf-cq-tickets.webp', 'Tickets individuales por bowl'),
        img('pf-cq-comandero.webp', 'Comandero Android de los meseros de Chongqing'),
        img('pf-cq-erp.webp', 'ERP en la nube con las ventas del día de Chongqing')
      ]
    },
    {
      nombre: 'SoftGala Hoteles', sitio: 'conoce/softgala-hoteles.html', tipo: 'ERP para cadenas de hoteles', cliente: 'Producto SoftGala',
      f: ['escritorio', 'pos'],
      desc: 'Sistema de escritorio para administrar uno o varios hoteles desde una nube central: habitaciones, reservaciones, huéspedes y caja. El punto de venta sigue cobrando aunque se caiga la red interna, y el turno de caja maneja el tipo de cambio del dólar.',
      puntos: ['Varios hoteles y países en una sola nube', 'Punto de venta que sigue cobrando sin red', 'Turno de caja con fondo y tipo de cambio', 'Modo día y modo noche', 'Instalador .exe y actualización con un botón'],
      tec: ['Windows', 'Supabase', 'Instalador .exe'],
      vistas: [
        img('pf-ho-rack.webp', 'Rack de habitaciones en SoftGala Hoteles'),
        img('pf-ho-reservas.webp', 'Calendario de reservaciones de SoftGala Hoteles'),
        img('pf-ho-caja.webp', 'Turno de caja con tipo de cambio en SoftGala Hoteles')
      ]
    },
    {
      nombre: 'SoftGala Market', sitio: 'conoce/softgala-market.html', tipo: 'Punto de venta para abarrotes y comercios', cliente: 'Producto SoftGala',
      f: ['pos', 'escritorio'],
      desc: 'Punto de venta para tiendas de abarrotes, mercados y comercios minoristas, hecho a partir del sistema de Farmacia del Sol. Cobra con código de barras, controla inventario y proveedores, y puede importar los respaldos de eleventa con productos e inventario tal como estaban.',
      puntos: ['Cobro rápido con lector de código de barras', 'Inventario, proveedores y cortes de caja', 'Importa respaldos de eleventa', 'Licencia por equipo con Licencias SoftGala'],
      tec: ['Windows', 'Red local', 'Licencias SoftGala'],
      vistas: [
        img('pf-mk-venta.webp', 'Venta con lector de código de barras en SoftGala Market'),
        img('pf-mk-importar.webp', 'Importación de un respaldo de eleventa en SoftGala Market'),
        img('pf-mk-corte.webp', 'Corte de caja e inventario bajo en SoftGala Market')
      ]
    },
    {
      nombre: 'Menú Golden Ramen', sitio: 'conoce/golden-ramen.html', tipo: 'Menú digital, revista y pantallas', cliente: 'Golden Ramen · Mexicali',
      f: ['web', 'hardware'],
      desc: 'Menú completo para un restaurante de sushi y ramen con dos sucursales: menú impreso, revista digital que se hojea desde el QR de cada mesa y menú animado en las TVs del restaurante, administrado con SoftGala Viewer.',
      puntos: ['Revista digital con efecto de hojear, desde el QR de la mesa', 'Menú impreso rediseñado', 'Menú animado para las TVs del restaurante', 'Las dos sucursales en un solo menú'],
      tec: ['Web', 'Netlify', 'SoftGala Viewer'],
      vistas: [
        img('pf-gr-telefonos.webp', 'Menú digital real de Golden Ramen en el celular: portada y categorías'),
        img('pf-gr-tv.webp', 'Menú animado real en las pantallas de Golden Ramen'),
        img('pf-gr-menu.webp', 'Sección de ramen del menú digital de Golden Ramen')
      ]
    },
    {
      nombre: 'Administración Miches y Drinks', sitio: 'conoce/miches-y-drinks.html', tipo: 'Sistema administrativo centralizado', cliente: 'Miches del Barrio y MicheLove Drinks',
      novedad: true,
      f: ['web'],
      desc: 'Sistema que junta en un solo lugar las ventas, cortes, ingresos y egresos de dos negocios que usan puntos de venta distintos: SoftGala Centinela y SYS-BAR. Lee la información sin modificar los puntos de venta.',
      puntos: ['Ventas y cortes de todas las sucursales juntas', 'Ingresos y egresos del negocio', 'Conexión de solo lectura a cada punto de venta', 'Independiente de los sistemas de venta'],
      tec: ['Web', 'PostgreSQL', 'Railway'],
      vistas: [
        img('pf-md-resumen.webp', 'Resumen semanal de Miches del Barrio y MicheLove Drinks'),
        img('pf-md-conexiones.webp', 'Conexiones de solo lectura a Centinela y SYS-BAR'),
        img('pf-md-egresos.webp', 'Registro de egresos de los dos negocios')
      ]
    },
    {
      nombre: 'SoftGala Finanzas', sitio: 'conoce/softgala-finanzas.html', tipo: 'Ingresos, egresos y cotizaciones', cliente: 'Sistema interno de SoftGala',
      f: ['escritorio', 'web'],
      desc: 'App de escritorio con la que SoftGala lleva sus ingresos, egresos con comprobante, aportaciones de socios, agenda de citas y cotizaciones con formato de propuesta económica. Tiene un panel web para consultar y capturar desde cualquier lugar.',
      puntos: ['Ingresos y egresos con comprobante', 'Cotizaciones en formato de propuesta económica', 'Agenda de citas', 'Módulo de inversión de socios', 'Modo oscuro y acceso con usuario y contraseña'],
      tec: ['Windows', 'Firebase', 'Instalador .exe'],
      vistas: [
        img('pf-fi-resumen.webp', 'Resumen mensual de ingresos y egresos en SoftGala Finanzas'),
        img('pf-fi-cotizacion.webp', 'Cotización con formato de propuesta económica'),
        img('pf-fi-agenda.webp', 'Agenda de citas de SoftGala Finanzas'),
        img('pf-fi-acceso.webp', 'Pantalla de acceso real del ERP web de SoftGala Finanzas')
      ]
    },
    {
      nombre: 'SoftGala DevConsole', sitio: 'conoce/softgala-devconsole.html', tipo: 'Entorno de desarrollo con IA y soporte remoto', cliente: 'Herramienta interna de SoftGala',
      f: ['escritorio'],
      desc: 'App de Windows con aspecto de editor de código para trabajar proyectos con inteligencia artificial: muestra el código a un lado y la vista previa en vivo. Incluye SoftGala Asistente, un programa de soporte remoto para atender los equipos de los clientes.',
      puntos: ['Código y vista previa lado a lado', 'Conexión con Claude, Gemini y ChatGPT', 'Soporte remoto a equipos de clientes', 'Instalador y actualización con un botón'],
      tec: ['C# · .NET 8', 'WPF', 'WebView2', 'Railway'],
      vistas: [
        img('pf-dc-editor.webp', 'Editor de SoftGala DevConsole con código y vista previa en vivo'),
        img('pf-dc-ia.webp', 'Asistente de inteligencia artificial en SoftGala DevConsole'),
        img('pf-dc-remoto.webp', 'Soporte remoto a equipos de clientes con SoftGala Asistente')
      ]
    }
  );
})();
