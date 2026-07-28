"use client";

import { ClipboardList, CalendarClock, AlertTriangle, CheckCircle2, TrendingUp } from "lucide-react";
import { Task, UserRole } from "@/lib/types";

const ICONS = {
  total: { Icon: ClipboardList, bg: "bg-info-100", fg: "text-info-600" },
  due: { Icon: CalendarClock, bg: "bg-brand-100", fg: "text-brand-600" },
  overdue: { Icon: AlertTriangle, bg: "bg-danger-100", fg: "text-danger-600" },
  completed: { Icon: CheckCircle2, bg: "bg-brand-100", fg: "text-brand-600" },
};

const BAR_SETS: Record<string, number[]> = {
  total: [40, 55, 45, 65, 50, 70, 60],
  due: [30, 45, 35, 50, 40, 55, 45],
  overdue: [60, 40, 70, 35, 55, 45, 65],
  completed: [50, 60, 55, 70, 65, 80, 90],
};

export type StatKey = "total" | "due" | "overdue" | "completed";

export default function StatsCards({
  tasks,
  currentRole = "admin",
  activeStat,
  onSelectStat,
}: {
  tasks: Task[];
  currentRole?: UserRole;
  activeStat?: StatKey | null;
  onSelectStat?: (key: StatKey) => void;
}) {
  const isAdmin = currentRole === "admin";
  const totalCount = tasks.length;
  const dueCount = tasks.filter((t) => t.due.urgent || t.due.label.toLowerCase().includes("today")).length;
  const overdueCount = tasks.filter((t) => t.due.urgent && t.status !== "done").length;
  const completedCount = tasks.filter((t) => t.status === "done").length;

  const scopeLabel = isAdmin ? "Global Équipe" : "Personnel";

  const stats: { key: StatKey; label: string; value: string; hint: string; hintTone: "up" | "down" | "neutral" }[] = [
    {
      key: "total",
      label: isAdmin ? "TOTAL TASKS (TEAM)" : "MES TÂCHES",
      value: totalCount.toString(),
      hint: `${totalCount} ${scopeLabel}`,
      hintTone: "up",
    },
    {
      key: "due",
      label: "DUE TODAY",
      value: dueCount.toString().padStart(2, "0"),
      hint: `${tasks.filter((t) => t.priority === "high" && t.status !== "done").length} Priorités`,
      hintTone: "neutral",
    },
    {
      key: "overdue",
      label: "OVERDUE",
      value: overdueCount.toString().padStart(2, "0"),
      hint: overdueCount > 0 ? "Urgent" : "À jour",
      hintTone: overdueCount > 0 ? "down" : "up",
    },
    {
      key: "completed",
      label: "COMPLETED",
      value: completedCount.toString(),
      hint: totalCount > 0 ? `${Math.round((completedCount / totalCount) * 100)}% Complété` : "0%",
      hintTone: "up",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((s) => {
        const { Icon, bg, fg } = ICONS[s.key];
        const bars = BAR_SETS[s.key];
        const barColor = s.key === "overdue" ? "bg-danger-200" : "bg-brand-100";
        const isActive = activeStat === s.key;

        return (
          <button
            key={s.key}
            type="button"
            onClick={() => onSelectStat && onSelectStat(s.key)}
            className={`w-full text-left bg-white rounded-xl border p-4 shadow-[0_1px_2px_rgba(15,30,36,0.04)] hover:shadow-md transition-all cursor-pointer ${
              isActive
                ? "border-brand-500 ring-2 ring-brand-500/20 bg-brand-50/20"
                : "border-black/5 hover:border-black/15"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon size={16} className={fg} />
              </div>
              <span
                className={`text-[11px] font-medium flex items-center gap-1 ${
                  s.hintTone === "down"
                    ? "text-danger-600"
                    : s.hintTone === "up"
                    ? "text-brand-600"
                    : "text-ink-700/60"
                }`}
              >
                {s.hintTone === "up" && <TrendingUp size={12} />}
                {s.hint}
              </span>
            </div>
            <p className="text-[11px] tracking-wide font-medium text-ink-700/50 mb-1">
              {s.label}
            </p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-semibold text-ink-950">
                {s.value}
              </span>
              <div className="flex items-end gap-0.5 h-6">
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-sm ${barColor}`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
