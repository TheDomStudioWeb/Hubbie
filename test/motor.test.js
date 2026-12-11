// Conversaciones completas con un Hub simulado
globalThis.window = globalThis;
require('../www/js/hablar.js'); require('../www/js/intenciones.js'); require('../www/js/armador.js'); require('../www/js/objeciones-x5.js');
const hoy = Hablar.iso(new Date());
const ayer = Hablar.iso(Hablar.sumar(new Date(), -1));
const db = {
  agenda: [{ id: '1700000000001', cliente: 'Laura Díaz', vehiculo: 'Gol Trend', asesor: 'Daniel', fecha: hoy, hora: '23:30', estado: 'pendiente', resultado: '', lugar: 'Domicilio', domicilio: 'Belgrano 123, Godoy Cruz', lead_id: '1700000000099' }],
  leads: [
    { id: '1700000000099', cliente: 'Laura Díaz', telefono: '2614445566', interes: 'Gol Trend', asignado_a: 'Daniel', fecha_asignacion: ayer, hora_limite: '', estado: 'entrevista_pactada', hora_contacto: 5 },
    { id: '1700000000010', cliente: 'Juan Pérez', telefono: '2615551234', interes: 'Cronos', asignado_a: 'Daniel', fecha_asignacion: ayer, hora_limite: '10:00', estado: 'pendiente', hora_contacto: '' },
    { id: '1700000000011', cliente: 'Marta Gómez', telefono: '2617778899', interes: 'Moto 150', asignado_a: 'Daniel', fecha_asignacion: hoy, hora_limite: '', estado: 'pendiente', hora_contacto: '' },
  ],
  personal: [{ nombre: 'Daniel', rol: 'Asesor' }], flota: [{ nombre: 'Cronos gris' }, { nombre: 'Kangoo' }], metas: [{ mes: hoy.slice(0, 7), asesor: 'Daniel', meta: 8 }], padrinos_saludar: 2
};
const guardados = [];
globalThis.Hub = {
  usuario: () => ({ nombre: 'Daniel', rol: 'Asesor' }), supervisa: () => false, soloLectura: () => false,
  datos: async () => db,
  guardar: async (a, t, d) => { guardados.push([a, t, d]); const L = t === 'leads' ? db.leads : db.agenda; const i = L.findIndex(x => x.id === d.id); if (a === 'add') L.push(d); else if (a === 'delete') { if (i > -1) L.splice(i, 1); } else Object.assign(L[i], d); return { ok: true }; },
  reglasArmador: async () => null, stock: async () => ({ autos: [{ marca: 'Volkswagen', modelo: 'Gol Trend', version: 'Pack I', anio: 2018, precio: 9000000, km: 85000 }, { marca: 'Volkswagen', modelo: 'Gol Trend', version: 'Highline', anio: 2018, precio: 10500000, km: 60000 }] }),
  baseSimulador: async () => null,
  guia: async () => ({ mes: '2026-12', marcas: { CHEVROLET: { CORSA: [['CLASSIC 1.4 LS', { '2012': 9500000, '2011': 9000000 }], ['CLASSIC 1.4 LT', { '2012': 10200000 }]] } } }),
};
require('../www/js/motor.js');
const charla = async (titulo, frases) => {
  console.log('\n━━ ' + titulo);
  for (const f of frases) { const r = await Motor.procesar(f); console.log('  🗣 ' + f + '\n  🤖 ' + (r ? r.decir : '(nada)') + (r && r.accion ? '  [' + JSON.stringify(r.accion) + ']' : '')); }
};
(async () => {
  await charla('Lead nuevo de a partes', ['Hubbie, hay un lead nuevo, Pedro Ruiz, quiere un Cronos', 'dos seis uno cuatro tres dos uno cero nueve ocho', 'de marketplace', 'mañana a las diez', 'no, el teléfono es 261 432 1099', 'dale']);
  await charla('Lead nuevo de una', ['cargame un cliente ana lopez 2614443322 busca una moto ciento diez vino de la web', 'hoy', 'sí']);
  await charla('No atendió y reprogramo', ['juan perez no atendió', 'sí', 'lo llamo mañana a las once', 'dale']);
  await charla('Vencidos y llamar', ['qué leads tengo vencidos', 'llamalo']);
  await charla('Convertir en entrevista', ['convertí el lead de marta gomez en entrevista el viernes a las 18', 'en la agencia', 'confirmá']);
  await charla('Entrevista a domicilio', ['pacté entrevista con carlos sosa el sábado a las 10 a domicilio', 'un amarok', 'san martín 2417 ciudad', 'con la kangoo', 'sí']);
  await charla('Resultado', ['laura díaz no vino', 'sí']);
  await charla('Día y meta', ['qué tengo hoy', 'cómo voy con la meta', 'cuántos días hábiles quedan']);
  await charla('Radar y guía', ['busca un gol trend 2018 en el radar', 'cuánto da la guía por un corsa', 'dos mil doce']);
  await charla('Armador', ['armemos un plan para juan tiene cuatro millones puede pagar cuatrocientos mil por mes quiere un usado lo necesita en seis meses', 'sí', '2615551234', 'referido', 'hoy', 'sí']);
  await charla('Objeciones', ['practiquemos objeciones', 'bueno, te entiendo, ¿qué día te queda bien?', 'no', 'cómo respondo lo tengo que hablar con mi señora']);
  await charla('Seguimiento con nota', ['pasá a juan perez a seguimiento quiere esperar a cobrar el aguinaldo', 'sí']);
  await charla('Venta', ['venta con marta gómez contrato 12345']);
  await charla('Cancelar', ['hay un lead nuevo', 'cancelá']);
  console.log('\nGuardados en el Hub:'); guardados.forEach(g => console.log('  ', g[0], g[1], JSON.stringify(g[2]).slice(0, 220)));
})();
(async () => {
  await new Promise(r => setTimeout(r, 300));
  await charla('Prueba real 2', ['hay un lid nuevo', 'daniel eduardo', 'dos seis uno tres cuarenta y tres uno dos uno seis', 'un auto cero kilómetro', 'de mis redes', 'mañana a las quince', 'sí', 'perfecto pásalo entrevista por favor', 'en la agencia', 'mañana a las once', 'sí', 'ahora quiero que borres la entrevista de daniel eduardo', 'sí', 'cómo puedo pasar un lid a una entrevista']);
})();
(async () => {
  await new Promise(r => setTimeout(r, 900));
  await charla('Prueba real 3', ['hay un lead nuevo daniel eduardo 2613431216 quiere un cronos de mis redes', 'hoy', 'sí', 'Busca el lead de Daniel Eduardo', 'para mañana tengo un lead para llamar a Daniel Eduardo', 'sí', 'hay un lead nuevo daniel eduardo', 'no', 'pasa el link de Daniel Eduardo a entrevista', 'cancelá']);
})();
(async () => {
  await new Promise(r => setTimeout(r, 1500));
  Hub.guia = async () => require('./guia-real.json');
  await charla('Prueba real 4', ['búscame lin de daniel eduardo', 'qué quiere daniel eduardo', 'cuánto sale un corsa dos mil doce en la guía', 'cuál es el más viejo que tienes en la guía', 'cuales chevrolet corsa más viejo que tenéis en la guía el de año más antiguo', 'cuánto da la guía por un gol trend', '2015', 'cuánto da la guía por un corsa 2008']);
})();
(async () => {
  await new Promise(r => setTimeout(r, 2200));
  const db = await Hub.datos();
  db.leads.push({ id: '1700000000201', cliente: 'Carina Bustos', telefono: '2611112233', interes: 'Onix', asignado_a: 'Daniel', fecha_asignacion: '2026-12-01', hora_limite: '', estado: 'pendiente', hora_contacto: '' });
  await charla('Prueba real 5', ['cuántos lid vencidos hay', 'cambiemos la fecha de vencimiento al día jueves próximo', 'sí', 'busca el libro de daniel eduardo']);
})();
(async () => {
  await new Promise(r => setTimeout(r, 3000));
  const db = await Hub.datos(); db.personal.push({ nombre: 'Enzo Pacheco', rol: 'Asesor' }, { nombre: 'Valeria', rol: 'Asesor' });
  Hub.supervisa = () => true;
  Hub.contratos = async () => ({ ok: true, contratos: [{ numero: '101', responsable: 'Enzo Pacheco', estado: 'Vacío' }, { numero: '102', responsable: 'Enzo Pacheco', estado: 'Completo', cliente: 'Ana' }, { numero: '103', responsable: 'Valeria', estado: 'Vacío' }, { numero: '104', responsable: 'Daniel', estado: 'Rendido' }] });
  Hub.stock = async () => ({ autos: [{ marca: 'Chevrolet', modelo: 'Corsa', version: 'Classic', anio: 2015, precio: 8000000 }, { marca: 'Fiat', modelo: 'Uno', anio: 2012, precio: 6000000 }] });
  await charla('Prueba real 6', ['podés decirme qué contratos tienen los vendedores en su poder', 'Necesito saber qué contratos tiene Enzo Pacheco en su poder', 'qué contratos tengo', 'cuál es el precio de un chevrolet corsa dos mil quince', 'Dame el precio de un Chevrolet Classic 2015', 'Cuál es el auto más barato para que compre un cliente en el radar',
    'armemos un plan para un cliente con un capital de 5 millones de pesos y cuotas por 300,000 mensuales', 'auto', 'no']);
})();
