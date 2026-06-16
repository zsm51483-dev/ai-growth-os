"use client";

import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  getWeekDates, isToday, DAYS, TIME_SLOTS, timeToMinutes,
  getCategoryColor, getCategoryIcon, getCategoryLabel,
} from "@/lib/utils";
import { ChevronLeft, ChevronRight, Plus, Bell, RotateCcw } from "lucide-react";
import type { Task } from "@/types";

interface Props {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onAdd: (dayIdx: number, slotIdx: number) => void;
  onDelete: (id: string) => void;
}

export function WeeklySchedule({ tasks, onEdit, onAdd, onDelete }: Props) {
  const [weekOffset, setWeekOffset] = useState(0);
  const dates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);

  // Filter tasks that have scheduled time
  const scheduledTasks = useMemo(() =>
    tasks.filter((t) => t.scheduledDay !== undefined && t.scheduledDay >= 0 && t.scheduledStart),
    [tasks]
  );

  const weekLabel = weekOffset === 0
    ? "本周"
    : weekOffset < 0
    ? `${Math.abs(weekOffset)}周前`
    : `${weekOffset}周后`;

  return (
    <div className="space-y-3">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset(weekOffset - 1)}
            className="w-7 h-7 flex items-center justify-center rounded-md border border-gray-200 hover:border-growth-400 text-gray-500 hover:text-growth-500 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold text-gray-700 min-w-[90px] text-center">
            {weekLabel}
          </span>
          <button
            onClick={() => setWeekOffset(weekOffset + 1)}
            className="w-7 h-7 flex items-center justify-center rounded-md border border-gray-200 hover:border-growth-400 text-gray-500 hover:text-growth-500 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            className="text-xs px-2 py-1 rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            今天
          </button>
        </div>
        <div className="text-xs text-gray-400">
          {scheduledTasks.length} 个已排期任务
        </div>
      </div>

      {/* Timetable */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {/* Header row */}
          <div
            className="grid border-b border-gray-100 bg-gray-50/50 sticky top-0 z-10"
            style={{ gridTemplateColumns: "44px repeat(7, 1fr)", minWidth: "600px" }}
          >
            <div className="p-0" />
            {DAYS.map((day, i) => {
              const d = dates[i];
              const today = isToday(i, weekOffset);
              return (
                <div
                  key={day}
                  className={`px-1 py-2 text-center border-r border-gray-100 last:border-r-0 ${
                    today ? "text-growth-500" : "text-gray-500"
                  }`}
                >
                  <div className="text-[10px] font-semibold">{day}</div>
                  <div
                    className={`text-sm font-bold mt-0.5 ${
                      today
                        ? "bg-growth-400 text-white w-7 h-7 leading-7 rounded-full mx-auto"
                        : ""
                    }`}
                  >
                    {d.getDate()}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Time slots */}
          <div
            className="relative"
            style={{ minWidth: "600px" }}
          >
            {TIME_SLOTS.map((slotTime, slotIdx) => {
              const isHour = slotTime.endsWith(":00");
              const hour = parseInt(slotTime.split(":")[0]);

              return (
                <div
                  key={slotIdx}
                  className="grid"
                  style={{ gridTemplateColumns: "44px repeat(7, 1fr)" }}
                >
                  {/* Time label */}
                  <div
                    className={`text-[9px] text-gray-400 text-center border-r border-gray-50 flex items-start justify-center pt-0.5 ${
                      isHour ? "border-b border-gray-200" : "border-b border-gray-50"
                    }`}
                    style={{ minHeight: "28px" }}
                  >
                    {isHour ? String(hour).padStart(2, "0") : ""}
                  </div>

                  {/* 7 day cells */}
                  {DAYS.map((_, dayIdx) => {
                    // Find if there's a task starting at this slot
                    const slotTasks = scheduledTasks.filter((t) => {
                      const startIdx = Math.floor((timeToMinutes(t.scheduledStart || "") - 360) / 30);
                      return t.scheduledDay === dayIdx && startIdx === slotIdx;
                    });

                    return (
                      <div
                        key={`${dayIdx}-${slotIdx}`}
                        className={`relative border-r border-gray-50 last:border-r-0 cursor-pointer transition-colors hover:bg-growth-50/50 ${
                          isHour ? "border-b border-gray-200" : "border-b border-gray-50"
                        }`}
                        style={{ minHeight: "28px" }}
                        onDoubleClick={() => onAdd(dayIdx, slotIdx)}
                      >
                        {slotTasks.map((task) => {
                          const endIdx = Math.floor((timeToMinutes(task.scheduledEnd || "") - 360) / 30);
                          const span = Math.max(endIdx - slotIdx, 1);
                          return (
                            <div
                              key={task.id}
                              className="absolute left-0.5 right-0.5 z-10 rounded-[3px] px-1 py-0.5 cursor-pointer overflow-hidden hover:shadow-md transition-shadow"
                              style={{
                                height: `${span * 28 - 2}px`,
                                backgroundColor: `${getCategoryColor(task.category)}12`,
                                borderLeft: `3px solid ${getCategoryColor(task.category)}`,
                              }}
                              onClick={() => onEdit(task)}
                              title={`${task.title} ${task.scheduledStart}-${task.scheduledEnd}${task.reminder ? " \ud83d\udd14" : ""}`}
                            >
                              <div className="flex items-center gap-1 h-full">
                                <span className="text-[9px] font-medium truncate flex-1" style={{ color: getCategoryColor(task.category) }}>
                                  {task.title}
                                </span>
                                {task.reminder && <Bell className="w-2.5 h-2.5 text-amber-500 flex-shrink-0" />}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Legend */}
      <div className="flex items-center gap-3 text-[10px] text-gray-400">
        <span>双击空单格清添加任务</span>
        <span>点击任务编辑</span>
        <div className="flex items-center gap-1 ml-auto">
          {["study", "read", "health", "work", "fun", "other"].map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded"
              style={{ backgroundColor: `${getCategoryColor(cat)}10`, color: getCategoryColor(cat) }}
            >
              {getCategoryIcon(cat)} {getCategoryLabel(cat)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
