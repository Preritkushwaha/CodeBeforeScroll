/**
 * HomeScreen - Main dashboard / landing screen
 * Connected to LeetCode store for live stats
 */

import { useFocusEffect } from '@react-navigation/native';
import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Animated,
} from 'react-native';
import { Colors, Shadows, Typography } from '../theme';
import { useLeetCode } from '../store';
import { useAppMonitor } from '../hooks';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Home'
>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export default function HomeScreen({ navigation }: Props) {
  const { profile, solvedToday, streak, username, recentSubmissions, refreshProfile } = useLeetCode();
  const { isUnlocked, isAccessibilityEnabled, unlockExpiry } = useAppMonitor();

  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile])
  );

  // Automatically detect if there's a recent Accepted submission (last 2 hours)
  const hasRecentSolve = recentSubmissions.some(sub => {
    if (sub.statusDisplay !== 'Accepted') return false;
    const subTime = parseInt(sub.timestamp, 10) * 1000;
    return (Date.now() - subTime) < 2 * 60 * 60 * 1000;
  });

  // Calculate remaining unlock time
  const remainingMs = isUnlocked ? Math.max(0, unlockExpiry - Date.now()) : 0;
  const remainingMins = Math.ceil(remainingMs / 60000);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}>
          <View>
            <Text style={styles.greeting}>
              {username ? `Hey, ${username}` : 'Welcome back'}
            </Text>
            <Text style={styles.appName}>CodeBeforeScroll</Text>
          </View>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => navigation.navigate('Settings')}
            activeOpacity={0.7}>
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Username prompt if not set */}
        {!username && (
          <Animated.View
            style={[
              styles.usernamePrompt,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}>
            <Text style={styles.promptEmoji}>👤</Text>
            <Text style={styles.promptTitle}>Set up your LeetCode profile</Text>
            <Text style={styles.promptDescription}>
              Connect your account to start tracking progress
            </Text>
            <TouchableOpacity
              style={styles.promptButton}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.8}>
              <Text style={styles.promptButtonText}>Set Username →</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Accessibility Warning */}
        {!isAccessibilityEnabled && (
          <Animated.View
            style={[
              styles.warningCard,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}>
            <Text style={styles.warningEmoji}>⚠️</Text>
            <Text style={styles.warningTitle}>Accessibility Service Required</Text>
            <Text style={styles.warningDescription}>
              Enable the accessibility service in Settings to start blocking apps.
            </Text>
            <TouchableOpacity
              style={styles.warningButton}
              onPress={() => navigation.navigate('Settings')}
              activeOpacity={0.8}>
              <Text style={styles.warningButtonText}>Open Settings →</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Status Card */}
        <Animated.View
          style={[
            styles.statusCard,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}>
          <View style={[styles.statusBadge, isUnlocked && styles.statusBadgeUnlocked]}>
            <View style={[styles.statusDot, isUnlocked ? styles.statusUnlocked : styles.statusLocked]} />
            <Text style={[styles.statusText, isUnlocked && styles.statusTextUnlocked]}>
              {isUnlocked ? `Unlocked — ${remainingMins}m left` : 'Apps Locked'}
            </Text>
          </View>
          <Text style={styles.statusTitle}>
            {isUnlocked ? 'Apps Unlocked! 🎉' : 'Solve a Problem to Unlock'}
          </Text>
          <Text style={styles.statusDescription}>
            {isUnlocked
              ? `Your social media apps are temporarily accessible. They will lock again in ${remainingMins} minutes.`
              : 'Complete a LeetCode challenge to unlock your social media apps for a limited time.'}
          </Text>
          <TouchableOpacity
            style={[styles.solveButton, isUnlocked && styles.solveButtonUnlocked]}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Challenge')}>
            <Text style={styles.solveButtonText}>
              {isUnlocked ? '🎯 Solve Another' : '🚀 Start Challenge'}
            </Text>
          </TouchableOpacity>

          {/* Unlock banner if a solve was verified recently */}
          {!isUnlocked && hasRecentSolve && (
            <TouchableOpacity
              style={[styles.solveButton, { backgroundColor: Colors.success, marginTop: 12 }]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('UnlockTimer')}>
              <Text style={styles.solveButtonText}>
                🔓 Unlock Your Apps
              </Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Stats Row */}
        <Animated.View
          style={[
            styles.statsRow,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statValue}>{streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>✅</Text>
            <Text style={styles.statValue}>{solvedToday}</Text>
            <Text style={styles.statLabel}>Solved Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🏆</Text>
            <Text style={styles.statValue}>
              {profile?.totalSolved ?? 0}
            </Text>
            <Text style={styles.statLabel}>Total Solved</Text>
          </View>
        </Animated.View>

        {/* Blocked Apps */}
        <Animated.View
          style={[
            styles.section,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}>
          <Text style={styles.sectionTitle}>Blocked Apps</Text>
          <View style={styles.blockedAppsRow}>
            {[
              { name: 'Instagram', emoji: '📸', color: '#E4405F' },
              { name: 'YouTube', emoji: '🎬', color: '#FF0000' },
              { name: 'WhatsApp', emoji: '💬', color: '#25D366' },
            ].map((app, index) => (
              <View key={index} style={styles.blockedAppCard}>
                <View
                  style={[
                    styles.blockedAppIcon,
                    { backgroundColor: app.color + '20' },
                  ]}>
                  <Text style={styles.blockedAppEmoji}>{app.emoji}</Text>
                </View>
                <Text style={styles.blockedAppName}>{app.name}</Text>
                <View style={[styles.lockBadge, isUnlocked && styles.unlockBadge]}>
                  <Text style={styles.lockBadgeText}>{isUnlocked ? '🔓' : '🔒'}</Text>
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View
          style={[
            styles.section,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Challenge')}>
            <Text style={styles.actionEmoji}>🎯</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Solve a Problem</Text>
              <Text style={styles.actionDescription}>
                Pick a random LeetCode challenge
              </Text>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.actionEmoji}>👤</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>View Profile</Text>
              <Text style={styles.actionDescription}>
                Check your LeetCode stats
              </Text>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Dashboard')}>
            <Text style={styles.actionEmoji}>📊</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Dashboard</Text>
              <Text style={styles.actionDescription}>
                Charts, streaks & analytics
              </Text>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Settings')}>
            <Text style={styles.actionEmoji}>⚙️</Text>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Settings</Text>
              <Text style={styles.actionDescription}>
                Configure your preferences
              </Text>
            </View>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
  appName: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  settingsButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  settingsIcon: {
    fontSize: 22,
  },
  // Username prompt
  usernamePrompt: {
    backgroundColor: Colors.primary + '12',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
    alignItems: 'center',
  },
  promptEmoji: {
    fontSize: 36,
    marginBottom: 12,
  },
  promptTitle: {
    ...Typography.h3,
    textAlign: 'center',
    marginBottom: 6,
  },
  promptDescription: {
    ...Typography.bodySmall,
    textAlign: 'center',
    marginBottom: 16,
  },
  promptButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  promptButtonText: {
    ...Typography.buttonSmall,
    color: '#FFFFFF',
  },
  // Status card
  statusCard: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.medium,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.danger + '15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusLocked: {
    backgroundColor: Colors.danger,
  },
  statusText: {
    ...Typography.caption,
    color: Colors.danger,
  },
  statusTitle: {
    ...Typography.h2,
    marginBottom: 8,
  },
  statusDescription: {
    ...Typography.body,
    marginBottom: 20,
    lineHeight: 24,
  },
  solveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    ...Shadows.small,
  },
  solveButtonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  statLabel: {
    ...Typography.caption,
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: 16,
  },
  blockedAppsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  blockedAppCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  blockedAppIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  blockedAppEmoji: {
    fontSize: 26,
  },
  blockedAppName: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 8,
  },
  lockBadge: {
    backgroundColor: Colors.danger + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  lockBadgeText: {
    fontSize: 12,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionEmoji: {
    fontSize: 28,
    marginRight: 16,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    ...Typography.h3,
    fontSize: 16,
  },
  actionDescription: {
    ...Typography.bodySmall,
    marginTop: 2,
  },
  actionArrow: {
    fontSize: 20,
    color: Colors.textMuted,
  },
  // Warning card
  warningCard: {
    backgroundColor: Colors.warning + '12',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.warning + '30',
    alignItems: 'center',
  },
  warningEmoji: {
    fontSize: 36,
    marginBottom: 12,
  },
  warningTitle: {
    ...Typography.h3,
    textAlign: 'center',
    marginBottom: 6,
    color: Colors.warning,
  },
  warningDescription: {
    ...Typography.bodySmall,
    textAlign: 'center',
    marginBottom: 16,
  },
  warningButton: {
    backgroundColor: Colors.warning,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  warningButtonText: {
    ...Typography.buttonSmall,
    color: '#0A0A1A',
  },
  // Unlocked states
  statusBadgeUnlocked: {
    backgroundColor: Colors.success + '15',
  },
  statusUnlocked: {
    backgroundColor: Colors.success,
  },
  statusTextUnlocked: {
    color: Colors.success,
  },
  solveButtonUnlocked: {
    backgroundColor: Colors.success,
  },
  unlockBadge: {
    backgroundColor: Colors.success + '20',
  },
});
