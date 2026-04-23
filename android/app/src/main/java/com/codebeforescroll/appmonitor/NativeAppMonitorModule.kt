package com.codebeforescroll.appmonitor

import android.content.Context
import android.content.SharedPreferences
import android.provider.Settings
import android.content.Intent
import android.text.TextUtils
import com.codebeforescroll.appmonitor.NativeAppMonitorSpec
import com.facebook.react.bridge.ReactApplicationContext
import org.json.JSONArray

/**
 * TurboModule implementation for AppMonitor.
 * Extends the Codegen-generated NativeAppMonitorSpec.
 *
 * Exposes methods to JS for:
 * - Checking/opening accessibility settings
 * - Enabling/disabling app monitoring
 * - Managing unlock duration/state
 * - Querying blocked apps
 */
class NativeAppMonitorModule(reactContext: ReactApplicationContext) :
    NativeAppMonitorSpec(reactContext) {

    companion object {
        const val NAME = "NativeAppMonitor"
    }

    private val prefs: SharedPreferences =
        reactContext.getSharedPreferences(
            AppBlockerAccessibilityService.PREFS_NAME,
            Context.MODE_PRIVATE
        )

    override fun getName(): String = NAME

    // ─── Permission Checks ──────────────────────────────────────────

    override fun isAccessibilityEnabled(): Boolean {
        val context = reactApplicationContext
        val serviceName = "${context.packageName}/${AppBlockerAccessibilityService::class.java.canonicalName}"

        val enabledServices = Settings.Secure.getString(
            context.contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: ""

        val colonSplitter = TextUtils.SimpleStringSplitter(':')
        colonSplitter.setString(enabledServices)

        while (colonSplitter.hasNext()) {
            val componentName = colonSplitter.next()
            if (componentName.equals(serviceName, ignoreCase = true)) {
                return true
            }
        }
        return false
    }

    override fun openAccessibilitySettings() {
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        reactApplicationContext.startActivity(intent)
    }

    // ─── Monitoring Control ─────────────────────────────────────────

    override fun setMonitoringEnabled(enabled: Boolean) {
        prefs.edit()
            .putBoolean(AppBlockerAccessibilityService.KEY_MONITORING_ENABLED, enabled)
            .apply()
    }

    override fun isMonitoringEnabled(): Boolean {
        return prefs.getBoolean(AppBlockerAccessibilityService.KEY_MONITORING_ENABLED, true)
    }

    // ─── Unlock Management ──────────────────────────────────────────

    override fun setUnlockDuration(durationMinutes: Double) {
        val durationMs = (durationMinutes * 60 * 1000).toLong()
        val expiry = System.currentTimeMillis() + durationMs
        prefs.edit()
            .putLong(AppBlockerAccessibilityService.KEY_UNLOCK_EXPIRY, expiry)
            .apply()
    }

    override fun getUnlockExpiry(): Double {
        val expiry = prefs.getLong(AppBlockerAccessibilityService.KEY_UNLOCK_EXPIRY, 0)
        return expiry.toDouble()
    }

    override fun revokeLock() {
        prefs.edit()
            .putLong(AppBlockerAccessibilityService.KEY_UNLOCK_EXPIRY, 0)
            .apply()
    }

    override fun isUnlocked(): Boolean {
        val expiry = prefs.getLong(AppBlockerAccessibilityService.KEY_UNLOCK_EXPIRY, 0)
        if (expiry == 0L) return false
        val now = System.currentTimeMillis()
        if (now < expiry) return true

        // Expired — clear it
        prefs.edit().putLong(AppBlockerAccessibilityService.KEY_UNLOCK_EXPIRY, 0).apply()
        return false
    }

    // ─── Blocked Apps ───────────────────────────────────────────────

    override fun getBlockedApps(): String {
        val jsonArray = JSONArray()
        AppBlockerAccessibilityService.BLOCKED_PACKAGES.forEach { jsonArray.put(it) }
        return jsonArray.toString()
    }
}
