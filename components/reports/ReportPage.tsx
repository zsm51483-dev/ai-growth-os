"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Card, CardContent, CardTitle } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn, getToday, getCategoryIcon, getCategoryLabel, formatDuration } from "@/lib/utils";
import { Target, Brain, Lightbulb, ArrowRight, RefreshCw, BarChart3, CheckCircle, Clock } from "lucide-react";

export function ReportPage() {
  const { sessions, tasks, stats, dailyReport, generateReport } = useApp();
  const [generating, setGenerating] = useState(false);
  const today = getToday();
  const todaySessions = sessions.filter((s) => s.date === today);
  const todayTasks = tasks;

  const studyMinutes = todaySessions.filter((s) => s.category === "study").reduce((a, s) => a + (s.duration || 0), 0);
  const readMinutes = todaySessions.filter((s) => s.category === "read").reduce((a, s) => a + (s.duration || 0), 0);
  const healthMinutes = todaySessions.filter((s) => s.category === "health").reduce((a, s) => a + (s.duration || 0), 0);
  const completedTasks = todayTasks.filter((t) => t.completed).length;
  const totalTasks = todayTasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleGenerate = () => {
    setGenerating(true);
    generateReport();
    setTimeout(() => setGenerating(false), 800);
  };

  // Parse AI suggestions
  const suggestions = dailyReport?.aiSuggestion
    ? dailyReport.aiSuggestion.split("|").filter(Boolean)
    : [];

  // Breakdown calculation from score
  const breakdownItems = [
    { label: "任务完成率", weight: "40%", value: completionRate, icon: CheckCircle, color: "text-growth-500" },
    { label: "重要任务", weight: "30%", value: 70, icon: Target, color: "text-blue-500" },
    { label: "学习与阅读", weight: "20%", value: Math.round((studyMinutes + readMinutes) / Math.max(studyMinutes + readMinutes + healthMinutes, 1) * 100), icon: Brain, color: "text-amber-500" },
    { label: "Exercise", weight: "10%", value: Math.round(healthMinutes / Math.max(studyMinutes + readMinutes + healthMinutes, 1) * 100), icon: Lightbulb, color: "text-red-500" },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">成长报告</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <Button onClick={handleGenerate} disabled={generating} size="sm">
          <RefreshCw className={cn("w-4 h-4", generating && "animate-spin")} />
          {generating ? "Generating..." : "Refresh"}
        </Button>
      </div>

      {/* Score Card */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-growth-500" />
            <CardTitle>今日成长指数</CardTitle>
          </div>
          <div className="flex items-center justify-center mb-4">
            <div className="text-center">
              <div className="text-5xl font-extrabold font-mono text-growth-500 animate-count-up">
                {dailyReport?.growthScore || 0}
              </div>
              <div className="text-sm text-gray-400 mt-1">/100</div>
            </div>
          </div>

          {/* Score breakdown */}
          <div className="space-y-3">
            {breakdownItems.map((item) => {
              const Icon = item.icon;
              const score = Math.round(parseInt(item.weight) / 100 * item.value);
              return (
                <div key={item.label} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                    <Icon className={cn("w-4 h-4", item.color)} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">{item.label}</span>
                      <span className="text-gray-400">{item.weight} × {item.value}% = {score}</span>
                    </div>
                    <Progress value={item.value} size="sm" />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Time Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <span className="text-lg mb-1 block">{getCategoryIcon("study")}</span>
            <div className="text-lg font-bold font-mono text-gray-800">{formatDuration(studyMinutes)}</div>
            <div className="text-[10px] text-gray-400">Study</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <span className="text-lg mb-1 block">{getCategoryIcon("read")}</span>
            <div className="text-lg font-bold font-mono text-gray-800">{formatDuration(readMinutes)}</div>
            <div className="text-[10px] text-gray-400">Reading</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <span className="text-lg mb-1 block">{getCategoryIcon("health")}</span>
            <div className="text-lg font-bold font-mono text-gray-800">{formatDuration(healthMinutes)}</div>
            <div className="text-[10px] text-gray-400">Exercise</div>
          </CardContent>
        </Card>
      </div>

      {/* Task Stats */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <CardTitle>任务完成率</CardTitle>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">{completedTasks} / {totalTasks} tasks completed</div>
            <Badge variant={completionRate >= 70 ? "success" : completionRate >= 40 ? "warning" : "danger"}>
              {completionRate}%
            </Badge>
          </div>
          <Progress value={completionRate} className="mt-2" size="md" />
        </CardContent>
      </Card>

      {/* AI Analysis */}
      <Card className="border-growth-100">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-growth-500" />
            <CardTitle>AI成长分析</CardTitle>
          </div>

          {dailyReport ? (
            <div className="space-y-4">
              {/* Summary */}
              <div className="p-4 bg-growth-50/50 rounded-xl">
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="text-xs">📝</span>
                  <span className="text-xs font-semibold text-gray-700">今日总结</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{dailyReport.aiSummary}</p>
              </div>

              {/* Insight */}
              <div className="p-4 bg-blue-50/50 rounded-xl">
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="text-xs">💡</span>
                  <span className="text-xs font-semibold text-gray-700">成长洞察</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{dailyReport.aiInsight}</p>
              </div>

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div className="p-4 bg-amber-50/50 rounded-xl">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="text-xs">🎯</span>
                    <span className="text-xs font-semibold text-gray-700">明日建议</span>
                  </div>
                  <ul className="space-y-1.5">
                    {suggestions.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="text-growth-500 mt-0.5 flex-shrink-0">{i + 1}.</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6">
              <Brain className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400 mb-3">生成你的第一份成长报告</p>
              <Button onClick={handleGenerate} disabled={generating} size="sm">
                <RefreshCw className={cn("w-4 h-4 mr-1", generating && "animate-spin")} />
                {generating ? "Generating..." : "生成报告"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Link to weekly */}
      <div className="text-center">
        <a href="/report/weekly" className="inline-flex items-center gap-1.5 text-sm text-growth-500 hover:text-growth-600 transition-colors">
          查看周报告 <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
