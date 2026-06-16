"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { generateId, DAYS, getWeekDates, timeToMinutes } from "@/lib/utils";
import { Plus, X } from "lucide-react";
import type { Task, SubTask, RepeatType } from "@/types";

interface Props {
  task?: Task;
  onSubmit: (task: Task) => void;
  onCancel: () => void;
}

const PRIORITIES = [
  { value: "urgent-important", label: "Urgent & Important", color: "bg-red-100 text-red-700 border-red-200" },
  { value: "not-urgent-important", label: "Not Urgent & Important", color: "bg-blue-100 text-blue-700 border-blue-200" },
  { value: "urgent-not-important", label: "Urgent & Not Important", color: "bg-amber-100 text-amber-700 border-amber-200" },
  { value: "not-urgent-not-important", label: "Not Urgent & Not Important", color: "bg-gray-100 text-gray-600 border-gray-200" },
];

const CATEGORIES = [
  { value: "study", label: "Study", emoji: "📚" },
  { value: "read", label: "Read", emoji: "📖" },
  { value: "health", label: "Health", emoji: "🏃" },
  { value: "work", label: "Work", emoji: "💼" },
  { value: "fun", label: "Fun", emoji: "🎮" },
  { value: "other", label: "Other", emoji: "📦" },
];

export function TaskForm({ task, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [priority, setPriority] = useState(task?.priority || "not-urgent-important");
  const [category, setCategory] = useState(task?.category || "study");
  const [deadline, setDeadline] = useState(task?.deadline || "");
  const [estimatedTime, setEstimatedTime] = useState(task?.estimatedTime?.toString() || "30");
  const [subtasks, setSubtasks] = useState<SubTask[]>(task?.subtasks || []);
  const [enableSchedule, setEnableSchedule] = useState(
    !!task?.scheduledStart || !task
  );
  const [scheduledDay, setScheduledDay] = useState(task?.scheduledDay ?? 0);
  const [scheduledStart, setScheduledStart] = useState(task?.scheduledStart || "09:00");
  const [scheduledEnd, setScheduledEnd] = useState(task?.scheduledEnd || "09:30");
  const [repeat, setRepeat] = useState<RepeatType>(task?.repeat || "none");
  const [repeatDays, setRepeatDays] = useState<number[]>(task?.repeatDays || []);
  const [reminder, setReminder] = useState(task?.reminder ?? false);
  const dates = useState(() => getWeekDates(0))[0];

  const handleAddSubtask = () => {
    setSubtasks([...subtasks, { id: generateId(), title: "", completed: false }]);
  };

  const handleSubtaskChange = (id: string, value: string) => {
    setSubtasks(subtasks.map((s) => s.id === id ? { ...s, title: value } : s));
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const scheduleDay = enableSchedule && scheduledStart ? scheduledDay : undefined;
    const scheduleStart = enableSchedule && scheduledStart ? scheduledStart : undefined;
    const scheduleEnd = enableSchedule && scheduledEnd ? scheduledEnd : undefined;

    onSubmit({
      id: task?.id || generateId(),
      title: title.trim(),
      description: description.trim(),
      priority: priority as Task["priority"],
      category,
      estimatedTime: parseInt(estimatedTime) || 30,
      deadline: deadline || undefined,
      completed: task?.completed || false,
      createdAt: task?.createdAt || new Date().toISOString(),
      subtasks: subtasks.filter((s) => s.title.trim()),
      scheduledDay: scheduleDay,
      scheduledStart: scheduleStart,
      scheduledEnd: scheduleEnd,
      repeat,
      repeatDays: repeat === "custom" ? repeatDays : undefined,
      reminder: enableSchedule ? reminder : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Title *</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="你想做什么？"
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30 focus:border-growth-400"
          autoFocus
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="添加详情..."
          rows={2}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30 focus:border-growth-400 resize-none"
        />
      </div>

      {/* Priority */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Priority</label>
        <div className="grid grid-cols-2 gap-2">
          {PRIORITIES.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPriority(p.value as typeof priority)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                priority === p.value ? p.color + " ring-2 ring-offset-1" : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category + Time + Deadline */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Est. Time</label>
          <input
            type="number"
            value={estimatedTime}
            onChange={(e) => setEstimatedTime(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
            min="5"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Deadline</label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
          />
        </div>
      </div>

      {/* Schedule Section */}
      <div className="border-t border-gray-100 pt-3">
        <label className="flex items-center gap-2 cursor-pointer mb-3">
          <input
            type="checkbox"
            checked={enableSchedule}
            onChange={(e) => setEnableSchedule(e.target.checked)}
            className="rounded border-gray-300 text-growth-500 focus:ring-growth-400"
          />
          <span className="text-sm font-medium text-gray-700">添加到周计列</span>
        </label>

        {enableSchedule && (
          <div className="space-y-3 pl-5 border-l-2 border-growth-100">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Day</label>
                <select
                  value={scheduledDay}
                  onChange={(e) => setScheduledDay(parseInt(e.target.value))}
                  className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
                >
                  {dates.map((d, i) => (
                    <option key={i} value={i}>
                      {DAYS[i]} {d.getMonth()+1}/{d.getDate()}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Start</label>
                <input
                  type="time"
                  value={scheduledStart}
                  onChange={(e) => setScheduledStart(e.target.value)}
                  className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">End</label>
                <input
                  type="time"
                  value={scheduledEnd}
                  onChange={(e) => setScheduledEnd(e.target.value)}
                  className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Repeat</label>
              <select
                value={repeat}
                onChange={(e) => setRepeat(e.target.value as RepeatType)}
                className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
              >
                <option value="none">No Repeat</option>
                <option value="daily">每日</option>
                <option value="weekly">每周（同一天）</option>
                <option value="weekdays">工作日</option>
                <option value="custom">自定义...</option>
              </select>
            </div>

            {repeat === "custom" && (
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">选拾日期</label>
                <div className="flex gap-1">
                  {DAYS.map((day, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setRepeatDays((prev) =>
                          prev.includes(i) ? prev.filter((d) => d !== i) : [...prev, i]
                        );
                      }}
                      className={`w-9 h-9 rounded-lg text-xs font-medium border transition-all ${
                        repeatDays.includes(i)
                          ? "bg-growth-500 text-white border-growth-500"
                          : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {day.charAt(0)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={reminder}
                onChange={(e) => setReminder(e.target.checked)}
                className="rounded border-gray-300 text-growth-500 focus:ring-growth-400"
              />
              <span className="text-sm text-gray-600">
                🔔 提前一天提示我 <strong>one day before</strong>
              </span>
            </label>
          </div>
        )}
      </div>

      {/* Subtasks */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-medium text-gray-500">Subtasks</label>
          <button
            type="button"
            onClick={handleAddSubtask}
            className="flex items-center gap-1 text-xs text-growth-500 hover:text-growth-600"
          >
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>
        <div className="space-y-2">
          {subtasks.map((subtask) => (
            <div key={subtask.id} className="flex items-center gap-2">
              <input
                value={subtask.title}
                onChange={(e) => handleSubtaskChange(subtask.id, e.target.value)}
                placeholder="子任务..."
                className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-growth-400/30"
              />
              <button
                type="button"
                onClick={() => handleRemoveSubtask(subtask.id)}
                className="p-1 text-gray-400 hover:text-red-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={!title.trim()}>
          {task ? "Update" : "Create"} Task
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
