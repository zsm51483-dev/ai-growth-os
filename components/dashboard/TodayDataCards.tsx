"use client";

import { Card, CardContent } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { getCategoryColor, getCategoryIcon, getCategoryLabel } from "@/lib/utils";
import { Clock } from "lucide-react";

interface DataItem {
  category: string;
  minutes: number;
  goal: number;
}

interface Props {
  data: DataItem[];
}

export function TodayDataCards({ data }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {data.map((item) => {
        const color = getCategoryColor(item.category);
        return (
          <Card key={item.category} className="hover:shadow-md transition-shadow duration-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{getCategoryIcon(item.category)}</span>
                <span className="text-sm font-medium text-gray-600">
                  {getCategoryLabel(item.category)}
                </span>
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-2xl font-bold font-mono text-gray-800">
                  {item.minutes >= 60
                    ? `${Math.floor(item.minutes / 60)}h ${item.minutes % 60}m`
                    : `${item.minutes}m`
                  }
                </span>
              </div>
              <Progress
                value={Math.min((item.minutes / item.goal) * 100, 100)}
                size="sm"
                barClassName={item.minutes >= item.goal ? "bg-gradient-to-r from-amber-400 to-amber-500" : ""}
                color={item.minutes < item.goal ? color : undefined}
              />
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-gray-400">
                  {item.minutes >= item.goal ? "Goal reached! 🎉" : `目标: ${item.goal}m`}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
