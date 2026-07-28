export type Priority = "high" | "medium" | "low";

export type TaskStatus = "todo" | "inprogress" | "done" | "cancelled";

export type SegmentTone = "partner" | "prospect" | "neutral";

export type SourceType = "email" | "call" | "field" | "system";

export type UserRole = "admin" | "staff" | "commercial";

export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  role: UserRole;
  roleLabel: string;
  email: string;
}

export const USERS: Record<UserRole, UserProfile> = {
  admin: {
    id: "u_admin",
    name: "Marie N.",
    initials: "MN",
    role: "admin",
    roleLabel: "Admin",
    email: "marie.n@lph-portal.org",
  },
  staff: {
    id: "u_staff",
    name: "Thomas B.",
    initials: "TB",
    role: "staff",
    roleLabel: "Staff",
    email: "thomas.b@lph-portal.org",
  },
  commercial: {
    id: "u_commercial",
    name: "Sophie L.",
    initials: "SL",
    role: "commercial",
    roleLabel: "Commercial",
    email: "sophie.l@lph-portal.org",
  },
};

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface Segment {
  label: string;
  tone: SegmentTone;
}

export interface Task {
  id: string;
  code: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  org: string;
  segment: Segment;
  source: {
    type: SourceType;
    label: string;
  };
  due: {
    label: string;
    urgent?: boolean;
  };
  recurring?: {
    enabled: boolean;
    cadence: string;
  };
  tags?: string[];
  comments?: number;
  assignee?: {
    name: string;
    initials: string;
  };
  reminder?: string;
  checklist?: ChecklistItem[];
  completedNote?: string;
}

export const STATUS_META: Record<
  TaskStatus,
  { label: string; accent: string }
> = {
  todo: { label: "À FAIRE", accent: "bg-ink-700" },
  inprogress: { label: "EN COURS", accent: "bg-warn-500" },
  done: { label: "TERMINÉ", accent: "bg-brand-600" },
  cancelled: { label: "ANNULÉ", accent: "bg-danger-500" },
};
