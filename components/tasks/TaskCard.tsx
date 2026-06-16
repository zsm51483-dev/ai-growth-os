"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { getCategoryColor, getCategoryIcon, getCategoryLabel } from "@/lib/utils";
import { Check, Trash2, ChevronDown, ChevronUp, Clock, Calendar } from "lucide-react";
import type { Task } from "@/types";

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  listMode?: boolean;
}

export function TaskCard({ task, onToggle, onEdit, onDelete, listMode }: Props) {
  const [expanded, setExpanded] = useState(false);
  const isOverdue = task.deadline && new Date(task.deadline) < new Date() && !task.completed;
  const subtaskDone = task.subtasks.filter((s) => s.completed).length;

  return (
    <div
      className={cn(
        "group bg-white rounded-lg border transition-all duration-150",
        task.completed ? "border-gray-100 opacity-60" : "border-gray-200 hover:border-gray-300 hover:shadow-sm",
        isOverdue && "border-l-red-400 border-l-3",
        listMode && "hover:shadow-md"
      )}
    >
      <div className="flex items-start gap-3 p-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className={cn(
            "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all",
            task.completed
              ? "bg-growth-500 border-growth-500"
              : "border-gray-300 hover:border-growth-400"
          )}
        >
          {task.completed && <Check className="w-3 h-3 text-white" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0" onClick={() => setExpanded(!expanded)}>
          <div className={cn(
            "text-sm font-medium transition-all",
            task.completed ? "line-through text-gray-400" : "text-gray-800"
          )}>
            {task.title}
          </div>

          {/* Tags row */}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium"
              style={{
                backgroundColor: `${getCategoryColor(task.category)}15`,
                color: getCategoryColor(task.category),
              }}
            >
              {getCategoryIcon(task.category)} {getCategoryLabel(task.category)}
            </span>
            {task.estimatedTime && (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-gray-400">
                <Clock className="w-3 h-3" /> {task.estimatedTime}m
              </span>
            )}
            {task.deadline && (
              <span className={cn(
                "inline-flex items-center gap-0.5 text-[10px]",
                isOverdue ? "text-red-500 font-medium" : "text-gray-400"
              )}>
                <Calendar className="w-3 h-3" />
                {new Date(task.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </span>
            )}
            {isOverdue && (
              <span className="text-[10px] text-red-500 font-medium">已逾期!</span>
            )}
            {task.scheduledDay !== undefined && task.scheduledDay >= 0 && task.scheduledStart && (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-growth-600 bg-growth-50 px-1.5 py-0.5 rounded">
                📅 {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][task.scheduledDay]} {task.scheduledStart}-{task.scheduledEnd}
              </span>
            )}
            {task.repeat && task.repeat !== "none" && (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-gray-400">🔄 {task.repeat}</span>
            )}
            {task.reminder && <span className="text-[10px]">🔔</span>}
          </div>

          {/* Subtask progress */}
          {task.subtasks.length > 0 && (
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-growth-400 rounded-full transition-all"
                  style={{ width: `${(subtaskDone / task.subtasks.length) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-gray-400">{subtaskDone}/{task.subtasks.length}</span>
            </div>
          )}

          {/* Expanded description */}
          {expanded && task.description && (
            <div className="mt-2 text-xs text-gray-500 border-t border-gray-100 pt-2">
              {task.description}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onDelete(task.id)}
            className="p-1 text-gray-300 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 text-gray-300 hover:text-gray-500 transition-colors"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
