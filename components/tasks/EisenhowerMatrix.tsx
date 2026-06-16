"use client";

import { useState } from "react";
import { TaskCard } from "./TaskCard";
import { Card, CardContent } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

interface Props {
  tasks: Task[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  viewMode: "matrix" | "list";
  onViewChange: (mode: "matrix" | "list") => void;
}

const QUADRANTS = [
  {
    key: "urgent-important",
    title: "重要且紧急",
    color: "border-l-red-400 bg-red-50/30",
    headerColor: "bg-red-50 border-red-200",
    textColor: "text-red-700",
    icon: "🔴",
    emptyMsg: "暂无紧急任务",
  },
  {
    key: "not-urgent-important",
    title: "Not 重要且紧急",
    color: "border-l-blue-400 bg-blue-50/30",
    headerColor: "bg-blue-50 border-blue-200",
    textColor: "text-blue-700",
    icon: "🔵",
    emptyMsg: "长期成长的关键区域",
  },
  {
    key: "urgent-not-important",
    title: "不重要且紧急",
    color: "border-l-amber-400 bg-amber-50/30",
    headerColor: "bg-amber-50 border-amber-200",
    textColor: "text-amber-700",
    icon: "🟠",
    emptyMsg: "尽量委托人",
  },
  {
    key: "not-urgent-not-important",
    title: "Not 不重要且紧急",
    color: "border-l-gray-400 bg-gray-50/30",
    headerColor: "bg-gray-50 border-gray-200",
    textColor: "text-gray-500",
    icon: "⚪",
    emptyMsg: "尽量减少此动",
  },
];

export function EisenhowerMatrix({ tasks, onToggle, onEdit, onDelete, viewMode, onViewChange }: Props) {
  return (
    <div>
      {/* View toggle */}
      <div className="flex items-center justify-between mb-4">
        <div className="bg-gray-100 rounded-lg p-0.5 flex">
          <button
            onClick={() => onViewChange("matrix")}
            className={cn(
              "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
              viewMode === "matrix" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            Matrix
          </button>
          <button
            onClick={() => onViewChange("list")}
            className={cn(
              "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
              viewMode === "list" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            List
          </button>
        </div>
      </div>

      {viewMode === "matrix" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {QUADRANTS.map((quadrant) => {
            const quadrantTasks = tasks.filter((t) => t.priority === quadrant.key);
            return (
              <Card key={quadrant.key} className={cn("overflow-hidden", quadrant.color)}>
                <div className={cn("px-3 py-2 border-b flex items-center justify-between", quadrant.headerColor)}>
                  <span className={cn("text-xs font-semibold flex items-center gap-1.5", quadrant.textColor)}>
                    {quadrant.icon} {quadrant.title}
                  </span>
                  <span className={cn("text-xs font-mono", quadrant.textColor)}>
                    {quadrantTasks.length}
                  </span>
                </div>
                <CardContent className="p-3 space-y-2 min-h-[120px]">
                  {quadrantTasks.length === 0 ? (
                    <div className="flex items-center justify-center h-20 text-xs text-gray-400 italic">
                      {quadrant.emptyMsg}
                    </div>
                  ) : (
                    quadrantTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggle={onToggle}
                        onEdit={onEdit}
                        onDelete={onDelete}
                      />
                    ))
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg mb-1">暂无任务</p>
              <p className="text-sm">创建第一个任务开始吧</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                listMode
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
