"use client";

import { Mail, Phone, MapPin, Settings2, MessageSquare, Bell, Calendar, Repeat2, CheckCircle2, CheckSquare } from "lucide-react";
import { Task } from "@/lib/types";

const SOURCE_ICON = {
  email: Mail,
  call: Phone,
  field: MapPin,
  system: Settings2,
};

const PRIORITY_STYLE = {
  high: { text: "HIGH", bg: "bg-danger-100", fg: "text-danger-600", border: "border-l-danger-500" },
  medium: { text: "MEDIUM", bg: "bg-warn-100", fg: "text-warn-500", border: "border-l-warn-500" },
  low: { text: "LOW", bg: "bg-brand-100", fg: "text-brand-600", border: "border-l-brand-500" },
};

const SEGMENT_STYLE = {
  partner: "bg-brand-100 text-brand-700",
  prospect: "bg-info-100 text-info-600",
  neutral: "bg-black/5 text-ink-700",
};

export default function TaskCard({
  task,
  onOpen,
}: {
  task: Task;
  onOpen: (t: Task) => void;
}) {
  const SourceIcon = SOURCE_ICON[task.source.type];
  const p = PRIORITY_STYLE[task.priority];
  const isDone = task.status === "done";
  const isCancelled = task.status === "cancelled";
  const struck = isDone || isCancelled;

  const checklistDoneCount = task.checklist?.filter((c) => c.done).length || 0;
  const checklistTotalCount = task.checklist?.length || 0;

  return (
    <button
      onClick={() => onOpen(task)}
      className={`w-full text-left bg-white rounded-lg border border-black/5 border-l-4 ${p.border} p-3.5 shadow-[0_1px_2px_rgba(15,30,36,0.04)] hover:shadow-md hover:border-black/10 transition-shadow`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink-700/70">
          {isDone ? (
            <CheckCircle2 size={13} className="text-brand-600" />
          ) : (
            <SourceIcon size={13} />
          )}
          {isDone ? "Completed" : task.source.label}
        </span>
        {!struck && (
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${p.bg} ${p.fg}`}
          >
            {p.text}
          </span>
        )}
      </div>

      <h4
        className={`text-sm font-semibold text-ink-950 mb-0.5 flex items-start gap-1.5 ${
          struck ? "line-through text-ink-700/50" : ""
        }`}
      >
        {task.recurring?.enabled && (
          <Repeat2 size={13} className="mt-0.5 text-brand-600 shrink-0" />
        )}
        {task.title}
      </h4>
      <p className={`text-xs mb-2.5 ${struck ? "text-ink-700/40" : "text-ink-700/60"}`}>
        {task.org}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-3">
        <span
          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
            SEGMENT_STYLE[task.segment.tone]
          }`}
        >
          {task.segment.label}
        </span>
        {task.tags
          ?.filter((t) => t !== task.segment.label)
          .map((t) => (
            <span
              key={t}
              className="text-[10px] font-medium px-2 py-0.5 rounded bg-black/5 text-ink-700"
            >
              {t}
            </span>
          ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-black/5">
        <div className="flex items-center gap-2 text-[11px] text-ink-700/60 flex-wrap">
          {task.reminder ? (
            <span className="flex items-center gap-1">
              <Bell size={12} />
              {task.reminder}
            </span>
          ) : (
            <span
              className={`flex items-center gap-1 ${
                task.due.urgent ? "text-danger-600 font-medium" : ""
              }`}
            >
              <Calendar size={12} />
              {task.due.label}
            </span>
          )}

          {checklistTotalCount > 0 && (
            <span className="flex items-center gap-1 font-semibold text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded text-[10px]">
              <CheckSquare size={11} />
              {checklistDoneCount}/{checklistTotalCount}
            </span>
          )}

          {task.comments ? (
            <span className="flex items-center gap-1">
              <MessageSquare size={12} />
              {task.comments}
            </span>
          ) : null}
        </div>

        {task.assignee && (
          <div
            className="w-6 h-6 rounded-full bg-ink-800 text-white text-[10px] font-semibold flex items-center justify-center shrink-0"
            title={task.assignee.name}
          >
            {task.assignee.initials}
          </div>
        )}
      </div>
    </button>
  );
}
