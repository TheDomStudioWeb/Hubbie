/* =====================================================================
   Hubbie · Pantalla
   Une la voz, el motor y el Hub: tocar → escuchar → entender → responder.
   ===================================================================== */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cfg = Voz.cfg;
  if (cfg.seguida == null) cfg.seguida = true;
  let ocupado = false;

  /* ── Vistas ─────────────────────────────────────────────────── */
  function mostrar() {
    const u = Hub.usuario();
    $('vIngreso').classList.toggle('hidden', !!u);
    $('vApp').classList.toggle('hidden', !u);
    if (!u) return prepararIngreso();
    $('chipU').textContent = u.nombre + (u.rol ? ' · ' + u.rol : '');
    const h = new Date().getHours();
    $('saludo').textContent = `${h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches'}, ${String(u.nombre).split(' ')[0]}`;
    Hub.datos(true).catch(() => {});
    if (Voz.NATIVO) Voz.preparar().then(() => { if (cfg.activa) Voz.activacion(true); }).catch(() => {});
  }
  async function prepararIngreso() {
    const sel = $('iUsuario');
    try {
      const L = await Hub.usuarios();
      const ult = Hub.ls.get('hubbie_ultimo', '');
      sel.innerHTML = '<option value="">Elegí tu usuario</option>' + L.map(u => `<option ${u.nombre === ult ? 'selected' : ''}>${esc(u.nombre)}</option>`).join('');
    } catch (e) { sel.innerHTML = '<option value="">Sin conexión con el Hub</option>'; }
  }
  $('bEntrar').onclick = async () => {
    const nombre = $('iUsuario').value, clave = $('iClave').value;
    if (!nombre || !clave) { $('iError').textContent = 'Elegí tu usuario y escribí la clave.'; return; }
    $('bEntrar').disabled = true; $('iError').textContent = '';
    try { await Hub.entrar(nombre, clave); Hub.ls.set('hubbie_ultimo', nombre); $('iClave').value = ''; mostrar(); }
    catch (e) { $('iError').textContent = { clave_incorrecta: 'La clave no es correcta.', usuario_invalido: 'Ese usuario no está activo.', demasiados_intentos: 'Demasiados intentos. Esperá unos minutos.' }[e.message] || 'No se pudo entrar. Revisá la conexión.'; }
    finally { $('bEntrar').disabled = false; }
  };
  $('iClave').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('bEntrar').click(); });
  Hub.alSalir(() => mostrar());

  /* ── Charla en pantalla ───────────────────────────────────────── */
  const charla = $('charla');
  function burbuja(texto, quien) {
    $('vacio') && $('vacio').remove();
    document.body.classList.add('conCharla'); document.body.classList.remove('verChips');
    const d = document.createElement('div');
    d.className = 'burbuja ' + quien;
    d.textContent = texto;
    charla.appendChild(d);
    recortar(); charla.scrollTop = charla.scrollHeight;
  }
  const ICO = {
    tel: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20l1.3-5.2A8.4 8.4 0 1 1 21 11.5z"/></svg>',
    ir: '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9"/></svg>'
  };
  function tarjeta(t) {
    if (!t || !t.filas || !t.filas.length) return;
    const d = document.createElement('div');
    d.className = 'tarjeta';
    d.innerHTML = `<h3><span>${esc(t.titulo)}</span><span>${t.filas.length}</span></h3>` + t.filas.slice(0, 20).map(f => {
      const tel = f.tel ? String(f.tel).replace(/\D/g, '') : '';
      return `<div class="fila ${f.marca || ''}"><div class="tx"><div class="t">${esc(f.t)}</div><div class="s">${esc(f.s || '')}</div></div>`
        + (tel ? `<a href="tel:${tel}"${f.ref ? ` data-tabla="${esc(f.ref.tabla)}" data-id="${esc(f.ref.id)}" data-cliente="${esc(f.t)}"` : ''} aria-label="Llamar">${ICO.tel}</a><a href="https://wa.me/549${tel}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICO.wa}</a>` : '')
        + (f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener" aria-label="Ver">${ICO.ir}</a>` : '') + '</div>';
    }).join('');
    charla.appendChild(d);
    recortar(); charla.scrollTop = charla.scrollHeight;
  }
  function recortar() { while (charla.children.length > 30) charla.removeChild(charla.firstChild); }

  /* ── Estado del botón ─────────────────────────────────────────── */
  const ESTADOS = { quieto: '', escucha: 'Te escucho…', piensa: 'Un momento…', habla: '' };
  // La llave cambia de cara según lo que está haciendo Hubbie
  (function () {
    const c = document.createElement('style'); c.textContent = HubbieLlave.css; document.head.appendChild(c);
    ['cara', 'caraGrande', 'caraIngreso'].forEach(id => { const e = $(id); if (e) e.innerHTML = HubbieLlave.svg(); });
  })();
  function estado(s) {
    document.body.dataset.st = s; $('estado').textContent = ESTADOS[s] || '';
    ['cara', 'caraGrande'].forEach(id => { const e = $(id); if (e) e.className = 'hb-' + s; });
  }
  Voz.alParcial((t) => { $('parcial').textContent = t; });

  /* ── El ciclo: escuchar → entender → responder ────────────────── */
  let noEntendi = 0, escrito = null;
  async function turno(textoEscrito, seguida) {
    if (ocupado) return;
    ocupado = true;
    let texto = textoEscrito;
    try {
      if (texto == null) {
        estado('escucha'); $('parcial').textContent = '';
        try { texto = await Voz.escuchar(seguida ? 7000 : 12000); }
        catch (e) {
          estado('quieto'); $('parcial').textContent = ''; ocupado = false;
          if (seguida) return; // en la conversación seguida, un error del micrófono solo la cierra
          return aviso(/permiso/i.test(e.message) ? 'Necesito permiso para usar el micrófono.' : 'No pude usar el micrófono. Probá de nuevo.');
        }
      }
      $('parcial').textContent = '';
      // Si mientras escuchaba escribió algo, vale lo escrito
      if (escrito != null && textoEscrito == null) { texto = escrito; escrito = null; textoEscrito = texto; }
      if (!texto || !texto.trim()) { estado('quieto'); ocupado = false; return; }
      burbuja(texto, 'yo');
      estado('piensa');
      const r = await Motor.procesar(texto);
      if (!r) { estado('quieto'); ocupado = false; return; }
      burbuja(r.decir, 'hb');
      tarjeta(r.tarjeta);
      estado('habla');
      const hablando = Voz.decir(r.decir);
      if (r.accion) setTimeout(() => accion(r.accion), r.accion.tipo === 'url' ? 900 : 1400);
      await hablando;
      estado('quieto');
      ocupado = false;
      // Si Hubbie hizo una pregunta, el micrófono se abre solo para la respuesta
      // Conversación seguida: después de responder vuelve a escuchar; si nadie habla, se cierra sola
      if (/^No te entendí/.test(r.decir)) Hub.anotarFrase(texto);
      noEntendi = /^No te entendí/.test(r.decir) ? noEntendi + 1 : 0;
      if (cfg.seguida && !textoEscrito && !r.accion && !r.fin && noEntendi < 3) setTimeout(() => turno(null, true), 300);
    } catch (e) { console.error(e); estado('quieto'); ocupado = false; }
  }
  function aviso(t) { burbuja(t, 'hb'); Voz.decir(t); }
  function accion(a) {
    if (a.llamada) HubbieDespues.llamada(a.llamada.tabla, a.llamada.item);
    if (a.tipo === 'url') { try { window.open(a.url, '_system'); } catch (e) { location.href = a.url; } }
    if (a.tipo === 'hub') Hub.abrirHub(a.ruta);
    if (a.tipo === 'salir') Hub.salir();
  }

  $('bMic').onclick = async () => {
    const st = document.body.dataset.st;
    if (st === 'habla') { await Voz.callar(); estado('quieto'); return; }
    if (st === 'escucha') { await Voz.parar(); return; }
    if (st === 'piensa') return;
    turno();
  };
  Voz.alActivado(() => { if (!ocupado) { if (navigator.vibrate) navigator.vibrate(40); turno(); } });
  $('fEscribir').onsubmit = async (e) => {
    e.preventDefault(); const t = $('iTexto').value.trim(); if (!t) return; $('iTexto').value = ''; $('iTexto').blur();
    const st = document.body.dataset.st;
    if (st === 'escucha') { escrito = t; await Voz.parar(); return; }  // corta la escucha y usa lo escrito
    if (st === 'habla') { await Voz.callar(); }
    if (ocupado) { setTimeout(() => turno(t), 400); return; }
    turno(t);
  };
  $('chips').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) turno(b.textContent); });
  $('bChips').onclick = () => document.body.classList.toggle('verChips');

  /* ── Ajustes ───────────────────────────────────────────────── */
  const abrir = (on) => document.body.classList.toggle('abierta', on);
  $('bAjustes').onclick = async () => {
    $('aActiva').checked = !!cfg.activa; $('aMotor').value = cfg.motor || 'vosk'; $('aRate').value = cfg.rate || 1.05; $('aSeguida').checked = cfg.seguida !== false;
    const n = Hub.pendientes(); $('aPend').textContent = n ? `${n} ${n === 1 ? 'cambio espera' : 'cambios esperan'} conexión` : 'Ninguno';
    $('aActiva').disabled = !Voz.NATIVO;
    const L = await Voz.voces();
    $('aVoz').innerHTML = '<option value="">La del teléfono</option>' + L.map(v => `<option value="${esc(v.engine + '|' + v.name)}" ${v.name === cfg.voz ? 'selected' : ''}>${esc(v.display || v.lang)} · ${esc(v.name)}${v.network ? ' (internet)' : ''}</option>`).join('');
    abrir(true);
  };
  $('velo').onclick = () => abrir(false);
  $('aActiva').onchange = async (e) => { try { await Voz.activacion(e.target.checked); } catch (x) { e.target.checked = false; aviso('No pude activar la escucha de «Hola Hubbie».'); } };
  $('aMotor').onchange = (e) => { cfg.motor = e.target.value; Voz.guardarCfg(); };
  $('aRate').onchange = (e) => { cfg.rate = +e.target.value; Voz.guardarCfg(); Voz.decir('Así hablo ahora.'); };
  $('aSeguida').onchange = (e) => { cfg.seguida = e.target.checked; Voz.guardarCfg(); };
  $('aVoz').onchange = (e) => { const [eng, ...n] = e.target.value.split('|'); cfg.motorVoz = eng || ''; cfg.voz = n.join('|'); Voz.guardarCfg(); Voz.decir('Hola, soy Hubbie.'); };
  $('aReenviar').onclick = async () => { const r = await Hub.enviarCola().catch(() => ({ pendiente: true })); const n = Hub.pendientes(); $('aPend').textContent = n ? `${n} todavía sin enviar` : 'Todo enviado ✓'; void r; };
  $('aHub').onclick = () => Hub.abrirHub('');
  $('aSalir').onclick = () => { abrir(false); Motor.cancelar(); Voz.activacion(false).catch(() => {}); Hub.salir(); };

  /* ── «¿Cómo te fue?» después de una llamada o de una entrevista ── */
  // Las llamadas tocadas en las tarjetas también cuentan (si la fila es de un cliente)
  charla.addEventListener('click', (e) => { const a = e.target.closest('a[href^="tel:"]'); if (a && a.dataset.tabla) HubbieDespues.llamada(a.dataset.tabla, { id: a.dataset.id, cliente: a.dataset.cliente }); });
  let revisando = false;
  async function revisar(motivo) {
    if (revisando || ocupado || !Hub.usuario() || document.body.classList.contains('abierta')) return;
    revisando = true;
    try {
      // Primero con lo que ya está en el teléfono (si es de hace menos de 10 minutos); solo si hay algo para preguntar, se trae lo último del Hub
      const yo = Hub.usuario().nombre, antes = Hub.cache();
      if (antes && Date.now() - (antes._t || 0) < 10 * 60000 && !HubbieDespues.pendiente(antes, yo, motivo)) return;
      const db = await Hub.datos(true);
      const p = HubbieDespues.pendiente(db, yo, motivo);
      if (!p || ocupado) return;
      HubbieDespues.preguntado(p);
      const r = Motor.despues(p.obj, p.tipo);
      ocupado = true;
      burbuja(r.decir, 'hb'); estado('habla');
      if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
      await Voz.decir(r.decir);
      estado('quieto'); ocupado = false;
      setTimeout(() => turno(null, true), 300);
    } catch (e) { console.error(e); } finally { revisando = false; }
  }
  window.__x5vuelve = () => setTimeout(() => revisar('vuelve'), 700);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') window.__x5vuelve(); });
  setInterval(() => { if (document.visibilityState === 'visible') revisar('tiempo'); }, 60000);
  setTimeout(() => revisar('tiempo'), 5000);

  mostrar();
})();
