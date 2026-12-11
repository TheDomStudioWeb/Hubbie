// Pasar una entrevista a realizada (11/12/2026)
globalThis.window = globalThis;
const mem = {}; globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
require('../www/js/hablar.js'); require('../www/js/intenciones.js'); require('../www/js/armador.js'); require('../www/js/objeciones-x5.js');
const H = Hablar, hoy = H.iso(new Date()), ayer = H.iso(new Date(Date.now() - 864e5));
const db = {
  agenda: [
    { id: 'e1', cliente: 'Leyla Mansilla', vehiculo: 'Kwid', asesor: 'Mauro Macera', fecha: hoy, hora: '10:00', estado: 'pendiente', resultado: '', lugar: 'Agencia', notas: '' },
    { id: 'e2', cliente: 'Pedro Sosa', vehiculo: 'Gol', asesor: 'Mauro Macera', fecha: ayer, hora: '11:00', estado: 'pendiente', resultado: '', lugar: 'Agencia', notas: '' },
    { id: 'e3', cliente: 'Ana Ruiz', vehiculo: 'Onix', asesor: 'Valeria Gómez', fecha: hoy, hora: '09:00', estado: 'pendiente', resultado: '', lugar: 'Agencia', notas: '' },
  ],
  leads: [], personal: [{ nombre: 'Daniel Arancibia', rol: 'Gerente Comercial' }, { nombre: 'Mauro Macera', rol: 'Jefe de Ventas' }, { nombre: 'Valeria Gómez', rol: 'Asesor' }], flota: [], metas: []
};
globalThis.Hub = { usuario: () => ({ nombre: 'Daniel Arancibia', rol: 'Gerente Comercial' }), supervisa: () => true, soloLectura: () => false, datos: async () => db,
  guardar: async (a, t, d) => { Object.assign(db.agenda.find(x => x.id === d.id), d); return { ok: true }; } };
require('../www/js/motor.js');
let fallas = 0;
const prueba = async (frase, espera) => { const r = await Motor.procesar(frase); const ok = espera.test(r.decir); if (!ok) fallas++; console.log((ok ? '  ✔ ' : '  ✘ ') + frase + '\n      → ' + r.decir); };
(async () => {
  console.log('━━ Una entrevista de Mauro');
  await prueba('Necesito que pases una entrevista de Mauro macera a realizada por favor', /Mauro tiene 2 sin cerrar: .*Leyla Mansilla.*Pedro Sosa.*¿Cuál\?/);
  await prueba('la de Leyla', /Paso la entrevista con Leyla Mansilla.*a realizada\. ¿Cómo quedó/);
  await prueba('seguimiento, vuelve el lunes con el marido', /Leyla Mansilla queda realizada, en seguimiento, con la nota/);
  await prueba('sí', /seguimiento/);
  if (db.agenda[0].estado !== 'realizado' || db.agenda[0].resultado !== 'seguimiento') { fallas++; console.log('  ✘ no quedó guardado'); }
  console.log('━━ Con el nombre mal escuchado');
  await prueba('cambié el estado de la entrevista de ley la mansilla a realizada', /ya está realizada, en seguimiento/);
  await prueba('pasá la entrevista de Pedro Sosa a realizada', /Paso la entrevista con Pedro Sosa.*¿Cómo quedó/);
  await prueba('todavía no sé', /queda realizada, sin resultado\. ¿Confirmo/);
  await prueba('dale', /quedó realizada/);
  console.log('━━ Después de buscarla');
  db.agenda[2].estado = 'pendiente';
  await prueba('buscame la entrevista de Ana Ruiz', /Ana Ruiz/);
  await prueba('cambiá el resultado a Realizada, en seguimiento', /Ana Ruiz queda realizada, en seguimiento/);
  console.log(fallas ? `\n${fallas} FALLAS` : '\nTodo bien'); process.exitCode = fallas ? 1 : 0;
})();
