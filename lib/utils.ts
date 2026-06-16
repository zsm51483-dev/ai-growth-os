import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const weekdays = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  return `${month}/${day} ${weekdays[d.getDay()]}`;
}

export function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    study: "#6366F1", read: "#F59E0B", health: "#EF4444",
    work: "#8B5CF6", fun: "#EC4899", other: "#6B7280",
  };
  return colors[category] || colors.other;
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    study: "\ud83d\udcda", read: "\ud83d\udcd6", health: "\ud83c\udfc3",
    work: "\ud83d\udcbc", fun: "\ud83c\udfae", other: "\ud83d\udce6",
  };
  return icons[category] || icons.other;
}

export function getCategoryLabel(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function getSubCategories(category: string): string[] {
  const map: Record<string, string[]> = {
    study: ["英语", "专业课", "考研", "考证"],
    read: ["自我提升", "小说", "非號果", "学术"],
    health: ["跑步", "健身", "琞伊", "散步"],
    work: ["实习", "项目", "会议"],
    fun: ["游戏", "音乐", "电影", "社交"],
    other: ["家务", "办事", "休息"],
  };
  return map[category] || [];
}

export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    "urgent-important": "#EF4444",
    "not-urgent-important": "#3B82F6",
    "urgent-not-important": "#F59E0B",
    "not-urgent-not-important": "#9CA3AF",
  };
  return colors[priority] || "#9CA3AF";
}

export function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    "urgent-important": "重要且紧急",
    "not-urgent-important": "重要不紧急",
    "urgent-not-important": "不重要且紧急",
    "not-urgent-not-important": "不重要不紧急",
  };
  return labels[priority] || priority;
}

// === Schedule helpers ===
export const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

// 30-minute slots from 06:00 to 21:30
export const TIME_SLOTS: string[] = [
  "06:00","06:30","07:00","07:30","08:00","08:30","09:00","09:30",
  "10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30",
  "14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30",
  "18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30",
];

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(m: number): string {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${String(h).padStart(2,"0")}:${String(min).padStart(2,"0")}`;
}

export function getSlotIndex(t: string): number {
  return Math.floor((timeToMinutes(t) - 360) / 30);
}

export function getWeekDates(offset = 0): Date[] {
  const now = new Date();
  const day = now.getDay() || 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - (day - 1) + offset * 7);
  return DAYS.map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

export function isToday(dayIdx: number, offset = 0): boolean {
  const dates = getWeekDates(offset);
  const now = new Date();
  const d = dates[dayIdx];
  return d.getDate() === now.getDate() &&
         d.getMonth() === now.getMonth() &&
         d.getFullYear() === now.getFullYear();
}

export function getRepeatLabel(repeat?: string): string {
  const labels: Record<string, string> = {
    daily: "每日", weekly: "每周", weekdays: "工作日", custom: "自定义",
  };
  return labels[repeat || ""] || "";
}

export function isScheduled(task: { scheduledDay?: number; scheduledStart?: string }): boolean {
  return task.scheduledDay !== undefined && task.scheduledDay >= 0 && !!task.scheduledStart;
}
