"use client";

import { Card, CardContent, CardTitle } from "@/components/ui/Card";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface DayData {
  date: string;
  hours: number;
}

interface Props {
  data: DayData[];
  streakDays: number;
}

const LEVELS = [
  { max: 0, color: "bg-gray-100" },
  { max: 1, color: "bg-green-100" },
  { max: 2, color: "bg-green-200" },
  { max: 3, color: "bg-green-300" },
  { max: 4, color: "bg-green-400" },
  { max: Infinity, color: "bg-green-500" },
];

function getColor(hours: number): string {
  for (const level of LEVELS) {
    if (hours <= level.max) return level.color;
  }
  return "bg-green-500";
}

export function GrowthHeatmap({ data, streakDays }: Props) {
  // Generate last 12 weeks of data
  const today = new Date();
  const weeks: DayData[][] = [];

  for (let w = 0; w < 12; w++) {
    const week: DayData[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() - (12 * 7 - w * 7 - (6 - d)));
      const dateStr = date.toISOString().split("T")[0];
      const dayData = data.find((dd) => dd.date === dateStr);
      week.push({ date: dateStr, hours: dayData?.hours || 0 });
    }
    weeks.push(week);
  }

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <CardTitle>成长热力图</CardTitle>
          </div>
          {streakDays > 0 && (
            <div className="flex items-center gap-1 text-sm font-semibold text-orange-500">
              <Flame className="w-4 h-4 fill-orange-500" />
              {streakDays} 天连续打卡
            </div>
          )}
        </div>

        <div className="flex gap-0.5">
          <div className="flex flex-col gap-0.5 pr-1 pt-[2px]">
            {weekdays.map((day) => (
              <div key={day} className="text-[9px] text-gray-400 h-3 flex items-center justify-end">
                {day}
              </div>
            ))}
          </div>
          <div className="flex gap-0.5 overflow-x-auto">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.map((day) => (
                  <div
                    key={day.date}
                    className={cn(
                      "w-3 h-3 rounded-[3px] transition-colors duration-200",
                      getColor(day.hours),
                      day.hours > 0 && "hover:scale-125 hover:ring-1 hover:ring-green-400"
                    )}
                    title={`${day.date}: ${day.hours}h`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1 mt-3 justify-end">
          <span className="text-[10px] text-gray-400 mr-1">少</span>
          {LEVELS.map((level, i) => (
            <div key={i} className={cn("w-3 h-3 rounded-sm", level.color)} />
          ))}
          <span className="text-[10px] text-gray-400 ml-1">多</span>
        </div>
      </CardContent>
    </Card>
  );
}
