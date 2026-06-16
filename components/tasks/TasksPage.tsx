"use client";

import { useState, useMemo } from "react";
import { useApp } from "@/contexts/AppContext";
import { EisenhowerMatrix } from "./EisenhowerMatrix";
import { TaskForm } from "./TaskForm";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Plus, LayoutGrid, CalendarDays } from "lucide-react";
import { WeeklySchedule } from "./WeeklySchedule";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

export function TasksPage() {
  const { tasks, addTask, updateTask, removeTask, toggleTaskComplete } = useApp();
  const [showNewTask, setShowNewTask] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<"matrix" | "schedule">("matrix");

  const handleSubmit = (task: Task) => {
    if (editingTask) {
      updateTask(task);
    } else {
      addTask(task);
    }
    setShowNewTask(false);
    setEditingTask(null);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">任务规划</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {viewMode === "matrix" ? "艾森豪片矩阵" : "周计列"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("matrix")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                viewMode === "matrix"
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Matrix
            </button>
            <button
              onClick={() => setViewMode("schedule")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                viewMode === "schedule"
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <CalendarDays className="w-3.5 h-3.5" /> Schedule
            </button>
          </div>
          <Button onClick={() => { setEditingTask(null); setShowNewTask(true); }}>
            <Plus className="w-4 h-4" /> 新建任务
          </Button>
        </div>
      </div>

      {viewMode === "matrix" ? (
        <EisenhowerMatrix
          tasks={tasks}
          onToggle={toggleTaskComplete}
          onEdit={(task) => { setEditingTask(task); setShowNewTask(true); }}
          onDelete={removeTask}
          viewMode="matrix"
          onViewChange={() => {}}
        />
      ) : (
        <WeeklySchedule
          tasks={tasks}
          onEdit={(task) => { setEditingTask(task); setShowNewTask(true); }}
          onAdd={() => { setEditingTask(null); setShowNewTask(true); }}
          onDelete={removeTask}
        />
      )}

      <Sheet
        open={showNewTask}
        onClose={() => { setShowNewTask(false); setEditingTask(null); }}
        title={editingTask ? "Edit Task" : "新建任务"}
      >
        <TaskForm
          task={editingTask || undefined}
          onSubmit={handleSubmit}
          onCancel={() => { setShowNewTask(false); setEditingTask(null); }}
        />
      </Sheet>
    </div>
  );
}
