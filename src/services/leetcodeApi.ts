/**
 * LeetCode GraphQL API Service
 *
 * Interfaces with https://leetcode.com/graphql/ to fetch:
 * - User profile & submission stats
 * - Recent accepted submissions
 * - Problem lists with difficulty/tag filters
 */

const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql/';

// ─── Types ───────────────────────────────────────────────────────────

export interface SubmissionStat {
  difficulty: string;
  count: number;
}

export interface UserProfile {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  ranking: number;
}

export interface RecentSubmission {
  title: string;
  titleSlug: string;
  statusDisplay: string;
  lang: string;
  timestamp: string;
}

export interface LeetCodeProblem {
  frontendQuestionId: string;
  title: string;
  titleSlug: string;
  difficulty: string;
  topicTags: { name: string; slug: string }[];
  paidOnly: boolean;
}

export interface ProblemListResult {
  total: number;
  problems: LeetCodeProblem[];
}

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

// ─── GraphQL Queries ─────────────────────────────────────────────────

const USER_PROFILE_QUERY = `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
      }
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`;

const RECENT_SUBMISSIONS_QUERY = `
  query getRecentSubmissions($username: String!, $limit: Int!) {
    recentAcSubmissionList(username: $username, limit: $limit) {
      title
      titleSlug
      statusDisplay
      lang
      timestamp
    }
  }
`;

const PROBLEM_LIST_QUERY = `
  query problemsetQuestionList(
    $categorySlug: String,
    $limit: Int,
    $skip: Int,
    $filters: QuestionListFilterInput
  ) {
    problemsetQuestionList: questionList(
      categorySlug: $categorySlug
      limit: $limit
      skip: $skip
      filters: $filters
    ) {
      total: totalNum
      questions: data {
        frontendQuestionId: questionFrontendId
        title
        titleSlug
        difficulty
        paidOnly: isPaidOnly
        topicTags {
          name
          slug
        }
      }
    }
  }
`;

// ─── API Functions ───────────────────────────────────────────────────

async function graphqlRequest(query: string, variables: Record<string, any>) {
  const response = await fetch(LEETCODE_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'CodeBeforeScroll/1.0',
      Referer: 'https://leetcode.com',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`LeetCode API error: ${response.status} ${response.statusText}`);
  }

  const json = await response.json();

  if (json.errors) {
    throw new Error(
      `LeetCode GraphQL error: ${json.errors.map((e: any) => e.message).join(', ')}`,
    );
  }

  return json.data;
}

/**
 * Fetch user profile stats (total solved, by difficulty, ranking)
 */
export async function fetchUserProfile(
  username: string,
): Promise<UserProfile> {
  const data = await graphqlRequest(USER_PROFILE_QUERY, { username });
  const user = data.matchedUser;

  if (!user) {
    throw new Error(`User "${username}" not found on LeetCode`);
  }

  const stats: SubmissionStat[] = user.submitStats.acSubmissionNum;
  const findCount = (diff: string) =>
    stats.find(s => s.difficulty === diff)?.count ?? 0;

  return {
    username: user.username,
    totalSolved: findCount('All'),
    easySolved: findCount('Easy'),
    mediumSolved: findCount('Medium'),
    hardSolved: findCount('Hard'),
    ranking: user.profile?.ranking ?? 0,
  };
}

/**
 * Fetch recent accepted submissions
 */
export async function fetchRecentSubmissions(
  username: string,
  limit: number = 20,
): Promise<RecentSubmission[]> {
  const data = await graphqlRequest(RECENT_SUBMISSIONS_QUERY, {
    username,
    limit,
  });

  return data.recentAcSubmissionList ?? [];
}

/**
 * Fetch problems with optional difficulty and tag filters
 */
export async function fetchProblems(options: {
  limit?: number;
  skip?: number;
  difficulty?: Difficulty;
  tags?: string[];
}): Promise<ProblemListResult> {
  const { limit = 50, skip = 0, difficulty, tags } = options;

  const filters: Record<string, any> = {};
  if (difficulty) {
    filters.difficulty = difficulty;
  }
  if (tags && tags.length > 0) {
    filters.topicSlugs = tags;
  }

  const data = await graphqlRequest(PROBLEM_LIST_QUERY, {
    categorySlug: 'all-code-questions',
    limit,
    skip,
    filters,
  });

  const result = data.problemsetQuestionList;

  return {
    total: result.total,
    problems: (result.questions ?? []).filter(
      (p: LeetCodeProblem) => !p.paidOnly,
    ),
  };
}

/**
 * Fetch a random problem given optional filters.
 * Strategy: get total count, pick random offset, fetch 1.
 */
export async function fetchRandomProblem(options?: {
  difficulty?: Difficulty;
  tags?: string[];
}): Promise<LeetCodeProblem | null> {
  // First, get total count
  const { total } = await fetchProblems({
    limit: 1,
    skip: 0,
    difficulty: options?.difficulty,
    tags: options?.tags,
  });

  if (total === 0) {
    return null;
  }

  // Pick a random offset and fetch that problem
  const randomSkip = Math.floor(Math.random() * total);
  const { problems } = await fetchProblems({
    limit: 1,
    skip: randomSkip,
    difficulty: options?.difficulty,
    tags: options?.tags,
  });

  // If paidOnly filter removed it, try a small batch
  if (problems.length === 0) {
    const { problems: batch } = await fetchProblems({
      limit: 10,
      skip: Math.max(0, randomSkip - 5),
      difficulty: options?.difficulty,
      tags: options?.tags,
    });
    return batch.length > 0
      ? batch[Math.floor(Math.random() * batch.length)]
      : null;
  }

  return problems[0];
}

/**
 * Build a LeetCode problem URL from its slug
 */
export function getProblemUrl(titleSlug: string): string {
  return `https://leetcode.com/problems/${titleSlug}/`;
}

// ─── Available Topic Tags ────────────────────────────────────────────

export const TOPIC_TAGS = [
  { name: 'Array', slug: 'array' },
  { name: 'String', slug: 'string' },
  { name: 'Hash Table', slug: 'hash-table' },
  { name: 'Dynamic Programming', slug: 'dynamic-programming' },
  { name: 'Math', slug: 'math' },
  { name: 'Sorting', slug: 'sorting' },
  { name: 'Greedy', slug: 'greedy' },
  { name: 'Depth-First Search', slug: 'depth-first-search' },
  { name: 'Binary Search', slug: 'binary-search' },
  { name: 'Breadth-First Search', slug: 'breadth-first-search' },
  { name: 'Tree', slug: 'tree' },
  { name: 'Matrix', slug: 'matrix' },
  { name: 'Two Pointers', slug: 'two-pointers' },
  { name: 'Stack', slug: 'stack' },
  { name: 'Bit Manipulation', slug: 'bit-manipulation' },
  { name: 'Linked List', slug: 'linked-list' },
  { name: 'Graph', slug: 'graph' },
  { name: 'Heap (Priority Queue)', slug: 'heap-priority-queue' },
  { name: 'Sliding Window', slug: 'sliding-window' },
  { name: 'Backtracking', slug: 'backtracking' },
  { name: 'Recursion', slug: 'recursion' },
  { name: 'Divide and Conquer', slug: 'divide-and-conquer' },
  { name: 'Trie', slug: 'trie' },
  { name: 'Union Find', slug: 'union-find' },
  { name: 'Binary Tree', slug: 'binary-tree' },
];
