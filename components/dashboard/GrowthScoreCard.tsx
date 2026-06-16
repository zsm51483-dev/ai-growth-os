"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp, Target } from "lucide-react";

interface BreakdownItem {
  label: string;
  weight: number;
  value: number;
  score: number;
}

interface Props {
  score: number;
  breakdown: BreakdownItem[];
  previousScore?: number;
}

export function GrowthScoreCard({ score, breakdown, previousScore }: Props) {
  const [expanded, setExpanded] = useState(false);
  const scoreColor = score >= 80 ? "text-growth-500" : score >= 60 ? "text-amber-500" : "text-gray-400";
  const glowClass = score >= 80 ? "animate-pulse-glow" : "";

  return (
    <Card className={cn("overflow-hidden", glowClass)}>
      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-growth-500" />
          <span className="text-sm font-semibold text-gray-700">今日成长指数</span>
        </div>

        {/* Score display */}
        <div className="flex items-center justify-center mb-4">
          <div className="text-center">
            <div className={cn("text-5xl font-extrabold font-mono animate-count-up", scoreColor)}>
              {score}
            </div>
            <div className="text-sm text-gray-400 mt-1">/100</div>
          </div>
        </div>

        {/* Comparison */}
        {previousScore !== undefined && (
          <div className="flex justify-center gap-4 text-xs text-gray-500 mb-4">
            <span className={score >= previousScore ? "text-green-500" : "text-red-500"}>
              {score >= previousScore ? "▲" : "▼"} {Math.abs(score - previousScore)} vs 昨日
            </span>
          </div>
        )}

        {/* Breakdown toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-center gap-1 w-full text-xs text-gray-400 hover:text-gray-600 py-1 transition-colors"
        >
          <span>查看计算解详</span>
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        {/* Expanded breakdown */}
        {expanded && (
          <div className="mt-3 space-y-3 animate-fade-in">
            {breakdown.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">{item.label}</span>
                  <span className="text-gray-500">
                    {item.weight}% × {item.value}% = {item.score}pts
                  </span>
                </div>
                <Progress value={item.value} size="sm" />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
