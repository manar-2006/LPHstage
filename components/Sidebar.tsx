"use client";

import {
  LayoutGrid,
  HeartHandshake,
  Users,
  CheckSquare,
  Database,
  Settings,
  UserCircle2,
} from "lucide-react";

export type NavItem = "Dashboard" | "PRM" | "CRM" | "TO-DO" | "Data" | "Settings";

const NAV_ITEMS: { label: NavItem; icon: typeof LayoutGrid }[] = [
  { label: "Dashboard", icon: LayoutGrid },
  { label: "PRM", icon: HeartHandshake },
  { label: "CRM", icon: Users },
  { label: "TO-DO", icon: CheckSquare },
  { label: "Data", icon: Database },
  { label: "Settings", icon: Settings },
];

export default function Sidebar({
  activeNav = "TO-DO",
  onSelectNav,
}: {
  activeNav?: NavItem;
  onSelectNav?: (item: NavItem) => void;
}) {
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between bg-ink-950 text-white/90 h-screen sticky top-0">
      <div>
        <div className="px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-brand-600 flex items-center justify-center">
              <HeartHandshake size={16} className="text-white" />
            </div>
            <span className="font-semibold text-[15px] text-white">
              LPH Portal
            </span>
          </div>
          <p className="text-[11px] tracking-wide text-white/40 mt-1 pl-9">
            ENTERPRISE PRM/CRM
          </p>
        </div>

        <nav className="mt-4 px-3 flex flex-col gap-1">
          {NAV_ITEMS.map(({ label, icon: Icon }) => {
            const isActive = activeNav === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onSelectNav && onSelectNav(label)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${
                  isActive
                    ? "bg-white/10 text-white font-medium border-l-2 border-brand-500"
                    : "text-white/60 hover:bg-white/5 hover:text-white/90"
                }`}
              >
                <Icon size={17} strokeWidth={2} />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="px-3 pb-6 border-t border-white/10 pt-4">
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/60 hover:bg-white/5 hover:text-white/90 w-full text-left">
          <UserCircle2 size={17} />
          Account
        </button>
      </div>
    </aside>
  );
}
