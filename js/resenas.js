/* SoftGala — reseñas del portafolio: identificador de cada proyecto, orden en la cuadrícula
   y los pasos de «cómo funciona» que se muestran en proyecto.html?p=<id> */
(function(){
  const R = {
    'Hangar 421': {id: 'hangar-421', pasos: [
      ['Se instala el POS', 'La caja de Windows se instala en minutos y queda lista para vender, con el catálogo y el nombre de cada sucursal.'],
      ['El mesero toma la orden', 'Desde la app Android elige la mesa, agrega productos y notas, y la envía.'],
      ['Cocina la recibe al instante', 'La pantalla de cocina muestra cada comanda en tiempo real y marca cuando está lista.'],
      ['Se cobra y se reporta', 'La caja cobra, imprime el ticket y todo sube al panel en la nube; si se va el internet, sigue operando y sincroniza después.']]},
    'Soft Gala POS Restaurantes': {id: 'softgala-pos', pasos: [
      ['Cada quien entra con su cuenta', 'Ya sea mesero, cocina, caja o administrador, el sistema muestra solo las pantallas de su función.'],
      ['Se asignan mesas y se toma el pedido', 'Al abrir turno se asignan mesas a cada mesero; desde el mapa abre la mesa y captura la orden.'],
      ['Cocina trabaja en la pantalla KDS', 'Las órdenes llegan solas a la pantalla de cocina, junto con los pedidos de Uber Eats, Rappi y DiDi.'],
      ['Cobro, inventario y reportes', 'Al cobrar se descuenta el inventario por almacén y el dashboard muestra ventas, ocupación y platillos más vendidos.']]},
    'UNIO': {id: 'unio', pasos: [
      ['El croquis es la pantalla principal', 'Se ve el club tal como es: canchas, bar y barra, con cada mesa en su lugar.'],
      ['Clic en la mesa para abrir la cuenta', 'Se agregan productos en segundos y la mesa cambia de color según su estado.'],
      ['Ticket a la medida', 'El formato del ticket se ajusta desde un editor y se imprime al cobrar.'],
      ['Se instala como app', 'Funciona en el navegador o instalada como aplicación, en modo claro u oscuro.']]},
    'Farmacia del Sol': {id: 'farmacia-del-sol', pasos: [
      ['Servidor y cajas', 'Al instalar se elige qué equipo es el servidor; las demás cajas lo encuentran solas en la red local.'],
      ['Se abre el turno', 'El cajero captura el fondo de caja y el tipo de cambio del dólar del día.'],
      ['Se escanea y se cobra', 'Se busca por código de barras, nombre o principio activo; el sistema avisa de lotes por caducar y cobra en pesos o dólares.'],
      ['Autorizaciones con PIN', 'Descuentos o cambios de precio piden el PIN de un supervisor y quedan en la bitácora con usuario y equipo.'],
      ['Ticket y cajón', 'Imprime directo en la térmica, abre el cajón y la venta se refleja en inventario y reportes.']]},
    'Enlace Móvil SoftGala': {id: 'enlace-movil', pasos: [
      ['Se instala en la PC del restaurante', 'Detecta SoftRestaurant 11 y su base de datos de forma automática.'],
      ['Los celulares se enlazan', 'Los meseros se conectan por el Wi-Fi del restaurante; el panel muestra cada teléfono conectado.'],
      ['Recibe y registra las comandas', 'Cada orden que llega del celular se registra en SoftRestaurant sin que el teléfono toque la base de datos.'],
      ['Ticket, cajón y licencia', 'Imprime el ticket con el formato configurado y se actualiza con un botón.']]},
    'Comandero Móvil SoftGala': {id: 'comandero-movil', pasos: [
      ['El mesero entra con su contraseña', 'Es la misma que usa en SoftRestaurant; no hay que configurar nada.'],
      ['Elige la mesa y captura', 'Ve las mesas abiertas, agrega productos con modificadores y notas.'],
      ['Envía a cocina', 'La comanda viaja por Enlace Móvil y se registra en SoftRestaurant al instante.'],
      ['Sin pedidos duplicados', 'Si falla la señal, la app se reconecta sola y no repite la comanda.']]},
    'SG-BD': {id: 'sg-bd', pasos: [
      ['Se entra con PIN', 'La app pide un PIN de 6 dígitos y la licencia queda ligada al dispositivo.'],
      ['Se carga el menú', 'Se importa desde un archivo o se toma una foto del menú impreso.'],
      ['Se revisa y corrige', 'Se editan grupos, productos y precios antes de guardar.'],
      ['Se exporta a SoftRestaurant', 'El menú queda listo para SoftRestaurant 10 u 11.']]},
    'SOFTGALA CHECK': {id: 'softgala-check', pasos: [
      ['El empleado pone su dedo', 'El lector de huella registra la entrada o salida con fecha y hora exactas.'],
      ['El sistema calcula', 'Aplica turnos, retardos, faltas e incidencias de cada empleado.'],
      ['Se genera la nómina', 'Con reglas configurables y exportación a Excel.'],
      ['Se consulta en la nube', 'Funciona sin internet y sincroniza con un ERP web para consultar desde cualquier lugar.']]},
    'Reloj Checador ZKTeco': {id: 'reloj-checador', pasos: [
      ['Se conecta al reloj', 'La app se comunica por red local con los relojes ZKTeco.'],
      ['Descarga las checadas', 'Trae los registros de cada empleado y los guarda en una base local.'],
      ['Sigue sin internet', 'Si se cae la conexión no se detiene; guarda todo en el equipo.'],
      ['Sincroniza con la nube', 'Cuando hay internet sube la asistencia al panel en línea.']]},
    'Almacén Susushi': {id: 'almacen-susushi', pasos: [
      ['Inventario por áreas', 'El almacén central organiza los productos: insumos secos, bebidas, pescados y mariscos, desechables…'],
      ['Se arma el pedido', 'Desde el almacén se prepara el pedido de cada sucursal.'],
      ['Se envía a la sucursal', 'La sucursal ve el pedido y confirma lo que recibió.']]},
    'Beast Mode Gimnasio': {id: 'beast-mode', pasos: [
      ['Alta del socio', 'Se registra con foto y se le genera su credencial con QR.'],
      ['Acceso en la entrada', 'El kiosco lee el QR y registra entrada y salida, validando la membresía.'],
      ['Cobro y punto de venta', 'Membresías y productos en pesos o dólares, con inventario y cortes de caja.'],
      ['Avisos automáticos', 'Correos de vencimiento y cumpleaños, y un tablero con los indicadores del día.']]},
    'Mapa Virtual Plaza La Cachanilla': {id: 'plaza-cachanilla', enlace: 'plaza-cachanilla.html'},
    'Directorio 3D Plaza Sendero': {id: 'plaza-sendero', enlace: 'plaza-sendero.html', pasos: [
      ['Busca la tienda', 'En el kiosco táctil, por nombre o por categoría.'],
      ['Ve la ruta en 3D', 'El mapa dibuja el camino animado desde «Usted está aquí» y lo explica con voz.'],
      ['Sigue en su celular', 'Con el QR se lleva la ruta paso a paso, con brújula.'],
      ['La plaza lo actualiza', 'Desde el panel se editan tiendas, promociones y cartelera.']]},
    'La Michoacana Río Presidio': {id: 'michoacana', pasos: [
      ['El cliente acerca su celular', 'El póster del local tiene NFC y QR que abren el menú al instante.'],
      ['Ve el menú completo', 'Por categorías, con fotos, precios y vista 3D de productos.'],
      ['Llega o califica', 'Botones para llegar con Google Maps y dejar su reseña en Google.'],
      ['El dueño lo actualiza', 'Desde su panel cambia productos, precios, fotos y promociones.']]},
    'CurAll Medical & Mobile Group': {id: 'curall', pasos: [
      ['El paciente conoce el servicio', 'Consulta los servicios a domicilio y por videollamada en español o inglés.'],
      ['Revisa su cobertura', 'El sitio explica qué programas de salud pueden cubrir la atención.'],
      ['Solicita su visita', 'Llena el formulario con su seguro y el servicio de interés, o llama con un toque.'],
      ['El equipo da seguimiento', 'El personal entra a la plataforma interna con su cuenta para atender las solicitudes.']]},
    'Sistema Escolar Preparatoria': {id: 'preparatoria', pasos: [
      ['Se cargan alumnos y preguntas', 'De forma masiva desde Excel, Word o PDF.'],
      ['El alumno presenta en línea', 'Entra con un código de acceso y el examen se califica solo.'],
      ['Supervisión en vivo', 'El aplicador ve en tiempo real a cada alumno y las alertas antifraude.'],
      ['Control escolar y pagos', 'Expedientes, adeudos, cortes de caja y certificados, con 7 roles y permisos.']]},
    'SOCLINIC': {id: 'soclinic', pasos: [
      ['El laboratorio emite el resultado', 'El documento impreso lleva un código QR y un folio único.'],
      ['El paciente lo escanea', 'Abre la página de validación en español o inglés.'],
      ['Se verifica el código', 'El sistema confirma que el documento es auténtico.'],
      ['Descarga el PDF firmado', 'El paciente obtiene su resultado original de forma segura.']]},
    'Sistema de Códigos Reyna': {id: 'codigos-reyna', pasos: [
      ['Se importan productos', 'Nombre y precio desde Excel, o se capturan uno por uno.'],
      ['Se elige el tipo de etiqueta', 'Código de barras o QR, y cuántas copias de cada una.'],
      ['Vista previa e impresión', 'En hoja carta o en impresora térmica Bluetooth.']]},
    'Soft-Gala Design': {id: 'softgala-design', pasos: [
      ['Se elige la pieza', 'Mini CD, llavero NFC o tarjeta, a tamaño real.'],
      ['Se diseña', 'Con herramientas tipo CorelDRAW, SVG y generador de QR para URL, WhatsApp o Wi-Fi.'],
      ['Se revisa en 3D', 'Vista del estuche en 3D y exportación a video.'],
      ['Se imprime', 'Acomodo en hoja e impresión al 100 % o exportación a PDF, PNG y JPG.']]},
    'Licencias SoftGala': {id: 'licencias', pasos: [
      ['El cliente envía su ID de equipo', 'Cada instalación genera un identificador único.'],
      ['Se genera la licencia', 'Mensual, anual, permanente o de prueba, con las funciones activadas por casilla.'],
      ['Se firma digitalmente', 'La firma impide alterarla y una licencia de un producto nunca activa otro.'],
      ['Se activa sin servidor', 'El cliente pega la licencia y el programa la verifica solo.']]},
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
      ['La tablet es la caja', 'El POS corre en una tablet Android y además funciona como servidor para los meseros.'],
      ['El mesero toma la orden', 'Desde su app manda la orden a la barra; cancelar o reimprimir pide el PIN del supervisor.'],
      ['Se imprime y se cobra', 'Tickets en térmica Bluetooth y el inventario de bebidas se descuenta solo.'],
      ['El dueño lo ve en la nube', 'El ERP muestra ventas de cada sucursal, alertas antifraude y el corte de caja por correo.']]},
    'SoftGala Check Campo': {id: 'check-campo', pasos: [
      ['Se registra al trabajador', 'Desde la tablet de la obra se guarda su rostro y su huella.'],
      ['Checa en la obra', 'Al llegar y al salir pone su cara frente a la cámara o su dedo en el lector.'],
      ['Sube a la nube', 'Cada checada se guarda con fecha, hora y obra.'],
      ['La empresa consulta', 'En el ERP se ven entradas, salidas, retardos y faltas de todas las obras.']]},
    'SoftGala Track': {id: 'softgala-track', pasos: [
      ['Se instala la app', 'En cada teléfono de la flotilla se instala la app y se protege con PIN.'],
      ['Envía su ubicación', 'La app manda la ubicación de forma continua al servidor.'],
      ['La empresa lo ve en el mapa', 'Cada cliente entra a su panel con usuario y contraseña y ve sus unidades en tiempo real.']]},
    'Chongqing Malatang': {id: 'chongqing', pasos: [
      ['El cliente arma su bowl', 'Elige sus ingredientes y lleva el bowl a la caja.'],
      ['Se pesa en la báscula', 'La báscula USB manda el peso al sistema y se calcula el importe.'],
      ['Se carga a la mesa', 'Cada bowl sale con su ticket y se suma a la cuenta de la mesa.'],
      ['Meseros y nube', 'Los meseros toman bebidas y extras desde su app y las ventas se consultan en el ERP.']]},
    'SoftGala Hoteles': {id: 'softgala-hoteles', pasos: [
      ['Se instala en cada hotel', 'Con su instalador .exe, conectado a una nube central.'],
      ['Recepción y reservas', 'Habitaciones, reservaciones y huéspedes desde un solo tablero.'],
      ['Caja y punto de venta', 'Cobra en pesos o dólares y sigue funcionando aunque se caiga la red.'],
      ['La cadena en un lugar', 'La dirección ve todos los hoteles juntos desde la nube.']]},
    'SoftGala Market': {id: 'softgala-market', pasos: [
      ['Se importan los productos', 'Desde un respaldo de eleventa o capturándolos.'],
      ['Se cobra con el lector', 'Se escanea, se cobra y se imprime el ticket.'],
      ['Inventario y proveedores', 'Las existencias se descuentan solas y se registran las compras.'],
      ['Corte de caja', 'Al cerrar el turno se genera el corte y los reportes.']]},
    'Frenos y Suspensiones Los Olivos': {id: 'frenos-los-olivos', pasos: [
      ['Llega el vehículo', 'Se registra desde la app Android de recepción.'],
      ['Se cotiza', 'El sistema arma la cotización en PDF para el cliente.'],
      ['Orden de trabajo', 'El mecánico trabaja y se da seguimiento a cada orden.'],
      ['Se cobra', 'Punto de venta, inventario de refacciones, caja y reportes.']]},
    'SoftGala Kiosco': {id: 'softgala-kiosco', pasos: [
      ['El cliente toca la pantalla', 'Ve el menú con fotos grandes y elige sus platillos.'],
      ['Arma su pedido', 'Agrega extras y ve su carrito al momento.'],
      ['Paga y recoge', 'Paga, recibe su ticket y el pedido llega a cocina.']]},
    'Menú Golden Ramen': {id: 'golden-ramen', pasos: [
      ['El cliente escanea el QR', 'Cada mesa tiene un QR que abre la revista digital del menú.'],
      ['Hojea el menú', 'Ramen, sushi, bentos y bebidas, con fotos y las dos sucursales.'],
      ['Las TVs muestran el menú', 'Las pantallas del restaurante pasan el menú animado y se cambian desde el celular.']]},
    'Administración Miches y Drinks': {id: 'miches-y-drinks', pasos: [
      ['Lee los puntos de venta', 'Se conecta con permisos de solo consulta a Centinela y a SYS-BAR.'],
      ['Junta la información', 'Ventas, cortes, ingresos y egresos de los dos negocios en un solo lugar.'],
      ['El dueño decide', 'Ve el resumen de la semana y de cada sucursal.']]},
    'SoftGala Finanzas': {id: 'softgala-finanzas', pasos: [
      ['Se registra cada movimiento', 'Ingresos y egresos con su comprobante.'],
      ['Se cotiza', 'Las propuestas económicas salen con el formato de SoftGala.'],
      ['Agenda y socios', 'Citas del día y aportaciones de los socios.'],
      ['Se consulta en la web', 'El panel web muestra todo desde cualquier lugar.']]},
    'SoftGala DevConsole': {id: 'softgala-devconsole', pasos: [
      ['Se abre el proyecto', 'El código queda a un lado y la vista previa en vivo al otro.'],
      ['La IA ayuda', 'Se trabaja con Claude, Gemini o ChatGPT desde la misma ventana.'],
      ['Soporte a clientes', 'Con SoftGala Asistente se atiende el equipo del cliente a distancia.']]},
    'Plataforma Multiagente': {id: 'multiagente', pasos: [
      ['Se conecta el proyecto', 'Un repositorio de GitHub y los modelos de IA que se quieran usar.'],
      ['Se arma el equipo', 'Agentes con rol, instrucciones y límites; un coordinador reparte el trabajo.'],
      ['Proponen y se revisan', 'Cada agente propone, revisa a los demás y trabaja en su rama dentro de un entorno aislado.'],
      ['Tú apruebas', 'Se revisan los cambios, se aprueban o se revierten, desde Windows o Android.']]}
  };
  const orden = ['softgala-centinela', 'softgala-viewer', 'sys-bar', 'softgala-track', 'hangar-421', 'chongqing', 'softgala-pos', 'farmacia-del-sol', 'softgala-market', 'softgala-hoteles', 'unio', 'miches-y-drinks', 'golden-ramen', 'frenos-los-olivos', 'softgala-kiosco', 'enlace-movil', 'comandero-movil', 'sg-bd',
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
