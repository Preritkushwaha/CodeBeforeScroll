/**
 * LeetCode Store - Persistent state management
 * Manages username, profile data, filter settings, and submission tracking
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  fetchUserProfile,
  fetchRecentSubmissions,
  type UserProfile,
  type RecentSubmission,
  type Difficulty,
} from '../services';

// ─── Types ───────────────────────────────────────────────────────────

interface LeetCodeState {
  // User
  username: string;
  profile: UserProfile | null;
  recentSubmissions: RecentSubmission[];

  // Filters
  selectedDifficulty: Difficulty | null;
  selectedTags: string[];

  // UI state
  isLoading: boolean;
  error: string | null;

  // Tracking
  solvedToday: number;
  lastSolvedDate: string | null;
  streak: number;
  totalAppSolves: number;
  solveHistory: Record<string, number>; // date -> count
}

interface LeetCodeContextType extends LeetCodeState {
  setUsername: (username: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  setDifficulty: (difficulty: Difficulty | null) => void;
  toggleTag: (tagSlug: string) => void;
  clearTags: () => void;
  recordSolve: () => Promise<void>;
  clearError: () => void;
  getSolveHistory: (days: number) => { date: string; count: number }[];
}

// ─── Storage Keys ────────────────────────────────────────────────────

const KEYS = {
  USERNAME: 'leetcode_username',
  DIFFICULTY: 'leetcode_difficulty',
  TAGS: 'leetcode_tags',
  SOLVED_TODAY: 'leetcode_solved_today',
  LAST_SOLVED_DATE: 'leetcode_last_solved_date',
  STREAK: 'leetcode_streak',
  TOTAL_APP_SOLVES: 'leetcode_total_app_solves',
  SOLVE_HISTORY: 'leetcode_solve_history',
};

// ─── Context ─────────────────────────────────────────────────────────

const LeetCodeContext = createContext<LeetCodeContextType | undefined>(
  undefined,
);

// ─── Provider ────────────────────────────────────────────────────────

interface LeetCodeProviderProps {
  children: ReactNode;
}

export function LeetCodeProvider({ children }: LeetCodeProviderProps) {
  const [username, setUsernameState] = useState('');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<
    RecentSubmission[]
  >([]);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solvedToday, setSolvedToday] = useState(0);
  const [lastSolvedDate, setLastSolvedDate] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [totalAppSolves, setTotalAppSolves] = useState(0);
  const [solveHistory, setSolveHistory] = useState<Record<string, number>>({});

  // ── Load persisted state ────────────────────────────────────────

  useEffect(() => {
    loadPersistedState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPersistedState = async () => {
    try {
      const [
        storedUsername,
        storedDifficulty,
        storedTags,
        storedSolvedToday,
        storedLastDate,
        storedStreak,
        storedTotalSolves,
        storedHistory,
      ] = await Promise.all([
        AsyncStorage.getItem(KEYS.USERNAME),
        AsyncStorage.getItem(KEYS.DIFFICULTY),
        AsyncStorage.getItem(KEYS.TAGS),
        AsyncStorage.getItem(KEYS.SOLVED_TODAY),
        AsyncStorage.getItem(KEYS.LAST_SOLVED_DATE),
        AsyncStorage.getItem(KEYS.STREAK),
        AsyncStorage.getItem(KEYS.TOTAL_APP_SOLVES),
        AsyncStorage.getItem(KEYS.SOLVE_HISTORY),
      ]);

      if (storedUsername) {
        setUsernameState(storedUsername);
      }
      if (storedDifficulty) {
        setSelectedDifficulty(storedDifficulty as Difficulty);
      }
      if (storedTags) {
        setSelectedTags(JSON.parse(storedTags));
      }

      // Reset daily counter if date changed
      const today = new Date().toISOString().split('T')[0];
      if (storedLastDate === today) {
        setSolvedToday(parseInt(storedSolvedToday || '0', 10));
      } else {
        setSolvedToday(0);
        await AsyncStorage.setItem(KEYS.SOLVED_TODAY, '0');
      }

      setLastSolvedDate(storedLastDate);
      setStreak(parseInt(storedStreak || '0', 10));
      setTotalAppSolves(parseInt(storedTotalSolves || '0', 10));
      if (storedHistory) {
        setSolveHistory(JSON.parse(storedHistory));
      }

      // Auto-fetch profile if username exists
      if (storedUsername) {
        loadProfile(storedUsername);
      }
    } catch (e) {
      console.error('Failed to load persisted state:', e);
    }
  };

  // ── Profile loading ─────────────────────────────────────────────

  const loadProfile = async (user: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const [profileData, submissions] = await Promise.all([
        fetchUserProfile(user),
        fetchRecentSubmissions(user, 20),
      ]);
      setProfile(profileData);
      setRecentSubmissions(submissions);
    } catch (e: any) {
      setError(e.message || 'Failed to fetch profile');
      setProfile(null);
      setRecentSubmissions([]);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Actions ─────────────────────────────────────────────────────

  const setUsername = useCallback(async (newUsername: string) => {
    const trimmed = newUsername.trim();
    setUsernameState(trimmed);
    await AsyncStorage.setItem(KEYS.USERNAME, trimmed);
    if (trimmed) {
      await loadProfile(trimmed);
    } else {
      setProfile(null);
      setRecentSubmissions([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshProfile = useCallback(async () => {
    if (username) {
      await loadProfile(username);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const setDifficulty = useCallback(
    (difficulty: Difficulty | null) => {
      setSelectedDifficulty(difficulty);
      AsyncStorage.setItem(KEYS.DIFFICULTY, difficulty ?? '');
    },
    [],
  );

  const toggleTag = useCallback(
    (tagSlug: string) => {
      setSelectedTags(prev => {
        const newTags = prev.includes(tagSlug)
          ? prev.filter(t => t !== tagSlug)
          : [...prev, tagSlug];
        AsyncStorage.setItem(KEYS.TAGS, JSON.stringify(newTags));
        return newTags;
      });
    },
    [],
  );

  const clearTags = useCallback(() => {
    setSelectedTags([]);
    AsyncStorage.setItem(KEYS.TAGS, JSON.stringify([]));
  }, []);

  const recordSolve = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .split('T')[0];

    const newSolvedToday = solvedToday + 1;
    const newTotalSolves = totalAppSolves + 1;
    let newStreak = streak;

    if (lastSolvedDate === today) {
      // Already solved today, just increment count
    } else if (lastSolvedDate === yesterday) {
      // Continuing streak
      newStreak = streak + 1;
    } else {
      // Streak broken or first solve
      newStreak = 1;
    }

    // Update solve history
    const newHistory = { ...solveHistory };
    newHistory[today] = (newHistory[today] || 0) + 1;

    setSolvedToday(newSolvedToday);
    setLastSolvedDate(today);
    setStreak(newStreak);
    setTotalAppSolves(newTotalSolves);
    setSolveHistory(newHistory);

    await Promise.all([
      AsyncStorage.setItem(KEYS.SOLVED_TODAY, newSolvedToday.toString()),
      AsyncStorage.setItem(KEYS.LAST_SOLVED_DATE, today),
      AsyncStorage.setItem(KEYS.STREAK, newStreak.toString()),
      AsyncStorage.setItem(KEYS.TOTAL_APP_SOLVES, newTotalSolves.toString()),
      AsyncStorage.setItem(KEYS.SOLVE_HISTORY, JSON.stringify(newHistory)),
    ]);
  }, [solvedToday, streak, lastSolvedDate, totalAppSolves, solveHistory]);

  const getSolveHistory = useCallback(
    (days: number) => {
      const result: { date: string; count: number }[] = [];
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const dateStr = d.toISOString().split('T')[0];
        result.push({ date: dateStr, count: solveHistory[dateStr] || 0 });
      }
      return result;
    },
    [solveHistory],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ── Context value ───────────────────────────────────────────────

  const value: LeetCodeContextType = {
    username,
    profile,
    recentSubmissions,
    selectedDifficulty,
    selectedTags,
    isLoading,
    error,
    solvedToday,
    lastSolvedDate,
    streak,
    totalAppSolves,
    solveHistory,
    setUsername,
    refreshProfile,
    setDifficulty,
    toggleTag,
    clearTags,
    recordSolve,
    clearError,
    getSolveHistory,
  };

  return (
    <LeetCodeContext.Provider value={value}>
      {children}
    </LeetCodeContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────

export function useLeetCode(): LeetCodeContextType {
  const context = useContext(LeetCodeContext);
  if (!context) {
    throw new Error('useLeetCode must be used within LeetCodeProvider');
  }
  return context;
}
