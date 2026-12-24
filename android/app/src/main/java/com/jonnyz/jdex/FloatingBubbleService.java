package com.jonnyz.jdex;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.ColorStateList;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import android.widget.TextView;

public class FloatingBubbleService extends Service {
    private static final String CHANNEL_ID = "jdex_bubble_channel";
    private static final int NOTIFICATION_ID = 3101;
    private static final String PREFS_NAME = "jdex_overlay_prefs";
    private static final String KEY_ALPHA = "overlay_alpha";
    private static final String KEY_WIDTH = "overlay_width";
    private static final String KEY_HEIGHT = "overlay_height";

    public static volatile boolean isRunning = false;

    private WindowManager windowManager;
    private SharedPreferences prefs;
    private final Handler handler = new Handler(Looper.getMainLooper());

    // Bubble state
    private View bubbleView;
    private WindowManager.LayoutParams bubbleParams;
    private boolean longPressTriggered = false;

    // Expanded mini-window overlay state
    private View overlayPanelView;
    private WindowManager.LayoutParams overlayParams;
    private WebView overlayWebView;
    private boolean isPanelOpen = false;
    private boolean isPanelFocusable = false;
    private float currentAlpha = 0.95f;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) {
            stopSelf();
            return;
        }

        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        currentAlpha = prefs.getFloat(KEY_ALPHA, 0.95f);
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);

        startForegroundNotification();
        createBubbleOverlay();
        isRunning = true;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        return START_STICKY;
    }

    private void startForegroundNotification() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm != null) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "JDEX Overlay",
                NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Bolinha e janela flutuante da JDEX sobre o jogo");
            channel.setShowBadge(false);
            nm.createNotificationChannel(channel);
        }

        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent pendingIntent = PendingIntent.getActivity(this, 0, openIntent, piFlags);

        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? new Notification.Builder(this, CHANNEL_ID)
            : new Notification.Builder(this);

        Notification notification = builder
            .setContentTitle("JDEX Overlay ativo")
            .setContentText("Toque na bolinha para abrir/fechar · Segure para encerrar")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private int dp(int value) {
        return Math.round(TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics()
        ));
    }

    private int getOverlayWindowType() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            : WindowManager.LayoutParams.TYPE_PHONE;
    }

    private void createBubbleOverlay() {
        int sizePx = dp(52);

        FrameLayout container = new FrameLayout(this);
        GradientDrawable bg = new GradientDrawable();
        bg.setShape(GradientDrawable.OVAL);
        bg.setColor(Color.parseColor("#0c0e14"));
        bg.setStroke(dp(2), Color.parseColor("#e11d48"));
        container.setBackground(bg);
        container.setElevation(dp(8));

        View lensRing = new View(this);
        GradientDrawable lensBg = new GradientDrawable();
        lensBg.setShape(GradientDrawable.OVAL);
        lensBg.setColor(Color.parseColor("#181d2b"));
        lensBg.setStroke(dp(1), Color.parseColor("#38bdf8"));
        lensRing.setBackground(lensBg);
        container.addView(lensRing, new FrameLayout.LayoutParams(dp(36), dp(36), Gravity.CENTER));

        TextView label = new TextView(this);
        label.setText("J");
        label.setTextColor(Color.parseColor("#f3f5f8"));
        label.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18);
        label.setTypeface(Typeface.DEFAULT_BOLD);
        label.setGravity(Gravity.CENTER);
        container.addView(label, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));

        DisplayMetrics metrics = getResources().getDisplayMetrics();

        bubbleParams = new WindowManager.LayoutParams(
            sizePx,
            sizePx,
            getOverlayWindowType(),
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        );
        bubbleParams.gravity = Gravity.TOP | Gravity.START;
        bubbleParams.x = dp(12);
        bubbleParams.y = metrics.heightPixels / 4;

        final Runnable longPressRunnable = () -> {
            longPressTriggered = true;
            container.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
            stopSelf();
        };

        container.setOnTouchListener(new View.OnTouchListener() {
            private int initialX, initialY;
            private float touchX, touchY;
            private boolean moved;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initialX = bubbleParams.x;
                        initialY = bubbleParams.y;
                        touchX = event.getRawX();
                        touchY = event.getRawY();
                        moved = false;
                        longPressTriggered = false;
                        v.animate().scaleX(0.92f).scaleY(0.92f).setDuration(80).start();
                        handler.postDelayed(longPressRunnable, 750);
                        return true;

                    case MotionEvent.ACTION_MOVE:
                        float dx = event.getRawX() - touchX;
                        float dy = event.getRawY() - touchY;
                        if (Math.abs(dx) > dp(6) || Math.abs(dy) > dp(6)) {
                            moved = true;
                            handler.removeCallbacks(longPressRunnable);
                        }
                        if (moved && !longPressTriggered) {
                            bubbleParams.x = initialX + Math.round(dx);
                            bubbleParams.y = initialY + Math.round(dy);
                            if (windowManager != null && bubbleView != null) {
                                windowManager.updateViewLayout(bubbleView, bubbleParams);
                            }
                        }
                        return true;

                    case MotionEvent.ACTION_UP:
                    case MotionEvent.ACTION_CANCEL:
                        handler.removeCallbacks(longPressRunnable);
                        v.animate().scaleX(1f).scaleY(1f).setDuration(110).start();
                        if (!moved && !longPressTriggered && event.getAction() == MotionEvent.ACTION_UP) {
                            toggleOverlayPanel();
                        } else if (moved && !longPressTriggered) {
                            snapBubbleToEdge(sizePx);
                        }
                        return true;
                }
                return false;
            }
        });

        bubbleView = container;
        if (windowManager != null) {
            windowManager.addView(bubbleView, bubbleParams);
        }
    }

    private void snapBubbleToEdge(int sizePx) {
        if (windowManager == null || bubbleView == null) return;
        DisplayMetrics metrics = getResources().getDisplayMetrics();
        int screenW = metrics.widthPixels;
        int screenH = metrics.heightPixels;
        int margin = dp(10);

        bubbleParams.x = (bubbleParams.x + sizePx / 2) < (screenW / 2) ? margin : (screenW - sizePx - margin);
        bubbleParams.y = Math.max(dp(24), Math.min(bubbleParams.y, screenH - sizePx - dp(36)));
        windowManager.updateViewLayout(bubbleView, bubbleParams);
    }

    private void toggleOverlayPanel() {
        if (isPanelOpen) {
            hideOverlayPanel();
        } else {
            showOverlayPanel();
        }
    }

    @SuppressLint({"SetJavaScriptEnabled", "ClickableViewAccessibility"})
    private void createOverlayPanel() {
        DisplayMetrics metrics = getResources().getDisplayMetrics();
        int defaultW = Math.min(dp(280), (int) (metrics.widthPixels * 0.48f));
        int defaultH = Math.min(dp(420), (int) (metrics.heightPixels * 0.80f));
        if (defaultW < dp(230)) defaultW = Math.min(dp(260), (int) (metrics.widthPixels * 0.86f));
        if (defaultH < dp(300)) defaultH = Math.min(dp(380), (int) (metrics.heightPixels * 0.78f));

        int savedW = prefs.getInt(KEY_WIDTH, defaultW);
        int savedH = prefs.getInt(KEY_HEIGHT, defaultH);
        int panelW = Math.max(dp(210), Math.min(savedW, (int) (metrics.widthPixels * 0.92f)));
        int panelH = Math.max(dp(240), Math.min(savedH, (int) (metrics.heightPixels * 0.88f)));

        FrameLayout root = new FrameLayout(this);
        GradientDrawable rootBg = new GradientDrawable();
        rootBg.setColor(Color.parseColor("#0c0e14"));
        rootBg.setCornerRadius(dp(16));
        rootBg.setStroke(dp(1), Color.parseColor("#33ffffff"));
        root.setBackground(rootBg);
        root.setClipToOutline(true);
        root.setElevation(dp(12));
        root.setAlpha(currentAlpha);

        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);

        // --- TOP DRAG & OPACITY BAR ---
        LinearLayout topBar = new LinearLayout(this);
        topBar.setOrientation(LinearLayout.HORIZONTAL);
        topBar.setGravity(Gravity.CENTER_VERTICAL);
        topBar.setBackgroundColor(Color.parseColor("#12151e"));
        topBar.setPadding(dp(10), dp(4), dp(6), dp(4));

        TextView title = new TextView(this);
        title.setText("JDEX");
        title.setTextColor(Color.parseColor("#f3f5f8"));
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        topBar.addView(title, new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ));

        // Opacity SeekBar (30% - 100%)
        SeekBar opacityBar = new SeekBar(this);
        opacityBar.setMax(70);
        opacityBar.setProgress(Math.max(0, Math.min(70, Math.round((currentAlpha - 0.30f) * 100f))));
        opacityBar.setThumbTintList(ColorStateList.valueOf(Color.parseColor("#f3f5f8")));
        opacityBar.setProgressTintList(ColorStateList.valueOf(Color.parseColor("#e11d48")));
        opacityBar.setProgressBackgroundTintList(ColorStateList.valueOf(Color.parseColor("#334155")));

        LinearLayout.LayoutParams seekLp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        seekLp.setMargins(dp(8), 0, dp(4), 0);
        topBar.addView(opacityBar, seekLp);

        TextView pctLabel = new TextView(this);
        pctLabel.setText(Math.round(currentAlpha * 100) + "%");
        pctLabel.setTextColor(Color.parseColor("#94a3b8"));
        pctLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 10);
        pctLabel.setTypeface(Typeface.MONOSPACE);
        LinearLayout.LayoutParams pctLp = new LinearLayout.LayoutParams(dp(32), LinearLayout.LayoutParams.WRAP_CONTENT);
        pctLabel.setGravity(Gravity.END | Gravity.CENTER_VERTICAL);
        topBar.addView(pctLabel, pctLp);

        opacityBar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                currentAlpha = 0.30f + (progress / 100f);
                root.setAlpha(currentAlpha);
                pctLabel.setText(Math.round(currentAlpha * 100) + "%");
            }
            @Override
            public void onStartTrackingTouch(SeekBar seekBar) {}
            @Override
            public void onStopTrackingTouch(SeekBar seekBar) {
                prefs.edit().putFloat(KEY_ALPHA, currentAlpha).apply();
            }
        });

        // Collapse to bubble button ("−")
        TextView btnCollapse = makeHeaderBtn("−", "#cbd5e1");
        btnCollapse.setOnClickListener(v -> hideOverlayPanel());
        LinearLayout.LayoutParams btnLp = new LinearLayout.LayoutParams(dp(28), dp(28));
        btnLp.setMargins(dp(4), 0, 0, 0);
        topBar.addView(btnCollapse, btnLp);

        // Close overlay service button ("×")
        TextView btnClose = makeHeaderBtn("×", "#fb7185");
        btnClose.setOnClickListener(v -> stopSelf());
        LinearLayout.LayoutParams closeLp = new LinearLayout.LayoutParams(dp(28), dp(28));
        closeLp.setMargins(dp(2), 0, 0, 0);
        topBar.addView(btnClose, closeLp);

        // Drag panel via top bar
        topBar.setOnTouchListener(new View.OnTouchListener() {
            private int startX, startY;
            private float touchX, touchY;
            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        startX = overlayParams.x;
                        startY = overlayParams.y;
                        touchX = event.getRawX();
                        touchY = event.getRawY();
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        overlayParams.x = startX + Math.round(event.getRawX() - touchX);
                        overlayParams.y = startY + Math.round(event.getRawY() - touchY);
                        if (windowManager != null && overlayPanelView != null) {
                            windowManager.updateViewLayout(overlayPanelView, overlayParams);
                        }
                        return true;
                }
                return false;
            }
        });

        column.addView(topBar, new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            dp(38)
        ));

        // --- WEBVIEW WITH JDEX OFFLINE APP ---
        overlayWebView = new WebView(this);
        overlayWebView.setBackgroundColor(Color.parseColor("#0c0e14"));
        WebSettings ws = overlayWebView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setAllowFileAccessFromFileURLs(true);
        ws.setAllowUniversalAccessFromFileURLs(true);
        ws.setLoadWithOverviewMode(true);
        ws.setUseWideViewPort(true);
        overlayWebView.setWebViewClient(new WebViewClient());
        overlayWebView.loadUrl("file:///android_asset/public/index.html?overlay=1");

        // Enable keyboard focus only when touching inside the WebView
        overlayWebView.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_DOWN && !isPanelFocusable) {
                setPanelFocusable(true);
            }
            return false;
        });

        column.addView(overlayWebView, new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            0,
            1f
        ));

        root.addView(column, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));

        // --- BOTTOM-RIGHT CURVED RESIZE ARC HANDLE ---
        final boolean[] isResizing = { false };
        View resizeHandle = new View(this) {
            private final Paint arcPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
            private final RectF arcRect = new RectF();
            {
                arcPaint.setStyle(Paint.Style.STROKE);
                arcPaint.setStrokeCap(Paint.Cap.ROUND);
                arcPaint.setStrokeWidth(dp(3));
            }
            @Override
            protected void onDraw(Canvas canvas) {
                super.onDraw(canvas);
                arcPaint.setColor(isResizing[0] ? Color.parseColor("#e11d48") : Color.parseColor("#94a3b8"));
                float pad = dp(5);
                arcRect.set(-getWidth() + pad * 2, -getHeight() + pad * 2, getWidth() - pad, getHeight() - pad);
                canvas.drawArc(arcRect, 14f, 62f, false, arcPaint);
            }
        };

        resizeHandle.setOnTouchListener(new View.OnTouchListener() {
            private int startW, startH;
            private float touchX, touchY;
            @Override
            public boolean onTouch(View v, MotionEvent event) {
                DisplayMetrics m = getResources().getDisplayMetrics();
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        isResizing[0] = true;
                        v.invalidate();
                        startW = overlayParams.width;
                        startH = overlayParams.height;
                        touchX = event.getRawX();
                        touchY = event.getRawY();
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        int newW = startW + Math.round(event.getRawX() - touchX);
                        int newH = startH + Math.round(event.getRawY() - touchY);
                        overlayParams.width = Math.max(dp(210), Math.min(newW, (int) (m.widthPixels * 0.94f)));
                        overlayParams.height = Math.max(dp(240), Math.min(newH, (int) (m.heightPixels * 0.90f)));
                        if (windowManager != null && overlayPanelView != null) {
                            windowManager.updateViewLayout(overlayPanelView, overlayParams);
                        }
                        return true;
                    case MotionEvent.ACTION_UP:
                    case MotionEvent.ACTION_CANCEL:
                        isResizing[0] = false;
                        v.invalidate();
                        prefs.edit()
                            .putInt(KEY_WIDTH, overlayParams.width)
                            .putInt(KEY_HEIGHT, overlayParams.height)
                            .apply();
                        return true;
                }
                return false;
            }
        });

        FrameLayout.LayoutParams handleLp = new FrameLayout.LayoutParams(dp(36), dp(36), Gravity.BOTTOM | Gravity.END);
        root.addView(resizeHandle, handleLp);

        // Release keyboard focus when user touches outside (so the game stays 100% playable)
        root.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_OUTSIDE && isPanelFocusable) {
                setPanelFocusable(false);
            }
            return false;
        });

        overlayParams = new WindowManager.LayoutParams(
            panelW,
            panelH,
            getOverlayWindowType(),
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
                | WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH,
            PixelFormat.TRANSLUCENT
        );
        overlayParams.gravity = Gravity.TOP | Gravity.START;
        overlayParams.x = dp(12);
        overlayParams.y = dp(20);
        overlayParams.softInputMode = WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE;

        overlayPanelView = root;
    }

    private TextView makeHeaderBtn(String text, String colorHex) {
        TextView btn = new TextView(this);
        btn.setText(text);
        btn.setTextColor(Color.parseColor(colorHex));
        btn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
        btn.setTypeface(Typeface.DEFAULT_BOLD);
        btn.setGravity(Gravity.CENTER);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(6));
        bg.setColor(Color.parseColor("#1e2332"));
        btn.setBackground(bg);
        return btn;
    }

    private void setPanelFocusable(boolean focusable) {
        if (windowManager == null || overlayPanelView == null || overlayParams == null) return;
        isPanelFocusable = focusable;
        if (focusable) {
            overlayParams.flags &= ~WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;
        } else {
            overlayParams.flags |= WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;
        }
        try {
            windowManager.updateViewLayout(overlayPanelView, overlayParams);
            if (focusable && overlayWebView != null) {
                overlayWebView.requestFocus();
            }
        } catch (Exception ignored) {
        }
    }

    private void showOverlayPanel() {
        if (windowManager == null || isPanelOpen) return;
        if (overlayPanelView == null) {
            createOverlayPanel();
        }
        // Position near bubble safely inside screen bounds
        DisplayMetrics metrics = getResources().getDisplayMetrics();
        overlayParams.x = Math.max(dp(6), Math.min(bubbleParams.x, metrics.widthPixels - overlayParams.width - dp(6)));
        overlayParams.y = Math.max(dp(12), Math.min(bubbleParams.y, metrics.heightPixels - overlayParams.height - dp(12)));

        try {
            if (bubbleView != null) bubbleView.setVisibility(View.GONE);
            if (overlayPanelView.getParent() == null) {
                windowManager.addView(overlayPanelView, overlayParams);
            } else {
                overlayPanelView.setVisibility(View.VISIBLE);
                windowManager.updateViewLayout(overlayPanelView, overlayParams);
            }
            isPanelOpen = true;
        } catch (Exception ignored) {
        }
    }

    private void hideOverlayPanel() {
        if (!isPanelOpen) return;
        setPanelFocusable(false);
        if (overlayPanelView != null) {
            overlayPanelView.setVisibility(View.GONE);
        }
        if (bubbleView != null) {
            bubbleView.setVisibility(View.VISIBLE);
        }
        isPanelOpen = false;
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        isRunning = false;
        isPanelOpen = false;
        handler.removeCallbacksAndMessages(null);
        if (windowManager != null) {
            if (overlayPanelView != null) {
                try {
                    if (overlayPanelView.getParent() != null) {
                        windowManager.removeView(overlayPanelView);
                    }
                } catch (Exception ignored) {
                }
                if (overlayWebView != null) {
                    overlayWebView.destroy();
                    overlayWebView = null;
                }
                overlayPanelView = null;
            }
            if (bubbleView != null) {
                try {
                    windowManager.removeView(bubbleView);
                } catch (Exception ignored) {
                }
                bubbleView = null;
            }
        }
    }
}
