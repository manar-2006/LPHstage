"use client";

import { useState, useRef, useEffect } from "react";
import { Search, Bell, HelpCircle, X, CheckCircle2, Clock } from "lucide-react";

interface TopHeaderProps {
  searchQuery: string;
  onSearch: (q: string) => void;
}

const NOTIFICATIONS = [
  {
    id: "n1",
    title: "⚡ Action urgente",
    desc: "Coordination convoi médical Sud nécessite une validation",
    time: "Il y a 10 min",
    unread: true,
  },
  {
    id: "n2",
    title: "📋 Nouvelle tâche attribuée",
    desc: "Rapport d'impact trimestriel assigné à Marie N.",
    time: "Il y a 1 heure",
    unread: true,
  },
];

export default function TopHeader({ searchQuery, onSearch }: TopHeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(NOTIFICATIONS.filter((n) => n.unread).length);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    }
    if (showNotifications) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showNotifications]);

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ink-950 shrink-0">
          TO-DO Management
        </h1>
        
        {/* Mobile controls */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setShowNotifications((s) => !s)}
            className="relative text-ink-700/70 hover:text-ink-950 p-1"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-danger-500" />
            )}
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-info-600 flex items-center justify-center text-white text-xs font-semibold">
            MN
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex-1 max-w-md relative w-full">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-700/40 pointer-events-none"
        />
        <input
          id="task-search"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Rechercher une tâche, organisation, tag..."
          className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-black/10 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 placeholder:text-ink-700/40 shadow-xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-700/40 hover:text-ink-700 p-0.5"
            title="Effacer la recherche"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Desktop Controls & Notifications Dropdown */}
      <div className="hidden md:flex items-center gap-4 shrink-0 relative" ref={notifRef}>
        <button
          type="button"
          onClick={() => setShowNotifications((s) => !s)}
          className="relative text-ink-700/70 hover:text-ink-950 p-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
          title="Notifications"
        >
          <Bell size={19} />
          {unreadCount > 0 && (
            <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-danger-500" />
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-black/10 shadow-xl py-3 z-50">
            <div className="flex items-center justify-between px-4 pb-2.5 border-b border-black/5">
              <h4 className="text-xs font-bold text-ink-950 tracking-wider">
                NOTIFICATIONS
              </h4>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => setUnreadCount(0)}
                  className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  Tout marquer comme lu
                </button>
              )}
            </div>

            <div className="divide-y divide-black/5">
              {NOTIFICATIONS.map((n) => (
                <div
                  key={n.id}
                  className="px-4 py-3 hover:bg-brand-50/40 transition-colors flex items-start gap-2.5"
                >
                  <div className="w-2 h-2 rounded-full bg-brand-600 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-ink-950">{n.title}</p>
                    <p className="text-[11px] text-ink-700/60 leading-tight mt-0.5">{n.desc}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-ink-700/40 mt-1">
                      <Clock size={10} /> {n.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          className="text-ink-700/70 hover:text-ink-950 p-1 rounded-lg hover:bg-black/5 transition-colors"
          title="Aide"
        >
          <HelpCircle size={19} />
        </button>
        <div
          className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-info-600 flex items-center justify-center text-white text-xs font-semibold shadow-xs"
          title="Marie N. (Admin)"
        >
          MN
        </div>
      </div>
    </div>
  );
}
