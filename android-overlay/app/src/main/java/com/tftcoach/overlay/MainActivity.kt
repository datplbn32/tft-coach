package com.tftcoach.overlay

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {
    private val prefs by lazy { getSharedPreferences("tft_coach_cfg", Context.MODE_PRIVATE) }
    private lateinit var permStatus: TextView
    private lateinit var urlInput: EditText
    private lateinit var rbOffline: RadioButton
    private lateinit var rbPc: RadioButton

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    private fun roundedBg(fill: Int, stroke: Int = 0, radiusDp: Int = 12): GradientDrawable {
        return GradientDrawable().apply {
            setColor(fill)
            cornerRadius = dp(radiusDp).toFloat()
            if (stroke != 0) setStroke(dp(2), stroke)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#10131A"))
            isFillViewport = true
        }
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(28), dp(20), dp(28))
        }
        root.addView(box)

        // Header with icon + title
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val icon = ImageView(this).apply {
            setImageResource(R.drawable.ic_tft_coach)
            layoutParams = LinearLayout.LayoutParams(dp(56), dp(56)).apply {
                marginEnd = dp(14)
            }
        }
        val titleCol = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        titleCol.addView(TextView(this).apply {
            text = "TFT Coach Overlay"
            textSize = 22f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.parseColor("#F8FAFC"))
        })
        titleCol.addView(TextView(this).apply {
            text = "Bong bóng & cửa sổ nổi đè trực tiếp lên TFT Mobile"
            textSize = 13f
            setTextColor(Color.parseColor("#94A3B8"))
        })
        header.addView(icon)
        header.addView(titleCol)
        box.addView(header)

        // Permission status card
        permStatus = TextView(this).apply {
            textSize = 13.5f
            setPadding(dp(14), dp(12), dp(14), dp(12))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(18) }
        }
        box.addView(permStatus)

        val btnPerm = makeButton("1. Cấp quyền Hiển thị trên ứng dụng khác", "#1E293B", "#38BDF8").apply {
            setOnClickListener {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                )
                startActivity(intent)
            }
        }
        box.addView(btnPerm)

        // Mode card (Offline vs PC Wi-Fi)
        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = roundedBg(Color.parseColor("#1A1F2A"), Color.parseColor("#2A3140"), 14)
            setPadding(dp(14), dp(14), dp(14), dp(14))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(16) }
        }
        card.addView(TextView(this).apply {
            text = "Chế độ chạy TFT Coach"
            textSize = 15f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.parseColor("#E2E8F0"))
        })

        val savedMode = prefs.getString("mode", "offline") ?: "offline"
        val rg = RadioGroup(this).apply {
            orientation = RadioGroup.VERTICAL
            setPadding(0, dp(8), 0, dp(4))
        }
        rbOffline = RadioButton(this).apply {
            id = View.generateViewId()
            text = "📱 Chạy độc lập Offline ngay trên điện thoại (đồng bộ bài qua ☁ Google Drive)"
            setTextColor(Color.parseColor("#F1F5F9"))
            textSize = 13.5f
            isChecked = savedMode != "pc"
        }
        rbPc = RadioButton(this).apply {
            id = View.generateViewId()
            text = "💻 Kết nối máy tính cùng Wi-Fi (đồng bộ với chup.py cổng 18765)"
            setTextColor(Color.parseColor("#F1F5F9"))
            textSize = 13.5f
            isChecked = savedMode == "pc"
        }
        rg.addView(rbOffline)
        rg.addView(rbPc)
        card.addView(rg)

        urlInput = EditText(this).apply {
            hint = "http://192.168.1.10:18765"
            setText(prefs.getString("pc_url", "http://192.168.1.10:18765"))
            inputType = InputType.TYPE_TEXT_VARIATION_URI
            setTextColor(Color.parseColor("#F8FAFC"))
            setHintTextColor(Color.parseColor("#64748B"))
            background = roundedBg(Color.parseColor("#0F172A"), Color.parseColor("#334155"), 10)
            setPadding(dp(12), dp(10), dp(12), dp(10))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(8) }
        }
        card.addView(urlInput)
        box.addView(card)

        val btnStart = makeButton("2. ▶ Bật Bong bóng nổi đè lên TFT Mobile", "#16A34A", "#22C55E").apply {
            setOnClickListener { startOverlay() }
        }
        box.addView(btnStart)

        val btnStop = makeButton("⏹ Tắt Overlay", "#7F1D1D", "#EF4444").apply {
            setOnClickListener {
                stopService(Intent(this@MainActivity, OverlayService::class.java))
                Toast.makeText(this@MainActivity, "Đã tắt TFT Coach Overlay", Toast.LENGTH_SHORT).show()
            }
        }
        box.addView(btnStop)

        box.addView(TextView(this).apply {
            text = "Mẹo khi đang đánh TFT Mobile:\n" +
                "• Kéo bong bóng TFT ra góc màn hình cho gọn.\n" +
                "• Chạm bong bóng để mở / thu gọn bảng xếp đội hình & đồ.\n" +
                "• Bấm nút 👻 để bật chế độ Mờ xuyên chạm (nhìn xuyên bảng, vẫn bấm mua tướng bên dưới bình thường!).\n" +
                "• Bấm ⤢ để đổi kích thước cửa sổ nổi."
            textSize = 13f
            setTextColor(Color.parseColor("#94A3B8"))
            setLineSpacing(dp(4).toFloat(), 1f)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(18) }
        })

        setContentView(root)
        refreshPermStatus()
    }

    private fun makeButton(label: String, fillHex: String, strokeHex: String): Button {
        return Button(this).apply {
            text = label
            isAllCaps = false
            textSize = 15f
            setTypeface(null, Typeface.BOLD)
            setTextColor(Color.WHITE)
            background = roundedBg(Color.parseColor(fillHex), Color.parseColor(strokeHex), 12)
            setPadding(dp(14), dp(13), dp(14), dp(13))
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(12) }
        }
    }

    override fun onResume() {
        super.onResume()
        refreshPermStatus()
    }

    private fun refreshPermStatus() {
        val ok = Settings.canDrawOverlays(this)
        permStatus.text = if (ok) {
            "✓ Đã cấp quyền Hiển thị trên ứng dụng khác — sẵn sàng bật Overlay!"
        } else {
            "⚠ Chưa có quyền Hiển thị trên ứng dụng khác. Bấm nút 1 bên dưới rồi gạt BẬT cho TFT Coach Overlay."
        }
        permStatus.setTextColor(Color.parseColor(if (ok) "#86EFAC" else "#FDE047"))
        permStatus.background = roundedBg(
            Color.parseColor(if (ok) "#14532D" else "#422006"),
            Color.parseColor(if (ok) "#22C55E" else "#F59E0B"),
            10
        )
    }

    private fun startOverlay() {
        if (!Settings.canDrawOverlays(this)) {
            Toast.makeText(this, "Vui lòng cấp quyền Hiển thị trên ứng dụng khác trước!", Toast.LENGTH_LONG).show()
            startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")))
            return
        }
        val mode = if (rbPc.isChecked) "pc" else "offline"
        val pcUrl = urlInput.text.toString().trim()
        prefs.edit().putString("mode", mode).putString("pc_url", pcUrl).apply()

        val targetUrl = if (mode == "pc" && pcUrl.startsWith("http")) {
            pcUrl
        } else {
            "file:///android_asset/html/C%C3%A2y%20l%C3%AAn%20c%E1%BA%A5p%20TFT.html?nolive=1"
        }

        val svc = Intent(this, OverlayService::class.java).apply {
            putExtra("url", targetUrl)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(svc)
        } else {
            startService(svc)
        }
        moveTaskToBack(true)
    }
}
