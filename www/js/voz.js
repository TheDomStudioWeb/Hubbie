/* =====================================================================
   Hubbie · Voz
   Escuchar: en el teléfono, Vosk (todo dentro del teléfono, sin internet).
   Opcional: el reconocedor de Google, más preciso con nombres raros.
   En la computadora (para probar): el reconocedor del navegador.
   Hablar: las voces del propio teléfono.
   ===================================================================== */
(function (root) {
  'use strict';
  const CAP = root.Capacitor;
  const NATIVO = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  const OIDO = NATIVO ? CAP.registerPlugin('Oido') : null;
  const VOZ = NATIVO ? CAP.registerPlugin('Voz') : null;
  const GSR = NATIVO ? CAP.registerPlugin('SpeechRecognition') : null;
  const ls = root.Hub.ls;

  const cfg = Object.assign({ motor: 'vosk', activa: false, rate: 1.05, voz: '', motorVoz: '' }, ls.get('hubbie_cfg', {}));
  const guardarCfg = () => ls.set('hubbie_cfg', cfg);

  let alParcial = () => {}, alActivado = () => {};
  if (OIDO) {
    OIDO.addListener('parcial', (e) => alParcial(e.texto || ''));
    OIDO.addListener('activado', () => alActivado());
  }

  /* ── Escuchar una frase ───────────────────────────────────────── */
  let webRec = null;
  async function escuchar(maxMs) {
    if (OIDO && cfg.motor === 'vosk') {
      const r = await OIDO.escuchar({ maxMs: maxMs || 12000 });
      return (r && r.texto) || '';
    }
    if (GSR && cfg.motor === 'google') return escucharGoogle(maxMs);
    // Navegador (pruebas en la computadora)
    const SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) throw new Error('sin_reconocedor');
    return new Promise((res, rej) => {
      webRec = new SR();
      webRec.lang = 'es-AR'; webRec.interimResults = true; webRec.maxAlternatives = 1;
      let fin = '';
      webRec.onresult = (e) => { let t = ''; for (const r of e.results) t += r[0].transcript; fin = t; alParcial(t); };
      webRec.onerror = (e) => (e.error === 'no-speech' ? res('') : rej(new Error(e.error)));
      webRec.onend = () => res(fin);
      webRec.start();
    });
  }
  // Google: el resultado se arma con los parciales y se cierra solo por silencio, por tope de tiempo
  // o al tocar el botón. Así nunca queda «escuchando» colgado.
  let cortarGoogle = null;
  async function escucharGoogle(maxMs) {
    try { const pm = await GSR.checkPermissions(); if (!pm || pm.speechRecognition !== 'granted') await GSR.requestPermissions(); } catch (e) {}
    try { await GSR.stop(); } catch (e) {}
    await new Promise(r => setTimeout(r, 300));
    return new Promise((res) => {
      let ultimo = '', fin = false, silencio = null, h1 = null, h2 = null;
      const terminar = (t) => {
        if (fin) return; fin = true;
        clearTimeout(tope); clearTimeout(silencio); cortarGoogle = null;
        try { h1 && h1.remove(); } catch (e) {} try { h2 && h2.remove(); } catch (e) {}
        GSR.stop().catch(() => {});
        res((t || ultimo || '').trim());
      };
      const tope = setTimeout(() => terminar(), (maxMs || 12000) + 3000);
      cortarGoogle = () => terminar();
      Promise.all([
        GSR.addListener('partialResults', (d) => {
          const t = d && d.matches && d.matches[0];
          if (t) { ultimo = t; alParcial(t); clearTimeout(silencio); silencio = setTimeout(() => terminar(), 1800); }
        }),
        GSR.addListener('listeningState', (d) => { if (d && d.status === 'stopped') setTimeout(() => terminar(), 500); })
      ]).then(([a, b]) => { h1 = a; h2 = b; if (fin) { try { a.remove(); b.remove(); } catch (e) {} } }).catch(() => {});
      GSR.start({ language: 'es-AR', maxResults: 1, partialResults: true, popup: false })
        .then((r) => { const t = r && r.matches && r.matches[0]; if (t) terminar(t); })
        .catch(() => terminar());
    });
  }
  async function parar() {
    if (cortarGoogle) { cortarGoogle(); return; }
    try { if (OIDO) await OIDO.parar(); } catch (e) {}
    try { if (GSR) await GSR.stop(); } catch (e) {}
    try { if (webRec) webRec.stop(); } catch (e) {}
  }
  async function preparar() { if (OIDO) await OIDO.preparar(); }

  /* ── «Hola Hubbie» ───────────────────────────────────────────── */
  async function activacion(on) {
    cfg.activa = !!on; guardarCfg();
    if (OIDO) await OIDO.activacion({ activa: cfg.activa });
  }

  /* ── Hablar ──────────────────────────────────────────────────── */
  // Sin comillas ni signos raros, y con los números que se leen mejor
  const paraDecir = (t) => String(t || '').replace(/[«»"]/g, '').replace(/\$ ?/g, '').replace(/·/g, ',').replace(/\bX5\b/g, 'equis cinco');
  async function decir(t) {
    const txt = paraDecir(t);
    if (!txt) return;
    if (VOZ) {
      try { await VOZ.speak({ text: txt, lang: 'es-AR', rate: cfg.rate || 1.05, pitch: 1, volume: 1, queue: 0, voice: cfg.voz || '', engine: cfg.motorVoz || '' }); return; } catch (e) {
        try { await VOZ.speak({ text: txt, lang: 'es-AR', rate: cfg.rate || 1.05, pitch: 1, volume: 1, queue: 0 }); return; } catch (e2) { return; }
      }
    }
    if (!root.speechSynthesis) return;
    return new Promise(res => {
      root.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = 'es-AR'; u.rate = cfg.rate || 1.05;
      const v = root.speechSynthesis.getVoices().find(x => /es[-_](AR|419|US|MX)/i.test(x.lang)) || root.speechSynthesis.getVoices().find(x => /^es/i.test(x.lang));
      if (v) u.voice = v;
      u.onend = u.onerror = () => res();
      root.speechSynthesis.speak(u);
    });
  }
  async function callar() {
    try { if (VOZ) await VOZ.stop(); } catch (e) {}
    try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e) {}
  }
  async function voces() {
    if (!VOZ) return [];
    try { const r = await VOZ.voices({}); return (r.voices || []).filter(v => /^es/i.test(v.lang)); } catch (e) { return []; }
  }

  root.Voz = { NATIVO, escuchar, parar, preparar, activacion, decir, callar, voces, cfg, guardarCfg, alParcial: (f) => { alParcial = f; }, alActivado: (f) => { alActivado = f; }, puedeEscuchar: () => !!(OIDO || GSR || root.SpeechRecognition || root.webkitSpeechRecognition) };
})(typeof window !== 'undefined' ? window : globalThis);
