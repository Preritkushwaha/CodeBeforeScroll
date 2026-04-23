/**
 * ProfileScreen - LeetCode profile overview + username setup
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Colors, Shadows, Typography } from '../theme';
import { useLeetCode } from '../store';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';

type ProfileScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Profile'
>;

interface Props {
  navigation: ProfileScreenNavigationProp;
}

export default function ProfileScreen({ navigation }: Props) {
  const {
    username,
    profile,
    isLoading,
    error,
    setUsername,
    refreshProfile,
    solvedToday,
    streak,
  } = useLeetCode();

  const [inputUsername, setInputUsername] = useState(username);
  const [isEditing, setIsEditing] = useState(!username);

  const handleSaveUsername = async () => {
    const trimmed = inputUsername.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter your LeetCode username');
      return;
    }
    await setUsername(trimmed);
    setIsEditing(false);
  };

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
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={refreshProfile}
            activeOpacity={0.7}
            disabled={isLoading}>
            <Text style={styles.refreshIcon}>🔄</Text>
          </TouchableOpacity>
        </View>

        {/* Username Input */}
        <View style={styles.usernameCard}>
          <Text style={styles.usernameLabel}>LEETCODE USERNAME</Text>
          {isEditing ? (
            <View style={styles.inputRow}>
              <TextInput
                style={styles.textInput}
                value={inputUsername}
                onChangeText={setInputUsername}
                placeholder="e.g., leetcoder42"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleSaveUsername}
              />
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveUsername}
                activeOpacity={0.8}>
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.usernameDisplay}
              onPress={() => {
                setInputUsername(username);
                setIsEditing(true);
              }}
              activeOpacity={0.7}>
              <Text style={styles.usernameText}>@{username}</Text>
              <Text style={styles.editIcon}>✏️</Text>
            </TouchableOpacity>
          )}

          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          )}
        </View>

        {/* Profile Stats */}
        {profile && (
          <>
            {/* Main stats */}
            <View style={styles.mainStatsCard}>
              <View style={styles.mainStatRow}>
                <View style={styles.mainStatItem}>
                  <Text style={styles.mainStatValue}>
                    {profile.totalSolved}
                  </Text>
                  <Text style={styles.mainStatLabel}>Total Solved</Text>
                </View>
                <View style={styles.mainStatDivider} />
                <View style={styles.mainStatItem}>
                  <Text style={styles.mainStatValue}>#{profile.ranking}</Text>
                  <Text style={styles.mainStatLabel}>Ranking</Text>
                </View>
              </View>
            </View>

            {/* Difficulty Breakdown */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>DIFFICULTY BREAKDOWN</Text>
              <View style={styles.difficultyCards}>
                <DifficultyCard
                  label="Easy"
                  count={profile.easySolved}
                  color="#00E676"
                  bgColor="#00E67612"
                />
                <DifficultyCard
                  label="Medium"
                  count={profile.mediumSolved}
                  color="#FFD740"
                  bgColor="#FFD74012"
                />
                <DifficultyCard
                  label="Hard"
                  count={profile.hardSolved}
                  color="#FF5252"
                  bgColor="#FF525212"
                />
              </View>
            </View>

            {/* Today's Progress */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>TODAY&apos;S PROGRESS</Text>
              <View style={styles.todayCard}>
                <View style={styles.todayRow}>
                  <View style={styles.todayItem}>
                    <Text style={styles.todayEmoji}>✅</Text>
                    <Text style={styles.todayValue}>{solvedToday}</Text>
                    <Text style={styles.todayLabel}>Solved Today</Text>
                  </View>
                  <View style={styles.todayDivider} />
                  <View style={styles.todayItem}>
                    <Text style={styles.todayEmoji}>🔥</Text>
                    <Text style={styles.todayValue}>{streak}</Text>
                    <Text style={styles.todayLabel}>Day Streak</Text>
                  </View>
                </View>
              </View>
            </View>
          </>
        )}

        {/* Empty State */}
        {!profile && !isLoading && username && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyTitle}>Couldn't Load Profile</Text>
            <Text style={styles.emptyDescription}>
              Check your username and try again
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={refreshProfile}
              activeOpacity={0.8}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {!username && !isEditing && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>👤</Text>
            <Text style={styles.emptyTitle}>No Username Set</Text>
            <Text style={styles.emptyDescription}>
              Enter your LeetCode username above to see your stats
            </Text>
          </View>
        )}

        {/* Loading */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={Colors.primary} size="large" />
            <Text style={styles.loadingText}>Fetching profile...</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────

function DifficultyCard({
  label,
  count,
  color,
  bgColor,
}: {
  label: string;
  count: number;
  color: string;
  bgColor: string;
}) {
  return (
    <View style={[diffStyles.card, { backgroundColor: bgColor, borderColor: color + '30' }]}>
      <Text style={[diffStyles.count, { color }]}>{count}</Text>
      <Text style={diffStyles.label}>{label}</Text>
    </View>
  );
}

const diffStyles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
  },
  count: {
    ...Typography.h1,
    fontWeight: '800',
  },
  label: {
    ...Typography.caption,
    marginTop: 4,
  },
});

// ─── Main Styles ─────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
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
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  refreshIcon: {
    fontSize: 20,
  },

  // Username card
  usernameCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  usernameLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.textPrimary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    ...Typography.buttonSmall,
    color: '#FFFFFF',
  },
  usernameDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceLight,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  usernameText: {
    ...Typography.h3,
    color: Colors.primary,
  },
  editIcon: {
    fontSize: 18,
  },
  errorBanner: {
    marginTop: 12,
    backgroundColor: Colors.danger + '15',
    borderRadius: 10,
    padding: 12,
  },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.danger,
  },

  // Main stats
  mainStatsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.medium,
  },
  mainStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  mainStatItem: {
    alignItems: 'center',
  },
  mainStatValue: {
    ...Typography.hero,
    color: Colors.primary,
  },
  mainStatLabel: {
    ...Typography.caption,
    marginTop: 4,
  },
  mainStatDivider: {
    width: 1,
    height: 50,
    backgroundColor: Colors.border,
  },

  // Sections
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  difficultyCards: {
    flexDirection: 'row',
  },

  // Today's progress
  todayCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  todayRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  todayItem: {
    alignItems: 'center',
  },
  todayEmoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  todayValue: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  todayLabel: {
    ...Typography.caption,
    marginTop: 4,
  },
  todayDivider: {
    width: 1,
    height: 60,
    backgroundColor: Colors.border,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    ...Typography.h2,
    marginBottom: 8,
  },
  emptyDescription: {
    ...Typography.body,
    textAlign: 'center',
    maxWidth: 280,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 20,
  },
  retryButtonText: {
    ...Typography.buttonSmall,
    color: '#FFFFFF',
  },

  // Loading
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textMuted,
  },
});
