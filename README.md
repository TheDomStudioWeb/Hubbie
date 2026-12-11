# Hubbie

Asistente de voz sin IA para el Hub Comercial X5. El vendedor habla y Hubbie carga y consulta leads, entrevistas, Radar, Guía CCA, Armador de Plan, contratos, padrinos y asistencia, usando las mismas funciones del Hub con el usuario de cada uno.

- **Voz:** Vosk en español, dentro del teléfono (opcional: reconocedor de Google).
- **Entender:** reglas de frases en `www/js/hablar.js` (números, teléfonos, montos, fechas) e `www/js/intenciones.js` (qué quiere hacer).
- **Conversar:** `www/js/motor.js` pregunta lo que falta y confirma antes de guardar.
- **Hub:** `www/js/hub.js` (Apps Script del Hub, cola sin señal, datos cifrados del Radar).
- **Armador:** `www/js/armador.js`, la misma cuenta que `armador.html` del Hub.

La APK se compila sola al subir cambios a `main` y queda en Releases. Pruebas: `npm test`.

Manual para usuarios: [docs/Manual Hubbie.md](docs/Manual%20Hubbie.md).

Desarrollado por The DOM Studio Web · WhatsApp 261-3431216 · thedomstudioweb@gmail.com
