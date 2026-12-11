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
    if (GSR && cfg.motor === 'google') {
      try { const pm = await GSR.checkPermissions(); if (!pm || pm.speechRecognition !== 'granted') await GSR.requestPermissions(); } catch (e) {}
      // El reconocedor de Google queda ocupado un instante después de cada uso: se libera y se espera antes de volver a abrirlo
      try { await GSR.stop(); } catch (e) {}
      await new Promise(r => setTimeout(r, 450));
      for (let intento = 0; intento < 2; intento++) {
        try {
          const r = await GSR.start({ language: 'es-AR', maxResults: 1, partialResults: false, popup: false });
          return (r && r.matches && r.matches[0]) || '';
        } catch (e) {
          const m = String((e && (e.message || e.code)) || e);
          if (/busy|ocupado|\b8\b|client|\b5\b/i.test(m) && intento === 0) { try { await GSR.stop(); } catch (x) {} await new Promise(r => setTimeout(r, 700)); continue; }
          if (/permis|denied|\b9\b/i.test(m)) throw new Error('permiso');
          return ''; // silencio, sin coincidencias o se cortó: se cierra sin error
        }
      }
      return '';
    }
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
  async function parar() {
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
