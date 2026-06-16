"use client";

import { Card, CardContent, CardTitle } from "@/components/ui/Card";
import { TrendingUp } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

interface DataPoint {
  date: string;
  hours: number;
}

interface Props {
  data: DataPoint[];
  weeklyTotal: number;
  vsLastWeek: number;
}

export function WeeklyTrendChart({ data, weeklyTotal, vsLastWeek }: Props) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-growth-500" />
            <CardTitle>7天趋势</CardTitle>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold text-gray-800">{weeklyTotal.toFixed(1)}h</div>
            <div className={`text-xs ${vsLastWeek >= 0 ? "text-green-500" : "text-red-500"}`}>
              {vsLastWeek >= 0 ? "▲" : "▼"} {Math.abs(vsLastWeek).toFixed(1)}h vs 上周
            </div>
          </div>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34D399" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#34D399" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                axisLine={false}
                tickLine={false}
                unit="h"
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #E5E7EB",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                }}
                formatter={(value: number) => [`${value.toFixed(1)}h`, "专注时长"]}
              />
              <Area
                type="monotone"
                dataKey="hours"
                stroke="#34D399"
                strokeWidth={2}
                fill="url(#scoreGradient)"
                dot={{ fill: "#34D399", strokeWidth: 0, r: 3 }}
                activeDot={{ r: 5, fill: "#059669" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
