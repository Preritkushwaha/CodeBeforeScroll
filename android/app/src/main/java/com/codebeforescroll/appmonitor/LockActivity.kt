package com.codebeforescroll.appmonitor

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

/**
 * Full-screen blocking activity displayed when a blocked app is opened.
 * Shows a "locked" message and a button to navigate to the challenge screen.
 */
class LockActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val blockedPackage = intent.getStringExtra("blocked_package") ?: "Unknown app"
        val appName = getAppNameFromPackage(blockedPackage)

        // Build the UI programmatically (no XML needed)
        val layout = buildLockUI(appName)
        setContentView(layout)

        // Make full screen, cover everything (MUST BE AFTER setContentView on Android 15)
        setupFullScreen()
    }

    private fun setupFullScreen() {
        // Full screen flags
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.insetsController?.let {
                it.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                it.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            )
        }

        // Dark background that covers the status bar area
        window.statusBarColor = Color.parseColor("#0A0A1A")
        window.navigationBarColor = Color.parseColor("#0A0A1A")
    }

    private fun buildLockUI(appName: String): LinearLayout {
        val bgColor = Color.parseColor("#0A0A1A")
        val primaryColor = Color.parseColor("#6C63FF")
        val dangerColor = Color.parseColor("#FF5252")
        val textPrimary = Color.WHITE
        val textSecondary = Color.parseColor("#B0B0CC")

        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(bgColor)
            setPadding(dpToPx(32), dpToPx(60), dpToPx(32), dpToPx(60))
        }

        // Lock emoji
        val lockEmoji = TextView(this).apply {
            text = "🔒"
            textSize = 72f
            gravity = Gravity.CENTER
        }
        layout.addView(lockEmoji, linearParams().apply {
            bottomMargin = dpToPx(24)
        })

        // Title
        val title = TextView(this).apply {
            text = "App Blocked"
            setTextColor(textPrimary)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 32f)
            typeface = Typeface.create("sans-serif-medium", Typeface.BOLD)
            gravity = Gravity.CENTER
        }
        layout.addView(title, linearParams().apply {
            bottomMargin = dpToPx(12)
        })

        // App name badge
        val badge = TextView(this).apply {
            text = appName
            setTextColor(dangerColor)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            gravity = Gravity.CENTER
            val badgeBg = GradientDrawable().apply {
                setColor(Color.parseColor("#1A0A0A"))
                cornerRadius = dpToPx(12).toFloat()
            }
            background = badgeBg
            setPadding(dpToPx(16), dpToPx(8), dpToPx(16), dpToPx(8))
        }
        layout.addView(badge, linearParams().apply {
            bottomMargin = dpToPx(20)
        })

        // Description
        val description = TextView(this).apply {
            text = "Solve a LeetCode problem\nto unlock access"
            setTextColor(textSecondary)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            gravity = Gravity.CENTER
            setLineSpacing(dpToPx(4).toFloat(), 1f)
        }
        layout.addView(description, linearParams().apply {
            bottomMargin = dpToPx(40)
        })

        // Solve button
        val solveButton = Button(this).apply {
            text = "🧠  Solve a Problem"
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            typeface = Typeface.create("sans-serif-medium", Typeface.BOLD)
            isAllCaps = false
            val buttonBg = GradientDrawable().apply {
                setColor(primaryColor)
                cornerRadius = dpToPx(16).toFloat()
            }
            background = buttonBg
            setPadding(dpToPx(24), dpToPx(18), dpToPx(24), dpToPx(18))
            stateListAnimator = null
            elevation = dpToPx(8).toFloat()

            setOnClickListener {
                launchMainApp()
            }
        }
        layout.addView(solveButton, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply {
            bottomMargin = dpToPx(16)
        })

        // Go home button
        val homeButton = Button(this).apply {
            text = "Go Home"
            setTextColor(textSecondary)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            isAllCaps = false
            setBackgroundColor(Color.TRANSPARENT)
            stateListAnimator = null

            setOnClickListener {
                goHome()
            }
        }
        layout.addView(homeButton, linearParams())

        return layout
    }

    private fun launchMainApp() {
        // Launch the main React Native app (Challenge screen)
        val intent = packageManager.getLaunchIntentForPackage(packageName)
        if (intent != null) {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            startActivity(intent)
        }
        finish()
    }

    private fun goHome() {
        // Go to the home screen
        val intent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_HOME)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        startActivity(intent)
        finish()
    }

    private fun getAppNameFromPackage(packageName: String): String {
        return when (packageName) {
            "com.instagram.android" -> "Instagram"
            "com.google.android.youtube" -> "YouTube"
            "com.whatsapp" -> "WhatsApp"
            else -> packageName.substringAfterLast(".")
        }
    }

    private fun dpToPx(dp: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            dp.toFloat(),
            resources.displayMetrics
        ).toInt()
    }

    private fun linearParams(): LinearLayout.LayoutParams {
        return LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply {
            gravity = Gravity.CENTER_HORIZONTAL
        }
    }

    // Prevent back button from dismissing
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        goHome()
    }
}
