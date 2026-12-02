package com.ikiraro.recu;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ReceiptPrintPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
