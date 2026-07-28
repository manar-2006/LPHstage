"use client";

import { useState, useRef, useEffect } from "react";
import {
  X, Mail, Phone, MapPin, Settings2, Building2, Calendar,
  Trash2, Repeat2, Plus, Check, Edit3, Save, ChevronDown,
} from "lucide-react";
import { Task, SourceType, TaskStatus, Priority, STATUS_META, UserRole } from "@/lib/types";

const SOURCE_ICON: Record<SourceType, typeof Mail> = {
  email: Mail,
  call: Phone,
  field: MapPin,
  system: Settings2,
};

const PRIORITY_STYLE: Record<Priority, { bg: string; text: string; label: string }> = {
  high: { bg: "bg-danger-500 text-white", text: "HAUTE", label: "Haute" },
  medium: { bg: "bg-warn-500 text-white", text: "MOYENNE", label: "Moyenne" },
  low: { bg: "bg-brand-600 text-white", text: "BASSE", label: "Basse" },
};

const PRIORITY_OPTIONS: Priority[] = ["high", "medium", "low"];

export default function TaskDetailPanel({
  task,
  currentRole = "admin",
  onClose,
  onToggleChecklistItem,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onToggleRecurring,
  onMarkCompleted,
  onMoveTaskStatus,
  onUpdateTask,
  onDelete,
}: {
  task: Task;
  currentRole?: UserRole;
  onClose: () => void;
  onToggleChecklistItem: (taskId: string, itemId: string) => void;
  onAddChecklistItem?: (taskId: string, label: string) => void;
  onDeleteChecklistItem?: (taskId: string, itemId: string) => void;
  onToggleRecurring: (taskId: string) => void;
  onMarkCompleted: (taskId: string) => void;
  onMoveTaskStatus?: (taskId: string, status: TaskStatus) => void;
  onUpdateTask?: (taskId: string, updates: Partial<Pick<Task, "title" | "description" | "priority">>) => void;
  onDelete: (taskId: string) => void;
}) {
  const isAdmin = currentRole === "admin";
  const SourceIcon = SOURCE_ICON[task.source.type];
  const isDone = task.status === "done";

  // ── checklist ────────────────────────────────────────────────────────────
  const [newChecklistText, setNewChecklistText] = useState("");
  const [isAddingItem, setIsAddingItem] = useState(false);

  // ── inline editing ────────────────────────────────────────────────────────
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(task.title);
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState(task.description);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const descTextareaRef = useRef<HTMLTextAreaElement>(null);

  // ── priority picker ───────────────────────────────────────────────────────
  const [priorityOpen, setPriorityOpen] = useState(false);
  const priorityRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTitleDraft(task.title);
    setDescDraft(task.description);
  }, [task.id, task.title, task.description]);

  useEffect(() => {
    if (editingTitle) titleInputRef.current?.focus();
  }, [editingTitle]);

  useEffect(() => {
    if (editingDesc) descTextareaRef.current?.focus();
  }, [editingDesc]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (priorityRef.current && !priorityRef.current.contains(e.target as Node)) {
        setPriorityOpen(false);
      }
    }
    if (priorityOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [priorityOpen]);

  function handleAddChecklistSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newChecklistText.trim() && onAddChecklistItem) {
      onAddChecklistItem(task.id, newChecklistText.trim());
      setNewChecklistText("");
      setIsAddingItem(false);
    }
  }

  function saveTitle() {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== task.title && onUpdateTask) {
      onUpdateTask(task.id, { title: trimmed });
    }
    setEditingTitle(false);
  }

  function saveDesc() {
    const trimmed = descDraft.trim();
    if (trimmed !== task.description && onUpdateTask) {
      onUpdateTask(task.id, { description: trimmed || task.description });
    }
    setEditingDesc(false);
  }

  function setPriority(p: Priority) {
    if (p !== task.priority && onUpdateTask) {
      onUpdateTask(task.id, { priority: p });
    }
    setPriorityOpen(false);
  }

  const checklist = task.checklist ?? [];
  const checklistDone = checklist.filter((c) => c.done).length;
  const checklistProgress = checklist.length > 0 ? (checklistDone / checklist.length) * 100 : 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40 xl:hidden backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="fixed xl:sticky top-0 right-0 xl:top-0 z-50 h-screen w-full sm:w-[420px] bg-white shadow-2xl border-l border-black/5 overflow-y-auto">
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 pt-6 pb-5 border-b border-black/5 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold text-ink-950">Détails de la tâche</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-ink-700/50 hover:text-ink-950 p-1 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-5">
          {/* ── Priority badge + code ── */}
          <div className="flex items-center gap-2 mb-3">
            {/* Clickable priority pill → opens picker */}
            <div ref={priorityRef} className="relative">
              <button
                type="button"
                onClick={() => setPriorityOpen((o) => !o)}
                title="Changer la priorité"
                className={`flex items-center gap-1.5 text-[10px] font-bold tracking-wide px-2.5 py-1 rounded-full ${PRIORITY_STYLE[task.priority].bg} hover:opacity-80 transition-opacity cursor-pointer`}
              >
                {PRIORITY_STYLE[task.priority].text} PRIORITY
                <ChevronDown size={11} className={`transition-transform ${priorityOpen ? "rotate-180" : ""}`} />
              </button>
              {priorityOpen && (
                <div className="absolute left-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-black/10 shadow-xl py-1.5 min-w-[140px]">
                  {PRIORITY_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`w-full text-left px-3.5 py-2 text-sm flex items-center gap-2.5 hover:bg-brand-50 transition-colors ${
                        p === task.priority ? "text-brand-700 font-semibold" : "text-ink-800"
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${
                        p === "high" ? "bg-danger-500" : p === "medium" ? "bg-warn-500" : "bg-brand-600"
                      }`} />
                      {PRIORITY_STYLE[p].label}
                      {p === task.priority && <Check size={12} className="ml-auto text-brand-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="text-xs text-ink-700/40">•</span>
            <span className="text-xs text-ink-700/50 font-mono font-semibold">{task.code}</span>
          </div>

          {/* ── Editable title ── */}
          <div className="group flex items-start gap-1.5 mb-2">
            {editingTitle ? (
              <div className="flex-1 flex gap-2">
                <input
                  ref={titleInputRef}
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveTitle();
                    if (e.key === "Escape") { setTitleDraft(task.title); setEditingTitle(false); }
                  }}
                  className="flex-1 text-2xl font-bold text-ink-950 bg-black/[0.03] rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
                <button type="button" onClick={saveTitle} className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                  <Save size={16} />
                </button>
                <button type="button" onClick={() => { setTitleDraft(task.title); setEditingTitle(false); }} className="p-2 text-ink-700/40 hover:bg-black/5 rounded-lg transition-colors">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <h3 className="flex-1 text-2xl font-bold text-ink-950 leading-tight">{task.title}</h3>
                {onUpdateTask && (
                  <button
                    type="button"
                    onClick={() => setEditingTitle(true)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-ink-700/40 hover:text-ink-700 hover:bg-black/5 rounded-lg mt-0.5"
                    title="Modifier le titre"
                  >
                    <Edit3 size={14} />
                  </button>
                )}
              </>
            )}
          </div>

          {/* ── Editable description ── */}
          <div className="group flex gap-1.5 mb-5">
            {editingDesc ? (
              <div className="flex-1 space-y-2">
                <textarea
                  ref={descTextareaRef}
                  value={descDraft}
                  onChange={(e) => setDescDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") { setDescDraft(task.description); setEditingDesc(false); }
                  }}
                  rows={4}
                  className="w-full text-sm text-ink-700/70 leading-relaxed bg-black/[0.03] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/30 resize-none"
                />
                <div className="flex gap-2">
                  <button type="button" onClick={saveDesc} className="flex items-center gap-1 px-3 py-1.5 bg-brand-600 text-white text-xs font-semibold rounded-lg hover:bg-brand-700 transition-colors">
                    <Save size={12} /> Sauvegarder
                  </button>
                  <button type="button" onClick={() => { setDescDraft(task.description); setEditingDesc(false); }} className="px-3 py-1.5 border border-black/10 text-xs rounded-lg hover:bg-black/5 transition-colors">
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="flex-1 text-sm text-ink-700/70 leading-relaxed">{task.description}</p>
                {onUpdateTask && (
                  <button
                    type="button"
                    onClick={() => setEditingDesc(true)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-ink-700/40 hover:text-ink-700 hover:bg-black/5 rounded-lg self-start"
                    title="Modifier la description"
                  >
                    <Edit3 size={14} />
                  </button>
                )}
              </>
            )}
          </div>

          {/* ── Status selector ── */}
          <div className="mb-5 bg-black/[0.02] p-3 rounded-xl border border-black/5">
            <p className="text-[10px] font-semibold tracking-wide text-ink-700/50 mb-2">
              STATUT DE L&apos;ACTION
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(["todo", "inprogress", "done", "cancelled"] as TaskStatus[]).map((st) => {
                const isCurrent = task.status === st;
                const meta = STATUS_META[st];
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onMoveTaskStatus && onMoveTaskStatus(task.id, st)}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all border ${
                      isCurrent
                        ? "bg-brand-600 text-white border-brand-600 shadow-sm"
                        : "bg-white text-ink-800 border-black/10 hover:border-brand-300 hover:bg-brand-50/40"
                    }`}
                  >
                    <span>{meta.label}</span>
                    {isCurrent && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Recurring banner ── */}
          {task.recurring && (
            <div className="flex items-center justify-between bg-brand-50 rounded-xl px-4 py-3 mb-5 border border-brand-100">
              <div className="flex items-center gap-3">
                <Repeat2 size={18} className="text-brand-600 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-ink-950">Tâche récurrente</p>
                  <p className="text-xs text-ink-700/50">{task.recurring.cadence}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleRecurring(task.id)}
                className={`w-11 h-6 rounded-full flex items-center px-0.5 transition-colors shrink-0 ${
                  task.recurring.enabled ? "bg-brand-600 justify-end" : "bg-black/15 justify-start"
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </button>
            </div>
          )}

          {/* ── Metadata grid ── */}
          <div className="grid grid-cols-2 gap-y-4 mb-6">
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-ink-700/40 mb-1">ORGANISATION</p>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-700 truncate">
                <Building2 size={14} className="shrink-0" />
                <span className="truncate">{task.org}</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-ink-700/40 mb-1">SEGMENT</p>
              <span
                className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded ${
                  task.segment.tone === "partner"
                    ? "bg-brand-100 text-brand-700"
                    : task.segment.tone === "prospect"
                    ? "bg-info-100 text-info-600"
                    : "bg-black/5 text-ink-700"
                }`}
              >
                {task.segment.label}
              </span>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-ink-700/40 mb-1">SOURCE D&apos;INTERACTION</p>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                <SourceIcon size={14} className="shrink-0" />
                {task.source.label}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-wide text-ink-700/40 mb-1">ÉCHÉANCE</p>
              <p
                className={`flex items-center gap-1.5 text-sm font-semibold ${
                  task.due.urgent ? "text-danger-600" : "text-ink-950"
                }`}
              >
                <Calendar size={14} className="shrink-0" />
                {task.due.label}
              </p>
            </div>
          </div>

          {/* ── Checklist ── */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-base font-semibold text-ink-950">
                Checklist
              </h4>
              <div className="flex items-center gap-3">
                <span className="text-xs text-ink-700/40">
                  {checklistDone}/{checklist.length}
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingItem(true)}
                  className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                >
                  <Plus size={14} /> Ajouter
                </button>
              </div>
            </div>

            {/* Progress bar */}
            {checklist.length > 0 && (
              <div className="h-1.5 bg-black/5 rounded-full mb-3 overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full transition-all duration-500"
                  style={{ width: `${checklistProgress}%` }}
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              {checklist.length > 0 ? (
                checklist.map((item) => (
                  <div
                    key={item.id}
                    className="group flex items-center gap-3 bg-black/[0.03] hover:bg-black/[0.05] rounded-lg px-3.5 py-2.5 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleChecklistItem(task.id, item.id)}
                      className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                        item.done ? "bg-brand-600 border-brand-600" : "bg-white border-black/20 hover:border-brand-400"
                      }`}
                    >
                      {item.done && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                          <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                    <span
                      className={`flex-1 text-sm ${
                        item.done ? "line-through text-ink-700/40" : "text-ink-800"
                      }`}
                    >
                      {item.label}
                    </span>
                    {onDeleteChecklistItem && (
                      <button
                        type="button"
                        onClick={() => onDeleteChecklistItem(task.id, item.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-ink-700/30 hover:text-danger-500 rounded-md"
                        title="Supprimer cet élément"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-ink-700/40 italic py-1">Aucun élément dans la checklist.</p>
              )}

              {/* Add form */}
              {isAddingItem && (
                <form onSubmit={handleAddChecklistSubmit} className="flex gap-2 mt-1">
                  <input
                    type="text"
                    value={newChecklistText}
                    onChange={(e) => setNewChecklistText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Escape") { setIsAddingItem(false); setNewChecklistText(""); } }}
                    placeholder="Entrez un nouvel élément..."
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-brand-500 focus:outline-none ring-2 ring-brand-500/20"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!newChecklistText.trim()}
                    className="px-3 py-2 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-700 disabled:opacity-50 transition-colors"
                  >
                    Ajouter
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsAddingItem(false); setNewChecklistText(""); }}
                    className="px-2.5 py-2 border border-black/10 text-ink-700 rounded-lg text-xs hover:bg-black/5 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="flex items-center gap-3 pt-2 border-t border-black/5">
            <button
              type="button"
              onClick={() => onMarkCompleted(task.id)}
              disabled={isDone}
              className="flex-1 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold py-3 rounded-xl transition-colors shadow-sm"
            >
              {isDone ? "Terminé ✓" : "Marquer comme Terminé"}
            </button>
            {/* Only Admin can delete tasks */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                className="w-12 h-12 rounded-xl border border-danger-100 text-danger-600 hover:bg-danger-100/50 flex items-center justify-center shrink-0 transition-colors"
                title="Supprimer la tâche"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
