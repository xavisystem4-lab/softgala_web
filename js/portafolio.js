/* SoftGala — portafolio: datos de proyectos y maquetas de interfaz */
(function(){
  const IMG = 'assets/portafolio/';

  /* ---------- piezas para armar maquetas ---------- */
  const win = (titulo, cuerpo, url) =>
    `<div class="mk-win"><div class="mk-bar"><i></i><i></i><i></i>${url ? `<span class="mk-url">${url}</span>` : titulo}</div><div class="mk-body">${cuerpo}</div></div>`;
  const tel = cuerpo => `<div class="mk-phone"><div class="mk-main">${cuerpo}</div></div>`;
  const lado = (nombre, items, on = 0) =>
    `<div class="mk-side"><b>${nombre}</b>${items.map((t, i) => `<span class="${i === on ? 'on' : ''}">${t}</span>`).join('')}</div>`;
  const main = h => `<div class="mk-main">${h}</div>`;
  const cab = (t, s) => `<div class="mk-row" style="justify-content:space-between"><div><div class="mk-h">${t}</div>${s ? `<div class="mk-sub">${s}</div>` : ''}</div></div>`;
  const tiles = (arr, cols, cls = '') =>
    `<div class="mk-grid" style="grid-template-columns:repeat(${cols},1fr)">${arr.map((t, i) => `<div class="mk-tile ${cls && i % 3 === 0 ? cls : ''}">${t[0]}${t[1] ? `<em>${t[1]}</em>` : ''}</div>`).join('')}</div>`;
  const lista = arr => `<div class="mk-list">${arr.map(r => `<div class="mk-li"><span>${r[0]}</span>${r[1] || ''}</div>`).join('')}</div>`;
  const pill = (t, c = '') => `<span class="mk-pill ${c}">${t}</span>`;
  const btn = (t, g) => `<div class="mk-btn ${g ? 'g' : ''}">${t}</div>`;
  const barras = n => `<div class="mk-bars">${Array.from({length: n}, (_, i) => `<i style="height:${30 + ((i * 37) % 65)}%;animation-delay:${i * .15}s"></i>`).join('')}</div>`;
  const kpis = arr => `<div class="mk-kpis">${arr.map(k => `<div class="mk-kpi"><span class="mk-sub">${k[0]}</span><b>${k[1]}</b></div>`).join('')}</div>`;
  const ticket = (lineas, total) =>
    `<div class="mk-ticket"><b style="text-align:center">TICKET</b><hr>${lineas.map(l => `<div class="t"><span>${l[0]}</span><span>${l[1]}</span></div>`).join('')}<hr><div class="t"><b>TOTAL</b><b>${total}</b></div><div class="mk-btn" style="margin-top:auto">Cobrar</div></div>`;
  function qr(sem = 7){
    let s = sem, out = '';
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++){
      let on;
      const enOjo = (x < 7 && y < 7) || (x >= 14 && y < 7) || (x < 7 && y >= 14);
      if (enOjo){
        const ex = x >= 14 ? x - 14 : x, ey = y >= 14 ? y - 14 : y;
        on = ex === 0 || ex === 6 || ey === 0 || ey === 6 || (ex > 1 && ex < 5 && ey > 1 && ey < 5);
      } else on = rnd() > .5;
      out += `<i class="${on ? '' : 'b'}"></i>`;
    }
    return `<div class="mk-qr">${out}</div>`;
  }
  const huella = `<svg class="mk-huella" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M12 11c0 3-1 6-3 8"/><path d="M8.5 11a3.5 3.5 0 0 1 7 0c0 2.3-.3 4.4-1.2 6.3"/><path d="M5.6 12.5A6.5 6.5 0 0 1 18.4 10c.2 1.6.1 3.6-.4 5.6"/><path d="M4 9a8.5 8.5 0 0 1 15.4-3"/><path d="M14.5 19.5c.4-.8.7-1.7.9-2.6"/></svg>`;
  const cb = () => `<div class="mk-cb">${Array.from({length: 26}, (_, i) => `<i class="${(i * 7) % 5 === 0 ? 'g' : ''}"></i>`).join('')}</div>`;
  const mk = (h, a = '#2f6bff', a2 = '#6fa8ff') => ({tipo: 'mk', html: `<div class="mk" style="--a:${a};--a2:${a2}">${h}</div>`});
  const img = (src, alt, logo, fondo) => ({tipo: 'img', src: IMG + src, alt, logo, fondo});

  const proyectos = [];
  window.SG_PROYECTOS = proyectos;
  window.SG_MK = {win, tel, lado, main, cab, tiles, lista, pill, btn, barras, kpis, ticket, qr, huella, cb, mk, img, IMG};
})();
