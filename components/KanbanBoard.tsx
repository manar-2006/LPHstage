"use client";

import { useState } from "react";
import { MoreHorizontal, Inbox, SearchX } from "lucide-react";
import { Task, TaskStatus, STATUS_META } from "@/lib/types";
import TaskCard from "./TaskCard";

const COLUMNS: TaskStatus[] = ["todo", "inprogress", "done", "cancelled"];

export default function KanbanBoard({
  tasks,
  onOpenTask,
  onMoveTaskStatus,
  onResetFilters,
}: {
  tasks: Task[];
  onOpenTask: (t: Task) => void;
  onMoveTaskStatus?: (taskId: string, newStatus: TaskStatus) => void;
  onResetFilters?: () => void;
}) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  function handleDragStart(e: React.DragEvent, taskId: string) {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e: React.DragEvent, status: TaskStatus) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  }

  function handleDragLeave(e: React.DragEvent, status: TaskStatus) {
    if (dragOverColumn === status) {
      setDragOverColumn(null);
    }
  }

  function handleDrop(e: React.DragEvent, status: TaskStatus) {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData("text/plain") || draggedTaskId;
    if (taskId && onMoveTaskStatus) {
      onMoveTaskStatus(taskId, status);
    }
    setDraggedTaskId(null);
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-black/5 p-12 text-center flex flex-col items-center justify-center my-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mb-3">
          <SearchX size={24} />
        </div>
        <h3 className="text-base font-bold text-ink-950 mb-1">
          Aucune tâche ne correspond à vos critères
        </h3>
        <p className="text-xs text-ink-700/50 max-w-sm mb-4">
          Essayez de modifier vos filtres ou d&apos;effacer votre recherche pour réafficher l&apos;ensemble des tâches.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Réinitialiser tous les filtres
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {COLUMNS.map((status) => {
        const meta = STATUS_META[status];
        const columnTasks = tasks.filter((t) => t.status === status);
        const isHovered = dragOverColumn === status;

        return (
          <div
            key={status}
            className="min-w-0"
            onDragOver={(e) => handleDragOver(e, status)}
            onDragLeave={(e) => handleDragLeave(e, status)}
            onDrop={(e) => handleDrop(e, status)}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-wide text-ink-700/70">
                  {meta.label}
                </span>
                <span className="text-[11px] font-semibold text-white bg-ink-700/70 rounded-full w-5 h-5 flex items-center justify-center shadow-xs">
                  {columnTasks.length.toString().padStart(2, "0")}
                </span>
              </div>
              <button
                type="button"
                className="text-ink-700/40 hover:text-ink-700 transition-colors p-1 rounded-md"
              >
                <MoreHorizontal size={16} />
              </button>
            </div>

            <div
              className={`rounded-xl p-2.5 flex flex-col gap-2.5 min-h-[260px] transition-all border ${
                isHovered
                  ? "border-brand-500 bg-brand-50/40 ring-2 ring-brand-500/20"
                  : status === "inprogress"
                  ? "bg-warn-100/30 border-transparent"
                  : "bg-black/[0.02] border-transparent"
              }`}
            >
              {columnTasks.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-12 text-ink-700/30 border-2 border-dashed border-black/5 rounded-lg">
                  <Inbox size={22} />
                  <p className="text-xs font-medium">Déposez une tâche ici</p>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    className="cursor-grab active:cursor-grabbing transition-transform active:scale-[0.98]"
                  >
                    <TaskCard task={task} onOpen={onOpenTask} />
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
