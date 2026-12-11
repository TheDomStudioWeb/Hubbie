const I = require('../www/js/intenciones.js');
const ahora = new Date(2026, 11, 10, 11, 0);
const casos = [
  ['Hubbie, hay un lead nuevo: Juan Pérez, 261 555 1234, quiere un Cronos', 'lead_nuevo'],
  ['cargame un cliente juan perez busca una moto ciento cincuenta lo llamo mañana a las diez', 'lead_nuevo'],
  ['anotá un lead de marketplace', 'lead_nuevo'],
  ['hubbie hay un nuevo lead laura diaz dos seis uno cuatro cuatro cuatro cinco cinco seis seis quiere un gol trend vino de meta', 'lead_nuevo'],
  ['juan perez no atendió', 'lead_noatiende'],
  ['lo llamé y no contesta', 'lead_noatiende'],
  ['pasá a juan perez a seguimiento quiere esperar a cobrar el aguinaldo', 'seguimiento'],
  ['descartá a juan perez ya compró en otro lado', 'descartar'],
  ['a juan perez lo llamo el jueves a la tarde', 'reprogramar'],
  ['pasame el lead de gomez para el lunes', 'reprogramar'],
  ['qué leads tengo vencidos', 'vencidos'],
  ['a quién me falta llamar', 'vencidos'],
  ['qué leads tengo para hoy', 'leads_hoy'],
  ['llamalo', 'llamar'],
  ['mandale un whatsapp', 'whatsapp'],
  ['hubbie convertí el lead de juan perez en entrevista el viernes a las 18 en la agencia', 'ent_desde_lead'],
  ['juan perez viene mañana a las once', 'ent_nueva'],
  ['pacté entrevista con gomez virtual hoy a las veinte', 'ent_nueva'],
  ['hay una entrevista nueva laura diaz el sabado a las diez a domicilio en godoy cruz', 'ent_nueva'],
  ['juan perez no vino', 'ent_novino'],
  ['me canceló gomez', 'ent_novino'],
  ['la entrevista con juan quedó en seguimiento lo piensa con la señora', 'seguimiento'],
  ['venta con juan perez contrato 12345', 'ent_venta'],
  ['qué entrevistas tengo hoy', 'ent_hoy'],
  ['cuál es la próxima', 'ent_proxima'],
  ['dónde es la entrevista con gomez', 'ent_donde'],
  ['busca un gol trend 2018 en el radar', 'radar'],
  ['cuánto está una hilux 2020 en las agencias', 'precio'],
  ['cuánto da la guía por un corsa 2012', 'guia'],
  ['armemos un plan para juan tiene cuatro millones puede pagar cuatrocientos mil por mes quiere un usado lo necesita en seis meses', 'armador'],
  ['qué le puedo ofrecer a alguien con ocho millones y quinientos mil de cuota', 'armador'],
  ['qué contratos tengo sin cargar', 'contratos'],
  ['cuánto tengo que rendir de sellado', 'contratos'],
  ['a qué padrinos me toca escribir esta semana', 'padrinos'],
  ['quién cumple años hoy', 'padrinos'],
  ['hubbie llegué', 'entrada'],
  ['marcá la salida', 'salida'],
  ['qué tengo hoy', 'dia'],
  ['cómo voy con la meta', 'meta'],
  ['cuántos días hábiles quedan', 'dias'],
  ['practiquemos objeciones', 'objeciones'],
  ['cómo respondo lo tengo que hablar con mi señora', 'objeciones'],
  ['dale', 'si'], ['sí confirmá', 'si'], ['cancelá', 'cancelar'], ['no', 'no'],
];
let mal = 0;
for (const [t, e] of casos) { const r = I.detectar(t).intent; if (r !== e) { mal++; console.log('✗', JSON.stringify(t), '→', r, '(esperaba', e + ')'); } }
console.log(`intenciones: ${casos.length - mal}/${casos.length}`);

const show = (f, t) => console.log(f, '|', t, '→', JSON.stringify(I[f](t, ahora)));
show('lead', 'Hubbie, hay un lead nuevo: Juan Pérez, 261 555 1234, quiere un Cronos');
show('lead', 'cargame un cliente juan perez busca una moto ciento cincuenta lo llamo mañana a las diez');
show('lead', 'hubbie hay un nuevo lead laura diaz dos seis uno cuatro cuatro cuatro cinco cinco seis seis quiere un gol trend vino de meta');
show('lead', 'anotá un lead de marketplace');
show('lead', 'un cronos para juan perez el telefono es doscientos sesenta y uno quinientos cincuenta y cinco doce treinta y cuatro');
show('entrevista', 'hubbie convertí el lead de juan perez en entrevista el viernes a las 18 en la agencia');
show('entrevista', 'hay una entrevista nueva laura diaz el sabado a las diez a domicilio en godoy cruz');
show('entrevista', 'pacté entrevista con gomez virtual hoy a las veinte');
show('referencia', 'juan perez no atendió');
show('referencia', 'pasá a juan perez a seguimiento quiere esperar a cobrar el aguinaldo');
show('referencia', 'a juan perez lo llamo el jueves a la tarde');
show('referencia', 'me canceló gomez');
show('referencia', 'venta con juan perez contrato 12345');
show('nota', 'pasá a juan perez a seguimiento quiere esperar a cobrar el aguinaldo');
show('nota', 'descartá a juan perez ya compró en otro lado');
show('plan', 'armemos un plan para juan tiene cuatro millones puede pagar cuatrocientos mil por mes quiere un usado lo necesita en seis meses');
show('plan', 'plan para una moto 150 cuota de 120 mil sin capital');
show('plan', 'qué le puedo ofrecer a alguien con ocho millones y quinientos mil de cuota');
show('vehiculo', 'busca un gol trend 2018 en el radar');
show('vehiculo', 'cuánto da la guía por un corsa dos mil doce');
// Preguntas por la agenda de otros días (no deben cargar una entrevista)
const agenda = [['que entrevista tengo para mañana', 'ent_hoy'], ['hobby que entrevista tengo para mañana', 'ent_hoy'], ['cuál entrevista tengo mañana', 'ent_hoy'], ['qué entrevistas hay mañana', 'ent_hoy'], ['tengo entrevista mañana', 'ent_hoy'], ['qué citas tengo mañana', 'ent_hoy'], ['qué entrevistas tengo el viernes', 'ent_hoy'], ['que tengo para mañana', 'dia'], ['a quien tengo mañana', 'dia'], ['hola hobby que tengo hoy', 'dia'],
  ['pacté entrevista con gomez virtual hoy a las veinte', 'ent_nueva'], ['hay una entrevista nueva laura diaz el sabado a las diez', 'ent_nueva'], ['juan perez viene mañana a las once', 'ent_nueva']];
let mal2 = 0;
for (const [t, e] of agenda) { const r = I.detectar(t).intent; if (r !== e) { mal2++; console.log('✗', JSON.stringify(t), '→', r, '(esperaba', e + ')'); } }
console.log(`agenda: ${agenda.length - mal2}/${agenda.length}`);
if (mal + mal2) process.exitCode = 1;
// Lo que el reconocedor escribe mal (pruebas reales del 10/12)
const oido = [['necesito cargar un lid', 'lead_nuevo'], ['cargando un link para mañana', 'lead_nuevo'], ['hay un liz nuevo', 'lead_nuevo'], ['hay un lid nuevo', 'lead_nuevo'], ['hay un list nuevo', 'lead_nuevo'],
  ['quiero cargar un dato', 'lead_nuevo'], ['quiero que haya algún dato', 'cargar_algo'], ['qué lids tengo vencidos', 'vencidos'], ['hola hobby hay un lead nuevo', 'lead_nuevo']];
let mal3 = 0;
for (const [t, e] of oido) { const r = I.detectar(t).intent; if (r !== e) { mal3++; console.log('✗', JSON.stringify(t), '→', r, '(esperaba', e + ')'); } }
console.log(`oído: ${oido.length - mal3}/${oido.length}`);
if (mal3) process.exitCode = 1;
// Prueba real del 10/12 (2)
const oido2 = [['necesito cargar un lío', 'lead_nuevo'], ['queremos lid', 'lead_nuevo'], ['qué haremos un lid', 'lead_nuevo'], ['perfecto pásalo entrevista por favor', 'ent_desde_lead'],
  ['pasa a daniel eduardo a una entrevista', 'ent_desde_lead'], ['cómo puedo pasar un lid a una entrevista', 'como'], ['ahora quiero que borres el lid de daniel eduardo', 'borrar'],
  ['hay liz nuevo se llama belén martín su teléfono las dos seis uno cuatro ocho ocho tres dos cinco tres viene de mis redes le interesa un auto usado dos mil doce la tengo que llamar mañana a las cinco de la tarde', 'lead_nuevo']];
let mal4 = 0;
for (const [t, e] of oido2) { const r = I.detectar(t).intent; if (r !== e) { mal4++; console.log('✗', JSON.stringify(t), '→', r, '(esperaba', e + ')'); } }
console.log(`oído 2: ${oido2.length - mal4}/${oido2.length}`);
if (mal4) process.exitCode = 1;
const oido3 = [['busca el libro de daniel eduardo', 'ver_cliente'], ['cambiemos la fecha de vencimiento al día jueves próximo', 'reprogramar'], ['cambiar la fecha de vencimiento de holdings vencidos', 'reprog_vencidos'],
  ['pasá los vencidos para el lunes', 'reprog_vencidos'], ['cambiá la fecha de juan perez para el viernes', 'reprogramar'], ['eliminar la entrevista de daniel eduardo', 'borrar'], ['borrar el lead de belen martin', 'borrar'], ['bora el lead de belen', 'borrar']];
let mal5 = 0;
for (const [t, e] of oido3) { const r = I.detectar(t).intent; if (r !== e) { mal5++; console.log('✗', JSON.stringify(t), '→', r, '(esperaba', e + ')'); } }
console.log(`oído 3: ${oido3.length - mal5}/${oido3.length}`);
if (mal5) process.exitCode = 1;
const oido4 = [['si confirmado', 'si'], ['sí dale por favor', 'si'], ['un corza dos mil quince en el radar', 'radar'], ['cuál es el precio de un chevrolet corsa dos mil quince', 'precio'], ['Dame el precio de un Chevrolet Classic 2015', 'precio'],
  ['tengo un cliente con un capital de 5 millones de pesos y cuotas por 300,000 mensuales Qué plan le podemos armar', 'armador'], ['armemos un plan para un cliente con un capital de 5 millones de pesos y cuotas por 300,000 mensuales', 'armador'],
  ['podés decirme qué contratos tienen los vendedores en su poder', 'contratos'], ['Necesito saber qué contratos tiene Enzo Pacheco en su poder', 'contratos'], ['Cuál es el auto más barato para que compre un cliente en el radar', 'radar']];
let mal6 = 0;
for (const [t, e] of oido4) { const r = I.detectar(t).intent; if (r !== e) { mal6++; console.log('✗', JSON.stringify(t), '→', r, '(esperaba', e + ')'); } }
console.log(`oído 4: ${oido4.length - mal6}/${oido4.length}`);
if (mal6) process.exitCode = 1;
