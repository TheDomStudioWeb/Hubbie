// Radar por precio (vista cliente, precio X5)
globalThis.window = globalThis;
require('../www/js/hablar.js'); require('../www/js/intenciones.js'); require('../www/js/armador.js'); require('../www/js/objeciones-x5.js');
const autos = [
  ['Volkswagen', 'Gol Trend', 'Pack I', 2016, 9500000], ['Chevrolet', 'Onix', 'LT', 2018, 10500000], ['Chevrolet', 'Onix', 'Premier', 2020, 12000000],
  ['Fiat', 'Cronos', 'Drive', 2021, 11800000], ['Toyota', 'Hilux', 'SRV', 2015, 20000000], ['Renault', 'Duster', 'Intens', 2019, 12500000], ['Peugeot', '208', 'Allure', 2022, 15500000],
].map(([marca, modelo, version, anio, precio]) => ({ marca, modelo, version, anio, precio, km: 50000 }));
globalThis.Hub = { usuario: () => ({ nombre: 'Gonzalo Mora', rol: 'Asesor' }), supervisa: () => false, soloLectura: () => false, datos: async () => ({ leads: [], agenda: [], personal: [], flota: [], metas: [] }), stock: async () => ({ autos }), guardar: async () => ({ ok: true }) };
require('../www/js/motor.js');
let fallas = 0;
const prueba = async (frase, espera) => { const r = await Motor.procesar(frase); const ok = espera.test(r.decir); if (!ok) fallas++; console.log((ok ? '  ✔ ' : '  ✘ ') + frase + '\n      → ' + r.decir + (r.tarjeta ? '  [' + r.tarjeta.filas.map(f => f.t + ' ' + f.s.split(' precio')[0]).join(' | ') + ']' : '')); Motor.cancelar(); };
(async () => {
  for (const a of autos) console.log('    ' + a.modelo + ' ' + a.anio + ' → X5 ' + Armador.precioX5(a));
  await prueba('qué Dame un listado de autos de 12 millones a 15 millones', /Hay \d+ autos entre/);
  await prueba('autos entre 12 y 15 millones', /Hay \d+ autos entre/);
  await prueba('qué autos hay hasta 13 palos', /de hasta/);
  await prueba('usados de doce a quince millones', /Hay \d+ autos entre/);
  await prueba('camionetas hasta 30 millones', /camionetas de hasta.*(Duster|Hilux)/);
  await prueba('Onix entre 12 y 15 millones', /Onix/);
  await prueba('autos de más de 50 millones', /No hay autos de más de/);
  await prueba('armale un plan a Juan para un auto de 15 millones', /^(?!Hay).*/);
  console.log(fallas ? `\n${fallas} FALLAS` : '\nTodo bien'); process.exitCode = fallas ? 1 : 0;
})();
