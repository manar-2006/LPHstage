"use client";

import { useState, useEffect } from "react";
import { X, Calendar, Bell, UserPlus, Repeat2, Plus, ChevronDown, Check, Lock } from "lucide-react";
import { Priority, TaskStatus, SourceType, SegmentTone, UserRole, USERS } from "@/lib/types";

export interface CreateTaskData {
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  org: string;
  segmentTone: SegmentTone;
  segmentLabel: string;
  sourceType: SourceType;
  sourceLabel: string;
  dueDate: string;
  recurring: boolean;
  assigneeName?: string;
}

const ORG_OPTIONS = [
  { name: "UNICEF - Region Sud", code: "C1", tone: "partner" as SegmentTone },
  { name: "Secours Global", code: "C1", tone: "partner" as SegmentTone },
  { name: "International Rescue Network", code: "C1", tone: "partner" as SegmentTone },
  { name: "World Health Initiative", code: "C1", tone: "partner" as SegmentTone },
  { name: "Amani Relief Foundation", code: "C2", tone: "prospect" as SegmentTone },
];

export default function CreateTaskModal({
  currentRole = "admin",
  onClose,
  onCreate,
}: {
  currentRole?: UserRole;
  onClose: () => void;
  onCreate: (data: CreateTaskData) => void;
}) {
  const currentUser = USERS[currentRole];
  const isAdmin = currentRole === "admin";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [sourceType, setSourceType] = useState<SourceType>("call");
  const [segmentCode, setSegmentCode] = useState<"C1" | "C2">("C1");
  const [org, setOrg] = useState("UNICEF - Region Sud");
  const [customOrg, setCustomOrg] = useState("");
  const [isCustomOrg, setIsCustomOrg] = useState(false);
  const [dueDate, setDueDate] = useState("");
  const [recurring, setRecurring] = useState(false);
  const [assigneeName, setAssigneeName] = useState(isAdmin ? "" : currentUser.name);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const selectedOrgName = isCustomOrg ? customOrg : org;
  const segmentTone: SegmentTone = segmentCode === "C1" ? "partner" : "prospect";
  const segmentLabel = segmentCode === "C1" ? "C1 PARTNER" : "C2 PROSPECT";

  function handleSubmit() {
    if (!title.trim()) return;
    const finalOrg = selectedOrgName.trim() || "Organisation Générale";
    const finalAssignee = isAdmin ? (assigneeName.trim() || undefined) : currentUser.name;
    
    onCreate({
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      org: finalOrg,
      segmentTone,
      segmentLabel,
      sourceType,
      sourceLabel: sourceType === "call" ? "Appel" : sourceType === "email" ? "Email entrant" : sourceType === "field" ? "Activité terrain" : "Interne",
      dueDate: dueDate ? `Échéance: ${dueDate}` : "Sans échéance",
      recurring,
      assigneeName: finalAssignee,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto scrollbar-thin">
        <div className="flex items-start justify-between px-7 pt-7 pb-5 border-b border-black/5">
          <div>
            <h2 className="text-xl font-bold text-ink-950 mb-1">
              Créer une nouvelle tâche
            </h2>
            <p className="text-sm text-ink-700/50">
              Saisissez les détails de l&apos;action à coordonner ({currentUser.roleLabel}).
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-ink-700/40 hover:text-ink-950 p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-7 py-6 flex flex-col gap-5">
          {/* Titre */}
          <div>
            <label className="block text-[11px] font-semibold tracking-wide text-ink-700/50 mb-1.5">
              TITRE DE LA TÂCHE <span className="text-danger-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Ex: Coordination convoi médical Sud"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 placeholder:text-ink-700/30"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-semibold tracking-wide text-ink-700/50 mb-1.5">
              DESCRIPTION
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 500))}
              placeholder="Décrivez les objectifs et les contraintes de cette tâche..."
              rows={3}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 placeholder:text-ink-700/30 resize-none"
            />
            <p className="text-[11px] text-ink-700/30 text-right mt-1">
              {description.length} / 500
            </p>
          </div>

          {/* Choix C1 / C2 & Organisation */}
          <div className="bg-brand-50/50 rounded-xl p-4 border border-brand-100/60 flex flex-col gap-3">
            <label className="block text-[11px] font-semibold tracking-wide text-brand-700">
              LIÉ À (ORGANISATION & SEGMENT)
            </label>
            
            {/* Selective buttons for C1 (Partner) vs C2 (Prospect) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSegmentCode("C1")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all border ${
                  segmentCode === "C1"
                    ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                    : "bg-white text-ink-700 border-black/10 hover:border-brand-300"
                }`}
              >
                <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px]">C1</span>
                <span>PARTNER</span>
                {segmentCode === "C1" && <Check size={14} />}
              </button>

              <button
                type="button"
                onClick={() => setSegmentCode("C2")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all border ${
                  segmentCode === "C2"
                    ? "bg-info-600 text-white border-info-600 shadow-xs"
                    : "bg-white text-ink-700 border-black/10 hover:border-info-300"
                }`}
              >
                <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px]">C2</span>
                <span>PROSPECT</span>
                {segmentCode === "C2" && <Check size={14} />}
              </button>
            </div>

            {/* Select Organization */}
            {!isCustomOrg ? (
              <div className="relative">
                <select
                  value={org}
                  onChange={(e) => {
                    if (e.target.value === "__NEW__") {
                      setIsCustomOrg(true);
                    } else {
                      setOrg(e.target.value);
                      const matched = ORG_OPTIONS.find((o) => o.name === e.target.value);
                      if (matched) setSegmentCode(matched.code as "C1" | "C2");
                    }
                  }}
                  className="w-full appearance-none px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white text-ink-950 font-medium pr-9"
                >
                  {ORG_OPTIONS.map((o) => (
                    <option key={o.name} value={o.name}>
                      [{o.code}] {o.name}
                    </option>
                  ))}
                  <option value="__NEW__">+ Ajouter une nouvelle organisation...</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-700/40 pointer-events-none"
                />
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customOrg}
                  onChange={(e) => setCustomOrg(e.target.value)}
                  placeholder="Entrez le nom de l'organisation..."
                  className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setIsCustomOrg(false)}
                  className="px-3 py-2 text-xs font-semibold text-ink-700 hover:text-ink-950 bg-white border border-black/10 rounded-lg"
                >
                  Annuler
                </button>
              </div>
            )}
          </div>

          {/* Échéance & Rappel */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold tracking-wide text-ink-700/50 mb-1.5">
                ÉCHÉANCE
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 text-ink-800"
                />
                <Calendar
                  size={15}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-700/30 pointer-events-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold tracking-wide text-ink-700/50 mb-1.5">
                RAPPEL
              </label>
              <div className="relative">
                <select className="w-full appearance-none px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white pr-9">
                  <option>1 jour avant</option>
                  <option>2 jours avant</option>
                  <option>1 heure avant</option>
                  <option>Aucun</option>
                </select>
                <Bell
                  size={15}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-700/30 pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* Priorité */}
          <div>
            <label className="block text-[11px] font-semibold tracking-wide text-ink-700/50 mb-1.5">
              PRIORITÉ
            </label>
            <div className="relative">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full appearance-none px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white pr-9"
              >
                <option value="medium">🟠 Moyenne</option>
                <option value="high">🔴 Haute</option>
                <option value="low">🟢 Basse</option>
              </select>
              <ChevronDown
                size={15}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-700/30 pointer-events-none"
              />
            </div>
          </div>

          {/* Statut & Source */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold tracking-wide text-ink-700/50 mb-1.5">
                STATUT
              </label>
              <div className="relative">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full appearance-none px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white pr-9"
                >
                  <option value="todo">⚪ À faire</option>
                  <option value="inprogress">🟡 En cours</option>
                  <option value="done">🟢 Terminé</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-700/30 pointer-events-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold tracking-wide text-ink-700/50 mb-1.5">
                SOURCE D&apos;INTERACTION
              </label>
              <div className="relative">
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as SourceType)}
                  className="w-full appearance-none px-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white pr-9"
                >
                  <option value="call">Appel</option>
                  <option value="email">Email entrant</option>
                  <option value="field">Activité terrain</option>
                  <option value="system">Interne</option>
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-700/30 pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* Assigné à (Conditional by role) */}
          <div>
            <label className="block text-[11px] font-semibold tracking-wide text-ink-700/50 mb-1.5">
              ASSIGNÉ À
            </label>
            {isAdmin ? (
              <div className="relative">
                <UserPlus
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-700/30"
                />
                <input
                  type="text"
                  value={assigneeName}
                  onChange={(e) => setAssigneeName(e.target.value)}
                  placeholder="Ex: Thomas B., Sophie L..."
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-lg border border-black/10 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 placeholder:text-ink-700/30"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-black/10 bg-black/[0.03] text-sm text-ink-800 font-medium">
                <Lock size={14} className="text-ink-700/50" />
                <span>{currentUser.name} (Automatiquement vous-même)</span>
              </div>
            )}
          </div>

          {/* Récurrent */}
          <div className="flex items-center justify-between bg-black/[0.03] rounded-xl px-4 py-3.5">
            <div className="flex items-center gap-3">
              <Repeat2 size={18} className="text-ink-700/60" />
              <div>
                <p className="text-sm font-medium text-ink-950">
                  Tâche récurrente
                </p>
                <p className="text-xs text-ink-700/50">
                  Répéter cette tâche automatiquement
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRecurring((r) => !r)}
              className={`w-11 h-6 rounded-full flex items-center px-0.5 transition-colors shrink-0 ${
                recurring ? "bg-brand-600 justify-end" : "bg-black/15 justify-start"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-7 py-5 border-t border-black/5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-black/10 text-sm font-semibold text-ink-800 hover:bg-black/[0.03] transition-colors cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors shadow-xs cursor-pointer"
          >
            <Plus size={16} />
            Créer la tâche
          </button>
        </div>
      </div>
    </div>
  );
}
