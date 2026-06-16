export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export type RepeatType = "none" | "daily" | "weekly" | "weekdays" | "custom";

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: "urgent-important" | "not-urgent-important" | "urgent-not-important" | "not-urgent-not-important";
  category: string;
  subCategory?: string;
  estimatedTime?: number;
  deadline?: string;
  completed: boolean;
  createdAt: string;
  subtasks: SubTask[];
  /** Schedule fields - if set, task appears in weekly timetable */
  scheduledDay?: number;       // 0=Mon..6=Sun
  scheduledStart?: string;     // "HH:MM"
  scheduledEnd?: string;       // "HH:MM"
  repeat?: RepeatType;
  repeatDays?: number[];       // for custom repeat
  reminder?: boolean;          // notify one day before
}

export interface FocusSession {
  id: string;
  category: string;
  subCategory?: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  date: string;
}

export interface DailyReport {
  id: string;
  date: string;
  growthScore: number;
  aiSummary: string;
  aiInsight: string;
  aiSuggestion: string;
}

export interface WeeklyReport {
  id: string;
  weekStart: string;
  weekEnd: string;
  totalStudyTime: number;
  totalExerciseTime: number;
  totalReadingTime: number;
  totalWorkTime: number;
  tasksCompleted: number;
  tasksTotal: number;
  streakDays: number;
  avgGrowthScore: number;
  aiSummary: string;
}

export interface UserStats {
  level: number;
  xp: number;
  xpToNextLevel: number;
  streakDays: number;
  totalFocusHours: number;
  tasksCompleted: number;
}

export interface TimeEntry {
  date: string;
  study: number;
  read: number;
  health: number;
  work: number;
  fun: number;
  other: number;
  total: number;
}
