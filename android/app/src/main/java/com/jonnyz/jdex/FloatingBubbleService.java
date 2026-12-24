package com.jonnyz.jdex;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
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
import android.widget.FrameLayout;
import android.widget.TextView;

public class FloatingBubbleService extends Service {
    private static final String CHANNEL_ID = "jdex_bubble_channel";
    private static final int NOTIFICATION_ID = 3101;
    public static volatile boolean isRunning = false;

    private WindowManager windowManager;
    private View bubbleView;
    private WindowManager.LayoutParams params;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean longPressTriggered = false;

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
            channel.setDescription("Bolinha flutuante da JDEX sobre o jogo");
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
            .setContentText("Toque na bolinha para abrir · Segure para fechar")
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

    private void createBubbleOverlay() {
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        int sizePx = dp(56);

        FrameLayout container = new FrameLayout(this);
        GradientDrawable bg = new GradientDrawable();
        bg.setShape(GradientDrawable.OVAL);
        bg.setColor(Color.parseColor("#0c0e14"));
        bg.setStroke(dp(2), Color.parseColor("#e11d48"));
        container.setBackground(bg);
        container.setElevation(dp(8));

        // Inner optical ring
        View lensRing = new View(this);
        GradientDrawable lensBg = new GradientDrawable();
        lensBg.setShape(GradientDrawable.OVAL);
        lensBg.setColor(Color.parseColor("#181d2b"));
        lensBg.setStroke(dp(1), Color.parseColor("#38bdf8"));
        lensRing.setBackground(lensBg);
        FrameLayout.LayoutParams lensLp = new FrameLayout.LayoutParams(dp(40), dp(40), Gravity.CENTER);
        container.addView(lensRing, lensLp);

        // Crisp "J" emblem
        TextView label = new TextView(this);
        label.setText("J");
        label.setTextColor(Color.parseColor("#f3f5f8"));
        label.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20);
        label.setTypeface(Typeface.DEFAULT_BOLD);
        label.setGravity(Gravity.CENTER);
        container.addView(label, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));

        int layoutType = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            : WindowManager.LayoutParams.TYPE_PHONE;

        DisplayMetrics metrics = getResources().getDisplayMetrics();

        params = new WindowManager.LayoutParams(
            sizePx,
            sizePx,
            layoutType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        );
        params.gravity = Gravity.TOP | Gravity.START;
        params.x = metrics.widthPixels - sizePx - dp(12);
        params.y = metrics.heightPixels / 3;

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
                        initialX = params.x;
                        initialY = params.y;
                        touchX = event.getRawX();
                        touchY = event.getRawY();
                        moved = false;
                        longPressTriggered = false;
                        v.animate().scaleX(0.92f).scaleY(0.92f).setDuration(90).start();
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
                            params.x = initialX + Math.round(dx);
                            params.y = initialY + Math.round(dy);
                            if (windowManager != null && bubbleView != null) {
                                windowManager.updateViewLayout(bubbleView, params);
                            }
                        }
                        return true;

                    case MotionEvent.ACTION_UP:
                    case MotionEvent.ACTION_CANCEL:
                        handler.removeCallbacks(longPressRunnable);
                        v.animate().scaleX(1f).scaleY(1f).setDuration(120).start();
                        if (!moved && !longPressTriggered && event.getAction() == MotionEvent.ACTION_UP) {
                            openMainApp();
                        } else if (moved && !longPressTriggered) {
                            snapToEdge(sizePx);
                        }
                        return true;
                }
                return false;
            }
        });

        bubbleView = container;
        if (windowManager != null) {
            windowManager.addView(bubbleView, params);
        }
    }

    private void snapToEdge(int sizePx) {
        if (windowManager == null || bubbleView == null) return;
        DisplayMetrics metrics = getResources().getDisplayMetrics();
        int screenW = metrics.widthPixels;
        int screenH = metrics.heightPixels;
        int margin = dp(10);

        params.x = (params.x + sizePx / 2) < (screenW / 2) ? margin : (screenW - sizePx - margin);
        params.y = Math.max(dp(36), Math.min(params.y, screenH - sizePx - dp(48)));
        windowManager.updateViewLayout(bubbleView, params);
    }

    private void openMainApp() {
        Intent intent = new Intent(this, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        startActivity(intent);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        isRunning = false;
        handler.removeCallbacksAndMessages(null);
        if (windowManager != null && bubbleView != null) {
            try {
                windowManager.removeView(bubbleView);
            } catch (Exception ignored) {
            }
            bubbleView = null;
        }
    }
}
