package com.codebeforescroll.appmonitor

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.util.Log
import android.view.accessibility.AccessibilityEvent

/**
 * AccessibilityService that monitors which app is in the foreground.
 * When a blocked app is detected and the device is "locked" (unlock expired),
 * it launches the LockActivity overlay.
 */
class AppBlockerAccessibilityService : AccessibilityService() {

    companion object {
        private const val TAG = "AppBlockerService"
        const val PREFS_NAME = "codebeforescroll_prefs"
        const val KEY_MONITORING_ENABLED = "monitoring_enabled"
        const val KEY_UNLOCK_EXPIRY = "unlock_expiry"

        val BLOCKED_PACKAGES = listOf(
            "com.instagram.android",
            "com.google.android.youtube",
            "com.whatsapp"
        )

        // Throttle: don't re-launch lock activity within this window
        private const val LOCK_LAUNCH_COOLDOWN_MS = 2000L
        private var lastLockLaunchTime = 0L
    }

    private lateinit var prefs: SharedPreferences

    override fun onServiceConnected() {
        super.onServiceConnected()
        Log.d(TAG, "AccessibilityService connected")

        prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

        val info = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            notificationTimeout = 100
            flags = AccessibilityServiceInfo.FLAG_INCLUDE_NOT_IMPORTANT_VIEWS
        }
        serviceInfo = info
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        if (event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return

        val packageName = event.packageName?.toString() ?: return

        // Skip if monitoring is disabled
        if (!isMonitoringEnabled()) return

        // Skip if currently unlocked
        if (isUnlocked()) return

        // Check if this is a blocked app
        if (packageName in BLOCKED_PACKAGES) {
            val now = System.currentTimeMillis()

            // Throttle to avoid spamming launches
            if (now - lastLockLaunchTime < LOCK_LAUNCH_COOLDOWN_MS) return
            lastLockLaunchTime = now

            Log.d(TAG, "Blocked app detected: $packageName — launching lock screen")
            launchLockActivity(packageName)
        }
    }

    override fun onInterrupt() {
        Log.d(TAG, "AccessibilityService interrupted")
    }

    private fun isMonitoringEnabled(): Boolean {
        return prefs.getBoolean(KEY_MONITORING_ENABLED, true)
    }

    private fun isUnlocked(): Boolean {
        val expiry = prefs.getLong(KEY_UNLOCK_EXPIRY, 0)
        if (expiry == 0L) return false
        val now = System.currentTimeMillis()
        if (now < expiry) return true

        // Expired — clear it
        prefs.edit().putLong(KEY_UNLOCK_EXPIRY, 0).apply()
        return false
    }

    private fun launchLockActivity(blockedPackage: String) {
        val intent = Intent(this, LockActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("blocked_package", blockedPackage)
        }
        startActivity(intent)
    }
}
