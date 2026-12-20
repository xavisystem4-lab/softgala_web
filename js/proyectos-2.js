/* SoftGala — proyectos (parte 2) */
(function(){
  const {win, tel, lado, main, cab, tiles, lista, pill, btn, barras, kpis, qr, huella, cb, mk, img, IMG} = window.SG_MK;
  window.SG_PROYECTOS.push(
    {
      nombre: 'Sistema Escolar Preparatoria', sitio: 'conoce/preparatoria.html', tipo: 'Gestión escolar y exámenes en línea', cliente: 'Preparatoria abierta',
      f: ['web'],
      desc: 'Plataforma web para una preparatoria: control escolar y expedientes de alumnos, exámenes en línea con supervisión antifraude en tiempo real y administración de pagos, adeudos y certificados.',
      puntos: ['Exámenes con códigos de acceso y calificación automática', 'Supervisión en vivo de los alumnos durante el examen', 'Carga masiva de alumnos y preguntas desde Excel, Word o PDF', 'Pagos, adeudos, corte de caja y 7 roles con permisos'],
      tec: ['Next.js', 'TypeScript', 'Supabase', 'Netlify'],
      vistas: [
        img('pf-pr-examen.webp', 'El alumno presenta en línea'),
        img('pf-pr-supervision.webp', 'Todos los alumnos, en vivo'),
        img('pf-pr-alumnos.webp', 'Expedientes y avance de cada alumno'),
        img('pf-pr-pagos.webp', 'Pagos, adeudos y corte de caja'),
        img('prepa-login.webp', 'Pantalla real de acceso')
      ]
    },
    {
      nombre: 'Soft-Gala Design', sitio: 'conoce/softgala-design.html', tipo: 'Diseño e impresión de mini CD y llaveros NFC', cliente: 'Producto SoftGala',
      f: ['escritorio'],
      desc: 'App de Windows para diseñar mini CD, llaveros NFC y tarjetas con QR a tamaño real, acomodarlos en una hoja e imprimir al 100 % o exportar a PDF, PNG y JPG.',
      puntos: ['Herramientas tipo CorelDRAW e importación de SVG', 'Generador de QR para URL, WhatsApp y Wi-Fi', 'Vista 3D del estuche y exportación a video', 'Medidas en mm, cm, pulgadas y px'],
      tec: ['C# · .NET 8', 'WPF', 'Windows'],
      vistas: [
        img('pf-ds-editor.webp', 'Diseña cada cara del mini CD'),
        img('pf-ds-hoja.webp', 'Todas las piezas en una hoja'),
        img('pf-ds-3d.webp', 'Míralo armado antes de imprimir'),
        img('pf-ds-qr.webp', 'QR para URL, WhatsApp y Wi-Fi')
      ]
    },
    {
      nombre: 'Mapa Virtual Plaza La Cachanilla', tipo: 'Directorio táctil de plaza comercial', cliente: 'Plaza La Cachanilla',
      f: ['web', 'hardware'],
      desc: 'Mapa interactivo para el kiosco de la plaza: los visitantes encuentran locales y promociones, con la mascota animada de la plaza como guía. Funciona en pantalla vertical u horizontal.',
      puntos: ['Mapa por zonas con la lista de locales de cada una', 'Rutas «cómo llegar» y QR por pasillo para el celular', 'Búsqueda por categoría, baños, salidas y comida', 'Disponible en español, inglés, chino y coreano'],
      tec: ['Web', 'Supabase', 'Netlify'],
      vistas: [
        img('cachanilla-mapa.webp', 'Mapa interactivo de Plaza La Cachanilla funcionando'),
        img('cachanilla-zona.webp', 'Zona del mapa con la lista de locales'),
        img('cachanilla-kiosco.webp', 'Kiosco vertical y vista de celular de Plaza La Cachanilla')
      ]
    },
    {
      nombre: 'La Michoacana Río Presidio', sitio: 'conoce/michoacana.html', tipo: 'Sitio web, panel del negocio y póster NFC', cliente: 'Paletería y Nevería La Michoacana',
      f: ['web', 'hardware'],
      desc: 'Sitio web animado para celular y computadora con el menú completo de la paletería, horario y ubicación. Incluye un panel del negocio con usuario y contraseña donde el dueño edita productos, precios, fotos y promociones sin depender de nadie, y un póster con NFC y QR en el local que abre el menú al instante.',
      puntos: ['Menú por categorías (postres, botanas, bebidas) con vista 3D de productos', 'Panel del negocio para editar menú, fotos y promociones', 'Botones para calificar en Google y llegar con Google Maps', 'Póster impreso con NFC y QR: el cliente acerca su celular y ve el menú'],
      tec: ['Web', 'Firebase', 'NFC'],
      vistas: [
        img('pf-michoacana-sitio.webp', 'La tradición de Michoacán en el celular'),
        img('pf-michoacana-menu.webp', 'Elige tu antojo'),
        img('pf-michoacana-celular.webp', 'Acerca tu celular y mira el menú'),
        img('pf-mi-panel.webp', 'El dueño actualiza su menú')
      ]
    },
    {
      nombre: 'Sistema de Códigos Reyna', sitio: 'conoce/codigos-reyna.html', tipo: 'Etiquetas con código de barras y QR', cliente: 'Papelería Reyna',
      f: ['escritorio', 'hardware'],
      desc: 'App de Windows para generar etiquetas de productos con código de barras o QR, importar productos y precios desde Excel e imprimir en hoja carta o en una impresora térmica Bluetooth.',
      puntos: ['Vista previa de impresión y copias por etiqueta', 'Generador de QR para clientes', 'Modo oscuro y actualizaciones automáticas'],
      tec: ['C# · .NET 8', 'WPF', 'SQLite'],
      vistas: [
        img('pf-ry-productos.webp', 'Tu catálogo listo para etiquetar'),
        img('pf-ry-hoja.webp', 'Vista previa antes de imprimir'),
        img('pf-ry-termica.webp', 'Etiquetas en impresora térmica'),
        img('pf-ry-qr.webp', 'Un QR para lo que necesites')
      ]
    },
    {
      nombre: 'SOCLINIC', sitio: 'conoce/soclinic.html', tipo: 'Validación de resultados clínicos', cliente: 'Plataforma para laboratorios',
      f: ['web'],
      desc: 'Sitio web donde los pacientes validan sus resultados de laboratorio escaneando el QR impreso en el documento; el sistema verifica el código y entrega el PDF firmado de forma segura.',
      puntos: ['Interfaz bilingüe español / inglés', 'Preparado para varios laboratorios', 'Seguridad a nivel de base de datos'],
      tec: ['Supabase', 'Edge Functions', 'Netlify'],
      vistas: [
        img('pf-so-escanea.webp', 'El paciente escanea su resultado'),
        img('pf-so-validado.webp', 'Válido o rechazado, al instante'),
        img('pf-so-panel.webp', 'El laboratorio controla sus resultados')
      ]
    },
    {
      nombre: 'Almacén Susushi', sitio: 'conoce/almacen-susushi.html', tipo: 'Almacén y pedidos a sucursales', cliente: 'Restaurante de sushi con sucursales',
      f: ['web', 'android'],
      desc: 'App de almacén central para restaurante: el inventario se organiza por áreas de producto y desde ahí se arman y envían los pedidos a cada sucursal.',
      puntos: ['Inventario por áreas: arroz e insumos secos, bebidas, pescados y mariscos…', 'Pedidos a sucursales desde el almacén'],
      tec: ['Web', 'Móvil'],
      vistas: [
        img('pf-as-inventario.webp', 'El almacén organizado por áreas'),
        img('pf-as-pedido.webp', 'El pedido de cada sucursal'),
        img('pf-as-envios.webp', 'Cada envío con su folio y estado'),
        img('pf-as-movil.webp', 'La sucursal confirma desde el celular')
      ]
    },
    {
      nombre: 'Reloj Checador ZKTeco', sitio: 'conoce/reloj-checador.html', tipo: 'Asistencia con relojes biométricos', cliente: 'Autolavado',
      f: ['escritorio', 'hardware'],
      desc: 'Aplicación de escritorio que se comunica directamente por red con los relojes checadores ZKTeco para descargar las checadas; funciona sin internet y sincroniza la asistencia con la nube.',
      puntos: ['Conexión directa con el reloj por red local', 'Base de datos local: no se detiene sin internet', 'Sincronización con panel en la nube'],
      tec: ['C# · .NET 8', 'WPF', 'SQLite', 'Supabase'],
      vistas: [
        img('pf-rc-relojes.webp', 'Todos los relojes en una pantalla'),
        img('pf-rc-checadas.webp', 'Cada checada, con su envío a la nube'),
        img('pf-rc-sync.webp', 'Aunque se caiga el internet')
      ]
    }
  );
})();
