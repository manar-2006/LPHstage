"use client";

import { useState, useMemo } from "react";
import { Plus } from "lucide-react";
import Sidebar, { NavItem } from "@/components/Sidebar";
import TopHeader from "@/components/TopHeader";
import StatsCards, { StatKey } from "@/components/StatsCards";
import FiltersBar from "@/components/FiltersBar";
import KanbanBoard from "@/components/KanbanBoard";
import TaskDetailPanel from "@/components/TaskDetailPanel";
import CreateTaskModal from "@/components/CreateTaskModal";
import { initialTasks } from "@/lib/mock-data";
import { Task, TaskStatus, Priority } from "@/lib/types";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavItem>("TO-DO");
  const [activeStat, setActiveStat] = useState<StatKey | null>(null);

  // ── Filter State ──────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [orgFilter, setOrgFilter] = useState<string>("all");
  const [segmentFilter, setSegmentFilter] = useState<string>("all");
  const [dueFilter, setDueFilter] = useState<string>("all");

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setOrgFilter("all");
    setSegmentFilter("all");
    setDueFilter("all");
    setActiveStat(null);
  }

  function handleSelectNav(item: NavItem) {
    setActiveNav(item);
    if (item === "PRM") {
      setSegmentFilter("C1 PARTNER");
    } else if (item === "CRM") {
      setSegmentFilter("C2 PROSPECT");
    } else if (item === "TO-DO" || item === "Dashboard") {
      resetFilters();
    }
  }

  function handleSelectStat(key: StatKey) {
    if (activeStat === key) {
      setActiveStat(null);
      setStatusFilter("all");
      setDueFilter("all");
      return;
    }

    setActiveStat(key);
    if (key === "total") {
      setStatusFilter("all");
      setDueFilter("all");
    } else if (key === "due") {
      setDueFilter("urgent");
      setStatusFilter("all");
    } else if (key === "overdue") {
      setDueFilter("urgent");
      setStatusFilter("todo");
    } else if (key === "completed") {
      setStatusFilter("done");
      setDueFilter("all");
    }
  }

  // Extract unique orgs & segments for dropdowns
  const availableOrgs = useMemo(() => {
    return Array.from(new Set(tasks.map((t) => t.org))).sort();
  }, [tasks]);

  const availableSegments = useMemo(() => {
    return Array.from(new Set(tasks.map((t) => t.segment.label))).sort();
  }, [tasks]);

  // ── Filter tasks ─────────────────────────────────────────────────────────
  const filteredTasks = useMemo(() => {
    let result = tasks;

    // Search query: title, org, description, code, tags, segment label, assignee name
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.code.toLowerCase().includes(q) ||
          t.org.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.segment.label.toLowerCase().includes(q) ||
          t.source.label.toLowerCase().includes(q) ||
          (t.tags && t.tags.some((tag) => tag.toLowerCase().includes(q))) ||
          (t.assignee && t.assignee.name.toLowerCase().includes(q))
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== "all") {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // Organization filter
    if (orgFilter !== "all") {
      result = result.filter((t) => t.org === orgFilter);
    }

    // Segment filter
    if (segmentFilter !== "all") {
      result = result.filter((t) => t.segment.label === segmentFilter);
    }

    // Due filter
    if (dueFilter !== "all") {
      if (dueFilter === "urgent") {
        result = result.filter((t) => t.due.urgent);
      } else if (dueFilter === "normal") {
        result = result.filter((t) => !t.due.urgent);
      }
    }

    return result;
  }, [
    tasks,
    searchQuery,
    statusFilter,
    priorityFilter,
    orgFilter,
    segmentFilter,
    dueFilter,
  ]);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  // ── Task Mutations ────────────────────────────────────────────────────────
  function toggleChecklistItem(taskId: string, itemId: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              checklist: t.checklist?.map((c) =>
                c.id === itemId ? { ...c, done: !c.done } : c
              ),
            }
          : t
      )
    );
  }

  function addChecklistItem(taskId: string, label: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              checklist: [
                ...(t.checklist || []),
                { id: `c_${Date.now()}`, label, done: false },
              ],
            }
          : t
      )
    );
  }

  function toggleRecurring(taskId: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId && t.recurring
          ? { ...t, recurring: { ...t.recurring, enabled: !t.recurring.enabled } }
          : t
      )
    );
  }

  function markCompleted(taskId: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: "done" } : t))
    );
  }

  function moveTaskStatus(taskId: string, newStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
  }

  function deleteTask(taskId: string) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setSelectedTaskId(null);
  }

  function deleteChecklistItem(taskId: string, itemId: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, checklist: (t.checklist ?? []).filter((c) => c.id !== itemId) }
          : t
      )
    );
  }

  function updateTask(
    taskId: string,
    updates: Partial<Pick<Task, "title" | "description" | "priority">>
  ) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
    );
  }

  function createTask(data: import("@/components/CreateTaskModal").CreateTaskData) {
    const initials = data.assigneeName
      ? data.assigneeName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)
      : undefined;

    const newTask: Task = {
      id: `t${Date.now()}`,
      code: `${data.segmentTone === "partner" ? "PRM" : "CRM"}_TASK_${Math.floor(Math.random() * 900 + 100)}`,
      title: data.title,
      description: data.description || "Aucune description fournie.",
      priority: data.priority,
      status: data.status,
      org: data.org,
      segment: { label: data.segmentLabel, tone: data.segmentTone },
      source: { type: data.sourceType, label: data.sourceLabel },
      due: { label: data.dueDate, urgent: data.priority === "high" },
      recurring: data.recurring ? { enabled: true, cadence: "Répéter mensuellement" } : undefined,
      assignee: data.assigneeName ? { name: data.assigneeName, initials: initials || "MN" } : undefined,
    };
    setTasks((prev) => [newTask, ...prev]);
    setIsCreateOpen(false);
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar activeNav={activeNav} onSelectNav={handleSelectNav} />

      <main className="flex-1 min-w-0 px-5 sm:px-8 py-6">
        <TopHeader searchQuery={searchQuery} onSearch={setSearchQuery} />
        
        <StatsCards
          tasks={tasks}
          activeStat={activeStat}
          onSelectStat={handleSelectStat}
        />

        <button
          onClick={() => setIsCreateOpen(true)}
          className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold py-3.5 rounded-xl mb-6 transition-colors shadow-xs cursor-pointer"
        >
          <Plus size={17} />
          Créer une tâche
        </button>

        <FiltersBar
          statusFilter={statusFilter}
          onStatusFilter={(st) => { setStatusFilter(st); setActiveStat(null); }}
          priorityFilter={priorityFilter}
          onPriorityFilter={setPriorityFilter}
          orgFilter={orgFilter}
          onOrgFilter={setOrgFilter}
          segmentFilter={segmentFilter}
          onSegmentFilter={setSegmentFilter}
          dueFilter={dueFilter}
          onDueFilter={(d) => { setDueFilter(d); setActiveStat(null); }}
          availableOrgs={availableOrgs}
          availableSegments={availableSegments}
          totalCount={tasks.length}
          filteredCount={filteredTasks.length}
        />

        <KanbanBoard
          tasks={filteredTasks}
          onOpenTask={(t) => setSelectedTaskId(t.id)}
          onMoveTaskStatus={moveTaskStatus}
          onResetFilters={resetFilters}
        />
      </main>

      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onToggleChecklistItem={toggleChecklistItem}
          onAddChecklistItem={addChecklistItem}
          onDeleteChecklistItem={deleteChecklistItem}
          onToggleRecurring={toggleRecurring}
          onMarkCompleted={markCompleted}
          onMoveTaskStatus={moveTaskStatus}
          onUpdateTask={updateTask}
          onDelete={deleteTask}
        />
      )}

      {isCreateOpen && (
        <CreateTaskModal
          onClose={() => setIsCreateOpen(false)}
          onCreate={createTask}
        />
      )}
    </div>
  );
}
