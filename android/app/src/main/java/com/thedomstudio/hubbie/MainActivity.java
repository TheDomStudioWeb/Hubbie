package com.thedomstudio.hubbie;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(OidoPlugin.class);
        registerPlugin(VozPlugin.class);
        super.onCreate(savedInstanceState);
    }

    // Al volver a Hubbie (por ejemplo, después de una llamada) se avisa a la pantalla
    // para que pregunte «¿Cómo te fue?»
    @Override
    public void onResume() {
        super.onResume();
        try {
            if (getBridge() != null && getBridge().getWebView() != null)
                getBridge().getWebView().evaluateJavascript("window.__x5vuelve && window.__x5vuelve()", null);
        } catch (Exception ignored) { }
    }
}
