/**
 * NativeAppMonitor TurboModule Spec
 *
 * Exposes native Android AccessibilityService controls to React Native.
 * Methods for checking permissions, enabling/disabling monitoring,
 * managing unlock state, and getting blocked app info.
 */

import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  // Permission checks
  isAccessibilityEnabled(): boolean;
  openAccessibilitySettings(): void;

  // Monitoring control
  setMonitoringEnabled(enabled: boolean): void;
  isMonitoringEnabled(): boolean;

  // Unlock management
  setUnlockDuration(durationMinutes: number): void;
  getUnlockExpiry(): number; // returns epoch ms, 0 if locked
  revokeLock(): void;
  isUnlocked(): boolean;

  // Blocked apps list
  getBlockedApps(): string; // JSON array of package names
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeAppMonitor');
