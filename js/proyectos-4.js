/* SoftGala — proyectos (parte 4): novedades de diciembre 2026 */
(function(){
  const {img} = window.SG_MK;
  window.SG_PROYECTOS.push(
    {
      nombre: 'SoftGala Centinela', tipo: 'Alertas antifraude y cortes de caja para restaurantes', cliente: 'Producto SoftGala · Novedad',
      novedad: true,
      sitio: 'https://softgala-centinela.netlify.app/conoce-centinela.html',
      f: ['web', 'escritorio'],
      desc: 'Conecta el punto de venta del restaurante a la nube y lo vigila las 24 horas: avisa de cancelaciones, reimpresiones y descuentos sospechosos, y muestra al dueño sus ventas, cortes de caja y mesas abiertas al instante, desde su celular y sin cambiar su sistema.',
      puntos: ['Alertas antifraude de reimpresiones, reaperturas, cancelaciones y descuentos', 'Monitor de ventas y mesas abiertas en tiempo real', 'Cortes de caja enviados por correo y WhatsApp', 'Varias sucursales en un solo portal con usuario y contraseña', 'Conector de solo lectura: tus datos no se modifican'],
      tec: ['C# · .NET 8', 'React · TypeScript', 'Supabase', 'SoftRestaurant'],
      vistas: [
        img('centinela-alertas.webp', 'Alertas antifraude en el portal de SoftGala Centinela'),
        img('centinela-monitor.webp', 'Monitor de ventas en tiempo real de SoftGala Centinela'),
        img('centinela-corte.webp', 'Corte de caja generado por SoftGala Centinela')
      ]
    },
    {
      nombre: 'SoftGala Viewer', tipo: 'Menús digitales en varias pantallas', cliente: 'Producto SoftGala · Novedad',
      novedad: true,
      sitio: 'https://softgala-viewer.netlify.app/conoce-softgala-viewer.html',
      f: ['web', 'android', 'hardware'],
      desc: 'Convierte las TVs de un restaurante o bar en menús digitales que se cambian en segundos desde el celular. Junta varias pantallas como una sola, divídelas y agrega cintillos con promociones y publicidad, todo coordinado al mismo segundo y desde cualquier lugar.',
      puntos: ['Cambia precios y promociones en segundos desde celular, tablet o computadora', 'Varias pantallas juntas como una sola imagen o cada una por separado', 'Fotos, videos, productos con precio, textos y videos de YouTube', 'Cintillos en movimiento con promociones y patrocinadores', 'Sigue mostrando lo último aunque falle el internet'],
      tec: ['React · TypeScript', 'PWA', 'Android TV', 'Supabase'],
      vistas: [
        img('viewer-restaurante.webp', 'Dos pantallas juntas mostrando un menú con SoftGala Viewer'),
        img('viewer-bar.webp', 'Cuatro pantallas de bar coordinadas con SoftGala Viewer'),
        img('viewer-acceso.webp', 'Pantalla de acceso del panel de SoftGala Viewer')
      ]
    }
  );
})();
