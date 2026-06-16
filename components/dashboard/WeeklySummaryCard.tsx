"use client";

import { Card, CardContent } from "@/components/ui/Card";
import { Calendar, CheckCircle, Target, TrendingUp } from "lucide-react";

interface Props {
  totalMinutes: number;
  tasksCompleted: number;
  tasksTotal: number;
  avgScore: number;
}

export function WeeklySummaryCard({ totalMinutes, tasksCompleted, tasksTotal, avgScore }: Props) {
  const items = [
    {
      icon: Calendar,
      label: "专注时长",
      value: totalMinutes >= 60
        ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
        : `${totalMinutes}m`,
      color: "text-growth-500",
      bg: "bg-growth-50",
    },
    {
      icon: CheckCircle,
      label: "完成任务",
      value: `${tasksCompleted}/${tasksTotal}`,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      icon: Target,
      label: "平均指数",
      value: avgScore.toString(),
      color: avgScore >= 70 ? "text-amber-500" : "text-gray-500",
      bg: avgScore >= 70 ? "bg-amber-50" : "bg-gray-50",
    },
  ];

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-growth-500" />
          <span className="text-sm font-semibold text-gray-700">本周统计</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="text-center">
                <div className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${item.bg} mb-1`}>
                  <Icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <div className="text-lg font-bold font-mono text-gray-800">{item.value}</div>
                <div className="text-[10px] text-gray-400">{item.label}</div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
