// Botón «Instalar app»: usa la instalación del navegador y, si no la ofrece, explica los pasos
const Install = (() => {
  const WEB = 'https://sinaloa69522-cmd.github.io/Smart-Office/';
  const inClaude = () => !!window.claude, standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let ask = null, done = false, desk = null;
  const buttons = () => document.querySelectorAll('[data-install]').forEach(b => { b.hidden = done || standalone(); });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; done = false; buttons(); });
  addEventListener('appinstalled', () => { ask = null; done = true; buttons(); toast('Smart Office quedó instalada. Búscala en el menú Inicio o en tu pantalla principal.', 6000); });
  if (!inClaude() && 'serviceWorker' in navigator && self === top && /^https?:$/.test(location.protocol))
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('Sin modo sin conexión:', e)));
  useCap('desktop').then(async d => { if (!d?.install) return; const s = await d.install.state().catch(() => null); if (s === 'available') desk = d; if (s === 'installed') { done = true; buttons(); } });

  function steps() {
    const u = navigator.userAgent, ios = /iPad|iPhone|iPod/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1;
    if (ios) return ['Toca el botón Compartir del navegador.', 'Elige «Agregar a inicio».', 'Toca «Agregar».'];
    if (/Android/.test(u)) return ['Abre el menú del navegador (tres puntos).', 'Elige «Instalar app» o «Agregar a la pantalla principal».', 'Confirma con «Instalar».'];
    if (/Edg\//.test(u)) return ['Abre el menú de Edge (tres puntos, arriba a la derecha).', 'Entra en «Aplicaciones» o en «Más herramientas».', 'Elige instalar este sitio como aplicación.'];
    if (/Firefox\//.test(u)) return ['Abre esta misma página en Chrome o en Edge.', 'Pulsa de nuevo «Instalar app».'];
    if (/Chrome\//.test(u)) return ['Busca el icono de instalar a la derecha de la barra de direcciones y púlsalo.', 'Si no aparece, abre el menú (tres puntos), entra en «Enviar, guardar y compartir» y elige instalar la página como app.'];
    if (/Safari\//.test(u)) return ['Abre el menú Archivo de Safari.', 'Elige «Agregar al Dock».'];
    return ['Abre esta página en Chrome o en Edge.', 'Pulsa «Instalar app».'];
  }
  async function run() {
    if (desk) return desk.install.request().catch(() => {});
    if (ask) { const e = ask; ask = null; e.prompt(); await e.userChoice.catch(() => {}); return; }
    const li = a => `<ol style="margin:0;padding-inline-start:22px;display:grid;gap:8px">${a.map(s => `<li>${s}</li>`).join('')}</ol>`;
    if (inClaude()) return dialog({ title: 'Instalar Smart Office', ok: null, cancel: 'Cerrar', html: `<p>La app se instala desde su página web:</p>${li([`Abre <a href="${WEB}" target="_blank" rel="noopener" style="color:var(--link);overflow-wrap:anywhere">${WEB}</a> en Chrome o en Edge.`, 'Pulsa «Instalar app».'])}<p>Los archivos que tienes aquí no pasan solos. Para llevarlos, usa el botón Respaldo.</p>` });
    return dialog({ title: 'Instalar Smart Office', ok: null, cancel: 'Entendido', html: `<p>Sigue estos pasos en tu navegador:</p>${li(steps())}<p style="color:var(--mut)">Si ya la instalaste, ábrela desde el menú Inicio o tu pantalla principal.</p>` });
  }
  return { run, buttons };
})();
