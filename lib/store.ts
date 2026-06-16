import { Task, FocusSession, DailyReport, WeeklyReport, UserStats, TimeEntry } from "@/types";

const STORAGE_KEYS = {
  tasks: "growth_os_tasks",
  sessions: "growth_os_sessions",
  reports: "growth_os_reports",
  weeklyReports: "growth_os_weekly",
  stats: "growth_os_stats",
  timeEntries: "growth_os_time_entries",
  activeTimer: "growth_os_active_timer",
};

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function setItem(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Failed to save to localStorage:", e);
  }
}

// === TASKS ===
export function getTasks(): Task[] {
  return getItem<Task[]>(STORAGE_KEYS.tasks, []);
}

export function saveTask(task: Task): void {
  const tasks = getTasks();
  const idx = tasks.findIndex((t) => t.id === task.id);
  if (idx >= 0) {
    tasks[idx] = task;
  } else {
    tasks.push(task);
  }
  setItem(STORAGE_KEYS.tasks, tasks);
}

export function deleteTask(id: string): void {
  const tasks = getTasks().filter((t) => t.id !== id);
  setItem(STORAGE_KEYS.tasks, tasks);
}

export function toggleTask(id: string): void {
  const tasks = getTasks();
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    setItem(STORAGE_KEYS.tasks, tasks);
  }
}

// === FOCUS SESSIONS ===
export function getSessions(): FocusSession[] {
  return getItem<FocusSession[]>(STORAGE_KEYS.sessions, []);
}

export function saveSession(session: FocusSession): void {
  const sessions = getSessions();
  sessions.push(session);
  setItem(STORAGE_KEYS.sessions, sessions);
}

export function getActiveTimer(): FocusSession | null {
  return getItem<FocusSession | null>(STORAGE_KEYS.activeTimer, null);
}

export function saveActiveTimer(session: FocusSession | null): void {
  setItem(STORAGE_KEYS.activeTimer, session);
}

// === TIME ENTRIES ===
export function getTimeEntries(): TimeEntry[] {
  return getItem<TimeEntry[]>(STORAGE_KEYS.timeEntries, []);
}

export function saveTimeEntry(entry: TimeEntry): void {
  const entries = getTimeEntries();
  const idx = entries.findIndex((e) => e.date === entry.date);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  setItem(STORAGE_KEYS.timeEntries, entries);
}

// === DAILY REPORTS ===
export function getDailyReports(): DailyReport[] {
  return getItem<DailyReport[]>(STORAGE_KEYS.reports, []);
}

export function saveDailyReport(report: DailyReport): void {
  const reports = getDailyReports();
  const idx = reports.findIndex((r) => r.date === report.date);
  if (idx >= 0) {
    reports[idx] = report;
  } else {
    reports.push(report);
  }
  setItem(STORAGE_KEYS.reports, reports);
}

// === WEEKLY REPORTS ===
export function getWeeklyReports(): WeeklyReport[] {
  return getItem<WeeklyReport[]>(STORAGE_KEYS.weeklyReports, []);
}

export function saveWeeklyReport(report: WeeklyReport): void {
  const reports = getWeeklyReports();
  const idx = reports.findIndex((r) => r.weekStart === report.weekStart);
  if (idx >= 0) {
    reports[idx] = report;
  } else {
    reports.push(report);
  }
  setItem(STORAGE_KEYS.weeklyReports, reports);
}

// === STATS ===
export function getUserStats(): UserStats {
  return getItem<UserStats>(STORAGE_KEYS.stats, {
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    streakDays: 0,
    totalFocusHours: 0,
    tasksCompleted: 0,
  });
}

export function saveUserStats(stats: UserStats): void {
  setItem(STORAGE_KEYS.stats, stats);
}

export function addXp(amount: number): void {
  const stats = getUserStats();
  stats.xp += amount;
  while (stats.xp >= stats.xpToNextLevel) {
    stats.xp -= stats.xpToNextLevel;
    stats.level += 1;
    stats.xpToNextLevel = Math.floor(stats.xpToNextLevel * 1.2);
  }
  saveUserStats(stats);
}
