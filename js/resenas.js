/* SoftGala — reseñas del portafolio: identificador de cada proyecto, orden en la cuadrícula
   y los pasos de «cómo funciona» que se muestran en proyecto.html?p=<id> */
(function(){
  const R = {
    'Hangar 421': {id: 'hangar-421', pasos: [
      ['Se cobra en la caja', 'La tablet cobra en efectivo o tarjeta, recibe los pedidos de DiDi y sigue vendiendo aunque se caiga el internet.', 'pf-hg-pos.webp'],
      ['El mesero toma la orden', 'Desde la app Android elige la mesa, agrega productos con notas y la envía.', 'pf-hg-meseros.webp'],
      ['Cocina la recibe al instante', 'La pantalla de cocina y barra muestra cada comanda en tiempo real y marca cuando está lista.', 'pf-hg-cocina.webp'],
      ['El ERP y The Hang', 'Ventas, cortes y sucursales en la nube; el asistente con IA responde tus preguntas y manda reportes por correo.', 'pf-hg-erp.webp']]},
    'Soft Gala POS Restaurantes': {id: 'softgala-pos', pasos: [
      ['Cada quien entra con su cuenta', 'Ya sea mesero, cocina, caja o administrador, el sistema muestra solo las pantallas de su función.', 'pos-acceso.webp'],
      ['Se asignan mesas y se toma el pedido', 'Al abrir turno se asignan mesas a cada mesero; desde el mapa abre la mesa y captura la orden.', 'pf-sp-mesas.webp'],
      ['Cocina trabaja en la pantalla KDS', 'Las órdenes llegan solas a la pantalla de cocina, junto con los pedidos de Uber Eats, Rappi y DiDi.', 'pf-sp-kds.webp'],
      ['Cobro, inventario y reportes', 'Al cobrar se descuenta el inventario por almacén y el dashboard muestra ventas, ocupación y platillos más vendidos.', 'pf-sp-dashboard.webp']]},
    'UNIO': {id: 'unio', pasos: [
      ['El club en 3D', 'La pantalla principal es el mapa del club en 3D, con cada cancha, mesa y sillón en su lugar y su color de estado.', 'pf-unio-3d-club.webp'],
      ['Entra al Bar', 'Al tocar "Bar" la cámara entra y se ven mesas, booths, bancos y la barra, cada uno con su cuenta.', 'pf-unio-3d-bar.webp'],
      ['Sube a la Terraza', 'La Terraza está en el segundo piso, arriba de la Zona VIP, con sus mesas T1 a T5 y 20 sillones.', 'pf-unio-3d-terraza.webp'],
      ['Toca y toma el pedido', 'Al tocar una mesa se abre su cuenta, la orden llega a cocina y cada receta descuenta sus insumos.', 'unio-mapa.webp'],
      ['O el cliente pide por QR', 'El cliente escanea el código QR de su mesa, pide desde su celular y la alerta le llega al mesero y al bartender.', 'pf-unio-qr.webp']]},
    'Farmacia del Sol': {id: 'farmacia-del-sol', pasos: [
      ['Se abre el turno', 'Cada cajera captura su fondo de caja y el tipo de cambio del dólar del día.', 'farmacia-turno.webp'],
      ['Se escanea y se cobra', 'Se busca por código, nombre o principio activo, y se cobra en pesos o dólares.', 'farmacia-venta.webp'],
      ['Lotes y caducidades', 'El inventario va por zona y lote; avisa lo que está por caducar y bloquea lo caducado.', 'pf-fs-caducidades.webp'],
      ['Cajas en red y bitácora', 'Las cajas se enlazan al servidor por la red local y cada autorización con PIN queda registrada.', 'pf-fs-red.webp']]},
    'Enlace Móvil SoftGala': {id: 'enlace-movil', pasos: [
      ['Se instala en la PC del restaurante', 'Detecta SoftRestaurant 11 y su base de datos de forma automática.', 'pf-em-licencia.webp'],
      ['Los celulares se enlazan', 'Los meseros se conectan por el Wi-Fi del restaurante; el panel muestra cada teléfono conectado.', 'pf-cm-login.webp'],
      ['Recibe y registra las comandas', 'Cada orden que llega del celular se registra en SoftRestaurant sin que el teléfono toque la base de datos.', 'pf-em-panel.webp'],
      ['Ticket, cajón y licencia', 'Imprime el ticket con el formato configurado y se actualiza con un botón.', 'pf-em-ticket.webp']]},
    'Comandero Móvil SoftGala': {id: 'comandero-movil', pasos: [
      ['El mesero entra con su contraseña', 'Es la misma que usa en SoftRestaurant; no hay que configurar nada.', 'pf-cm-login.webp'],
      ['Elige la mesa y captura', 'Ve las mesas abiertas, agrega productos con modificadores y notas.', 'pf-cm-login.webp'],
      ['Envía a cocina', 'La comanda viaja por Enlace Móvil y se registra en SoftRestaurant al instante.', 'pf-cm-orden.webp'],
      ['Sin pedidos duplicados', 'Si falla la señal, la app se reconecta sola y no repite la comanda.', 'pf-cm-orden.webp']]},
    'SG-BD': {id: 'sg-bd', pasos: [
      ['Se entra con PIN', 'La app pide un PIN de 6 dígitos y la licencia queda ligada al dispositivo.', 'pf-sg-menu.webp'],
      ['Se carga el menú', 'Se importa desde un archivo o se toma una foto del menú impreso.', 'pf-sg-foto.webp'],
      ['Se revisa y corrige', 'Se editan grupos, productos y precios antes de guardar.', 'pf-sg-foto.webp'],
      ['Se exporta a SoftRestaurant', 'El menú queda listo para SoftRestaurant 10 u 11.', 'pf-sg-foto.webp']]},
    'SOFTGALA CHECK': {id: 'softgala-check', pasos: [
      ['El empleado pone su dedo', 'El lector de huella registra la entrada o salida con fecha y hora exactas.', 'pf-ck-asistencia.webp'],
      ['El sistema calcula', 'Aplica turnos, retardos, faltas e incidencias de cada empleado.', 'pf-ck-nomina.webp'],
      ['Se genera la nómina', 'Con reglas configurables y exportación a Excel.', 'pf-ck-checadores.webp'],
      ['Se consulta en la nube', 'Funciona sin internet y sincroniza con un ERP web para consultar desde cualquier lugar.', 'pf-ck-erp.webp']]},
    'Reloj Checador ZKTeco': {id: 'reloj-checador', pasos: [
      ['Se conecta al reloj', 'La app se comunica por red local con los relojes ZKTeco.', 'pf-rc-relojes.webp'],
      ['Descarga las checadas', 'Trae los registros de cada empleado y los guarda en una base local.', 'pf-rc-checadas.webp'],
      ['Sigue sin internet', 'Si se cae la conexión no se detiene; guarda todo en el equipo.', 'pf-rc-sync.webp'],
      ['Sincroniza con la nube', 'Cuando hay internet sube la asistencia al panel en línea.', 'pf-rc-sync.webp']]},
    'Almacén Susushi': {id: 'almacen-susushi', pasos: [
      ['Inventario por áreas', 'El almacén central organiza los productos: insumos secos, bebidas, pescados y mariscos, desechables…', 'pf-as-inventario.webp'],
      ['Se arma el pedido', 'Desde el almacén se prepara el pedido de cada sucursal.', 'pf-as-pedido.webp'],
      ['Se envía a la sucursal', 'La sucursal ve el pedido y confirma lo que recibió.', 'pf-as-envios.webp']]},
    'Beast Mode Gimnasio': {id: 'beast-mode', pasos: [
      ['Alta del socio', 'Se registra con foto y se le genera su credencial con código QR.', 'pf-bm-credencial.webp'],
      ['Cobro de la membresía', 'Día, semana, mes o estudiante, en efectivo, tarjeta, transferencia o dólares, con recibo por correo.', 'pf-bm-membresia.webp'],
      ['Entrada con la credencial', 'En la PC de la entrada el socio pasa su QR: el primer escaneo es entrada y el siguiente salida.', 'pf-bm-asistencia.webp'],
      ['Tienda e inventario', 'Suplementos y bebidas se venden en el punto de venta y descuentan su existencia.', 'pf-bm-pos.webp'],
      ['Corte de caja', 'Al cerrar el turno sale el corte con cada forma de pago, dólares aparte y movimientos de efectivo.', 'pf-bm-corte.webp'],
      ['Avisos automáticos', 'Correos de vencimiento, cumpleaños y recibos, y un inicio con los indicadores del día.', 'pf-bm-correos.webp']]},
    'Mapa Virtual Plaza La Cachanilla': {id: 'plaza-cachanilla', enlace: 'plaza-cachanilla.html'},
    'Directorio 3D Plaza Sendero': {id: 'plaza-sendero', enlace: 'plaza-sendero.html', pasos: [
      ['Busca la tienda', 'En el kiosco táctil, por nombre o por categoría.'],
      ['Ve la ruta en 3D', 'El mapa dibuja el camino animado desde «Usted está aquí» y lo explica con voz.'],
      ['Sigue en su celular', 'Con el QR se lleva la ruta paso a paso, con brújula.'],
      ['La plaza lo actualiza', 'Desde el panel se editan tiendas, promociones y cartelera.']]},
    'La Michoacana Río Presidio': {id: 'michoacana', pasos: [
      ['El cliente acerca su celular', 'El póster del local tiene NFC y QR que abren el menú al instante.', 'pf-michoacana-celular.webp'],
      ['Ve el menú completo', 'Por categorías, con fotos, precios y vista 3D de productos.', 'pf-michoacana-menu.webp'],
      ['Llega o califica', 'Botones para llegar con Google Maps y dejar su reseña en Google.', 'pf-michoacana-sitio.webp'],
      ['El dueño lo actualiza', 'Desde su panel cambia productos, precios, fotos y promociones.', 'pf-mi-panel.webp']]},
    'CurAll Medical & Mobile Group': {id: 'curall', pasos: [
      ['El paciente conoce el servicio', 'Consulta los servicios a domicilio y por videollamada en español o inglés.', 'pf-curall-sitio.webp'],
      ['Revisa su cobertura', 'El sitio explica qué programas de salud pueden cubrir la atención.', 'pf-curall-servicios.webp'],
      ['Solicita su visita', 'Llena el formulario con su seguro y el servicio de interés, o llama con un toque.', 'pf-curall-sitio.webp'],
      ['El equipo da seguimiento', 'El personal entra a la plataforma interna con su cuenta para atender las solicitudes.', 'pf-cu-solicitudes.webp']]},
    'Sistema Escolar Preparatoria': {id: 'preparatoria', pasos: [
      ['Se cargan alumnos y preguntas', 'De forma masiva desde Excel, Word o PDF.', 'pf-pr-alumnos.webp'],
      ['El alumno presenta en línea', 'Entra con un código de acceso y el examen se califica solo.', 'pf-pr-examen.webp'],
      ['Supervisión en vivo', 'El aplicador ve en tiempo real a cada alumno y las alertas antifraude.', 'pf-pr-supervision.webp'],
      ['Control escolar y pagos', 'Expedientes, adeudos, cortes de caja y certificados, con 7 roles y permisos.', 'pf-pr-pagos.webp']]},
    'SOCLINIC': {id: 'soclinic', pasos: [
      ['El laboratorio emite el resultado', 'El documento impreso lleva un código QR y un folio único.', 'pf-so-escanea.webp'],
      ['El paciente lo escanea', 'Abre la página de validación en español o inglés.', 'pf-so-validado.webp'],
      ['Se verifica el código', 'El sistema confirma que el documento es auténtico.', 'pf-so-panel.webp'],
      ['Descarga el PDF firmado', 'El paciente obtiene su resultado original de forma segura.', 'pf-so-panel.webp']]},
    'Sistema de Códigos Reyna': {id: 'codigos-reyna', pasos: [
      ['Se importan productos', 'Nombre y precio desde Excel, o se capturan uno por uno.', 'pf-ry-productos.webp'],
      ['Se elige el tipo de etiqueta', 'Código de barras o QR, y cuántas copias de cada una.', 'pf-ry-hoja.webp'],
      ['Vista previa e impresión', 'En hoja carta o en impresora térmica Bluetooth.', 'pf-ry-termica.webp']]},
    'Soft-Gala Design': {id: 'softgala-design', pasos: [
      ['Se elige la pieza', 'Mini CD, llavero NFC o tarjeta, a tamaño real.', 'pf-ds-editor.webp'],
      ['Se diseña', 'Con herramientas tipo CorelDRAW, SVG y generador de QR para URL, WhatsApp o Wi-Fi.', 'pf-ds-hoja.webp'],
      ['Se revisa en 3D', 'Vista del estuche en 3D y exportación a video.', 'pf-ds-3d.webp'],
      ['Se imprime', 'Acomodo en hoja e impresión al 100 % o exportación a PDF, PNG y JPG.', 'pf-ds-qr.webp']]},
    'Licencias SoftGala': {id: 'licencias', pasos: [
      ['El cliente envía su ID de equipo', 'Cada instalación genera un identificador único.', 'pf-lc-clientes.webp'],
      ['Se genera la licencia', 'Mensual, anual, permanente o de prueba, con las funciones activadas por casilla.', 'pf-lc-generar.webp'],
      ['Se firma digitalmente', 'La firma impide alterarla y una licencia de un producto nunca activa otro.', 'pf-lc-licencia.webp'],
      ['Se activa sin servidor', 'El cliente pega la licencia y el programa la verifica solo.', 'pf-lc-licencia.webp']]},
    'SoftGala Centinela': {id: 'softgala-centinela', pasos: [
      ['Tu punto de venta', 'Sigues trabajando igual que siempre: comandas, cobros, cortes y cancelaciones.'],
      ['Conector Centinela', 'Un programa ligero en la PC de la sucursal consulta tu sistema cada 10 segundos, solo para leer.'],
      ['Nube segura SoftGala', 'Revisa cada movimiento contra tus reglas antifraude y guarda tus cortes y reportes.'],
      ['Tu portal', 'Desde el celular ves alertas, ventas, cortes y productos de todas tus sucursales.']]},
    'SoftGala Viewer': {id: 'softgala-viewer', pasos: [
      ['Conecta tu TV', 'Instalas la app en la Smart TV o en una cajita Android y la vinculas con un código de 6 letras.'],
      ['Toca y elige', 'En el panel tocas la pantalla y eliges foto, video, producto con precio, texto o carrusel.'],
      ['Aparece al instante', 'En segundos se ve en tus pantallas, todas cambiando juntas al mismo tiempo.']]},
    'SYS-BAR': {id: 'sys-bar', pasos: [
      ['La tablet es la caja', 'El punto de venta corre en una tablet Android y además funciona como servidor para las apps de los meseros.', 'pf-sysbar-pos.webp'],
      ['El mesero toma la orden', 'Entra con su nombre y PIN, elige una mesa libre y manda la orden a la barra. Cancelar o reimprimir pide el PIN del supervisor.', 'pf-sysbar-meseros.webp'],
      ['Alertas en la nube', 'El ERP revisa cada movimiento y avisa de cancelaciones, reimpresiones y descuentos sospechosos.', 'pf-sysbar-erp.webp'],
      ['Corte de caja por correo', 'Al cerrar el turno, el dueño recibe el corte con ventas, formas de pago y lo más vendido.', 'pf-sysbar-corte.webp']]},
    'SoftGala Check Campo': {id: 'check-campo', pasos: [
      ['Se registra al trabajador', 'Desde la tablet de la obra se guarda su rostro con la cámara y su huella con el lector.', 'pf-cc-registro.webp'],
      ['Checa en la obra', 'Al llegar y al salir pone su cara frente a la cámara o su dedo en el lector; solo desde la tablet de la obra.', 'pf-cc-checada.webp'],
      ['La empresa consulta en la nube', 'El ERP muestra entradas, retardos y faltas de todas las obras al momento, y se exporta a Excel.', 'pf-cc-erp.webp']]},
    'SoftGala Track': {id: 'softgala-track', pasos: [
      ['Se instala la app', 'En cada teléfono de la flotilla se instala la app, se protege con PIN y envía su ubicación de forma continua.', 'pf-track-app.webp'],
      ['La empresa ve su flotilla', 'Cada cliente entra a su panel y ve sus unidades en el mapa en tiempo real, con su estado.', 'pf-track-mapa.webp'],
      ['Varias empresas en una plataforma', 'Desde la cuenta MASTER se dan de alta los clientes, cada uno con su usuario y sus dispositivos.', 'pf-track-empresas.webp']]},
    'Chongqing Malatang': {id: 'chongqing', pasos: [
      ['Se pesa el bowl', 'El cliente arma su bowl y en caja la báscula USB manda el peso al sistema, que calcula el importe.', 'pf-cq-bascula.webp'],
      ['Un ticket por bowl', 'Cada bowl sale con su propio ticket y se suma a la cuenta de la mesa.', 'pf-cq-tickets.webp'],
      ['Meseros con su app', 'Los meseros toman bebidas y extras desde su teléfono y la orden se imprime en cocina.', 'pf-cq-comandero.webp'],
      ['Ventas en la nube', 'El ERP muestra la venta del día, los bowls vendidos y lo más pedido.', 'pf-cq-erp.webp']]},
    'SoftGala Hoteles': {id: 'softgala-hoteles', pasos: [
      ['Recepción de un vistazo', 'El rack muestra cada habitación: ocupada, libre, en limpieza, reservada o con salida hoy.', 'pf-ho-rack.webp'],
      ['Reservaciones', 'El calendario de los próximos días muestra quién llega a cada habitación y cuándo.', 'pf-ho-reservas.webp'],
      ['Caja en pesos y dólares', 'El turno de caja maneja fondo, tipo de cambio y cargos a habitación, y sigue cobrando aunque se caiga la red.', 'pf-ho-caja.webp']]},
    'SoftGala Market': {id: 'softgala-market', pasos: [
      ['Se importan los productos', 'Desde un respaldo de eleventa llegan productos, departamentos, proveedores y existencias.', 'pf-mk-importar.webp'],
      ['Se cobra con el lector', 'Se escanea, se cobra, se calcula el cambio y se imprime el ticket.', 'pf-mk-venta.webp'],
      ['Corte e inventario', 'Al cerrar el turno sale el corte de caja y el aviso de productos por pedir.', 'pf-mk-corte.webp']]},
    'Menú Golden Ramen': {id: 'golden-ramen', pasos: [
      ['El cliente escanea el QR', 'Cada mesa tiene un QR que abre el menú digital en el celular, en español, inglés o chino.', 'pf-gr-portada.webp'],
      ['Hojea el menú', 'Ramen, sushi, bentos y bebidas con fotos; en el ramen elige su base.', 'pf-gr-menu.webp'],
      ['Las TVs muestran el menú', 'Las pantallas del restaurante pasan los platillos con fotos grandes, administradas con SoftGala Viewer.', 'pf-gr-tv.webp']]},
    'Administración Miches y Drinks': {id: 'miches-y-drinks', pasos: [
      ['Lee los puntos de venta', 'Se conecta con permisos de solo consulta a Centinela y a SYS-BAR, sin modificarlos.', 'pf-md-conexiones.webp'],
      ['Junta los dos negocios', 'Ventas y cortes de Miches del Barrio y MicheLove Drinks en un solo resumen.', 'pf-md-resumen.webp'],
      ['Ingresos y egresos', 'Se registran los gastos de cada negocio para conocer la utilidad real.', 'pf-md-egresos.webp']]},
    'SoftGala Finanzas': {id: 'softgala-finanzas', pasos: [
      ['Se registra cada movimiento', 'Ingresos y egresos con su comprobante, y el resumen del mes al momento.', 'pf-fi-resumen.webp'],
      ['Se cotiza', 'Las propuestas económicas salen con el formato de SoftGala, listas en PDF.', 'pf-fi-cotizacion.webp'],
      ['Agenda de citas', 'Demos, instalaciones y juntas organizadas en un calendario.', 'pf-fi-agenda.webp'],
      ['También en la web', 'El ERP web permite consultar y capturar desde cualquier lugar.', 'pf-fi-acceso.webp']]},
    'SoftGala DevConsole': {id: 'softgala-devconsole', pasos: [
      ['Código y vista previa', 'El código queda a la izquierda y la vista previa en vivo a la derecha.', 'pf-dc-editor.webp'],
      ['La IA ayuda', 'Se le pide un cambio en español a Claude, Gemini o ChatGPT y se aplica al proyecto.', 'pf-dc-ia.webp'],
      ['Soporte a clientes', 'Con SoftGala Asistente se atiende a distancia el equipo de cada cliente.', 'pf-dc-remoto.webp']]},
    'Plataforma Multiagente': {id: 'multiagente', pasos: [
      ['Se conecta el proyecto', 'Un repositorio de GitHub y los modelos de IA que se quieran usar.', 'pf-ma-proyectos.webp'],
      ['Se arma el equipo', 'Agentes con rol, instrucciones y límites; un coordinador reparte el trabajo.', 'pf-ma-equipo.webp'],
      ['Proponen y se revisan', 'Cada agente propone, revisa a los demás y trabaja en su rama dentro de un entorno aislado.', 'pf-ma-cambios.webp'],
      ['Tú apruebas', 'Se revisan los cambios, se aprueban o se revierten, desde Windows o Android.', 'pf-ma-voz.webp']]}
  };
  const orden = ['softgala-centinela', 'softgala-viewer', 'sys-bar', 'softgala-track', 'hangar-421', 'chongqing', 'softgala-pos', 'farmacia-del-sol', 'softgala-market', 'softgala-hoteles', 'unio', 'miches-y-drinks', 'golden-ramen', 'enlace-movil', 'comandero-movil', 'sg-bd',
    'softgala-check', 'check-campo', 'reloj-checador', 'almacen-susushi', 'beast-mode', 'plaza-sendero', 'plaza-cachanilla',
    'michoacana', 'curall', 'preparatoria', 'soclinic', 'codigos-reyna', 'softgala-design', 'licencias', 'softgala-finanzas', 'softgala-devconsole', 'multiagente'];
  const P = window.SG_PROYECTOS;
  P.forEach(p => {
    const r = R[p.nombre] || {};
    p.id = r.id || p.nombre.toLowerCase().normalize('NFD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
    p.pasos = r.pasos || [];
    p.url = r.enlace || ('proyecto.html?p=' + p.id);
    p.mini = 'assets/portafolio/mini/' + p.id + '.webp';
  });
  P.sort((a, b) => {
    const ia = orden.indexOf(a.id), ib = orden.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
})();
