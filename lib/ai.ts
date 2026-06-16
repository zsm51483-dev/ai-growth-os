export interface AIReport {
  summary: string;
  insight: string;
  suggestions: string[];
}

function generateMockSummary(data: {
  studyTime: number;
  readTime: number;
  exerciseTime: number;
  tasksCompleted: number;
  tasksTotal: number;
  streakDays: number;
}): AIReport {
  const completionRate = data.tasksTotal > 0
    ? Math.round((data.tasksCompleted / data.tasksTotal) * 100)
    : 0;

  let summary = `今天你专注了 ${data.studyTime > 0 ? `${Math.round(data.studyTime)} 分钟的学习` : ""}`;
  if (data.readTime > 0) summary += `, ${Math.round(data.readTime)} 分钟的阅读`;
  if (data.exerciseTime > 0) summary += `, and ${Math.round(data.exerciseTime)} 分钟的运动`;
  summary += `. 任务完成率为 ${completionRate}%`;

  if (data.streakDays >= 3) {
    summary += `. You are on a ${data.streakDays}天连续打卡`;
  }
  summary += ".";

  // Insights
  let insight = "行为分析： ";
  if (data.studyTime > 60 && data.exerciseTime < 20) {
    insight += "You spent significant time on study but relatively little on exercise. Consider balancing study sessions with short physical activities to maintain energy levels.";
  } else if (data.readTime > 30) {
    insight += "Good reading habit detected. Reading regularly helps build long-term knowledge. Consider connecting reading insights to your tasks for better application.";
  } else if (data.exerciseTime > 30) {
    insight += "Great job on maintaining exercise! Physical activity boosts cognitive performance. Don\'t forget to allocate equal energy to academic pursuits.";
  } else if (completionRate > 80) {
    insight += "High task completion rate reflects strong discipline. Examine which tasks were most impactful and prioritize similar work tomorrow.";
  } else {
    insight += "Try breaking larger tasks into smaller subtasks to improve completion rate. Even 5-minute focused sessions contribute to progress.";
  }

  // Suggestions
  const suggestions: string[] = [];

  if (data.exerciseTime < 20) {
    suggestions.push("Schedule at least 20 minutes of physical activity. Morning exercise can boost productivity for the rest of the day.");
  }

  if (completionRate < 60) {
    suggestions.push("Review your task list and identify blockers. Try reducing the number of tasks and focus on the top 3 priorities.");
  } else if (data.studyTime < 30) {
    suggestions.push("Try a 25-minute focused study session using the Pomodoro technique to build momentum.");
  }

  suggestions.push("Review your Eisenhower matrix and ensure you\'re allocating time to important-not-urgent tasks that drive long-term growth.");
  suggestions.push("在每日结束前前划明天的\'s top 3 priorities. 这能减少早本的决笔疲劳。");

  return { summary, insight, suggestions };
}

function calculateGrowthScore(data: {
  tasksCompleted: number;
  tasksTotal: number;
  importantTaskRatio: number;
  studyReadRatio: number;
  exerciseRatio: number;
}): number {
  const taskScore = data.tasksTotal > 0
    ? (data.tasksCompleted / data.tasksTotal) * 40
    : 0;
  const importantScore = data.importantTaskRatio * 30;
  const studyReadScore = data.studyReadRatio * 20;
  const exerciseScore = data.exerciseRatio * 10;

  return Math.round(Math.min(taskScore + importantScore + studyReadScore + exerciseScore, 100));
}

export function generateDailyReport(todayData: {
  sessions: Array<{ category: string; duration: number }>;
  tasks: Array<{ completed: boolean; priority: string }>;
  streakDays: number;
  previousScore: number;
}) {
  const studyTime = todayData.sessions
    .filter((s) => s.category === "study" || s.category === "read")
    .reduce((acc, s) => acc + s.duration, 0);
  const readTime = todayData.sessions
    .filter((s) => s.category === "read")
    .reduce((acc, s) => acc + s.duration, 0);
  const exerciseTime = todayData.sessions
    .filter((s) => s.category === "health")
    .reduce((acc, s) => acc + s.duration, 0);

  const tasksTotal = todayData.tasks.length;
  const tasksCompleted = todayData.tasks.filter((t) => t.completed).length;
  const importantTasks = todayData.tasks.filter(
    (t) => t.priority === "urgent-important" || t.priority === "not-urgent-important"
  );
  const importantCompleted = importantTasks.filter((t) => t.completed).length;
  const importantRatio = importantTasks.length > 0
    ? importantCompleted / importantTasks.length
    : 0.5;

  const totalMinutes = studyTime + readTime + exerciseTime;
  const studyReadRatio = Math.min((studyTime + readTime) / (totalMinutes || 1), 1);
  const exerciseRatio = Math.min(exerciseTime / (totalMinutes || 1), 1);

  const growthScore = calculateGrowthScore({
    tasksCompleted,
    tasksTotal,
    importantTaskRatio: importantRatio,
    studyReadRatio,
    exerciseRatio,
  });

  const aiReport = generateMockSummary({
    studyTime,
    readTime,
    exerciseTime,
    tasksCompleted,
    tasksTotal,
    streakDays: todayData.streakDays,
  });

  return {
    score: growthScore,
    breakdown: {
      taskCompletion: Math.round((tasksCompleted / (tasksTotal || 1)) * 100),
      importantTasks: Math.round(importantRatio * 100),
      studyReadRatio: Math.round(studyReadRatio * 100),
      exerciseRatio: Math.round(exerciseRatio * 100),
    },
    ai: aiReport,
  };
}

export function generateWeeklyReport(weekData: {
  dailyScores: number[];
  totalStudyTime: number;
  totalExerciseTime: number;
  totalReadingTime: number;
  tasksCompleted: number;
  tasksTotal: number;
  streakDays: number;
}) {
  const avgScore = weekData.dailyScores.length > 0
    ? Math.round(weekData.dailyScores.reduce((a, b) => a + b, 0) / weekData.dailyScores.length)
    : 0;

  const trend = weekData.dailyScores.length >= 2
    ? weekData.dailyScores[weekData.dailyScores.length - 1] - weekData.dailyScores[0]
    : 0;

  const completionRate = Math.round((weekData.tasksCompleted / (weekData.tasksTotal || 1)) * 100);

  const summary = `This week\'s data shows ${trend > 0 ? "升升" : trend < 0 ? "下降" : "稳定"} 的成长指数趋势。 ` +
    `平均成长指数为 ${avgScore}, 学习总时长为 ${Math.round(weekData.totalStudyTime)} minutes, ` +
    `${Math.round(weekData.totalExerciseTime)} 分钟的运动， ${Math.round(weekData.totalReadingTime)} 分钟的阅读。`;

  let progress = "本周最大进步： ";
  if (trend > 5) {
    progress += `Your growth score increased by ${trend} 分，显示了生力力升升。 专注的持续性正正在产出报。`;
  } else if (weekData.totalStudyTime > 300) {
    progress += `学习投入 (${Math.round(weekData.totalStudyTime/60)}h) is excellent. Keep this momentum going.`;
  } else {
    progress += `${completionRate}% 的任务完成率，试试保持稳定性正。`;
  }

  let risk = "本周最大风险： ";
  if (weekData.totalExerciseTime < 60) {
    risk += "运动时间低于推荐汉汉平汉平。 Lack of physical activity may affect long-term energy and focus.";
  } else if (weekData.totalStudyTime < 200) {
    risk += "学习时间相少。 考虑增加专注学习时间。";
  } else {
    risk += "Continuously monitor task quality, not just quantity. 深度工作很重要。";
  }

  let suggestion = "下周建议： ";
  if (weekData.totalExerciseTime < weekData.totalStudyTime * 0.1) {
    suggestion += "Schedule at least 3 exercise sessions. Even 20-minute walks help maintain energy levels.";
  } else if (completionRate < 70) {
    suggestion += "设定更实的每日目标。 Try completing 3 important tasks before adding new ones.";
  } else {
    suggestion += "Maintain your current rhythm while gradually increasing study depth. Challenge yourself with harder tasks.";
  }

  return {
    avgScore,
    trend,
    completionRate,
    summary,
    progress,
    risk,
    suggestion,
  };
}

// Placeholder for future DeepSeek API integration
export async function generateAIReportWithDeepSeek(data: unknown): Promise<AIReport> {
  // TODO: Implement DeepSeek API call
  // const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
  //   method: "POST",
  //   headers: {
  //     "Content-Type": "application/json",
  //     "Authorization": `Bearer ${process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY}`,
  //   },
  //   body: JSON.stringify({
  //     model: "deepseek-chat",
  //     messages: [
  //       { role: "system", content: "Analyze user growth data..." },
  //       { role: "user", content: JSON.stringify(data) },
  //     ],
  //   }),
  // });
  // const result = await response.json();
  // return result;
  return generateMockSummary(data as any);
}

