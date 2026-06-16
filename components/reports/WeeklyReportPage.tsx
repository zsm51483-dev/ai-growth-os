"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Card, CardContent, CardTitle } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDuration } from "@/lib/utils";
import { RefreshCw, BarChart3, Flame, Target, TrendingUp, AlertTriangle, Lightbulb, ArrowLeft } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

export function WeeklyReportPage() {
  const { sessions, tasks, stats, weeklyReport, generateWeekly } = useApp();
  const [generating, setGenerating] = useState(false);

  // Calculate weekly data
  const weekData = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = day === 0 ? 6 : day - 1;
    const monday = new Date(now);
    monday.setDate(now.getDate() - diff);
    const weekStart = monday.toISOString().split("T")[0];

    const weekSessions = sessions.filter((s) => s.date >= weekStart);
    const week任务 = tasks;

    return {
      studyTime: weekSessions.filter((s) => s.category === "study").reduce((a, s) => a + (s.duration || 0), 0),
      exerciseTime: weekSessions.filter((s) => s.category === "health").reduce((a, s) => a + (s.duration || 0), 0),
      readingTime: weekSessions.filter((s) => s.category === "read").reduce((a, s) => a + (s.duration || 0), 0),
      tasksCompleted: week任务.filter((t) => t.completed).length,
      tasksTotal: week任务.length,
      streakDays: stats.streakDays,
    };
  }, [sessions, tasks, stats]);

  const handleGenerate = () => {
    setGenerating(true);
    generateWeekly();
    setTimeout(() => setGenerating(false), 800);
  };

  const completionRate = weekData.tasksTotal > 0
    ? Math.round((weekData.tasksCompleted / weekData.tasksTotal) * 100) : 0;

  // Parse AI data from stored report
  let aiData = null;
  if (weeklyReport?.aiSummary) {
    try {
      aiData = JSON.parse(weeklyReport.aiSummary);
    } catch {
      aiData = null;
    }
  }

  const goals = [
    { label: "Study", minutes: weekData.studyTime, goal: 600, color: "#6366F1" },
    { label: "Exercise", minutes: weekData.exerciseTime, goal: 150, color: "#EF4444" },
    { label: "Reading", minutes: weekData.readingTime, goal: 300, color: "#F59E0B" },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <a href="/report" className="text-gray-400 hover:text-gray-600 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </a>
            <h1 className="text-2xl font-bold text-gray-800">周回類</h1>
          </div>
          <p className="text-sm text-gray-400 mt-0.5">
            {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })} - {new Date(Date.now() + 6 * 86400000).toLocaleDateString("en-US", { month: "long", day: "numeric" })}
          </p>
        </div>
        <Button onClick={handleGenerate} disabled={generating} size="sm">
          <RefreshCw className={`w-4 h-4 ${generating ? "animate-spin" : ""}`} />
          {generating ? "Generating..." : "Generate"}
        </Button>
      </div>

      {/* Weekly Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
            <div className="text-lg font-bold font-mono text-gray-800">{weekData.streakDays}d</div>
            <div className="text-[10px] text-gray-400">连续打卡</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="w-5 h-5 text-growth-500 mx-auto mb-1" />
            <div className="text-lg font-bold font-mono text-gray-800">{completionRate}%</div>
            <div className="text-[10px] text-gray-400">任务</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <BarChart3 className="w-5 h-5 text-blue-500 mx-auto mb-1" />
            <div className="text-lg font-bold font-mono text-gray-800">{aiData?.avgScore || 0}</div>
            <div className="text-[10px] text-gray-400">平均指数</div>
          </CardContent>
        </Card>
      </div>

      {/* Goal progress */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <CardTitle>周目标</CardTitle>
          {goals.map((g) => (
            <div key={g.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">{g.label}</span>
                <span className="text-gray-400 font-mono text-xs">
                  {formatDuration(g.minutes)} / {formatDuration(g.goal)}
                </span>
              </div>
              <Progress
                value={Math.min((g.minutes / g.goal) * 100, 100)}
                size="lg"
                color={g.color}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Trend chart */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-growth-500" />
            <CardTitle>成长趋势</CardTitle>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[]} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="weeklyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34D399" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#34D399" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#34D399"
                  strokeWidth={2}
                  fill="url(#weeklyGrad)"
                  dot={{ fill: "#34D399", r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center text-xs text-gray-400 mt-2">开始记录日平均分析，查看趋势</div>
        </CardContent>
      </Card>

      {/* AI周回類 */}
      <Card className="border-growth-100">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-growth-500" />
            <CardTitle>AI周回類</CardTitle>
          </div>

          {aiData ? (
            <div className="space-y-4">
              <div className="p-4 bg-growth-50/50 rounded-xl">
                <div className="flex items-center gap-1.5 mb-2">
                  <TrendingUp className="w-4 h-4 text-growth-500" />
                  <span className="text-xs font-semibold text-gray-700">本周最大进步</span>
                </div>
                <p className="text-sm text-gray-600">{aiData.progress}</p>
              </div>
              <div className="p-4 bg-red-50/50 rounded-xl">
                <div className="flex items-center gap-1.5 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span className="text-xs font-semibold text-gray-700">本周最大风险</span>
                </div>
                <p className="text-sm text-gray-600">{aiData.risk}</p>
              </div>
              <div className="p-4 bg-amber-50/50 rounded-xl">
                <div className="flex items-center gap-1.5 mb-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-semibold text-gray-700">下周建议</span>
                </div>
                <p className="text-sm text-gray-600">{aiData.suggestion}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <BarChart3 className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400 mb-3">生成你的周回類</p>
              <Button onClick={handleGenerate} disabled={generating} size="sm">
                <RefreshCw className={`w-4 h-4 mr-1 ${generating ? "animate-spin" : ""}`} />
                {generating ? "Generating..." : "生成周报告"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
