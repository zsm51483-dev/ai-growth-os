"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { GrowthScoreCard } from "./GrowthScoreCard";
import { TodayDataCards } from "./TodayDataCards";
import { QuickActions } from "./QuickActions";
import { WeeklyTrendChart } from "./WeeklyTrendChart";
import { GrowthHeatmap } from "./GrowthHeatmap";
import { WeeklySummaryCard } from "./WeeklySummaryCard";
import { Sheet } from "@/components/ui/Sheet";
import { TaskForm } from "@/components/tasks/TaskForm";
import { generateId, getToday } from "@/lib/utils";
import { generateDailyReport } from "@/lib/ai";

export function DashboardPage() {
  const {
    tasks, timeEntries, sessions, stats, dailyReport,
    addTask, generateReport,
  } = useApp();
  const [showNewTask, setShowNewTask] = useState(false);
  const today = getToday();

  // Calculate today's data
  const todaySessions = useMemo(() =>
    sessions.filter((s) => s.date === today), [sessions, today]);

  const studyMinutes = useMemo(() =>
    todaySessions.filter((s) => s.category === "study").reduce((a, s) => a + (s.duration || 0), 0), [todaySessions]);
  const readMinutes = useMemo(() =>
    todaySessions.filter((s) => s.category === "read").reduce((a, s) => a + (s.duration || 0), 0), [todaySessions]);
  const healthMinutes = useMemo(() =>
    todaySessions.filter((s) => s.category === "health").reduce((a, s) => a + (s.duration || 0), 0), [todaySessions]);

  const todayTasksTotal = tasks.length;
  const todayTasksDone = tasks.filter((t) => t.completed).length;
  const completionRate = todayTasksTotal > 0 ? Math.round((todayTasksDone / todayTasksTotal) * 100) : 0;

  // 7-day trend data
  const trendData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const entry = timeEntries.find((e) => e.date === dateStr);
      const total = entry?.total || 0;
      data.push({
        date: dateStr.slice(5),
        hours: Math.round((total / 60) * 10) / 10,
      });
    }
    return data;
  }, [timeEntries]);

  const weeklyTotal = trendData.reduce((a, d) => a + d.hours, 0);

  // Heatmap data
  const heatmapData = useMemo(() => {
    return timeEntries.map((e) => ({
      date: e.date,
      hours: Math.round(e.total / 60 * 10) / 10,
    }));
  }, [timeEntries]);

  // Growth score
  const scoreData = useMemo(() => {
    if (dailyReport) {
      const breakdown = [
        { label: "Task Completion", weight: 40, value: 85, score: 34 },
        { label: "Important Tasks", weight: 30, value: 70, score: 21 },
        { label: "Study & Reading", weight: 20, value: 80, score: 16 },
        { label: "Exercise", weight: 10, value: 70, score: 7 },
      ];
      return { score: dailyReport.growthScore, breakdown };
    }

    // Calculate real score
    const report = generateDailyReport({
      sessions: todaySessions.map((s) => ({ category: s.category, duration: s.duration || 0 })),
      tasks: tasks.map((t) => ({ completed: t.completed, priority: t.priority })),
      streakDays: stats.streakDays,
      previousScore: 0,
    });
    return {
      score: report.score,
      breakdown: [
        { label: "Task Completion", weight: 40, value: report.breakdown.taskCompletion, score: Math.round(40 * report.breakdown.taskCompletion / 100) },
        { label: "Important Tasks", weight: 30, value: report.breakdown.importantTasks, score: Math.round(30 * report.breakdown.importantTasks / 100) },
        { label: "Study & Reading", weight: 20, value: report.breakdown.studyReadRatio, score: Math.round(20 * report.breakdown.studyReadRatio / 100) },
        { label: "Exercise", weight: 10, value: report.breakdown.exerciseRatio, score: Math.round(10 * report.breakdown.exerciseRatio / 100) },
      ],
    };
  }, [dailyReport, todaySessions, tasks, stats.streakDays]);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long", month: "long", day: "numeric",
            })}
          </p>
        </div>
        {/* Level badge */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-gray-400">Level {stats.level}</div>
            <div className="text-xs text-gray-400">XP {stats.xp}/{stats.xpToNextLevel}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-growth-400 to-growth-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
            {stats.level}
          </div>
        </div>
      </div>

      {/* Level progress bar */}
      <div className="w-full bg-gray-100 rounded-full h-1.5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-growth-400 to-growth-500 transition-all duration-500"
          style={{ width: `${(stats.xp / stats.xpToNextLevel) * 100}%` }}
        />
      </div>

      {/* Growth Score */}
      <GrowthScoreCard
        score={scoreData.score}
        breakdown={scoreData.breakdown}
      />

      {/* Today Data Cards */}
      <TodayDataCards
        data={[
          { category: "study", minutes: studyMinutes, goal: 120 },
          { category: "health", minutes: healthMinutes, goal: 45 },
          { category: "read", minutes: readMinutes, goal: 60 },
        ]}
      />

      {/* Task Completion */}
      <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div>
          <span className="text-sm font-medium text-gray-700">Task Completion</span>
          <div className="text-xs text-gray-400 mt-0.5">{todayTasksDone}/{todayTasksTotal} tasks</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-32 bg-gray-100 rounded-full h-2.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-growth-400 to-growth-500 transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <span className="text-sm font-bold font-mono text-gray-700 min-w-[3ch]">{completionRate}%</span>
        </div>
      </div>

      {/* Quick Actions */}
      <QuickActions onNewTask={() => setShowNewTask(true)} />

      {/* Charts */}
      <WeeklyTrendChart
        data={trendData}
        weeklyTotal={weeklyTotal}
        vsLastWeek={0}
      />

      <GrowthHeatmap data={heatmapData} streakDays={stats.streakDays} />

      <WeeklySummaryCard
        totalMinutes={timeEntries.filter((e) => {
          const weekStart = new Date();
          weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
          return e.date >= weekStart.toISOString().split("T")[0];
        }).reduce((a, e) => a + e.total, 0)}
        tasksCompleted={todayTasksDone}
        tasksTotal={todayTasksTotal}
        avgScore={scoreData.score}
      />

      {/* New Task Sheet */}
      <Sheet open={showNewTask} onClose={() => setShowNewTask(false)} title="New Task">
        <TaskForm
          onSubmit={(task) => {
            addTask(task);
            setShowNewTask(false);
          }}
          onCancel={() => setShowNewTask(false)}
        />
      </Sheet>
    </div>
  );
}
