package com.thedomstudio.hubbie;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import java.util.ArrayList;
import android.os.Handler;
import android.os.Looper;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONArray;
import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;
import org.vosk.android.RecognitionListener;
import org.vosk.android.SpeechService;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Oído de Hubbie: reconocimiento de voz en español 100 % dentro del teléfono (Vosk).
 *  - escuchar(): dictado libre de una frase; termina solo al detectar silencio.
 *  - activacion({activa:true}): escucha continua de «Hola Hubbie» mientras la app está abierta.
 * Nada de lo que se dice sale del teléfono.
 */
@CapacitorPlugin(
    name = "Oido",
    permissions = { @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = "microphone") }
)
public class OidoPlugin extends Plugin implements RecognitionListener {

    private static final String MODEL_ASSET = "vosk-es";
    private static final float SAMPLE_RATE = 16000f;
    // «Hubbie» no existe en el diccionario del modelo: se escucha como la palabra más parecida que sí existe.
    // Las que el modelo no conozca se ignoran sin error.
    private static final String[] ACTIVA = { "hola hobby", "hola hobi", "hola obi", "hola javi", "hola jabi", "hola habi", "ola hobby" };
    private static final String[] SENUELOS = { "hola", "hobby", "javi", "habla", "hay", "jardin", "jaula", "javier", "gracias", "dale", "ojo", "lobo" };

    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());
    private Model model;
    private SpeechService speech;
    private Recognizer recDictado, recActiva;
    private PluginCall llamada;           // escuchar() en curso
    private boolean modoActiva = false;   // escucha de «Hola Hubbie»
    private boolean activaPedida = false; // el usuario la quiere encendida
    private final StringBuilder dicho = new StringBuilder();
    private final Runnable silencio = () -> terminar();
    private long maxMs = 12000;

    /* ── Modelo ─────────────────────────────────────────────────── */
    private interface Listo { void ok(); }
    private void conModelo(final Listo l, final PluginCall call) {
        if (model != null) { l.ok(); return; }
        io.execute(() -> {
            try {
                model = new Model(copiarModelo());
                main.post(l::ok);
            } catch (Exception e) {
                main.post(() -> { if (call != null) call.reject("No se pudo cargar el modelo de voz: " + e.getMessage()); });
            }
        });
    }
    private String copiarModelo() throws Exception {
        File dir = new File(getContext().getFilesDir(), MODEL_ASSET);
        long stamp = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0).lastUpdateTime;
        File ok = new File(dir, ".ok-" + stamp);
        if (!ok.exists()) {
            borrar(dir);
            copiar(MODEL_ASSET, dir);
            if (!ok.createNewFile()) throw new IOException("no se pudo marcar el modelo");
        }
        return dir.getAbsolutePath();
    }
    private void copiar(String path, File out) throws IOException {
        String[] list = getContext().getAssets().list(path);
        if (list == null || list.length == 0) {
            try (InputStream in = getContext().getAssets().open(path); OutputStream os = new FileOutputStream(out)) {
                byte[] buf = new byte[65536]; int n;
                while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
            } catch (FileNotFoundException vacio) { out.mkdirs(); }
            return;
        }
        out.mkdirs();
        for (String c : list) copiar(path + "/" + c, new File(out, c));
    }
    private void borrar(File f) { File[] k = f.listFiles(); if (k != null) for (File x : k) borrar(x); f.delete(); }

    /* ── Permiso ────────────────────────────────────────────────── */
    @PluginMethod
    public void preparar(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) { requestPermissionForAlias("microphone", call, "permisoPreparar"); return; }
        conModelo(call::resolve, call);
    }
    @PermissionCallback
    private void permisoPreparar(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) conModelo(call::resolve, call);
        else call.reject("Sin permiso de micrófono");
    }

    /* ── Dictado ────────────────────────────────────────────────── */
    @PluginMethod
    public void escuchar(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) { requestPermissionForAlias("microphone", call, "permisoEscuchar"); return; }
        arrancarDictado(call);
    }
    @PermissionCallback
    private void permisoEscuchar(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) arrancarDictado(call);
        else call.reject("Sin permiso de micrófono");
    }
    private void arrancarDictado(final PluginCall call) {
        maxMs = call.getLong("maxMs", 12000L);
        conModelo(() -> {
            try {
                if (llamada != null) { JSObject r = new JSObject(); r.put("texto", ""); llamada.resolve(r); }
                detener();
                llamada = call;
                dicho.setLength(0);
                modoActiva = false;
                if (recDictado == null) recDictado = new Recognizer(model, SAMPLE_RATE);
                recDictado.reset();
                speech = new SpeechService(recDictado, SAMPLE_RATE);
                speech.startListening(this);
                main.removeCallbacks(silencio);
                main.postDelayed(silencio, maxMs);
                notifyListeners("escuchando", new JSObject());
            } catch (Exception e) { llamada = null; call.reject("No pude abrir el micrófono: " + e.getMessage()); }
        }, call);
    }
    private void terminar() {
        main.removeCallbacks(silencio);
        if (llamada == null) return;
        try { if (speech != null) speech.stop(); } catch (Exception ignored) {}
        // El resultado final llega por onFinalResult; si no llega, se cierra igual
        main.postDelayed(this::entregar, 350);
    }
    private void entregar() {
        if (llamada == null) return;
        PluginCall c = llamada; llamada = null;
        detener();
        JSObject r = new JSObject(); r.put("texto", dicho.toString().trim());
        c.resolve(r);
        if (activaPedida) main.postDelayed(this::arrancarActiva, 400);
    }

    @PluginMethod
    public void parar(PluginCall call) {
        main.removeCallbacks(silencio);
        if (llamada != null) entregar(); else detener();
        call.resolve();
    }

    /* ── «Hola Hubbie» ──────────────────────────────────────────── */
    @PluginMethod
    public void activacion(PluginCall call) {
        activaPedida = call.getBoolean("activa", false);
        if (!activaPedida) { if (modoActiva) detener(); call.resolve(); return; }
        if (getPermissionState("microphone") != PermissionState.GRANTED) { requestPermissionForAlias("microphone", call, "permisoActiva"); return; }
        conModelo(() -> { if (llamada == null) arrancarActiva(); call.resolve(); }, call);
    }
    @PermissionCallback
    private void permisoActiva(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) conModelo(() -> { arrancarActiva(); call.resolve(); }, call);
        else { activaPedida = false; call.reject("Sin permiso de micrófono"); }
    }
    private void arrancarActiva() {
        if (!activaPedida || llamada != null || llamadaG != null || model == null) return;
        try {
            detener();
            if (recActiva == null) {
                JSONArray g = new JSONArray();
                for (String f : ACTIVA) g.put(f);
                for (String f : SENUELOS) g.put(f);
                g.put("[unk]");
                recActiva = new Recognizer(model, SAMPLE_RATE, g.toString());
            }
            recActiva.reset();
            modoActiva = true;
            speech = new SpeechService(recActiva, SAMPLE_RATE);
            speech.startListening(this);
        } catch (Exception e) { modoActiva = false; }
    }

    private void detener() {
        if (speech != null) { try { speech.stop(); speech.shutdown(); } catch (Exception ignored) {} speech = null; }
        modoActiva = false;
    }

    @Override
    protected void handleOnPause() { if (modoActiva) detener(); }
    @Override
    protected void handleOnResume() { if (activaPedida && llamada == null) main.postDelayed(this::arrancarActiva, 500); }

    /* ── Reconocedor de Google (del teléfono), con control propio ── */
    private SpeechRecognizer google;
    private PluginCall llamadaG;
    /* Pausas al hablar: no se corta en un silencio corto. «…a las», «…y», «…para» esperan más. */
    private static final java.util.regex.Pattern COLGADA = java.util.regex.Pattern.compile(
        "(?i)\\b(y|o|a|al|de|del|el|la|los|las|un|una|para|con|en|que|por|es|se llama|tel[eé]fono|n[uú]mero|a las|el d[ií]a|interesad[oa] en|quiere|busca|entre|hasta|desde|mil|millones?)$");
    private static long pausa(String t) { return COLGADA.matcher(t.trim()).find() ? 4000L : 2300L; }

    private String parcialG = "";
    private final StringBuilder acumG = new StringBuilder();
    private boolean parandoG = false;
    private long inicioG = 0L, topeMsG = 40000L;
    private Intent intentG = null;
    private String textoG() { return (acumG + " " + parcialG).trim().replaceAll("\\s+", " "); }
    private final Runnable topeG = () -> cerrarG(textoG(), true);
    private final Runnable pausaG = () -> cerrarG(textoG(), true);
    private void otroTramoG() {
        main.removeCallbacks(pausaG);
        main.postDelayed(pausaG, pausa(textoG()));
        try { google.cancel(); google.startListening(intentG); } catch (Exception e) { cerrarG(textoG(), true); }
    }

    @PluginMethod
    public void escucharGoogle(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) { requestPermissionForAlias("microphone", call, "permisoGoogle"); return; }
        main.post(() -> arrancarG(call));
    }
    @PermissionCallback
    private void permisoGoogle(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) main.post(() -> arrancarG(call));
        else call.reject("Sin permiso de micrófono");
    }
    private void arrancarG(PluginCall call) {
        if (!SpeechRecognizer.isRecognitionAvailable(getContext())) { call.reject("Google no está disponible en este teléfono"); return; }
        cerrarG(null, false);
        detener(); // la escucha de «Hola Hubbie» suelta el micrófono antes de que lo tome Google
        llamadaG = call; parcialG = ""; acumG.setLength(0); parandoG = false; inicioG = System.currentTimeMillis();
        topeMsG = 40000L; // tope total de una frase; si no dice nada, el reconocedor corta solo
        main.postDelayed(() -> abrirG(call), 300);
    }
    private void abrirG(PluginCall call) {
        if (llamadaG != call) return;
        try {
            if (google != null) { try { google.destroy(); } catch (Exception ignored) {} }
            google = SpeechRecognizer.createSpeechRecognizer(getContext());
            google.setRecognitionListener(new android.speech.RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle b) { notifyListeners("escuchando", new JSObject()); }
                @Override public void onBeginningOfSpeech() { main.removeCallbacks(pausaG); }
                @Override public void onRmsChanged(float v) {}
                @Override public void onBufferReceived(byte[] b) {}
                @Override public void onEndOfSpeech() {}
                @Override public void onError(int e) {
                    // Un silencio después de haber dicho algo: se sigue escuchando por si continúa
                    boolean silencio = e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT;
                    if (silencio && !parandoG && !textoG().isEmpty() && System.currentTimeMillis() - inicioG < topeMsG) { otroTramoG(); return; }
                    cerrarG(textoG(), true);
                }
                @Override public void onResults(Bundle b) {
                    ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    String seg = r != null && !r.isEmpty() ? r.get(0) : parcialG;
                    if (acumG.length() > 0) acumG.append(' ');
                    acumG.append(seg); parcialG = "";
                    JSObject o = new JSObject(); o.put("texto", textoG()); notifyListeners("parcial", o);
                    if (parandoG || System.currentTimeMillis() - inicioG >= topeMsG) { cerrarG(textoG(), true); return; }
                    otroTramoG();
                }
                @Override public void onPartialResults(Bundle b) {
                    ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (r != null && !r.isEmpty() && !r.get(0).isEmpty()) {
                        main.removeCallbacks(pausaG);
                        parcialG = r.get(0);
                        JSObject o = new JSObject(); o.put("texto", textoG()); notifyListeners("parcial", o);
                    }
                }
                @Override public void onEvent(int t, Bundle b) {}
            });
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intentG = i;
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-AR");
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2500L);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 2500L);
            google.startListening(i);
            main.removeCallbacks(topeG);
            main.postDelayed(topeG, topeMsG + 3000L);
        } catch (Exception e) { llamadaG = null; call.reject("No pude abrir el reconocedor de Google: " + e.getMessage()); }
    }
    /** Cierra la escucha de Google y entrega lo que haya (null = sin entregar). Siempre libera el micrófono. */
    private void cerrarG(String texto, boolean rearmar) {
        main.removeCallbacks(topeG); main.removeCallbacks(pausaG);
        if (google != null) { try { google.cancel(); google.destroy(); } catch (Exception ignored) {} google = null; }
        if (llamadaG != null) {
            PluginCall c = llamadaG; llamadaG = null;
            JSObject r = new JSObject(); r.put("texto", texto == null ? "" : texto.trim()); c.resolve(r);
        }
        // «Hola Hubbie» vuelve a escuchar solo cuando la app ya no usa el micrófono
        if (rearmar && activaPedida && llamada == null) main.postDelayed(this::arrancarActiva, 1500);
    }
    @PluginMethod
    public void pararGoogle(PluginCall call) { main.post(() -> { parandoG = true; cerrarG(textoG(), true); call.resolve(); }); }

    /* ── Resultados de Vosk ─────────────────────────────────────── */
    private String texto(String json) {
        try { JSONObject o = new JSONObject(json); return o.has("text") ? o.optString("text", "") : o.optString("partial", ""); } catch (Exception e) { return ""; }
    }
    @Override public void onPartialResult(String h) {
        if (modoActiva || llamada == null) return;
        String p = texto(h);
        JSObject o = new JSObject(); o.put("texto", (dicho + " " + p).trim());
        notifyListeners("parcial", o);
        // Mientras habla, se estira el tiempo; el silencio lo cierra
        if (!p.isEmpty()) { main.removeCallbacks(silencio); main.postDelayed(silencio, 3000); }
    }
    @Override public void onResult(String h) {
        String t = texto(h);
        if (modoActiva) {
            if ((t.startsWith("hola") || t.startsWith("ola")) && (t.contains("hobby") || t.contains("hobi") || t.contains("obi") || t.contains("javi") || t.contains("jabi") || t.contains("habi"))) {
                detener();
                notifyListeners("activado", new JSObject());
            }
            return;
        }
        if (llamada == null) return;
        if (!t.isEmpty()) {
            if (dicho.length() > 0) dicho.append(' ');
            dicho.append(t);
            // Una pausa larga después de decir algo cierra la frase (más larga si quedó colgada: «…a las»)
            main.removeCallbacks(silencio);
            main.postDelayed(silencio, pausa(dicho.toString()));
        }
    }
    @Override public void onFinalResult(String h) {
        String t = texto(h);
        if (!modoActiva && llamada != null && !t.isEmpty()) { if (dicho.length() > 0) dicho.append(' '); dicho.append(t); }
    }
    @Override public void onError(Exception e) {
        if (llamada != null) { PluginCall c = llamada; llamada = null; detener(); c.reject("Error del micrófono: " + e.getMessage()); }
    }
    @Override public void onTimeout() { terminar(); }
}
