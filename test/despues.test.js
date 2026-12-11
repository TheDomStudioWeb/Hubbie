// «¿Cómo te fue?» después de una llamada y de una entrevista
globalThis.window = globalThis;
const mem = {}; globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
require('../www/js/hablar.js'); require('../www/js/intenciones.js'); require('../www/js/armador.js'); require('../www/js/objeciones-x5.js'); require('../www/js/despues.js');
const hoy = Hablar.iso(new Date());
const hace = (min) => { const d = new Date(Date.now() - min * 60000); return { fecha: Hablar.iso(d), hora: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') }; };
const db = {
  agenda: [
    Object.assign({ id: 'e1', cliente: 'Laura Díaz', vehiculo: 'Gol Trend', asesor: 'Daniel', estado: 'pendiente', resultado: '', lugar: 'Agencia' }, hace(70)),
    Object.assign({ id: 'e2', cliente: 'Pablo Rey', vehiculo: 'Kwid', asesor: 'Daniel', estado: 'pendiente', resultado: '', lugar: 'Agencia' }, hace(20)),
    Object.assign({ id: 'e3', cliente: 'Otro Vendedor', vehiculo: 'Kwid', asesor: 'Valeria', estado: 'pendiente', resultado: '', lugar: 'Agencia' }, hace(90)),
  ],
  leads: [
    { id: 'l1', cliente: 'Juan Pérez', telefono: '2615551234', interes: 'Cronos', asignado_a: 'Daniel', fecha_asignacion: hoy, hora_limite: '10:00', estado: 'pendiente', notas: '' },
    { id: 'l2', cliente: 'Marta Gómez', telefono: '2617778899', interes: 'Moto 150', asignado_a: 'Daniel', fecha_asignacion: hoy, hora_limite: '', estado: 'pendiente', notas: '' },
    { id: 'l3', cliente: 'Rosa Paz', telefono: '2617778800', interes: 'Onix', asignado_a: 'Daniel', fecha_asignacion: hoy, hora_limite: '', estado: 'pendiente', notas: '' },
  ],
  personal: [{ nombre: 'Daniel', rol: 'Asesor' }], flota: [], metas: []
};
globalThis.Hub = {
  usuario: () => ({ nombre: 'Daniel', rol: 'Asesor' }), supervisa: () => false, soloLectura: () => false, datos: async () => db,
  guardar: async (a, t, d) => { const L = t === 'leads' ? db.leads : db.agenda; const i = L.findIndex(x => x.id === d.id); if (a === 'add') L.push(d); else Object.assign(L[i], d); return { ok: true }; },
};
require('../www/js/motor.js');
const D = HubbieDespues;
let fallas = 0;
const ver = (titulo, cond) => { console.log((cond ? '  ✔ ' : '  ✘ ') + titulo); if (!cond) fallas++; };
const charla = async (frases) => { for (const f of frases) { const r = await Motor.procesar(f); console.log('    🗣 ' + f + '\n    🤖 ' + (r ? r.decir : '(nada)')); } };

(async () => {
  console.log('━━ Detección');
  D.llamada('leads', db.leads[0]);
  ver('recién llamó: todavía no pregunta por la llamada', !D.pendiente(db, 'Daniel', 'vuelve') || D.pendiente(db, 'Daniel', 'vuelve').tipo !== 'llamada');
  mem.hubbie_llamada = JSON.stringify(Object.assign(JSON.parse(mem.hubbie_llamada), { t: Date.now() - 60000 }));
  ver('volvió a la app al minuto: pregunta', (D.pendiente(db, 'Daniel', 'vuelve') || {}).tipo === 'llamada');
  ver('sin volver, al minuto no pregunta', (D.pendiente(db, 'Daniel', 'tiempo') || {}).tipo !== 'llamada');
  mem.hubbie_llamada = JSON.stringify(Object.assign(JSON.parse(mem.hubbie_llamada), { t: Date.now() - 16 * 60000 }));
  ver('sin volver, a los 15 minutos pregunta', (D.pendiente(db, 'Daniel', 'tiempo') || {}).tipo === 'llamada');
  D.preguntado(D.pendiente(db, 'Daniel', 'tiempo'));
  const pe = D.pendiente(db, 'Daniel', 'tiempo');
  ver('entrevista de hace 70 min: pregunta; la de hace 20 y la de otro vendedor no', pe && pe.tipo === 'entrevista' && pe.obj.item.id === 'e1');
  D.preguntado(pe);
  ver('no repite la misma entrevista', !D.pendiente(db, 'Daniel', 'tiempo'));
  D.llamada('leads', db.leads[1]); D.resuelta('leads', 'l2');
  ver('si lo cargó a mano, no pregunta', !D.pendiente(db, 'Daniel', 'vuelve'));

  console.log('━━ Llamada: no atiende y lo paso');
  console.log('    🤖 ' + Motor.despues({ tabla: 'leads', item: db.leads[0] }, 'llamada').decir);
  await charla(['no atiende, lo llamo el viernes a las 11', 'sí']);
  ver('Juan quedó reprogramado con nota', db.leads[0].hora_limite === '11:00' && /No atendió/.test(db.leads[0].notas));

  console.log('━━ Llamada: pactamos entrevista');
  console.log('    🤖 ' + Motor.despues({ tabla: 'leads', item: db.leads[1] }, 'llamada').decir);
  await charla(['pactamos entrevista el jueves a las 5', 'en la agencia', 'sí']);
  ver('Marta tiene entrevista y su lead pasó a entrevista pactada', db.agenda.some(a => a.cliente === 'Marta Gómez') && db.leads[1].estado === 'entrevista_pactada');

  console.log('━━ Llamada: no le interesa');
  console.log('    🤖 ' + Motor.despues({ tabla: 'leads', item: db.leads[2] }, 'llamada').decir);
  await charla(['eh no sé', 'no le interesa, ya compró', 'sí']);
  ver('Rosa quedó descartada', db.leads[2].estado === 'descartado');

  console.log('━━ Entrevista: lo va a pensar');
  console.log('    🤖 ' + Motor.despues({ tabla: 'agenda', item: db.agenda[0] }, 'entrevista').decir);
  await charla(['lo tiene que hablar con la señora', 'dale']);
  ver('Laura en seguimiento', db.agenda[0].resultado === 'seguimiento');

  console.log('━━ Entrevista: venta y no vino');
  console.log('    🤖 ' + Motor.despues({ tabla: 'agenda', item: db.agenda[1] }, 'entrevista').decir);
  await charla(['cerró, firmó el contrato']);
  console.log('    🤖 ' + Motor.despues({ tabla: 'agenda', item: db.agenda[1] }, 'entrevista').decir);
  await charla(['no vino', 'sí']);
  ver('Pablo cancelada por no vino', db.agenda[1].estado === 'cancelado');

  console.log('━━ Llamada al cliente de una entrevista');
  db.agenda.push(Object.assign({ id: 'e9', cliente: 'Sofía Luna', vehiculo: 'Up', asesor: 'Daniel', estado: 'pendiente', resultado: '', lugar: 'Agencia', fecha: hoy, hora: '23:00' }));
  console.log('    🤖 ' + Motor.despues({ tabla: 'agenda', item: db.agenda.find(a => a.id === 'e9') }, 'llamada').decir);
  await charla(['sí']);
  console.log('    🤖 ' + Motor.despues({ tabla: 'agenda', item: db.agenda.find(a => a.id === 'e9') }, 'llamada').decir);
  await charla(['no, la pasamos para el lunes a las 10', 'sí']);
  ver('Sofía pasó a las 10', db.agenda.find(a => a.id === 'e9').hora === '10:00');

  console.log('━━ Pide otra cosa en el medio');
  console.log('    🤖 ' + Motor.despues({ tabla: 'leads', item: db.leads[0] }, 'llamada').decir);
  await charla(['qué tengo hoy']);
  console.log(fallas ? `\n${fallas} FALLAS` : '\nTodo bien');
  process.exitCode = fallas ? 1 : 0;
})();
