/**
 * ChallengeScreen - LeetCode problem picker with filters
 *
 * Features:
 * - Random problem selector
 * - Difficulty filter (Easy/Medium/Hard)
 * - Topic tag filter (multi-select)
 * - Opens problem in browser via Linking
 * - Displays recent accepted submissions
 */

import { useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Linking,
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
} from 'react-native';
import { Colors, Shadows, Typography } from '../theme';
import { useLeetCode } from '../store';
import { useAppMonitor } from '../hooks';
import {
  fetchRandomProblem,
  getProblemUrl,
  TOPIC_TAGS,
  type LeetCodeProblem,
  type Difficulty,
} from '../services';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';

type ChallengeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Challenge'
>;

interface Props {
  navigation: ChallengeScreenNavigationProp;
}

// ─── Difficulty Config ───────────────────────────────────────────────

const DIFFICULTIES: { label: string; value: Difficulty; color: string; bg: string }[] = [
  { label: 'Easy', value: 'EASY', color: '#00E676', bg: '#00E67618' },
  { label: 'Medium', value: 'MEDIUM', color: '#FFD740', bg: '#FFD74018' },
  { label: 'Hard', value: 'HARD', color: '#FF5252', bg: '#FF525218' },
];

// ─── Component ───────────────────────────────────────────────────────

export default function ChallengeScreen({ navigation }: Props) {
  const {
    selectedDifficulty,
    selectedTags,
    setDifficulty,
    toggleTag,
    clearTags,
    recentSubmissions,
    recordSolve,
    profile,
    refreshProfile,
  } = useLeetCode();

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

  const canUnlock = hasSolved || hasRecentSolve;

  const [currentProblem, setCurrentProblem] = useState<LeetCodeProblem | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [showTags, setShowTags] = useState(false);
  const [hasSolved, setHasSolved] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));

  const { isUnlocked, unlockExpiry } = useAppMonitor();
  const remainingMins = isUnlocked ? Math.ceil(Math.max(0, unlockExpiry - Date.now()) / 60000) : 0;

  // ── Fetch random problem ───────────────────────────────────────

  const handleGetProblem = useCallback(async () => {
    setIsFetching(true);
    try {
      const problem = await fetchRandomProblem({
        difficulty: selectedDifficulty ?? undefined,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
      });

      if (problem) {
        setCurrentProblem(problem);
        // Pulse animation
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.95,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        Alert.alert(
          'No Problems Found',
          'No problems match your current filters. Try adjusting difficulty or tags.',
        );
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to fetch problem');
    } finally {
      setIsFetching(false);
    }
  }, [selectedDifficulty, selectedTags, pulseAnim]);

  // ── Open problem in browser ────────────────────────────────────

  const handleOpenProblem = useCallback(async () => {
    if (!currentProblem) { return; }

    const url = getProblemUrl(currentProblem.titleSlug);
    try {
      await Linking.openURL(url);
      // Record the solve
      await recordSolve();
      setHasSolved(true);
    } catch {
      Alert.alert('Error', 'Could not open LeetCode');
    }
  }, [currentProblem, recordSolve]);

  // ── Difficulty color helper ────────────────────────────────────

  const getDifficultyStyle = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return { color: '#00E676', bg: '#00E67618' };
      case 'Medium':
        return { color: '#FFD740', bg: '#FFD74018' };
      case 'Hard':
        return { color: '#FF5252', bg: '#FF525218' };
      default:
        return { color: Colors.textMuted, bg: Colors.surfaceLight };
    }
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
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Challenge</Text>
            {profile && (
              <Text style={styles.headerSubtitle}>
                {profile.totalSolved} solved • #{profile.ranking}
              </Text>
            )}
          </View>
          <View style={styles.headerSpacer} />
        </View>

        {/* ── Difficulty Filter ─────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>DIFFICULTY</Text>
          <View style={styles.difficultyRow}>
            {/* All option */}
            <TouchableOpacity
              style={[
                styles.difficultyChip,
                !selectedDifficulty && styles.difficultyChipActive,
                !selectedDifficulty && { borderColor: Colors.primary },
              ]}
              onPress={() => setDifficulty(null)}
              activeOpacity={0.7}>
              <Text
                style={[
                  styles.difficultyChipText,
                  !selectedDifficulty && { color: Colors.primary },
                ]}>
                All
              </Text>
            </TouchableOpacity>

            {DIFFICULTIES.map(d => {
              const isActive = selectedDifficulty === d.value;
              return (
                <TouchableOpacity
                  key={d.value}
                  style={[
                    styles.difficultyChip,
                    isActive && { backgroundColor: d.bg, borderColor: d.color },
                  ]}
                  onPress={() => setDifficulty(isActive ? null : d.value)}
                  activeOpacity={0.7}>
                  <Text
                    style={[
                      styles.difficultyChipText,
                      isActive && { color: d.color },
                    ]}>
                    {d.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── Tag Filter ────────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>TOPIC TAGS</Text>
            <View style={styles.tagActions}>
              {selectedTags.length > 0 && (
                <TouchableOpacity onPress={clearTags} activeOpacity={0.7}>
                  <Text style={styles.clearTagsText}>
                    Clear ({selectedTags.length})
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => setShowTags(!showTags)}
                activeOpacity={0.7}>
                <Text style={styles.toggleTagsText}>
                  {showTags ? 'Hide' : 'Show'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Selected tags summary */}
          {!showTags && selectedTags.length > 0 && (
            <View style={styles.selectedTagsSummary}>
              {selectedTags.map(slug => {
                const tag = TOPIC_TAGS.find(t => t.slug === slug);
                return (
                  <View key={slug} style={styles.selectedTagBadge}>
                    <Text style={styles.selectedTagText}>
                      {tag?.name ?? slug}
                    </Text>
                    <TouchableOpacity
                      onPress={() => toggleTag(slug)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Text style={styles.removeTagText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}

          {/* Full tag list */}
          {showTags && (
            <View style={styles.tagsGrid}>
              {TOPIC_TAGS.map(tag => {
                const isSelected = selectedTags.includes(tag.slug);
                return (
                  <TouchableOpacity
                    key={tag.slug}
                    style={[
                      styles.tagChip,
                      isSelected && styles.tagChipSelected,
                    ]}
                    onPress={() => toggleTag(tag.slug)}
                    activeOpacity={0.7}>
                    <Text
                      style={[
                        styles.tagChipText,
                        isSelected && styles.tagChipTextSelected,
                      ]}>
                      {tag.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* ── Get Random Problem Button ─────────────────────────── */}
        <TouchableOpacity
          style={styles.randomButton}
          onPress={handleGetProblem}
          activeOpacity={0.8}
          disabled={isFetching}>
          {isFetching ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Text style={styles.randomButtonEmoji}>🎲</Text>
              <Text style={styles.randomButtonText}>Get Random Problem</Text>
            </>
          )}
        </TouchableOpacity>

        {/* ── Current Problem Card ──────────────────────────────── */}
        {currentProblem && (
          <Animated.View
            style={[
              styles.problemCard,
              { transform: [{ scale: pulseAnim }] },
            ]}>
            <View style={styles.problemHeader}>
              <Text style={styles.problemId}>
                #{currentProblem.frontendQuestionId}
              </Text>
              <View
                style={[
                  styles.problemDiffBadge,
                  {
                    backgroundColor: getDifficultyStyle(
                      currentProblem.difficulty,
                    ).bg,
                  },
                ]}>
                <Text
                  style={[
                    styles.problemDiffText,
                    {
                      color: getDifficultyStyle(currentProblem.difficulty)
                        .color,
                    },
                  ]}>
                  {currentProblem.difficulty}
                </Text>
              </View>
            </View>

            <Text style={styles.problemTitle}>{currentProblem.title}</Text>

            {/* Tags */}
            <View style={styles.problemTags}>
              {currentProblem.topicTags.slice(0, 4).map(tag => (
                <View key={tag.slug} style={styles.problemTagBadge}>
                  <Text style={styles.problemTagText}>{tag.name}</Text>
                </View>
              ))}
              {currentProblem.topicTags.length > 4 && (
                <View style={styles.problemTagBadge}>
                  <Text style={styles.problemTagText}>
                    +{currentProblem.topicTags.length - 4}
                  </Text>
                </View>
              )}
            </View>

            {/* Open button */}
            <TouchableOpacity
              style={styles.openButton}
              onPress={handleOpenProblem}
              activeOpacity={0.8}>
              <Text style={styles.openButtonText}>
                Open in LeetCode →
              </Text>
            </TouchableOpacity>

            {/* Shuffle button */}
            <TouchableOpacity
              style={styles.shuffleButton}
              onPress={handleGetProblem}
              activeOpacity={0.7}>
              <Text style={styles.shuffleButtonText}>🔄 Try Another</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* ── Unlock CTA (after solving) ────────────────────────── */}
        {canUnlock && !isUnlocked && (
          <TouchableOpacity
            style={styles.unlockCtaButton}
            onPress={() => navigation.navigate('UnlockTimer')}
            activeOpacity={0.8}>
            <Text style={styles.unlockCtaEmoji}>🔓</Text>
            <View style={styles.unlockCtaTextContainer}>
              <Text style={styles.unlockCtaTitle}>Unlock Your Apps!</Text>
              <Text style={styles.unlockCtaDescription}>
                You solved a problem — choose how long to unlock
              </Text>
            </View>
            <Text style={styles.unlockCtaArrow}>→</Text>
          </TouchableOpacity>
        )}

        {/* ── Active Timer Banner ────────────────────────────────── */}
        {isUnlocked && (
          <TouchableOpacity
            style={styles.timerBanner}
            onPress={() => navigation.navigate('UnlockTimer')}
            activeOpacity={0.8}>
            <Text style={styles.timerBannerEmoji}>⏱️</Text>
            <View style={styles.timerBannerTextContainer}>
              <Text style={styles.timerBannerTitle}>
                Apps Unlocked — {remainingMins}m left
              </Text>
              <Text style={styles.timerBannerDescription}>
                Tap to view countdown
              </Text>
            </View>
            <Text style={styles.timerBannerArrow}>→</Text>
          </TouchableOpacity>
        )}

        {/* ── Recent Submissions ────────────────────────────────── */}
        {recentSubmissions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>RECENT ACCEPTED</Text>
            {recentSubmissions.slice(0, 8).map((sub, index) => {
              const date = new Date(parseInt(sub.timestamp, 10) * 1000);
              const timeAgo = getTimeAgo(date);

              return (
                <TouchableOpacity
                  key={`${sub.titleSlug}-${index}`}
                  style={styles.submissionRow}
                  onPress={() =>
                    Linking.openURL(getProblemUrl(sub.titleSlug))
                  }
                  activeOpacity={0.7}>
                  <View style={styles.submissionLeft}>
                    <Text style={styles.submissionCheckmark}>✓</Text>
                    <View>
                      <Text
                        style={styles.submissionTitle}
                        numberOfLines={1}>
                        {sub.title}
                      </Text>
                      <Text style={styles.submissionMeta}>
                        {sub.lang} • {timeAgo}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.submissionArrow}>→</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Helper: Time ago ────────────────────────────────────────────────

function getTimeAgo(date: Date): string {
  const now = Date.now();
  const diffMs = now - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) { return 'just now'; }
  if (diffMins < 60) { return `${diffMins}m ago`; }
  if (diffHours < 24) { return `${diffHours}h ago`; }
  if (diffDays < 30) { return `${diffDays}d ago`; }
  return date.toLocaleDateString();
}

// ─── Styles ──────────────────────────────────────────────────────────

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
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.h2,
  },
  headerSubtitle: {
    ...Typography.caption,
    marginTop: 2,
  },
  headerSpacer: {
    width: 44,
  },

  // Sections
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 12,
  },

  // Difficulty chips
  difficultyRow: {
    flexDirection: 'row',
    gap: 10,
  },
  difficultyChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  difficultyChipActive: {
    backgroundColor: Colors.primary + '18',
  },
  difficultyChipText: {
    ...Typography.buttonSmall,
    color: Colors.textMuted,
  },

  // Tag actions
  tagActions: {
    flexDirection: 'row',
    gap: 16,
  },
  clearTagsText: {
    ...Typography.caption,
    color: Colors.danger,
  },
  toggleTagsText: {
    ...Typography.caption,
    color: Colors.primary,
  },

  // Selected tags summary
  selectedTagsSummary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedTagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '18',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  selectedTagText: {
    ...Typography.caption,
    color: Colors.primary,
  },
  removeTagText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '700',
  },

  // Tags grid
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagChipSelected: {
    backgroundColor: Colors.primary + '18',
    borderColor: Colors.primary,
  },
  tagChipText: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  tagChipTextSelected: {
    color: Colors.primary,
  },

  // Random button
  randomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingVertical: 18,
    marginBottom: 24,
    gap: 10,
    ...Shadows.medium,
  },
  randomButtonEmoji: {
    fontSize: 22,
  },
  randomButtonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },

  // Problem card
  problemCard: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.large,
  },
  problemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  problemId: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 14,
  },
  problemDiffBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },
  problemDiffText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  problemTitle: {
    ...Typography.h2,
    marginBottom: 14,
  },
  problemTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 20,
  },
  problemTagBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.surfaceLight,
  },
  problemTagText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontSize: 11,
  },
  openButton: {
    backgroundColor: Colors.success,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  openButtonText: {
    ...Typography.button,
    color: '#0A0A1A',
  },
  shuffleButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  shuffleButtonText: {
    ...Typography.buttonSmall,
    color: Colors.textMuted,
  },

  // Recent submissions
  submissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  submissionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  submissionCheckmark: {
    fontSize: 16,
    color: Colors.success,
    fontWeight: '700',
  },
  submissionTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    maxWidth: 220,
  },
  submissionMeta: {
    ...Typography.caption,
    marginTop: 2,
  },
  submissionArrow: {
    fontSize: 16,
    color: Colors.textMuted,
  },

  // Unlock CTA
  unlockCtaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success + '15',
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1.5,
    borderColor: Colors.success + '40',
    gap: 14,
  },
  unlockCtaEmoji: {
    fontSize: 32,
  },
  unlockCtaTextContainer: {
    flex: 1,
  },
  unlockCtaTitle: {
    ...Typography.h3,
    color: Colors.success,
  },
  unlockCtaDescription: {
    ...Typography.bodySmall,
    marginTop: 2,
  },
  unlockCtaArrow: {
    fontSize: 22,
    color: Colors.success,
  },

  // Timer banner
  timerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '12',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
    gap: 12,
  },
  timerBannerEmoji: {
    fontSize: 28,
  },
  timerBannerTextContainer: {
    flex: 1,
  },
  timerBannerTitle: {
    ...Typography.h3,
    fontSize: 15,
    color: Colors.primary,
  },
  timerBannerDescription: {
    ...Typography.caption,
    marginTop: 2,
  },
  timerBannerArrow: {
    fontSize: 18,
    color: Colors.primary,
  },
});
