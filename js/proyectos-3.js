/* SoftGala — proyectos (parte 3): agregados en noviembre 2026 */
(function(){
  const {win, tel, lado, main, cab, tiles, lista, pill, btn, barras, kpis, mk, img, IMG} = window.SG_MK;
  window.SG_PROYECTOS.push(
    {
      nombre: 'Farmacia del Sol', sitio: 'conoce/farmacia-del-sol.html', tipo: 'Punto de venta para farmacia', cliente: 'Farmacia del Sol',
      f: ['pos', 'escritorio', 'hardware'],
      desc: 'Punto de venta para Windows hecho para farmacia que cobra en pesos o dólares, controla lotes y caducidades, y enlaza varias cajas por la red local con un equipo que funciona como servidor. Los permisos se revisan en el servidor y cada acción queda registrada.',
      puntos: ['Cobro en MXN y USD con tipo de cambio por turno', 'Inventario por zona y lote, con alertas y bloqueo de caducados', 'Varias cajas enlazadas a un servidor en la red local', 'Descuentos y cambios de precio con PIN de supervisor', 'Impresión directa en térmica y apertura de cajón', 'Importa respaldos de eleventa'],
      tec: ['C# · .NET 8', 'ASP.NET Core', 'SQLite / PostgreSQL', 'WebView2'],
      vistas: [
        img('farmacia-venta.webp', 'Pantalla de venta del punto de venta Farmacia del Sol'),
        img('pf-fs-caducidades.webp', 'Lotes y caducidades en Farmacia del Sol'),
        img('pf-fs-red.webp', 'Cajas en red y bitácora de autorizaciones'),
        img('farmacia-turno.webp', 'Apertura de turno con fondo de caja y tipo de cambio'),
        img('farmacia-acceso.webp', 'Pantalla de acceso de Farmacia del Sol')
      ]
    },
    {
      nombre: 'Directorio 3D Plaza Sendero', tipo: 'Directorio 3D interactivo de plaza comercial', cliente: 'Plaza Sendero Mexicali',
      f: ['web', 'hardware'],
      desc: 'Kiosco táctil con el mapa 3D de Plaza Sendero. El visitante busca una tienda y el sistema le dibuja la ruta animada, se la explica con voz en español y, con el QR, lo sigue guiando desde su celular. Incluye la cartelera del cine y un panel para que la plaza actualice el directorio.',
      puntos: ['Mapa 3D que se gira y acerca con los dedos', 'Rutas animadas, recorrido en primera persona y voz en español', 'Navegación paso a paso en el celular con brújula', 'Cartelera de Cinépolis y promociones destacadas', 'Panel de administración y funcionamiento sin internet'],
      tec: ['Web', 'Three.js', 'Firebase', 'Firestore'],
      vistas: [
        img('sendero-mapa.webp', 'Mapa 3D del directorio de Plaza Sendero'),
        img('sendero-inicio.webp', 'Pantalla de bienvenida del kiosco de Plaza Sendero'),
        img('sendero-movil.webp', 'Directorio de Plaza Sendero en el celular')
      ]
    },
    {
      nombre: 'Soft Gala POS Restaurantes', tipo: 'Punto de venta en la nube para restaurantes', cliente: 'Producto SoftGala para restaurantes',
      f: ['pos', 'web'],
      desc: 'Sistema web para operar un restaurante completo desde un solo lugar y en tiempo real: mapa de mesas, toma de pedido, pantalla de cocina, cobro, inventario y reportes. Cada persona entra con su cuenta y ve solo lo que corresponde a su función.',
      puntos: ['Mapa de mesas con asignación por mesero', 'Pantalla de cocina (KDS) con las órdenes al instante', 'Almacenes, inventario y alta de productos', 'Pedidos de Uber Eats, Rappi y DiDi en el mismo sistema', 'Reservas, turnos del personal, facturación y reportes'],
      tec: ['Web', 'JavaScript', 'Supabase'],
      vistas: [
        img('pos-acceso.webp', 'Pantalla de acceso de Soft Gala POS'),
        mk(win('Soft Gala POS · Dashboard',
          lado('SOFT GALA', ['Dashboard', 'Mapa de mesas', 'Toma de pedido', 'Cocina · KDS', 'Inventario', 'Reportes']) +
          main(cab('Dashboard', 'Hoy · MXN') + kpis([['Ventas hoy', '$18,420'], ['Mesas ocupadas', '9 / 14'], ['En cocina', '6']]) + barras(12) +
            lista([['Mesa 4 · Ana', pill('Cuenta')], ['Mesa 9 · Luis', pill('En cocina', 'w')]]))
        , 'pos.softgala.net'), '#1f5cff', '#6fa8ff'),
        mk(`<div class="mk-duo">${win('', main(cab('Mapa de mesas', 'Salón principal') + tiles([['Mesa 1', ''], ['Mesa 2', '$340'], ['Mesa 3', ''], ['Mesa 4', '$515'], ['Mesa 5', ''], ['Mesa 6', '$120'], ['Barra', ''], ['Terraza 1', '$260']], 4, 'c')), 'Mapa de mesas')}</div>`, '#1f5cff', '#6fa8ff')
      ]
    },
    {
      nombre: 'Plataforma Multiagente', tipo: 'Agentes de IA para desarrollo de software', cliente: 'Herramienta propia de SoftGala',
      f: ['escritorio', 'android', 'web'],
      desc: 'Plataforma para continuar proyectos de software con un equipo de agentes de inteligencia artificial desde Windows o Android. El trabajo corre en un servidor siempre encendido, así que avanza aunque se cierre la laptop, y cada cambio se revisa y aprueba antes de integrarse.',
      puntos: ['Conecta repositorios de GitHub y varios proveedores de IA', 'Equipo de agentes: propuestas, revisión cruzada y coordinador', 'Cada agente trabaja en su rama y en un entorno aislado', 'Revisión de cambios, aprobación y reversión con un clic', 'Instrucciones por voz, app de Windows y APK de Android'],
      tec: ['TypeScript', 'React', 'Electron', 'Capacitor', 'Docker'],
      vistas: [
        img('multiagente-logo.svg', 'Logotipo de la Plataforma Multiagente', true, 'radial-gradient(circle,#1e3a6b,#070b16 72%)'),
        mk(win('Plataforma Multiagente · Proyecto',
          lado('AGENTES', ['Proyectos', 'Agentes', 'Modelos IA', 'Auditoría']) +
          main(cab('Continuar proyecto', 'Equipo de agentes · ronda 2 de 3') +
            lista([['Coordinador', pill('Síntesis')], ['Agente backend', pill('Propuesta lista')], ['Agente interfaz', pill('Revisando', 'w')], ['Agente pruebas', pill('Validando', 'w')]]) +
            `<div class="mk-row" style="margin-top:auto">${btn('Ver cambios', 1)}${btn('Aprobar')}</div>`)
        ), '#3a66a8', '#8fb4ff')
      ]
    },
    {
      nombre: 'CurAll Medical & Mobile Group', tipo: 'Sitio web y plataforma para grupo médico', cliente: 'CurAll · Montclair, California',
      f: ['web'],
      desc: 'Sitio web bilingüe para un grupo médico que da consultas a domicilio y por videollamada, con formulario para solicitar la primera visita. Se complementa con una plataforma interna con acceso protegido para el equipo de CurAll.',
      puntos: ['Español e inglés con un botón, y modo claro u oscuro', 'Servicios, cobertura de seguros y datos de contacto', 'Formulario para solicitar visita con seguro y servicio de interés', 'Botón para llamar directo desde el celular', 'Plataforma interna con acceso por correo y contraseña'],
      tec: ['Firebase Hosting', 'Firestore', 'Firebase Auth'],
      vistas: [
        img('curall-sitio.webp', 'Página principal del sitio de CurAll'),
        img('curall-servicios.webp', 'Sección de servicios del sitio de CurAll'),
        img('curall-acceso.webp', 'Acceso a la plataforma interna de CurAll')
      ]
    }
  );
})();
