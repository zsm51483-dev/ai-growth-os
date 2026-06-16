"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Play, Plus, FileText } from "lucide-react";

interface Props {
  onNewTask: () => void;
}

export function QuickActions({ onNewTask }: Props) {
  return (
    <div className="flex items-center gap-3">
      <Link href="/timer">
        <Button size="lg" className="gap-2 shadow-md hover:shadow-lg">
          <Play className="w-4 h-4 fill-white" />
          开始专注
        </Button>
      </Link>
      <Button variant="outline" size="md" onClick={onNewTask}>
        <Plus className="w-4 h-4" />
        新建任务
      </Button>
      <Link href="/report">
        <Button variant="ghost" size="md">
          <FileText className="w-4 h-4" />
          Report
        </Button>
      </Link>
    </div>
  );
}
