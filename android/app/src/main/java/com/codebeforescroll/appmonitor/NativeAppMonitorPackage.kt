package com.codebeforescroll.appmonitor

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

/**
 * React Native package registration for the NativeAppMonitor TurboModule.
 * Uses BaseReactPackage (RN 0.85+ pattern).
 */
class NativeAppMonitorPackage : BaseReactPackage() {

    override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
        if (name == NativeAppMonitorModule.NAME) {
            NativeAppMonitorModule(reactContext)
        } else {
            null
        }

    override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
        mapOf(
            NativeAppMonitorModule.NAME to ReactModuleInfo(
                name = NativeAppMonitorModule.NAME,
                className = NativeAppMonitorModule.NAME,
                canOverrideExistingModule = false,
                needsEagerInit = false,
                isCxxModule = false,
                isTurboModule = true
            )
        )
    }
}
