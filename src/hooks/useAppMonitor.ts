/**
 * useAppMonitor - React hook wrapping the NativeAppMonitor TurboModule
 *
 * Provides a clean React interface for:
 * - Checking accessibility service status
 * - Enabling/disabling app monitoring
 * - Managing unlock duration and state
 * - Getting blocked apps info
 */

import { useState, useEffect, useCallback } from 'react';
import NativeAppMonitor from '../../specs/NativeAppMonitor';

export interface AppMonitorState {
  isAccessibilityEnabled: boolean;
  isMonitoringEnabled: boolean;
  isUnlocked: boolean;
  unlockExpiry: number; // epoch ms
  blockedApps: string[];
}

export function useAppMonitor() {
  const [state, setState] = useState<AppMonitorState>({
    isAccessibilityEnabled: false,
    isMonitoringEnabled: true,
    isUnlocked: false,
    unlockExpiry: 0,
    blockedApps: [],
  });

  // Refresh state from native
  const refresh = useCallback(() => {
    try {
      const isAccessibilityEnabled = NativeAppMonitor.isAccessibilityEnabled();
      const isMonitoringEnabled = NativeAppMonitor.isMonitoringEnabled();
      const isUnlocked = NativeAppMonitor.isUnlocked();
      const unlockExpiry = NativeAppMonitor.getUnlockExpiry();
      const blockedAppsJson = NativeAppMonitor.getBlockedApps();
      const blockedApps: string[] = JSON.parse(blockedAppsJson);

      setState({
        isAccessibilityEnabled,
        isMonitoringEnabled,
        isUnlocked,
        unlockExpiry,
        blockedApps,
      });
    } catch (e) {
      console.warn('Failed to read AppMonitor state:', e);
    }
  }, []);

  // Poll state on mount and periodically (to detect accessibility changes)
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 3000); // every 3s
    return () => clearInterval(interval);
  }, [refresh]);

  // Actions
  const openAccessibilitySettings = useCallback(() => {
    NativeAppMonitor.openAccessibilitySettings();
  }, []);

  const setMonitoringEnabled = useCallback(
    (enabled: boolean) => {
      NativeAppMonitor.setMonitoringEnabled(enabled);
      refresh();
    },
    [refresh],
  );

  const unlockApps = useCallback(
    (durationMinutes: number) => {
      NativeAppMonitor.setUnlockDuration(durationMinutes);
      refresh();
    },
    [refresh],
  );

  const revokeLock = useCallback(() => {
    NativeAppMonitor.revokeLock();
    refresh();
  }, [refresh]);

  return {
    ...state,
    refresh,
    openAccessibilitySettings,
    setMonitoringEnabled,
    unlockApps,
    revokeLock,
  };
}
