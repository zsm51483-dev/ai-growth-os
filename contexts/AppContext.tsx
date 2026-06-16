"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import {
  getTasks, saveTask, deleteTask, toggleTask,
  getSessions, saveSession, getActiveTimer, saveActiveTimer,
  getTimeEntries, saveTimeEntry, getUserStats, saveUserStats, addXp,
  getDailyReports, saveDailyReport, getWeeklyReports, saveWeeklyReport,
} from "@/lib/store";
import { generateDailyReport, generateWeeklyReport } from "@/lib/ai";
import { Task, FocusSession, TimeEntry, UserStats, DailyReport, WeeklyReport } from "@/types";

interface AppState {
  tasks: Task[];
  sessions: FocusSession[];
  timeEntries: TimeEntry[];
  stats: UserStats;
  dailyReport: DailyReport | null;
  weeklyReport: WeeklyReport | null;
  activeSession: FocusSession | null;
  loading: boolean;
}

interface AppContextType extends AppState {
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  removeTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  addSession: (session: FocusSession) => void;
  setActiveSession: (session: FocusSession | null) => void;
  updateTimeEntry: (entry: TimeEntry) => void;
  refreshData: () => void;
  generateReport: () => void;
  generateWeekly: () => void;
}

const defaultStats: UserStats = {
  level: 1, xp: 0, xpToNextLevel: 100,
  streakDays: 0, totalFocusHours: 0, tasksCompleted: 0,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [stats, setStats] = useState<UserStats>(defaultStats);
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null);
  const [weeklyReport, setWeeklyReport] = useState<WeeklyReport | null>(null);
  const [activeSession, setActiveSession] = useState<FocusSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(() => {
    setTasks(getTasks());
    setSessions(getSessions());
    setTimeEntries(getTimeEntries());
    setStats(getUserStats());
    setActiveSession(getActiveTimer());

    const today = new Date().toISOString().split("T")[0];
    const reports = getDailyReports();
    const todaysReport = reports.find((r) => r.date === today);
    if (todaysReport) setDailyReport(todaysReport);

    setWeeklyReport(getWeeklyReports()[0] || null);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addTask = useCallback((task: Task) => {
    saveTask(task);
    addXp(10);
    refreshData();
  }, [refreshData]);

  const updateTask = useCallback((task: Task) => {
    saveTask(task);
    refreshData();
  }, [refreshData]);

  const removeTask = useCallback((id: string) => {
    deleteTask(id);
    refreshData();
  }, [refreshData]);

  const toggleTaskComplete = useCallback((id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task && !task.completed) {
      addXp(25);
    }
    toggleTask(id);
    refreshData();
  }, [tasks, refreshData]);

  const addSessionFn = useCallback((session: FocusSession) => {
    saveSession(session);
    addXp(15);

    // Update time entries
    const today = session.date;
    const entries = getTimeEntries();
    let entry = entries.find((e) => e.date === today);
    if (!entry) {
      entry = {
        date: today, study: 0, read: 0, health: 0,
        work: 0, fun: 0, other: 0, total: 0,
      };
    }
    const duration = session.duration || 0;
    const cat = session.category as keyof Omit<TimeEntry, "date" | "total">;
    if (cat in entry) {
      (entry as any)[cat] += duration;
    }
    entry.total += duration;
    saveTimeEntry(entry);

    refreshData();
  }, [refreshData]);

  const updateTimeEntryFn = useCallback((entry: TimeEntry) => {
    saveTimeEntry(entry);
    refreshData();
  }, [refreshData]);

  const saveActiveSessionFn = useCallback((session: FocusSession | null) => {
    saveActiveTimer(session);
    setActiveSession(session);
  }, []);

  const generateReport = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    const reportData = generateDailyReport({
      sessions: sessions.filter((s) => s.date === today).map(s => ({ category: s.category, duration: s.duration || 0 })),
      tasks: tasks,
      streakDays: stats.streakDays,
      previousScore: dailyReport?.growthScore || 0,
    });

    const report: DailyReport = {
      id: today,
      date: today,
      growthScore: reportData.score,
      aiSummary: reportData.ai.summary,
      aiInsight: reportData.ai.insight,
      aiSuggestion: reportData.ai.suggestions.join("|"),
    };

    saveDailyReport(report);
    setDailyReport(report);
  }, [sessions, tasks, stats.streakDays, dailyReport]);

  const generateWeekly = useCallback(() => {
    const weekStart = getWeekStart();
    const weekEnd = getWeekEnd();
    const weekSessions = sessions.filter((s) => s.date >= weekStart && s.date <= weekEnd);
    const weekTasks = tasks.filter((t) => t.createdAt >= weekStart);

    const reportData = generateWeeklyReport({
      dailyScores: [],
      totalStudyTime: weekSessions.filter((s) => s.category === "study").reduce((a, s) => a + (s.duration || 0), 0),
      totalExerciseTime: weekSessions.filter((s) => s.category === "health").reduce((a, s) => a + (s.duration || 0), 0),
      totalReadingTime: weekSessions.filter((s) => s.category === "read").reduce((a, s) => a + (s.duration || 0), 0),
      tasksCompleted: weekTasks.filter((t) => t.completed).length,
      tasksTotal: weekTasks.length,
      streakDays: stats.streakDays,
    });

    const report: WeeklyReport = {
      id: weekStart,
      weekStart,
      weekEnd,
      totalStudyTime: Math.round(weekSessions.filter((s) => s.category === "study").reduce((a, s) => a + (s.duration || 0), 0)),
      totalExerciseTime: Math.round(weekSessions.filter((s) => s.category === "health").reduce((a, s) => a + (s.duration || 0), 0)),
      totalReadingTime: Math.round(weekSessions.filter((s) => s.category === "read").reduce((a, s) => a + (s.duration || 0), 0)),
      totalWorkTime: 0,
      tasksCompleted: weekTasks.filter((t) => t.completed).length,
      tasksTotal: weekTasks.length,
      streakDays: stats.streakDays,
      avgGrowthScore: reportData.avgScore,
      aiSummary: JSON.stringify(reportData),
    };

    saveWeeklyReport(report);
    setWeeklyReport(report);
  }, [sessions, tasks, stats]);

  return (
    <AppContext.Provider value={{
      tasks, sessions, timeEntries, stats, dailyReport, weeklyReport,
      activeSession, loading,
      addTask, updateTask, removeTask, toggleTaskComplete,
      addSession: addSessionFn, setActiveSession: saveActiveSessionFn,
      updateTimeEntry: updateTimeEntryFn,
      refreshData, generateReport, generateWeekly,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

function getWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - diff);
  return monday.toISOString().split("T")[0];
}

function getWeekEnd(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const sunday = new Date(now);
  sunday.setDate(now.getDate() + (6 - diff));
  return sunday.toISOString().split("T")[0];
}

