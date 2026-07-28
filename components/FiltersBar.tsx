"use client";

import { SlidersHorizontal, ChevronDown, X, RotateCcw, UserCheck, ShieldCheck, Lock } from "lucide-react";
import { TaskStatus, Priority, UserRole, USERS } from "@/lib/types";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface FiltersBarProps {
  currentRole: UserRole;
  userFilter: string;
  onUserFilter: (user: string) => void;
  availableUsers: string[];
  statusFilter: TaskStatus | "all";
  onStatusFilter: (status: TaskStatus | "all") => void;
  priorityFilter: Priority | "all";
  onPriorityFilter: (priority: Priority | "all") => void;
  orgFilter: string;
  onOrgFilter: (org: string) => void;
  segmentFilter: string;
  onSegmentFilter: (segment: string) => void;
  dueFilter: string;
  onDueFilter: (due: string) => void;
  availableOrgs: string[];
  availableSegments: string[];
  totalCount?: number;
  filteredCount?: number;
}

// ── Dropdown options ─────────────────────────────────────────────────────────
const STATUS_OPTIONS: { value: TaskStatus | "all"; label: string }[] = [
  { value: "all", label: "Tous les statuts" },
  { value: "todo", label: "À faire" },
  { value: "inprogress", label: "En cours" },
  { value: "done", label: "Terminé" },
  { value: "cancelled", label: "Annulé" },
];

const PRIORITY_OPTIONS: { value: Priority | "all"; label: string }[] = [
  { value: "all", label: "Toutes les priorités" },
  { value: "high", label: "🔴 Haute" },
  { value: "medium", label: "🟠 Moyenne" },
  { value: "low", label: "🟢 Basse" },
];

const DUE_OPTIONS = [
  { value: "all", label: "Toutes les échéances" },
  { value: "urgent", label: "⚡ Urgent / Aujourd'hui" },
  { value: "normal", label: "📅 Échéances régulières" },
];

// ── Pill Select Component ────────────────────────────────────────────────────
function FilterPillSelect<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const isActive = value !== "all";

  return (
    <div className="relative inline-flex items-center shrink-0">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        aria-label={label}
        className={`appearance-none text-sm rounded-full pl-3.5 pr-7 py-2 transition-all border font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
          isActive
            ? "bg-brand-600 text-white border-brand-600 shadow-xs"
            : "bg-white border-black/10 text-ink-800 hover:border-black/20 hover:bg-black/[0.02]"
        }`}
      >
        <option value="all" className="bg-white text-ink-950 font-normal">
          {label} (Tous)
        </option>
        {options
          .filter((o) => o.value !== "all")
          .map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className="bg-white text-ink-950 font-normal"
            >
              {opt.label}
            </option>
          ))}
      </select>

      {/* Indicator icon / Chevron */}
      <div className="absolute right-2.5 pointer-events-none flex items-center gap-1">
        {isActive ? (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onChange("all" as T);
            }}
            className="pointer-events-auto p-0.5 hover:bg-white/25 rounded-full transition-colors cursor-pointer"
            title="Réinitialiser"
          >
            <X size={12} className="text-white" />
          </span>
        ) : (
          <ChevronDown size={13} className="text-ink-700/50" />
        )}
      </div>
    </div>
  );
}

// ── Active filter chip ────────────────────────────────────────────────────────
function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold rounded-full whitespace-nowrap">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="hover:bg-brand-200 rounded-full p-0.5 transition-colors cursor-pointer"
        title="Retirer ce filtre"
      >
        <X size={10} />
      </button>
    </span>
  );
}

// ── Main FiltersBar Component ────────────────────────────────────────────────
export default function FiltersBar({
  currentRole,
  userFilter,
  onUserFilter,
  availableUsers,
  statusFilter,
  onStatusFilter,
  priorityFilter,
  onPriorityFilter,
  orgFilter,
  onOrgFilter,
  segmentFilter,
  onSegmentFilter,
  dueFilter,
  onDueFilter,
  availableOrgs,
  availableSegments,
  totalCount,
  filteredCount,
}: FiltersBarProps) {
  const isAdmin = currentRole === "admin";
  const currentUser = USERS[currentRole];

  const activeCount =
    (isAdmin && userFilter !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0) +
    (priorityFilter !== "all" ? 1 : 0) +
    (orgFilter !== "all" ? 1 : 0) +
    (segmentFilter !== "all" ? 1 : 0) +
    (dueFilter !== "all" ? 1 : 0);

  function clearAll() {
    if (isAdmin) onUserFilter("all");
    onStatusFilter("all");
    onPriorityFilter("all");
    onOrgFilter("all");
    onSegmentFilter("all");
    onDueFilter("all");
  }

  const userOptions = [
    { value: "all", label: "Tous les utilisateurs" },
    ...availableUsers.map((u) => ({ value: u, label: u })),
  ];

  const orgOptions = [
    { value: "all", label: "Toutes les organisations" },
    ...availableOrgs.map((o: string) => ({ value: o, label: o })),
  ];

  const segmentOptions = [
    { value: "all", label: "Tous les segments" },
    ...availableSegments.map((s: string) => ({ value: s, label: s })),
  ];

  const statusLabel = STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label;
  const priorityLabel = PRIORITY_OPTIONS.find((o) => o.value === priorityFilter)?.label;
  const dueLabel = DUE_OPTIONS.find((o) => o.value === dueFilter)?.label;

  const isFiltered = activeCount > 0 || (filteredCount !== undefined && totalCount !== undefined && filteredCount !== totalCount);

  return (
    <div className="mb-5 space-y-2.5">
      {/* ── Filter dropdown row ── */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Filters indicator / clear button */}
        <button
          type="button"
          onClick={activeCount > 0 ? clearAll : undefined}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium border transition-colors shrink-0 ${
            activeCount > 0
              ? "bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100 cursor-pointer"
              : "bg-brand-50 text-brand-700 border-brand-100 cursor-default"
          }`}
        >
          <SlidersHorizontal size={14} />
          <span>Filtres</span>
          {activeCount > 0 && (
            <span className="ml-0.5 px-1.5 rounded-full bg-brand-600 text-white text-[10px] font-bold leading-5 min-w-[18px] text-center">
              {activeCount}
            </span>
          )}
        </button>

        {/* ADMIN ONLY: Assigned User Filter */}
        {isAdmin ? (
          <FilterPillSelect
            id="filter-assigned-user"
            label="Utilisateur assigné"
            value={userFilter}
            options={userOptions}
            onChange={onUserFilter}
          />
        ) : (
          /* STAFF / COMMERCIAL: View Badge */
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-black/[0.04] text-ink-700 border border-black/10">
            <Lock size={12} className="text-ink-700/60" />
            Vue personnelle : {currentUser.name}
          </span>
        )}

        {/* Organisation */}
        <FilterPillSelect
          id="filter-organisation"
          label="Organisation"
          value={orgFilter}
          options={orgOptions}
          onChange={onOrgFilter}
        />

        {/* Segment */}
        <FilterPillSelect
          id="filter-segment"
          label="Segment (C1/C2)"
          value={segmentFilter}
          options={segmentOptions}
          onChange={onSegmentFilter}
        />

        {/* Statut */}
        <FilterPillSelect
          id="filter-statut"
          label="Statut"
          value={statusFilter}
          options={STATUS_OPTIONS}
          onChange={onStatusFilter}
        />

        {/* Priorité */}
        <FilterPillSelect
          id="filter-priorite"
          label="Priorité"
          value={priorityFilter}
          options={PRIORITY_OPTIONS}
          onChange={onPriorityFilter}
        />

        {/* Échéance */}
        <FilterPillSelect
          id="filter-echeance"
          label="Échéance"
          value={dueFilter}
          options={DUE_OPTIONS}
          onChange={onDueFilter}
        />
      </div>

      {/* ── Active chips + result count ── */}
      {(activeCount > 0 || isFiltered) && (
        <div className="flex items-center gap-2 flex-wrap pt-1">
          {totalCount !== undefined && (
            <span className="text-xs text-ink-700/50 font-medium shrink-0">
              {filteredCount === totalCount
                ? `${totalCount} tâche${totalCount !== 1 ? "s" : ""}`
                : `${filteredCount} / ${totalCount} tâche${totalCount !== 1 ? "s" : ""}`}
            </span>
          )}

          {isAdmin && userFilter !== "all" && (
            <ActiveChip label={`Assigné: ${userFilter}`} onRemove={() => onUserFilter("all")} />
          )}
          {statusFilter !== "all" && statusLabel && (
            <ActiveChip label={`Statut: ${statusLabel}`} onRemove={() => onStatusFilter("all")} />
          )}
          {priorityFilter !== "all" && priorityLabel && (
            <ActiveChip label={`Priorité: ${priorityLabel}`} onRemove={() => onPriorityFilter("all")} />
          )}
          {orgFilter !== "all" && (
            <ActiveChip label={`Org: ${orgFilter}`} onRemove={() => onOrgFilter("all")} />
          )}
          {segmentFilter !== "all" && (
            <ActiveChip label={`Segment: ${segmentFilter}`} onRemove={() => onSegmentFilter("all")} />
          )}
          {dueFilter !== "all" && dueLabel && (
            <ActiveChip label={`Échéance: ${dueLabel}`} onRemove={() => onDueFilter("all")} />
          )}

          {activeCount > 1 && (
            <button
              type="button"
              onClick={clearAll}
              className="flex items-center gap-1 text-xs text-ink-700/50 hover:text-danger-600 transition-colors ml-1 cursor-pointer"
            >
              <RotateCcw size={11} />
              Tout effacer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
