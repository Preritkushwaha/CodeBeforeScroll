/**
 * UnlockTimerScreen - Duration picker + live countdown
 *
 * Flow:
 * 1. User picks unlock duration (5/10/20 min)
 * 2. Timer starts, apps are unlocked
 * 3. Live countdown display
 * 4. When expired, navigates back to home
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { Colors, Shadows, Typography } from '../theme';
import { useAppMonitor } from '../hooks';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';

type UnlockTimerScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'UnlockTimer'
>;

interface Props {
  navigation: UnlockTimerScreenNavigationProp;
}

// ─── Duration Options ────────────────────────────────────────────────

const DURATIONS = [
  { label: '5 min', value: 5, emoji: '⚡' },
  { label: '10 min', value: 10, emoji: '⏱️' },
  { label: '20 min', value: 20, emoji: '🕐' },
];

// ─── Component ───────────────────────────────────────────────────────

export default function UnlockTimerScreen({ navigation }: Props) {
  const { isUnlocked, unlockExpiry, unlockApps, revokeLock, refresh } =
    useAppMonitor();

  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isActive, setIsActive] = useState(false);

  // Animations
  const progressAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Entrance animation
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  // Check if already unlocked on mount
  useEffect(() => {
    if (isUnlocked && unlockExpiry > 0) {
      setIsActive(true);
      const remaining = Math.max(0, unlockExpiry - Date.now());
      setTimeRemaining(remaining);
    }
  }, [isUnlocked, unlockExpiry]);

  // ── Countdown Timer ─────────────────────────────────────────────

  useEffect(() => {
    if (!isActive) { return; }

    const interval = setInterval(() => {
      const now = Date.now();
      const remaining = Math.max(0, unlockExpiry - now);
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        setIsActive(false);
        revokeLock();
        Alert.alert(
          'Time\'s Up! 🔒',
          'Your social media apps are now locked. Solve another problem to unlock.',
          [{ text: 'OK', onPress: () => navigation.navigate('Home') }],
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, unlockExpiry, revokeLock, navigation]);

  // ── Progress animation ────────────────────────────────────────

  useEffect(() => {
    if (!isActive || !selectedDuration) { return; }

    const totalMs = selectedDuration * 60 * 1000;
    const elapsed = totalMs - timeRemaining;
    const progress = Math.max(0, 1 - elapsed / totalMs);

    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
  }, [timeRemaining, isActive, selectedDuration, progressAnim]);

  // ── Pulse animation for the timer ──────────────────────────────

  useEffect(() => {
    if (!isActive) { return; }

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [isActive, pulseAnim]);

  // ── Start Timer ─────────────────────────────────────────────────

  const handleStartTimer = useCallback(
    (minutes: number) => {
      setSelectedDuration(minutes);
      unlockApps(minutes);
      setIsActive(true);
      setTimeRemaining(minutes * 60 * 1000);
      refresh();
    },
    [unlockApps, refresh],
  );

  // ── Lock Now ──────────────────────────────────────────────────

  const handleLockNow = useCallback(() => {
    Alert.alert(
      'Lock Apps Now?',
      'This will immediately re-lock all social media apps.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Lock Now',
          style: 'destructive',
          onPress: () => {
            revokeLock();
            setIsActive(false);
            setTimeRemaining(0);
            navigation.navigate('Home');
          },
        },
      ],
    );
  }, [revokeLock, navigation]);

  // ── Format time ─────────────────────────────────────────────────

  const formatTime = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ── Progress ring dimensions ──────────────────────────────────

  const ringSize = 220;
  const ringStroke = 8;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCircumference = 2 * Math.PI * ringRadius;

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [ringCircumference, 0],
  });

  // ─────────────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isActive ? 'Timer Active' : 'Unlock Apps'}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* ── Active Timer View ────────────────────────────────── */}
        {isActive ? (
          <View style={styles.timerContainer}>
            {/* Timer ring */}
            <Animated.View
              style={[
                styles.timerRing,
                { transform: [{ scale: pulseAnim }] },
              ]}>
              <View style={styles.timerInner}>
                <Text style={styles.timerEmoji}>🔓</Text>
                <Text style={styles.timerText}>
                  {formatTime(timeRemaining)}
                </Text>
                <Text style={styles.timerLabel}>remaining</Text>
              </View>

              {/* SVG-like progress ring using border trick */}
              <View style={styles.ringBackground} />
            </Animated.View>

            {/* Status message */}
            <View style={styles.statusMessage}>
              <Text style={styles.statusEmoji}>✅</Text>
              <Text style={styles.statusTitle}>Apps Unlocked!</Text>
              <Text style={styles.statusDescription}>
                Your social media apps are accessible. They will automatically
                lock when the timer expires.
              </Text>
            </View>

            {/* Unlocked apps */}
            <View style={styles.unlockedAppsRow}>
              {[
                { name: 'Instagram', emoji: '📸' },
                { name: 'YouTube', emoji: '🎬' },
                { name: 'WhatsApp', emoji: '💬' },
              ].map((app, i) => (
                <View key={i} style={styles.unlockedAppCard}>
                  <Text style={styles.unlockedAppEmoji}>{app.emoji}</Text>
                  <Text style={styles.unlockedAppName}>{app.name}</Text>
                  <Text style={styles.unlockedBadge}>🔓</Text>
                </View>
              ))}
            </View>

            {/* Lock now button */}
            <TouchableOpacity
              style={styles.lockNowButton}
              onPress={handleLockNow}
              activeOpacity={0.8}>
              <Text style={styles.lockNowText}>🔒 Lock Now</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* ── Duration Picker View ──────────────────────────── */
          <View style={styles.pickerContainer}>
            <Text style={styles.pickerEmoji}>⏱️</Text>
            <Text style={styles.pickerTitle}>Choose Unlock Duration</Text>
            <Text style={styles.pickerDescription}>
              How long would you like to access your social media apps?
            </Text>

            {/* Duration options */}
            <View style={styles.durationsContainer}>
              {DURATIONS.map(d => (
                <TouchableOpacity
                  key={d.value}
                  style={[
                    styles.durationCard,
                    selectedDuration === d.value && styles.durationCardSelected,
                  ]}
                  onPress={() => setSelectedDuration(d.value)}
                  activeOpacity={0.7}>
                  <Text style={styles.durationEmoji}>{d.emoji}</Text>
                  <Text
                    style={[
                      styles.durationLabel,
                      selectedDuration === d.value &&
                        styles.durationLabelSelected,
                    ]}>
                    {d.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Start button */}
            <TouchableOpacity
              style={[
                styles.startButton,
                !selectedDuration && styles.startButtonDisabled,
              ]}
              onPress={() => selectedDuration && handleStartTimer(selectedDuration)}
              activeOpacity={0.8}
              disabled={!selectedDuration}>
              <Text style={styles.startButtonText}>
                🔓 Unlock for {selectedDuration ?? '...'} minutes
              </Text>
            </TouchableOpacity>

            {/* Info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoEmoji}>💡</Text>
              <Text style={styles.infoText}>
                After the timer expires, your apps will automatically lock
                again. Solve another problem to unlock.
              </Text>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 50,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backArrow: {
    fontSize: 20,
    color: Colors.textPrimary,
  },
  headerTitle: {
    ...Typography.h2,
  },
  headerSpacer: {
    width: 44,
  },

  // Timer container
  timerContainer: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 10,
  },
  timerRing: {
    width: 220,
    height: 220,
    borderRadius: 110,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  ringBackground: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 8,
    borderColor: Colors.success + '30',
  },
  timerInner: {
    alignItems: 'center',
    zIndex: 1,
  },
  timerEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  timerText: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.success,
    letterSpacing: 2,
  },
  timerLabel: {
    ...Typography.caption,
    color: Colors.success,
    marginTop: 4,
  },

  // Status message
  statusMessage: {
    alignItems: 'center',
    marginBottom: 28,
  },
  statusEmoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  statusTitle: {
    ...Typography.h2,
    color: Colors.success,
    marginBottom: 8,
  },
  statusDescription: {
    ...Typography.body,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 24,
  },

  // Unlocked apps
  unlockedAppsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 32,
  },
  unlockedAppCard: {
    backgroundColor: Colors.success + '12',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    width: 100,
    borderWidth: 1,
    borderColor: Colors.success + '30',
  },
  unlockedAppEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  unlockedAppName: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 4,
  },
  unlockedBadge: {
    fontSize: 14,
  },

  // Lock now
  lockNowButton: {
    backgroundColor: Colors.danger + '15',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderWidth: 1,
    borderColor: Colors.danger + '30',
  },
  lockNowText: {
    ...Typography.button,
    color: Colors.danger,
  },

  // Picker container
  pickerContainer: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 20,
  },
  pickerEmoji: {
    fontSize: 56,
    marginBottom: 20,
  },
  pickerTitle: {
    ...Typography.h1,
    textAlign: 'center',
    marginBottom: 8,
  },
  pickerDescription: {
    ...Typography.body,
    textAlign: 'center',
    maxWidth: 300,
    marginBottom: 32,
    lineHeight: 24,
  },

  // Duration cards
  durationsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  durationCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  durationCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '12',
  },
  durationEmoji: {
    fontSize: 32,
    marginBottom: 10,
  },
  durationLabel: {
    ...Typography.h3,
    color: Colors.textMuted,
  },
  durationLabelSelected: {
    color: Colors.primary,
  },

  // Start button
  startButton: {
    backgroundColor: Colors.success,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
    ...Shadows.medium,
  },
  startButtonDisabled: {
    backgroundColor: Colors.surfaceLight,
  },
  startButtonText: {
    ...Typography.button,
    color: '#0A0A1A',
  },

  // Info card
  infoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
    alignItems: 'flex-start',
  },
  infoEmoji: {
    fontSize: 20,
    marginTop: 2,
  },
  infoText: {
    ...Typography.bodySmall,
    flex: 1,
    lineHeight: 22,
  },
});
