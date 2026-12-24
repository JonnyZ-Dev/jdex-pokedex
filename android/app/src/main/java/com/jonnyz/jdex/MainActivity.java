package com.jonnyz.jdex;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(FloatingBubblePlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }

    @Override
    public void onResume() {
        super.onResume();
        // Hide floating bubble automatically when JDEX returns to foreground
        if (FloatingBubbleService.isRunning) {
            stopService(new Intent(this, FloatingBubbleService.class));
        }
    }
}
