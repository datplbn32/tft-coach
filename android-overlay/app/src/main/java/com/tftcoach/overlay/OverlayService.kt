package com.tftcoach.overlay

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.abs

class OverlayService : Service() {
    private lateinit var wm: WindowManager
    private var bubbleView: ImageView? = null
    private var bubbleParams: WindowManager.LayoutParams? = null
    private var panelView: LinearLayout? = null
    private var panelParams: WindowManager.LayoutParams? = null
    private var webView: WebView? = null
    private var ghostBtn: TextView? = null

    private var panelOpen = false
    private var ghostMode = false
    private var largeMode = false
    private var loadedUrl = ""

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
        startAsForeground()
        createBubble()
        createPanel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val url = intent?.getStringExtra("url")
            ?: "file:///android_asset/html/C%C3%A2y%20l%C3%AAn%20c%E1%BA%A5p%20TFT.html?nolive=1"
        if (url != loadedUrl) {
            loadedUrl = url
            webView?.loadUrl(url)
        }
        return START_STICKY
    }

    private fun startAsForeground() {
        val chId = "tft_coach_overlay"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val ch = NotificationChannel(chId, "TFT Coach Overlay", NotificationManager.IMPORTANCE_LOW)
            getSystemService(NotificationManager::class.java).createNotificationChannel(ch)
        }
        val pi = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        val notif = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Notification.Builder(this, chId)
        } else {
            @Suppress("DEPRECATION")
            Notification.Builder(this)
        }
            .setContentTitle("TFT Coach đang nổi trên màn hình")
            .setContentText("Chạm bong bóng TFT trong game để mở / thu gọn")
            .setSmallIcon(R.drawable.ic_tft_coach)
            .setContentIntent(pi)
            .setOngoing(true)
            .build()
        startForeground(18765, notif)
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun createBubble() {
        val size = dp(52)
        val lp = WindowManager.LayoutParams(
            size, size,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = dp(12)
            y = dp(120)
        }

        val iv = ImageView(this).apply {
            setImageResource(R.drawable.ic_tft_coach)
            setPadding(dp(4), dp(4), dp(4), dp(4))
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor("#0F172A"))
                setStroke(dp(2), Color.parseColor("#38BDF8"))
            }
            elevation = dp(8).toFloat()
        }

        var sx = 0
        var sy = 0
        var tx = 0f
        var ty = 0f
        var moved = false
        iv.setOnTouchListener { _, ev ->
            when (ev.action) {
                MotionEvent.ACTION_DOWN -> {
                    sx = lp.x; sy = lp.y; tx = ev.rawX; ty = ev.rawY; moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (ev.rawX - tx).toInt()
                    val dy = (ev.rawY - ty).toInt()
                    if (abs(dx) > 10 || abs(dy) > 10) moved = true
                    lp.x = sx + dx
                    lp.y = sy + dy
                    wm.updateViewLayout(iv, lp)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) {
                        if (ghostMode) setGhost(false) else togglePanel()
                    }
                    true
                }
                else -> false
            }
        }

        bubbleView = iv
        bubbleParams = lp
        wm.addView(iv, lp)
    }

    @SuppressLint("SetJavaScriptEnabled", "ClickableViewAccessibility")
    private fun createPanel() {
        val lp = WindowManager.LayoutParams(
            dp(360), dp(290),
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = dp(74)
            y = dp(48)
        }

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#10131A"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(2), Color.parseColor("#38BDF8"))
            }
        }

        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(Color.parseColor("#1E293B"))
            setPadding(dp(10), dp(4), dp(6), dp(4))
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(36))
        }

        val title = TextView(this).apply {
            text = "TFT Coach (kéo để di chuyển)"
            textSize = 12.5f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.parseColor("#F8FAFC"))
            layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        }

        fun barBtn(txt: String, onClick: () -> Unit): TextView {
            return TextView(this).apply {
                text = txt
                textSize = 14f
                gravity = Gravity.CENTER
                setTextColor(Color.WHITE)
                setPadding(dp(9), dp(2), dp(9), dp(2))
                setOnClickListener { onClick() }
            }
        }

        val bGhost = barBtn("👻") { setGhost(!ghostMode) }
        val bSize = barBtn("⤢") { toggleSize() }
        val bMin = barBtn("—") { togglePanel() }
        val bClose = barBtn("✕") { stopSelf() }
        ghostBtn = bGhost

        bar.addView(title)
        bar.addView(bGhost)
        bar.addView(bSize)
        bar.addView(bMin)
        bar.addView(bClose)

        var sx = 0
        var sy = 0
        var tx = 0f
        var ty = 0f
        bar.setOnTouchListener { _, ev ->
            when (ev.action) {
                MotionEvent.ACTION_DOWN -> {
                    sx = lp.x; sy = lp.y; tx = ev.rawX; ty = ev.rawY; true
                }
                MotionEvent.ACTION_MOVE -> {
                    lp.x = sx + (ev.rawX - tx).toInt()
                    lp.y = sy + (ev.rawY - ty).toInt()
                    wm.updateViewLayout(root, lp)
                    true
                }
                else -> false
            }
        }

        val wv = WebView(this).apply {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f
            )
            setBackgroundColor(Color.parseColor("#10131A"))
            webViewClient = WebViewClient()
            webChromeClient = WebChromeClient()
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                allowFileAccess = true
                @Suppress("DEPRECATION")
                allowFileAccessFromFileURLs = true
                @Suppress("DEPRECATION")
                allowUniversalAccessFromFileURLs = true
                useWideViewPort = true
                loadWithOverviewMode = true
                mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
            }
        }

        root.addView(bar)
        root.addView(wv)

        panelView = root
        panelParams = lp
        webView = wv
        wm.addView(root, lp)
    }

    private fun togglePanel() {
        val pv = panelView ?: return
        panelOpen = !panelOpen
        pv.visibility = if (panelOpen) View.VISIBLE else View.GONE
    }

    private fun setGhost(on: Boolean) {
        val pv = panelView ?: return
        val lp = panelParams ?: return
        ghostMode = on
        pv.alpha = if (on) 0.45f else 1.0f
        lp.flags = if (on) {
            WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
        } else {
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
        }
        ghostBtn?.setTextColor(if (on) Color.parseColor("#FACC15") else Color.WHITE)
        wm.updateViewLayout(pv, lp)
    }

    private fun toggleSize() {
        val pv = panelView ?: return
        val lp = panelParams ?: return
        largeMode = !largeMode
        lp.width = dp(if (largeMode) 480 else 360)
        lp.height = dp(if (largeMode) 350 else 290)
        wm.updateViewLayout(pv, lp)
    }

    override fun onDestroy() {
        super.onDestroy()
        try { webView?.destroy() } catch (_: Exception) {}
        try { bubbleView?.let { wm.removeView(it) } } catch (_: Exception) {}
        try { panelView?.let { wm.removeView(it) } } catch (_: Exception) {}
    }
}
