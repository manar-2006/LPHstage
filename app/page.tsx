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
import { Task, TaskStatus, Priority, UserProfile } from "@/lib/types";
import { getAuthenticatedUser } from "@/lib/session";

export default function Home() {
  // ── Authenticated User Session ───────────────────────────────────────────
  // Role and permissions are automatically derived from the authenticated session
  const [currentUser] = useState<UserProfile>(() => getAuthenticatedUser());
  const activeRole = currentUser.role;

  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavItem>("TO-DO");
  const [activeStat, setActiveStat] = useState<StatKey | null>(null);

  // ── Filter State ──────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [userFilter, setUserFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [orgFilter, setOrgFilter] = useState<string>("all");
  const [segmentFilter, setSegmentFilter] = useState<string>("all");
  const [dueFilter, setDueFilter] = useState<string>("all");

  function resetFilters() {
    setSearchQuery("");
    setUserFilter("all");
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

  // ── Role-scoped base tasks ────────────────────────────────────────────────
  // Admin: View all tasks across the organization
  // Staff & Commercial: Automatically display only tasks assigned to themselves (assignedUser == currentUser)
  const roleScopedTasks = useMemo(() => {
    if (activeRole === "admin") return tasks;
    return tasks.filter((t) => t.assignee?.name === currentUser.name);
  }, [tasks, activeRole, currentUser.name]);

  // ── Filter dropdown options derived from role scope ──────────────────────
  const availableUsers = useMemo(() => {
    return Array.from(
      new Set(roleScopedTasks.map((t) => t.assignee?.name).filter(Boolean))
    ).sort() as string[];
  }, [roleScopedTasks]);

  const availableOrgs = useMemo(() => {
    return Array.from(new Set(roleScopedTasks.map((t) => t.org))).sort();
  }, [roleScopedTasks]);

  const availableSegments = useMemo(() => {
    return Array.from(
      new Set(roleScopedTasks.map((t) => t.segment.label))
    ).sort();
  }, [roleScopedTasks]);

  // ── Apply active user filters on top of role scope ───────────────────────
  const filteredTasks = useMemo(() => {
    let result = roleScopedTasks;

    // Admin-only: Assigned User filter
    if (activeRole === "admin" && userFilter !== "all") {
      result = result.filter((t) => t.assignee?.name === userFilter);
    }

    // Full-text search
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

    // Status
    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }

    // Priority
    if (priorityFilter !== "all") {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // Organisation
    if (orgFilter !== "all") {
      result = result.filter((t) => t.org === orgFilter);
    }

    // Segment
    if (segmentFilter !== "all") {
      result = result.filter((t) => t.segment.label === segmentFilter);
    }

    // Due
    if (dueFilter !== "all") {
      if (dueFilter === "urgent") {
        result = result.filter((t) => t.due.urgent);
      } else if (dueFilter === "normal") {
        result = result.filter((t) => !t.due.urgent);
      }
    }

    return result;
  }, [
    roleScopedTasks,
    activeRole,
    userFilter,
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
    // Permission check: only admin or assigned owner can delete
    if (activeRole !== "admin") return;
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
    const assigneeName = activeRole === "admin"
      ? (data.assigneeName || currentUser.name)
      : currentUser.name;

    const initials = assigneeName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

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
      assignee: { name: assigneeName, initials },
    };
    setTasks((prev) => [newTask, ...prev]);
    setIsCreateOpen(false);
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar activeNav={activeNav} onSelectNav={handleSelectNav} />

      <main className="flex-1 min-w-0 px-5 sm:px-8 py-6">
        {/* Header — displays authenticated user avatar & info without role switcher dropdown */}
        <TopHeader
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
          currentUser={currentUser}
        />

        {/* Dashboard KPIs — automatically aggregates global team stats for Admin, or personal stats for Staff/Commercial */}
        <StatsCards
          tasks={roleScopedTasks}
          currentRole={activeRole}
          activeStat={activeStat}
          onSelectStat={handleSelectStat}
        />

        {/* Create Task Button */}
        <button
          onClick={() => setIsCreateOpen(true)}
          className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold py-3.5 rounded-xl mb-6 transition-colors shadow-xs cursor-pointer"
        >
          <Plus size={17} />
          Créer une tâche
        </button>

        {/* FiltersBar — Admin sees Assigned User filter; Staff/Commercial see personal view badge */}
        <FiltersBar
          currentRole={activeRole}
          userFilter={userFilter}
          onUserFilter={(u) => { setUserFilter(u); setActiveStat(null); }}
          availableUsers={availableUsers}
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
          totalCount={roleScopedTasks.length}
          filteredCount={filteredTasks.length}
        />

        {/* Kanban Board */}
        <KanbanBoard
          tasks={filteredTasks}
          onOpenTask={(t) => setSelectedTaskId(t.id)}
          onMoveTaskStatus={moveTaskStatus}
          onResetFilters={resetFilters}
        />
      </main>

      {/* Task Detail Side Panel */}
      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          currentRole={activeRole}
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

      {/* Create Task Modal */}
      {isCreateOpen && (
        <CreateTaskModal
          currentRole={activeRole}
          onClose={() => setIsCreateOpen(false)}
          onCreate={createTask}
        />
      )}
    </div>
  );
}
