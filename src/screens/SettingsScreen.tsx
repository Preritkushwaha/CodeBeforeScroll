/**
 * SettingsScreen - App preferences and configuration
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
} from 'react-native';
import { Colors, Typography } from '../theme';
import { useLeetCode } from '../store';
import { useAppMonitor } from '../hooks';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';

type SettingsScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Settings'
>;

interface Props {
  navigation: SettingsScreenNavigationProp;
}

interface SettingRowProps {
  emoji: string;
  title: string;
  description: string;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  onPress?: () => void;
}

function SettingRow({
  emoji,
  title,
  description,
  isSwitch,
  switchValue,
  onSwitchChange,
  onPress,
}: SettingRowProps) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      activeOpacity={isSwitch ? 1 : 0.7}
      onPress={onPress}
      disabled={isSwitch}>
      <Text style={styles.settingEmoji}>{emoji}</Text>
      <View style={styles.settingTextContainer}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      {isSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
          thumbColor={switchValue ? Colors.primary : Colors.textMuted}
        />
      ) : (
        <Text style={styles.settingArrow}>→</Text>
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen({ navigation }: Props) {
  const { username, selectedDifficulty, selectedTags } = useLeetCode();
  const {
    isAccessibilityEnabled,
    isMonitoringEnabled,
    isUnlocked,
    openAccessibilitySettings,
    setMonitoringEnabled,
  } = useAppMonitor();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const difficultyDisplay = selectedDifficulty
    ? selectedDifficulty.charAt(0) + selectedDifficulty.slice(1).toLowerCase()
    : 'All';
  const tagsDisplay =
    selectedTags.length > 0 ? `${selectedTags.length} selected` : 'All topics';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* App Blocking Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>APP BLOCKING</Text>
          <View style={styles.sectionCard}>
            <SettingRow
              emoji={isAccessibilityEnabled ? '✅' : '⚠️'}
              title="Accessibility Service"
              description={isAccessibilityEnabled ? 'Enabled' : 'Tap to enable'}
              onPress={openAccessibilitySettings}
            />
            <View style={styles.divider} />
            <SettingRow
              emoji="🔒"
              title="App Monitoring"
              description={isMonitoringEnabled ? 'Blocking active' : 'Blocking paused'}
              isSwitch
              switchValue={isMonitoringEnabled}
              onSwitchChange={setMonitoringEnabled}
            />
            <View style={styles.divider} />
            <SettingRow
              emoji="📱"
              title="Blocked Apps"
              description="Instagram, YouTube, WhatsApp"
              onPress={() => {}}
            />
            <View style={styles.divider} />
            <SettingRow
              emoji="⏱️"
              title="Default Unlock Duration"
              description="10 minutes"
              onPress={() => {}}
            />
            <View style={styles.divider} />
            <SettingRow
              emoji={isUnlocked ? '🔓' : '🔒'}
              title="Current Status"
              description={isUnlocked ? 'Apps unlocked' : 'Apps locked'}
              onPress={() => {}}
            />
          </View>
        </View>

        {/* LeetCode Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LEETCODE</Text>
          <View style={styles.sectionCard}>
            <SettingRow
              emoji="👤"
              title="Username"
              description={username ? `@${username}` : 'Not configured'}
              onPress={() => navigation.navigate('Profile')}
            />
            <View style={styles.divider} />
            <SettingRow
              emoji="🎯"
              title="Difficulty Filter"
              description={difficultyDisplay}
              onPress={() => navigation.navigate('Challenge')}
            />
            <View style={styles.divider} />
            <SettingRow
              emoji="🏷️"
              title="Topic Tags"
              description={tagsDisplay}
              onPress={() => navigation.navigate('Challenge')}
            />
          </View>
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
          <View style={styles.sectionCard}>
            <SettingRow
              emoji="🔔"
              title="Notifications"
              description="Get alerted when apps lock"
              isSwitch
              switchValue={notificationsEnabled}
              onSwitchChange={setNotificationsEnabled}
            />
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABOUT</Text>
          <View style={styles.sectionCard}>
            <SettingRow
              emoji="ℹ️"
              title="Version"
              description="1.0.0"
              onPress={() => {}}
            />
            <View style={styles.divider} />
            <SettingRow
              emoji="📄"
              title="Privacy Policy"
              description="Read our policies"
              onPress={() => {}}
            />
          </View>
        </View>

        {/* App info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>CodeBeforeScroll</Text>
          <Text style={styles.footerSubtext}>
            Code first. Scroll later. 🚀
          </Text>
        </View>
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
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: 12,
    marginLeft: 4,
    letterSpacing: 1.5,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingEmoji: {
    fontSize: 24,
    marginRight: 14,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    ...Typography.h3,
    fontSize: 16,
  },
  settingDescription: {
    ...Typography.bodySmall,
    marginTop: 2,
    color: Colors.textMuted,
  },
  settingArrow: {
    fontSize: 18,
    color: Colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 54,
  },
  footer: {
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 20,
  },
  footerText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  footerSubtext: {
    ...Typography.caption,
    marginTop: 4,
  },
});
