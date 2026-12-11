# Manual de Hubbie

Hubbie es el asistente de voz del Hub Comercial X5. El vendedor le habla como a un compañero y Hubbie carga y consulta el Hub por él. Funciona sin inteligencia artificial: entiende frases con reglas, dentro del teléfono, y solo se conecta al Hub para leer o guardar.

Se escribe Hubbie y se pronuncia «Jabi», con una J suave y la B casi como una P.

## Para quién es

Para los asesores, jefes de ventas y gerencia de X5 que usan el Hub en un teléfono Android. Cada uno entra con su usuario y su clave del Hub, y ve y carga lo mismo que en el Hub, con los mismos permisos. Los usuarios de solo lectura (Supervisor, Director) pueden consultar pero no cargar cambios.

## Cómo se instala

1. En el teléfono, abrir la página de Releases del repositorio de Hubbie y descargar **Hubbie.apk**.
2. Instalarla. Si Android pregunta, permitir instalar apps de esta fuente.
3. Abrir Hubbie, elegir el usuario del Hub y escribir la clave.
4. La primera vez que se toca el micrófono, Android pide permiso: hay que aceptarlo.

## Cómo se usa

- **Decir «Hola Hubbie» o tocar el micrófono rojo** (abajo, al lado de enviar). Cuando el vendedor deja de hablar, Hubbie entiende solo, contesta en voz alta y lo muestra en pantalla.
- **Escribir:** si hay ruido, se puede escribir la frase abajo.
- **Botones rápidos:** «¿Qué tengo hoy?», «Hay un lead nuevo», «Vencidos», etc.
- **«Hola Hubbie»:** en Ajustes se puede activar para que se despierte con la voz mientras la app está abierta.
- **Nada se guarda sin confirmar.** Hubbie repite lo que entendió y espera un «sí», «dale» o «confirmá». Para corregir: «no, el teléfono es…». Para cancelar: «cancelá» o «dejá».
- **Si le falta un dato, lo pregunta** de a uno. Con «Conversación seguida» activada, el micrófono se abre solo para contestar.

## Qué se le puede decir

### Leads
- «Hay un lead nuevo: Juan Pérez, 261 555 1234, quiere un Cronos» (si falta algo, lo pregunta: teléfono, interés, de dónde vino y cuándo llamarlo).
- «Juan Pérez no atendió» (anota la hora en las observaciones).
- «Pasá a Juan a seguimiento, quiere esperar al aguinaldo» (lo que se dice después queda como nota).
- «Descartá a Juan, ya compró en otro lado».
- «A Juan lo llamo el jueves a la tarde» (cambia el día y la hora de contacto).
- «Juan está esperando horario».
- «¿Qué leads tengo vencidos?» · «¿Qué leads tengo para hoy?»
- «Llamalo» · «Mandale un WhatsApp» (al último cliente nombrado).

### Entrevistas
- «Convertí el lead de Juan Pérez en entrevista, el viernes a las 18, en la agencia» (el lead queda como entrevista pactada, igual que en el Hub).
- «Hay una entrevista nueva: Laura Díaz, el sábado a las 10, a domicilio» (pregunta la dirección y con qué vehículo de la flota va).
- «Pacté entrevista con Gómez, virtual, hoy a las 20».
- «Juan no vino» · «Me canceló Gómez».
- «La entrevista con Juan quedó en seguimiento, lo piensa con la señora».
- «Venta con Juan Pérez»: abre la agenda del Hub, porque la venta necesita el contrato y el código de plan y el Hub los controla.
- «¿Qué entrevistas tengo hoy?» · «¿Cuál es la próxima?» · «¿Dónde es la entrevista con Gómez?» (abre el mapa).

### Radar y Guía CCA
- «Buscá un Gol Trend 2018 en el radar»: cuántos hay, el rango de precio X5 y el más económico.
- «¿Cuánto da la guía por un Corsa 2012?»: el valor de la guía CCA del mes, solo como referencia de toma. Si no se dice el año, lo pregunta.

### Armador de Plan
- «Armemos un plan para Juan: tiene 4 millones, puede pagar 400 mil por mes, quiere un usado, lo necesita en 6 meses».
- «¿Qué le puedo ofrecer a alguien con 8 millones y 500 mil de cuota?»
- Hace la misma cuenta que el Armador del Hub, con las reglas del equipo. Dice solo el monto disponible (nunca gastos ni descuentos) y al final pregunta si lo guarda como lead calificado.

### Contratos, padrinos y asistencia
- «¿Qué contratos tengo sin cargar?» · «¿Cuánto tengo que rendir de sellado?» (los cambios de estado se hacen en el Hub).
- «¿A qué padrinos me toca escribir?» · «¿Quién cumple años hoy?» (abre Padrinos para mandar el mensaje con la tarjeta).
- «Llegué» · «Me voy»: marca el ingreso o la salida, con la ubicación.

### El día y el mes
- «¿Qué tengo hoy?»: entrevistas, leads para llamar, vencidos y padrinos.
- «¿Cómo voy con la meta?» · «¿Cuántos días hábiles quedan?» (de lunes a sábado).

### Práctica de objeciones
- «Practiquemos objeciones»: Hubbie hace de cliente, el vendedor responde y Hubbie le da una respuesta que funciona y lo que no conviene decir.
- «¿Cómo respondo "lo tengo que hablar con mi señora"?»

## Radar por precio

- «Dame un listado de autos de 12 a 15 millones», «autos entre 12 y 15 palos», «qué hay hasta 13 millones», «autos de más de 20 millones», «algo alrededor de 13 millones» (±10 %).
- Busca por **precio X5** (el que ve el cliente), del más económico al más caro, y muestra hasta 25 en la lista.
- Se puede sumar el modelo («Onix entre 12 y 15 millones») o pedir «camionetas hasta 30 millones» (pick-ups, SUV y utilitarios).

## Pasar una entrevista a realizada

- «Pasá la entrevista de Leyla Mansilla a realizada», «pasala a realizada» (sobre la última entrevista que se nombró).
- «Pasá una entrevista de Mauro a realizada» (supervisión): Hubbie lista las de Mauro sin cerrar y pregunta cuál («la de Leyla», «la primera»).
- Después pregunta cómo quedó: venta, seguimiento o descartado, y acepta una observación en la misma frase («seguimiento, vuelve el lunes con el marido»). Si todavía no hay resultado («todavía no sé», «nada»), queda realizada sin resultado.

## Asistencia de otra persona (solo Gerente Comercial)

- «Marcá la salida de Melisa Alanís a las 13:30» → busca su ingreso abierto y lo cierra a esa hora (sin hora, a la hora actual). Pide confirmación y queda anotado en el turno que lo marcó la gerencia.
- Si la persona no tiene ingreso abierto, o si se pide un ingreso de otra persona, Hubbie abre Asistencia en el Hub para cargarlo a mano.
- La marca propia («marcá mi salida») va siempre con la hora actual.

## Pausas al hablar

Hubbie no corta la frase en una pausa corta: espera unos 2 segundos de silencio, y 4 si la frase quedó colgada («…el jueves a las», «…interesado en», «…y»). Para cortar antes, se toca el micrófono. Una frase puede durar hasta 45 segundos.

## Abrir, anotar y marcar (frases de los vendedores)

- «Abrime Hugo Jiménez» → abre el lead (o la entrevista) de ese cliente en el Hub, con la búsqueda ya hecha.
- «Teléfono no pertenece al abonado», «número equivocado», «fuera de servicio», «da buzón» → lo anota como observación en el último cliente (o en el que nombre) y sugiere descartarlo si no hay otro número.
- «Anotale a Italo que vuelve a escribir en marzo», «agregale una observación: …» → observación en la ficha.
- «Marcalo como descartado», «pasá a Italo como descartado» → descarta el lead.
- «¿Cuál fue el resultado de la entrevista con Lucía?», «¿cómo le fue a Pedro Sosa?» → resultado cargado y la última nota. Si dice el día («ayer hubo una entrevista…»), busca solo ese día.

## Consultas de supervisión (Gerente, Jefe de Ventas, Referente, Supervisor)

Quien supervisa puede preguntar por un vendedor nombrándolo, con o sin apellido:

- «Buscame la entrevista de Julia que tuvo Mauro Macera» → busca la entrevista de Julia solo entre las de Mauro (también las ya cerradas; muestra la más reciente).
- «Pasame las entrevistas de ayer vencidas de Mauro» / «Entrevistas sin cerrar de Mauro» → las entrevistas que ya pasaron y siguen «Pendiente» (falta cargar si hubo venta, seguimiento o no vino).
- «¿Qué entrevistas tuvo Mauro ayer?» → la lista del día con el resultado de cada una.
- «¿Qué leads vencidos tiene Mauro?», «¿Qué tiene Mauro mañana?».

Sin nombre, la supervisión ve todo el equipo. Un asesor solo ve lo suyo: si pregunta por otro vendedor, Hubbie le dice que eso lo ve la supervisión. También entiende «ayer» y «anteayer».

## «¿Cómo te fue?» después de llamar y de entrevistar

Hubbie pregunta solo por el resultado, para que el vendedor no tenga que acordarse de cargarlo.

- **Después de una llamada:** cuando el vendedor toca «Llamar» en un lead (en el Hub o en Hubbie) y vuelve a la app, Hubbie se abre y pregunta «¿Cómo te fue con Juan?». Si no detecta la vuelta, pregunta igual a los 15 minutos. Si el vendedor ya cargó el resultado a mano en la tarjeta del lead, no pregunta.
- **Después de una entrevista:** 1 hora después de la hora pactada, si la entrevista sigue «Pendiente», aparece un globo junto a la llavecita: «¿Cómo te fue con Laura?». Al tocarlo, Hubbie pregunta. Cada entrevista se pregunta una sola vez.

Respuestas que entiende:

| Después de… | Se dice | Qué hace |
|---|---|---|
| Llamada | «No atiende» / «No atiende, lo llamo el viernes a las 11» | Anota que no atendió y, si hay día u hora, lo reprograma |
| Llamada | «Pactamos entrevista el jueves a las 5» / «Viene mañana a las 10» | Agenda la entrevista desde el lead (pregunta el lugar si falta) |
| Llamada | «Lo va a pensar» / «Me pasa el horario» / «No le interesa» | Seguimiento / esperando horario / descartado |
| Llamada al cliente de una entrevista | «Sí» (sigue en pie) / «La pasamos para el lunes a las 10» / «No viene» | La deja como está / la reprograma / la cancela |
| Entrevista | «Hubo venta» / «Cerró, firmó» | Abre la agenda del Hub para cargar contrato y plan |
| Entrevista | «Lo tiene que hablar con la señora» / «No le interesó» / «No vino» | Seguimiento / descartado / cancelada |

Siempre pide confirmación antes de guardar. Si el vendedor pide otra cosa («¿qué tengo hoy?»), Hubbie la atiende y deja la pregunta.

## Frases que no entendió

Cada vez que Hubbie responde «No te entendí», la frase queda en la hoja **Hubbie** de la planilla del Hub, con el vendedor, la fecha y si fue en la app o en el Hub. Sirve para sumar nuevas formas de decir las cosas. No se guarda nada más de la conversación.

## Cómo entiende los números y las fechas
- Teléfonos de a uno o de a grupos: «dos seis uno…» o «doscientos sesenta y uno, quinientos cincuenta y cinco…». Si se dicen 7 cifras, suma el 261.
- Montos: «cuatro palos», «400 lucas», «un palo y medio», «medio palo».
- Fechas: hoy, mañana, pasado mañana, el jueves, el jueves que viene, el 15, el 15 de diciembre, en dos días.
- Horas: a las 10, a las diez y media, 18 hs, a la mañana (10), al mediodía (12), a la siesta (15), a la tarde (17), a la noche (20). De 1 a 8 sin aclarar se entiende de la tarde.

## Ajustes
- **«Hola Hubbie»:** escucha con la app abierta.
- **Reconocimiento:** «Sin internet» (Vosk, nada sale del teléfono) o «Google» (entiende mejor algunos nombres, pero usa el servicio de Google).
- **Voz y velocidad** de Hubbie, con las voces instaladas en el teléfono.
- **Conversación seguida:** después de cada respuesta Hubbie vuelve a escuchar unos segundos; si nadie habla, se cierra solo.
- **Cambios sin enviar:** sin señal, lo cargado queda en el teléfono y se manda al Hub cuando vuelve la conexión.

## Preguntas frecuentes
- **¿Hubbie usa IA?** No. Entiende con reglas de frases, dentro del teléfono. Por eso no tiene costo mensual de IA.
- **¿Se meten en mis sistemas?** No. Hubbie solo usa las funciones del Hub con el usuario de cada vendedor. Con «Sin internet», la voz no sale del teléfono.
- **No me entiende el nombre del cliente.** Probar con el reconocedor de Google en Ajustes, o escribir la frase.
- **Se despierta cuando alguien dice «Javi».** Para el reconocedor, «Hubbie» y «Javi» suenan igual; por eso la activación pide «Hola Hubbie». Si igual pasa, apagar «Hola Hubbie» y usar el botón.
- **¿Funciona en iPhone?** Por ahora es solo para Android. En iPhone se sigue usando el Hub.
- **¿Qué no hace por voz?** Cerrar una venta (contrato y código de plan), Gestoría, la solicitud online, el Gestor Documental y los informes: eso sigue en el Hub.

Desarrollado por The DOM Studio Web · WhatsApp 261-3431216 · thedomstudioweb@gmail.com

## Hubbie dentro del Hub Comercial

En el celular, todas las herramientas del Hub (en la app Android y en el navegador del teléfono) tienen un botón rojo con un micrófono, abajo a la derecha. Al tocarlo se abre Hubbie encima de la pantalla y ya empieza a escuchar. Entiende lo mismo que la app Hubbie y usa la misma sesión del Hub, así que no pide usuario ni clave. Cuando carga o cambia algo, la pantalla del CRM se actualiza sola. Se cierra con la cruz, tocando fuera del panel o con el botón Atrás. En la PC no aparece.
