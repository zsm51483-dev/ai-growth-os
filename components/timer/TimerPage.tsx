"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useApp } from "@/contexts/AppContext";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { generateId, getToday, getCategoryColor, getCategoryIcon, getCategoryLabel, getSubCategories, formatDuration } from "@/lib/utils";
import { Play, Pause, Square, Clock, ListChecks } from "lucide-react";
import type { FocusSession } from "@/types";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { value: "study", label: "Study", emoji: "📚", color: "#6366F1" },
  { value: "read", label: "Read", emoji: "📖", color: "#F59E0B" },
  { value: "health", label: "Health", emoji: "🏃", color: "#EF4444" },
  { value: "work", label: "Work", emoji: "💼", color: "#8B5CF6" },
  { value: "fun", label: "Fun", emoji: "🎮", color: "#EC4899" },
  { value: "other", label: "Other", emoji: "📦", color: "#6B7280" },
];

export function TimerPage() {
  const { sessions, addSession, activeSession, setActiveSession } = useApp();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubCategory, setSelectedSubCategory] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const today = getToday();
  const todaySessions = sessions.filter((s) => s.date === today);

  // Resume active session on mount
  useEffect(() => {
    if (activeSession) {
      const savedStart = new Date(activeSession.startTime);
      const elapsedMs = Date.now() - savedStart.getTime();
      const elapsedSec = Math.floor(elapsedMs / 1000);
      setElapsed(elapsedSec);
      setSelectedCategory(activeSession.category);
      setSelectedSubCategory(activeSession.subCategory || "");
      setIsRunning(true);
      setStartTime(savedStart);
    }
  }, [activeSession]);

  // Timer interval
  useEffect(() => {
    if (isRunning && startTime) {
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const diff = Math.floor((now - startTime.getTime()) / 1000);
        setElapsed(diff);
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, startTime]);

  const handleStart = useCallback(() => {
    if (!selectedCategory) return;
    const now = new Date();
    setStartTime(now);
    setIsRunning(true);
    setElapsed(0);

    const session: FocusSession = {
      id: generateId(),
      category: selectedCategory,
      subCategory: selectedSubCategory || undefined,
      startTime: now.toISOString(),
      date: today,
    };
    setActiveSession(session);
  }, [selectedCategory, selectedSubCategory, today, setActiveSession]);

  const handlePause = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const handleResume = useCallback(() => {
    // Resume: keep elapsed as is, just continue counting from now
    setIsRunning(true);
  }, []);

  const handleStop = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (activeSession && startTime) {
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 60000); // minutes
      const completedSession: FocusSession = {
        ...activeSession,
        endTime: endTime.toISOString(),
        duration: Math.max(duration, 1),
      };
      addSession(completedSession);
    }

    setElapsed(0);
    setStartTime(null);
    setActiveSession(null);
  }, [activeSession, startTime, addSession, setActiveSession]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const todayTotalMinutes = todaySessions.reduce((a, s) => a + (s.duration || 0), 0);

  return (
    <div className="space-y-5 animate-fade-in max-w-lg mx-auto">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">专注计时</h1>
        <p className="text-sm text-gray-400 mt-0.5">保持专注，记录你的时间</p>
      </div>

      {/* Category Selection */}
      <Card>
        <CardContent className="p-5">
          <div className="text-xs font-medium text-gray-500 mb-3">选拾分类</div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => {
                  setSelectedCategory(cat.value);
                  setSelectedSubCategory("");
                }}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all",
                  selectedCategory === cat.value
                    ? "border-growth-400 bg-growth-50 shadow-sm"
                    : "border-gray-100 bg-white hover:border-gray-200"
                )}
              >
                <span className="text-xl mb-0.5">{cat.emoji}</span>
                <span className={cn(
                  "text-[10px] font-medium",
                  selectedCategory === cat.value ? "text-growth-600" : "text-gray-500"
                )}>
                  {cat.label}
                </span>
              </button>
            ))}
          </div>

          {/* Subcategory */}
          {selectedCategory && (
            <div className="mt-3">
              <label className="text-xs font-medium text-gray-500">二级分类（可选）</label>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {getSubCategories(selectedCategory).map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubCategory(sub)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium border transition-all",
                      selectedSubCategory === sub
                        ? "bg-gray-800 text-white border-gray-800"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Timer Display */}
      <Card className="text-center">
        <CardContent className="p-8">
          {/* Timer ring */}
          <div className="relative w-48 h-48 mx-auto mb-6">
            {/* Background ring */}
            <div className="absolute inset-0 rounded-full border-8 border-gray-100" />
            {/* Progress ring */}
            <div
              className="absolute inset-0 rounded-full border-8 border-transparent"
              style={{
                borderTopColor: selectedCategory ? getCategoryColor(selectedCategory) : "#34D399",
                borderRightColor: isRunning ? (selectedCategory ? getCategoryColor(selectedCategory) : "#34D399") : "transparent",
                transform: `rotate(${isRunning ? (elapsed % 3600) / 3600 * 360 : 0}deg)`,
                transition: "transform 1s linear",
              }}
            />
            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-4xl font-bold font-mono tracking-wider text-gray-800">
                {formatTime(elapsed)}
              </div>
              {selectedCategory && (
                <div className="flex items-center gap-1 mt-2">
                  <span>{getCategoryIcon(selectedCategory)}</span>
                  <span className="text-xs text-gray-500">
                    {getCategoryLabel(selectedCategory)}
                    {selectedSubCategory && ` > ${selectedSubCategory}`}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            {!isRunning ? (
              elapsed === 0 ? (
                <Button
                  size="lg"
                  onClick={handleStart}
                  disabled={!selectedCategory}
                  className="w-32"
                >
                  <Play className="w-4 h-4 fill-white" /> Start
                </Button>
              ) : (
                <>
                  <Button variant="secondary" onClick={handleStop}>
                    <Square className="w-4 h-4" /> End
                  </Button>
                  <Button size="lg" onClick={handleResume} className="w-32">
                    <Play className="w-4 h-4 fill-white" /> Resume
                  </Button>
                </>
              )
            ) : (
              <>
                <Button variant="secondary" onClick={handlePause}>
                  <Pause className="w-4 h-4" /> Pause
                </Button>
                <Button variant="secondary" onClick={handleStop}>
                  <Square className="w-4 h-4" /> End
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 今日记录 */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">今日记录</span>
            </div>
            <Badge variant="info">
              <Clock className="w-3 h-3 mr-1" />
              {formatDuration(todayTotalMinutes)}
            </Badge>
          </div>
          {todaySessions.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-400 italic">
              今天还没有记录
            </div>
          ) : (
            <div className="space-y-2">
              {todaySessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-2">
                    <span>{getCategoryIcon(session.category)}</span>
                    <div>
                      <div className="text-sm text-gray-700">
                        {getCategoryLabel(session.category)}
                        {session.subCategory && <span className="text-gray-400"> &gt; {session.subCategory}</span>}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {session.startTime ? new Date(session.startTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : ""}
                        {session.endTime ? ` - ${new Date(session.endTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}` : ""}
                      </div>
                    </div>
                  </div>
                  <Badge variant="default">{formatDuration(session.duration || 0)}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
