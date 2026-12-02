package com.ikiraro.recu;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Ouvre la boîte d'impression Android avec la taille exacte du ticket. */
@CapacitorPlugin(name = "ReceiptPrint")
public class ReceiptPrintPlugin extends Plugin {

    private WebView printView; // garde une référence tant que l'impression n'est pas lancée

    @PluginMethod
    public void print(final PluginCall call) {
        final String html = call.getString("html", "");
        final double widthMm = call.getDouble("widthMm", 58.0);
        final double heightMm = call.getDouble("heightMm", 200.0);

        getActivity().runOnUiThread(() -> {
            try {
                printView = new WebView(getActivity());
                printView.setWebViewClient(new WebViewClient() {
                    @Override
                    public void onPageFinished(WebView view, String url) {
                        try {
                            PrintManager pm = (PrintManager)
                                getActivity().getSystemService(Context.PRINT_SERVICE);
                            PrintDocumentAdapter adapter =
                                view.createPrintDocumentAdapter("Recu");

                            int wMil = (int) Math.round(widthMm / 25.4 * 1000);
                            int hMil = (int) Math.round(heightMm / 25.4 * 1000);

                            PrintAttributes attrs = new PrintAttributes.Builder()
                                .setMediaSize(new PrintAttributes.MediaSize(
                                    "recu_" + wMil + "x" + hMil, "Recu", wMil, hMil))
                                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                .setResolution(new PrintAttributes.Resolution("r", "203dpi", 203, 203))
                                .build();

                            pm.print("Recu", adapter, attrs);
                            call.resolve();
                        } catch (Exception e) {
                            call.reject("Impression impossible : " + e.getMessage());
                        }
                    }
                });
                printView.loadDataWithBaseURL("https://localhost/", html, "text/html", "UTF-8", null);
            } catch (Exception e) {
                call.reject("Erreur : " + e.getMessage());
            }
        });
    }
}
