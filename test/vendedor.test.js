// Supervisión: entrevistas y leads de un vendedor puntual
globalThis.window = globalThis;
const mem = {}; globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
require('../www/js/hablar.js'); require('../www/js/intenciones.js'); require('../www/js/armador.js'); require('../www/js/objeciones-x5.js');
const H = Hablar, hoy = H.iso(new Date()), ayer = H.iso(new Date(Date.now() - 864e5)), hace5 = H.iso(new Date(Date.now() - 5 * 864e5));
const db = {
  agenda: [
    { id: 'e1', cliente: 'Julia Ortiz', vehiculo: 'Onix', asesor: 'Mauro Macera', fecha: hace5, hora: '10:00', estado: 'realizado', resultado: 'seguimiento', lugar: 'Agencia' },
    { id: 'e2', cliente: 'Pedro Sosa', vehiculo: 'Kwid', asesor: 'Mauro Macera', fecha: ayer, hora: '11:00', estado: 'pendiente', resultado: '', lugar: 'Agencia' },
    { id: 'e3', cliente: 'Ana Ruiz', vehiculo: 'Gol', asesor: 'Mauro Macera', fecha: ayer, hora: '17:00', estado: 'realizado', resultado: 'venta', lugar: 'Agencia' },
    { id: 'e4', cliente: 'Julia Benítez', vehiculo: 'Up', asesor: 'Valeria Gómez', fecha: ayer, hora: '12:00', estado: 'pendiente', resultado: '', lugar: 'Agencia' },
    { id: 'e5', cliente: 'Luis Paz', vehiculo: 'Cronos', asesor: 'Daniel Arancibia', fecha: ayer, hora: '09:00', estado: 'pendiente', resultado: '', lugar: 'Agencia' },
  ],
  leads: [{ id: 'l1', cliente: 'Carla Díaz', telefono: '2615550000', interes: 'Moto', asignado_a: 'Mauro Macera', fecha_asignacion: hace5, hora_limite: '10:00', estado: 'pendiente', notas: '' }],
  personal: [{ nombre: 'Daniel Arancibia', rol: 'Gerente Comercial' }, { nombre: 'Mauro Macera', rol: 'Jefe de Ventas' }, { nombre: 'Valeria Gómez', rol: 'Asesor' }], flota: [], metas: []
};
let SUP = true;
globalThis.Hub = { usuario: () => ({ nombre: SUP ? 'Daniel Arancibia' : 'Valeria Gómez', rol: SUP ? 'Gerente Comercial' : 'Asesor' }), supervisa: () => SUP, soloLectura: () => false, datos: async () => db, guardar: async () => ({ ok: true }) };
require('../www/js/motor.js');
let fallas = 0;
const prueba = async (frase, espera) => { const r = await Motor.procesar(frase); const ok = espera.test(r.decir); if (!ok) fallas++; console.log((ok ? '  ✔ ' : '  ✘ ') + frase + '\n      → ' + r.decir + (r.tarjeta ? '  [' + r.tarjeta.titulo + ': ' + r.tarjeta.filas.map(f => f.t).join(' | ') + ']' : '')); Motor.cancelar(); };
(async () => {
  console.log('━━ Gerencia');
  await prueba('buscame la entrevista de Julia que tuvo Mauro Macera', /Julia Ortiz/);
  await prueba('buscame la entrevista de Julia que tuvo Mauro Masera', /Julia Ortiz/);
  await prueba('la entrevista de Julia de Valeria', /Julia Benítez/);
  await prueba('pasame las entrevistas de ayer vencidas de Mauro Macera', /Mauro tiene 1 entrevista sin cerrar de ayer: Pedro Sosa/);
  await prueba('entrevistas sin cerrar de Mauro', /Mauro tiene 1 entrevista sin cerrar/);
  await prueba('qué entrevistas tuvo Mauro ayer', /Ayer Mauro tuvo 2 entrevistas: Pedro Sosa \(sin cerrar\), Ana Ruiz \(venta\)/);
  await prueba('pasame las entrevistas de ayer', /Ayer tuviste 4 entrevistas/);
  await prueba('qué leads vencidos tiene Mauro', /Mauro tiene 1 lead vencido: Carla Díaz/);
  await prueba('qué entrevistas tengo hoy', /Hoy no tenés entrevistas/);
  await prueba('entrevistas vencidas', /Tenés 3 entrevistas sin cerrar/);
  console.log('━━ Asesor');
  SUP = false;
  await prueba('entrevistas sin cerrar de Mauro', /Solo puedo mostrarte lo tuyo/);
  await prueba('busca la entrevista de Julia', /Julia Benítez/);
  console.log(fallas ? `\n${fallas} FALLAS` : '\nTodo bien'); process.exitCode = fallas ? 1 : 0;
})();
