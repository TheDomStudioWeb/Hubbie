// Frases reales de la hoja «Hubbie» (11/12/2026)
globalThis.window = globalThis;
const mem = {}; globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
require('../www/js/hablar.js'); require('../www/js/intenciones.js'); require('../www/js/armador.js'); require('../www/js/objeciones-x5.js');
const H = Hablar, hoy = H.iso(new Date()), ayer = H.iso(new Date(Date.now() - 864e5));
const db = {
  agenda: [
    { id: 'e1', cliente: 'Lucía y Juanjo Ferreyra', vehiculo: 'Kwid', asesor: 'Mauro Macera', fecha: ayer, hora: '18:00', estado: 'realizado', resultado: 'seguimiento', lugar: 'Agencia', notas: 'Lo hablan el fin de semana 10/12 19:10' },
    { id: 'e2', cliente: 'Pedro Sosa', vehiculo: 'Gol', asesor: 'Mauro Macera', fecha: ayer, hora: '11:00', estado: 'pendiente', resultado: '', lugar: 'Agencia' },
  ],
  leads: [
    { id: 'l1', cliente: 'Hugo Jiménez', telefono: '2615550000', interes: 'Onix', asignado_a: 'Luis Piño', fecha_asignacion: hoy, hora_limite: '10:00', estado: 'pendiente', notas: '' },
    { id: 'l2', cliente: 'Italo Romero', telefono: '2615550001', interes: 'Moto', asignado_a: 'Luis Piño', fecha_asignacion: hoy, hora_limite: '', estado: 'pendiente', notas: '' },
  ],
  personal: [{ nombre: 'Luis Piño', rol: 'Asesor' }, { nombre: 'Mauro Macera', rol: 'Jefe de Ventas' }, { nombre: 'Daniel Arancibia', rol: 'Gerente Comercial' }], flota: [], metas: []
};
let SUP = false;
globalThis.Hub = { usuario: () => SUP ? { nombre: 'Daniel Arancibia', rol: 'Gerente Comercial' } : { nombre: 'Luis Piño', rol: 'Asesor' }, supervisa: () => SUP, soloLectura: () => false, datos: async () => db,
  guardar: async (a, t, d) => { const L = t === 'leads' ? db.leads : db.agenda; Object.assign(L.find(x => x.id === d.id), d); return { ok: true }; } };
require('../www/js/motor.js');
let fallas = 0;
const prueba = async (frase, espera) => { const r = await Motor.procesar(frase); const ok = espera.test(r.decir + ' ' + JSON.stringify(r.accion || '')); if (!ok) fallas++; console.log((ok ? '  ✔ ' : '  ✘ ') + frase + '\n      → ' + r.decir + (r.accion ? '  ⇒ ' + JSON.stringify(r.accion) : '')); };
(async () => {
  console.log('━━ Luis Piño (Hub)');
  await prueba('abrime Hugo Jiménez por favor', /Te abro el lead de Hugo Jiménez.*tab=leads&q=Hugo/);
  await prueba('teléfono no pertenece al abonado', /Le anoto a Hugo Jiménez: «Teléfono no pertenece al abonado»/);
  await prueba('sí', /Anotado en Hugo.*descartalo/);
  await prueba('márcalo como descartado', /Descarto a Hugo Jiménez/);
  await prueba('sí', /descarté a Hugo/);
  await prueba('pasa italo como descartado', /Descarto a Italo Romero/);
  await prueba('dale', /descarté a Italo/);
  console.log('    notas de Hugo: ' + JSON.stringify(db.leads[0].notas) + ' · estados: ' + db.leads.map(l => l.estado).join(', '));
  if (!/no pertenece al abonado/.test(db.leads[0].notas) || db.leads[0].estado !== 'descartado' || db.leads[1].estado !== 'descartado') { fallas++; console.log('  ✘ no quedó guardado'); }
  await prueba('anotale una observación a Italo que vuelve a escribir en marzo', /Le anoto a Italo Romero: «Vuelve a escribir en marzo»/);
  Motor.cancelar();
  console.log('━━ Daniel (app)');
  SUP = true;
  await prueba('ayer hubo una entrevista de Mauro macera con Lucía y Juanjo Cuál fue el resultado', /Lucía y Juanjo Ferreyra, ayer a las 18.*Resultado: en seguimiento\. Nota: Lo hablan el fin de semana/);
  await prueba('cómo le fue a Pedro Sosa', /Pedro Sosa.*Todavía no tiene resultado cargado/);
  console.log(fallas ? `\n${fallas} FALLAS` : '\nTodo bien'); process.exitCode = fallas ? 1 : 0;
})();
