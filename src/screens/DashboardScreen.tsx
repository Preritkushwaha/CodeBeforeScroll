/**
 * DashboardScreen - Progress tracking & analytics
 *
 * Features:
 * - 7-day bar chart of solves
 * - Streak calendar (28-day heatmap grid)
 * - Stats overview cards
 * - Difficulty breakdown from LeetCode profile
 * - Recent activity timeline
 */

import React, { useMemo, useEffect, useRef } from 'react';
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

type DashboardScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Dashboard'
>;

interface Props {
  navigation: DashboardScreenNavigationProp;
}

// ─── Day Abbreviations ───────────────────────────────────────────────

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// ─── Component ───────────────────────────────────────────────────────

export default function DashboardScreen({ navigation }: Props) {
  const {
    profile,
    solvedToday,
    streak,
    totalAppSolves,
    getSolveHistory,
    recentSubmissions,
  } = useLeetCode();
  const { isUnlocked } = useAppMonitor();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // ── Data ───────────────────────────────────────────────────────

  const weekData = useMemo(() => getSolveHistory(7), [getSolveHistory]);
  const monthData = useMemo(() => getSolveHistory(28), [getSolveHistory]);

  const weekTotal = useMemo(
    () => weekData.reduce((sum, d) => sum + d.count, 0),
    [weekData],
  );
  const maxDaily = useMemo(
    () => Math.max(1, ...weekData.map(d => d.count)),
    [weekData],
  );

  // Difficulty breakdown from profile
  const difficultyData = useMemo(() => {
    if (!profile) {
      return { easy: 0, medium: 0, hard: 0, total: 0 };
    }
    return {
      easy: profile.easySolved,
      medium: profile.mediumSolved,
      hard: profile.hardSolved,
      total: profile.totalSolved,
    };
  }, [profile]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}>
              <Text style={styles.backArrow}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Dashboard</Text>
            <View style={styles.headerSpacer} />
          </View>

          {/* ── Stats Overview ────────────────────────────────────── */}
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, styles.statCardPrimary]}>
              <Text style={styles.statEmoji}>🔥</Text>
              <Text style={styles.statValue}>{streak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>✅</Text>
              <Text style={styles.statValue}>{solvedToday}</Text>
              <Text style={styles.statLabel}>Today</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>📊</Text>
              <Text style={styles.statValue}>{weekTotal}</Text>
              <Text style={styles.statLabel}>This Week</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>🏆</Text>
              <Text style={styles.statValue}>{totalAppSolves}</Text>
              <Text style={styles.statLabel}>All Time</Text>
            </View>
          </View>

          {/* ── Weekly Bar Chart ──────────────────────────────────── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Last 7 Days</Text>
              <Text style={styles.sectionBadge}>
                {weekTotal} solved
              </Text>
            </View>
            <View style={styles.chartCard}>
              <View style={styles.barChart}>
                {weekData.map((day, index) => {
                  const barHeight = (day.count / maxDaily) * 120;
                  const dayName = DAY_NAMES[new Date(day.date).getDay()];
                  const isToday = index === weekData.length - 1;

                  return (
                    <View key={day.date} style={styles.barColumn}>
                      <Text style={styles.barValue}>
                        {day.count > 0 ? day.count : ''}
                      </Text>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.bar,
                            {
                              height: Math.max(4, barHeight),
                              backgroundColor: isToday
                                ? Colors.primary
                                : day.count > 0
                                ? Colors.primaryLight + '80'
                                : Colors.border,
                            },
                          ]}
                        />
                      </View>
                      <Text
                        style={[
                          styles.barLabel,
                          isToday && styles.barLabelToday,
                        ]}>
                        {dayName}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          {/* ── Streak Calendar (28-day heatmap) ──────────────────── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Activity</Text>
              <Text style={styles.sectionBadge}>Last 28 days</Text>
            </View>
            <View style={styles.chartCard}>
              {/* Day labels */}
              <View style={styles.calendarContainer}>
                <View style={styles.calendarDayLabels}>
                  {DAY_SHORT.map((d, i) => (
                    <Text key={i} style={styles.calendarDayLabel}>
                      {d}
                    </Text>
                  ))}
                </View>

                {/* Heatmap grid */}
                <View style={styles.calendarGrid}>
                  {monthData.map((day, index) => {
                    const intensity =
                      day.count === 0
                        ? 0
                        : day.count === 1
                        ? 1
                        : day.count <= 3
                        ? 2
                        : 3;
                    const cellColors = [
                      Colors.surface,
                      Colors.success + '30',
                      Colors.success + '60',
                      Colors.success,
                    ];

                    return (
                      <View
                        key={index}
                        style={[
                          styles.calendarCell,
                          { backgroundColor: cellColors[intensity] },
                        ]}
                      />
                    );
                  })}
                </View>
              </View>

              {/* Legend */}
              <View style={styles.calendarLegend}>
                <Text style={styles.legendLabel}>Less</Text>
                {[Colors.surface, Colors.success + '30', Colors.success + '60', Colors.success].map(
                  (c, i) => (
                    <View
                      key={i}
                      style={[styles.legendCell, { backgroundColor: c }]}
                    />
                  ),
                )}
                <Text style={styles.legendLabel}>More</Text>
              </View>
            </View>
          </View>

          {/* ── Difficulty Breakdown ──────────────────────────────── */}
          {profile && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Difficulty Breakdown</Text>
              <View style={styles.chartCard}>
                {/* Progress bars */}
                <DifficultyBar
                  label="Easy"
                  solved={difficultyData.easy}
                  total={difficultyData.total}
                  color="#00E676"
                />
                <DifficultyBar
                  label="Medium"
                  solved={difficultyData.medium}
                  total={difficultyData.total}
                  color="#FFD740"
                />
                <DifficultyBar
                  label="Hard"
                  solved={difficultyData.hard}
                  total={difficultyData.total}
                  color="#FF5252"
                />

                {/* Total */}
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total Solved</Text>
                  <Text style={styles.totalValue}>
                    {difficultyData.total}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* ── Profile Stats ────────────────────────────────────── */}
          {profile && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>LeetCode Profile</Text>
              <View style={styles.profileStatsGrid}>
                <View style={styles.profileStatCard}>
                  <Text style={styles.profileStatEmoji}>🏅</Text>
                  <Text style={styles.profileStatValue}>
                    #{profile.ranking.toLocaleString()}
                  </Text>
                  <Text style={styles.profileStatLabel}>Ranking</Text>
                </View>
                <View style={styles.profileStatCard}>
                  <Text style={styles.profileStatEmoji}>🎯</Text>
                  <Text style={styles.profileStatValue}>
                    {profile.totalSolved}
                  </Text>
                  <Text style={styles.profileStatLabel}>Total Solved</Text>
                </View>
                <View style={styles.profileStatCard}>
                  <Text style={styles.profileStatEmoji}>⚡</Text>
                  <Text style={styles.profileStatValue}>
                    {profile.easySolved + profile.mediumSolved}
                  </Text>
                  <Text style={styles.profileStatLabel}>Easy+Med</Text>
                </View>
              </View>
            </View>
          )}

          {/* ── Recent Activity ──────────────────────────────────── */}
          {recentSubmissions.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              {recentSubmissions.slice(0, 5).map((sub, index) => {
                const date = new Date(parseInt(sub.timestamp, 10) * 1000);
                const timeStr = date.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <View key={`${sub.titleSlug}-${index}`} style={styles.activityRow}>
                    <View style={styles.activityDot} />
                    <View style={styles.activityContent}>
                      <Text style={styles.activityTitle} numberOfLines={1}>
                        {sub.title}
                      </Text>
                      <Text style={styles.activityMeta}>
                        {sub.lang} • {timeStr}
                      </Text>
                    </View>
                    <Text style={styles.activityCheck}>✓</Text>
                  </View>
                );
              })}
            </View>
          )}

          {/* Status badge */}
          <View style={styles.statusFooter}>
            <View
              style={[
                styles.statusBadge,
                isUnlocked ? styles.statusUnlocked : styles.statusLocked,
              ]}>
              <Text style={styles.statusText}>
                {isUnlocked ? '🔓 Apps Unlocked' : '🔒 Apps Locked'}
              </Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── DifficultyBar Component ─────────────────────────────────────────

interface DifficultyBarProps {
  label: string;
  solved: number;
  total: number;
  color: string;
}

function DifficultyBar({ label, solved, total, color }: DifficultyBarProps) {
  const pct = total > 0 ? (solved / total) * 100 : 0;

  return (
    <View style={diffStyles.container}>
      <View style={diffStyles.header}>
        <View style={diffStyles.labelRow}>
          <View style={[diffStyles.dot, { backgroundColor: color }]} />
          <Text style={diffStyles.label}>{label}</Text>
        </View>
        <Text style={[diffStyles.count, { color }]}>{solved}</Text>
      </View>
      <View style={diffStyles.track}>
        <View
          style={[
            diffStyles.fill,
            { width: `${Math.max(2, pct)}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const diffStyles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  count: {
    ...Typography.h3,
    fontSize: 16,
  },
  track: {
    height: 8,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});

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
  headerTitle: {
    ...Typography.h2,
  },
  headerSpacer: {
    width: 44,
  },

  // Stats grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statCardPrimary: {
    borderColor: Colors.primary + '40',
    backgroundColor: Colors.primary + '08',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 6,
  },
  statValue: {
    ...Typography.h1,
    fontSize: 28,
    color: Colors.textPrimary,
  },
  statLabel: {
    ...Typography.caption,
    marginTop: 2,
  },

  // Sections
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: 12,
  },
  sectionBadge: {
    ...Typography.caption,
    color: Colors.primary,
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
  },

  // Chart card
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  // Bar chart
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 170,
    paddingTop: 20,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barValue: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '700',
    fontSize: 11,
    marginBottom: 4,
    height: 16,
  },
  barTrack: {
    width: 24,
    height: 120,
    justifyContent: 'flex-end',
    borderRadius: 6,
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    borderRadius: 6,
    minHeight: 4,
  },
  barLabel: {
    ...Typography.caption,
    fontSize: 11,
    marginTop: 8,
    color: Colors.textMuted,
  },
  barLabelToday: {
    color: Colors.primary,
    fontWeight: '700',
  },

  // Calendar
  calendarContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  calendarDayLabels: {
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  calendarDayLabel: {
    ...Typography.caption,
    fontSize: 10,
    color: Colors.textMuted,
    height: 24,
    lineHeight: 24,
  },
  calendarGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
  },
  calendarCell: {
    width: 24,
    height: 24,
    borderRadius: 4,
  },
  calendarLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 12,
  },
  legendLabel: {
    ...Typography.caption,
    fontSize: 10,
    color: Colors.textMuted,
    marginHorizontal: 2,
  },
  legendCell: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },

  // Difficulty
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  totalLabel: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  totalValue: {
    ...Typography.h2,
    color: Colors.primary,
  },

  // Profile stats
  profileStatsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  profileStatCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  profileStatEmoji: {
    fontSize: 22,
    marginBottom: 6,
  },
  profileStatValue: {
    ...Typography.h3,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  profileStatLabel: {
    ...Typography.caption,
    fontSize: 10,
    marginTop: 2,
  },

  // Activity
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  activityMeta: {
    ...Typography.caption,
    marginTop: 2,
  },
  activityCheck: {
    fontSize: 16,
    color: Colors.success,
    fontWeight: '700',
  },

  // Status footer
  statusFooter: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  statusLocked: {
    backgroundColor: Colors.danger + '15',
  },
  statusUnlocked: {
    backgroundColor: Colors.success + '15',
  },
  statusText: {
    ...Typography.buttonSmall,
    color: Colors.textSecondary,
  },
});
