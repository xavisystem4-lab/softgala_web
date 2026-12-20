/* SoftGala — proyectos (parte 2) */
(function(){
  const {win, tel, lado, main, cab, tiles, lista, pill, btn, barras, kpis, qr, huella, cb, mk, img, IMG} = window.SG_MK;
  window.SG_PROYECTOS.push(
    {
      nombre: 'Sistema Escolar Preparatoria', tipo: 'Gestión escolar y exámenes en línea', cliente: 'Preparatoria abierta',
      f: ['web'],
      desc: 'Plataforma web para una preparatoria: control escolar y expedientes de alumnos, exámenes en línea con supervisión antifraude en tiempo real y administración de pagos, adeudos y certificados.',
      puntos: ['Exámenes con códigos de acceso y calificación automática', 'Supervisión en vivo de los alumnos durante el examen', 'Carga masiva de alumnos y preguntas desde Excel, Word o PDF', 'Pagos, adeudos, corte de caja y 7 roles con permisos'],
      tec: ['Next.js', 'TypeScript', 'Supabase', 'Netlify'],
      vistas: [
        img('prepa-login.webp', 'Pantalla de acceso del sistema escolar'),
        img('prepa-laptop.webp', 'Sistema escolar de la preparatoria en laptop'),
        img('prepa-logo.webp', 'Logotipo del sistema de certificación educativa', true, 'radial-gradient(circle,#5a1f2a,#0b0b12 72%)')
      ]
    },
    {
      nombre: 'Soft-Gala Design', tipo: 'Diseño e impresión de mini CD y llaveros NFC', cliente: 'Producto SoftGala',
      f: ['escritorio'],
      desc: 'App de Windows para diseñar mini CD, llaveros NFC y tarjetas con QR a tamaño real, acomodarlos en una hoja e imprimir al 100 % o exportar a PDF, PNG y JPG.',
      puntos: ['Herramientas tipo CorelDRAW e importación de SVG', 'Generador de QR para URL, WhatsApp y Wi-Fi', 'Vista 3D del estuche y exportación a video', 'Medidas en mm, cm, pulgadas y px'],
      tec: ['C# · .NET 8', 'WPF', 'Windows'],
      vistas: [
        img('design-logo.webp', 'Logotipo de Soft-Gala Design', true, 'radial-gradient(circle,#2a2346,#070b16 70%)'),
        mk(win('Soft-Gala Design · Mini CD',
          lado('PIEZAS', ['Frente', 'Reverso', 'Disco', 'Interior', 'Hoja']) +
          main(`<div class="mk-row" style="flex:1;align-items:stretch"><div class="mk-lienzo"><div class="mk-cd">Mi Álbum</div></div><div class="mk-paleta">${['#ff8a3d', '#ff3d7f', '#7a5cff', '#2f6bff', '#3ddc97', '#ffd479', '#ffffff', '#111111'].map(c => `<i style="background:${c}"></i>`).join('')}</div></div><div class="mk-row">${btn('Vista 3D', 1)}${btn('Vista previa', 1)}${btn('Imprimir 100 %')}</div>`)
        ), '#ff8a3d', '#ffb27a')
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
      nombre: 'La Michoacana Río Presidio', tipo: 'Sitio web, panel del negocio y póster NFC', cliente: 'Paletería y Nevería La Michoacana',
      f: ['web', 'hardware'],
      desc: 'Sitio web animado para celular y computadora con el menú completo de la paletería, horario y ubicación. Incluye un panel del negocio con usuario y contraseña donde el dueño edita productos, precios, fotos y promociones sin depender de nadie, y un póster con NFC y QR en el local que abre el menú al instante.',
      puntos: ['Menú por categorías (postres, botanas, bebidas) con vista 3D de productos', 'Panel del negocio para editar menú, fotos y promociones', 'Botones para calificar en Google y llegar con Google Maps', 'Póster impreso con NFC y QR: el cliente acerca su celular y ve el menú'],
      tec: ['Web', 'Firebase', 'NFC'],
      vistas: [
        img('michoacana-sitio.webp', 'Página principal del sitio de La Michoacana'),
        img('michoacana-menu.webp', 'Menú en línea de La Michoacana'),
        img('michoacana-celular.webp', 'Póster NFC y sitio en celular de La Michoacana')
      ]
    },
    {
      nombre: 'Sistema de Códigos Reyna', tipo: 'Etiquetas con código de barras y QR', cliente: 'Papelería Reyna',
      f: ['escritorio', 'hardware'],
      desc: 'App de Windows para generar etiquetas de productos con código de barras o QR, importar productos y precios desde Excel e imprimir en hoja carta o en una impresora térmica Bluetooth.',
      puntos: ['Vista previa de impresión y copias por etiqueta', 'Generador de QR para clientes', 'Modo oscuro y actualizaciones automáticas'],
      tec: ['C# · .NET 8', 'WPF', 'SQLite'],
      vistas: [
        mk(win('Sistema de Códigos Reyna',
          lado('REYNA', ['Productos', 'Etiquetas', 'Importar Excel', 'QR clientes']) +
          main(cab('Productos', '248 artículos') + lista([['Cuaderno profesional 100h', `<span>$45 ${pill('Barras')}</span>`], ['Lápiz adhesivo 20 g', `<span>$22 ${pill('QR', 'w')}</span>`], ['Plumas gel azul (3)', `<span>$38 ${pill('Barras')}</span>`], ['Folder tamaño carta', `<span>$4 ${pill('Barras')}</span>`]]) + `<div class="mk-row" style="margin-top:auto">${btn('Vista previa', 1)}${btn('Imprimir etiquetas')}</div>`)
        ), '#e83e8c', '#4aa3ff'),
        mk(`<div class="mk-hoja">${Array.from({length: 12}, (_, i) => `<div class="mk-etq">${cb()}<b>750100${4231 + i * 7}</b><span>$${[45, 22, 38, 4][i % 4]}.00</span></div>`).join('')}</div>`, '#e83e8c', '#4aa3ff')
      ]
    },
    {
      nombre: 'SOCLINIC', tipo: 'Validación de resultados clínicos', cliente: 'Plataforma para laboratorios',
      f: ['web'],
      desc: 'Sitio web donde los pacientes validan sus resultados de laboratorio escaneando el QR impreso en el documento; el sistema verifica el código y entrega el PDF firmado de forma segura.',
      puntos: ['Interfaz bilingüe español / inglés', 'Preparado para varios laboratorios', 'Seguridad a nivel de base de datos'],
      tec: ['Supabase', 'Edge Functions', 'Netlify'],
      vistas: [
        mk(win('', main(`<div class="mk-row" style="flex:1;gap:16px;justify-content:center"><div class="mk-scan" style="border-radius:8px">${qr(41)}</div><div style="display:flex;flex-direction:column;gap:6px;max-width:190px"><div class="mk-h">Validación de resultados</div><div class="mk-sub">Escanea el código QR de tu documento o escribe el folio.</div><div class="mk-campo">Folio: LAB-2026-004218</div>${btn('Validar documento')}<div class="mk-row"><span class="mk-sub">ES · EN</span></div></div></div>`), 'validacion · resultados de laboratorio'), '#14b8a6', '#5eead4'),
        mk(`<div class="mk-duo">${tel(`<div class="mk-sello">✓ Documento válido</div><div class="mk-sub">Emitido y verificado por el laboratorio</div><div class="mk-pdf"><b>Resultados de laboratorio</b><i></i><i style="width:80%"></i><i></i><i style="width:60%"></i><i></i><i style="width:70%"></i></div>${btn('Descargar PDF firmado')}`)}</div>`, '#14b8a6', '#5eead4')
      ]
    },
    {
      nombre: 'Almacén Susushi', tipo: 'Almacén y pedidos a sucursales', cliente: 'Restaurante de sushi con sucursales',
      f: ['web', 'android'],
      desc: 'App de almacén central para restaurante: el inventario se organiza por áreas de producto y desde ahí se arman y envían los pedidos a cada sucursal.',
      puntos: ['Inventario por áreas: arroz e insumos secos, bebidas, pescados y mariscos…', 'Pedidos a sucursales desde el almacén'],
      tec: ['Web', 'Móvil'],
      vistas: [
        mk(win('Almacén Susushi',
          lado('ALMACÉN', ['Inventario', 'Pedidos', 'Sucursales', 'Áreas']) +
          main(cab('Áreas de producto') + tiles([['Arroz e insumos secos', '64'], ['Bebidas', '38'], ['Pescados y mariscos', '22'], ['Salsas y aderezos', '31'], ['Desechables', '45'], ['Verduras', '27']], 3, 'c'))
        ), '#ef4444', '#fca5a5'),
        mk(`<div class="mk-duo">${tel(cab('Pedido #0187', 'Sucursal Centro') + lista([['Arroz para sushi', '3 sacos'], ['Salmón', '8 kg'], ['Alga nori', '4 paq.'], ['Salsa de soya', '6 L']]) + pill('Enviado a sucursal') + btn('Confirmar recepción', 1))}</div>`, '#ef4444', '#fca5a5')
      ]
    },
    {
      nombre: 'Reloj Checador ZKTeco', tipo: 'Asistencia con relojes biométricos', cliente: 'Autolavado',
      f: ['escritorio', 'hardware'],
      desc: 'Aplicación de escritorio que se comunica directamente por red con los relojes checadores ZKTeco para descargar las checadas; funciona sin internet y sincroniza la asistencia con la nube.',
      puntos: ['Conexión directa con el reloj por red local', 'Base de datos local: no se detiene sin internet', 'Sincronización con panel en la nube'],
      tec: ['C# · .NET 8', 'WPF', 'SQLite', 'Supabase'],
      vistas: [
        mk(win('Reloj Checador · Dispositivos',
          lado('CHECADOR', ['Dispositivos', 'Empleados', 'Asistencia', 'Sincronizar']) +
          main(cab('Relojes conectados') + lista([['ZKTeco RC1N · oficina', pill('En línea')], ['ZKTeco F22/ID · caseta', pill('En línea')]]) + kpis([['Checadas hoy', '86'], ['Empleados', '24'], ['Sincronizado', '08:05']]) + barras(10))
        )),
        mk(`<div class="mk-duo"><div class="mk-kiosco" style="width:150px;max-height:220px;border-color:#2a2f3a">${main(`<div class="mk-sub" style="text-align:center">Reloj checador</div><div style="display:grid;place-items:center;flex:1">${huella}</div><div class="mk-h" style="text-align:center">08:01</div>${pill('Registro correcto')}`)}</div></div>`)
      ]
    }
  );
})();
