import { Task } from "./types";

export const initialTasks: Task[] = [
  {
    id: "t1",
    code: "PRM_TASK_492",
    title: "Annual Impact Audit 2026",
    description:
      "Ensure all impact metrics are verified for Secours Global before the annual assembly.",
    priority: "high",
    status: "todo",
    org: "Secours Global",
    segment: { label: "C1 PARTNER", tone: "partner" },
    source: { type: "email", label: "Incoming Email" },
    due: { label: "Today · 17:00", urgent: true },
    recurring: { enabled: true, cadence: "Répéter cette tâche mensuellement" },
    tags: ["Compliance"],
    assignee: { name: "Admin", initials: "A" },
    checklist: [
      { id: "c1", label: "Review financial reports", done: true },
      { id: "c2", label: "On-site verification of assets", done: false },
    ],
  },
  {
    id: "t2",
    code: "PRM_TASK_318",
    title: "Field Training Logistics",
    description:
      "Coordinate transport and lodging for the field trainers before the workshop begins.",
    priority: "low",
    status: "inprogress",
    org: "International Rescue Network",
    segment: { label: "C1 PARTNER", tone: "partner" },
    source: { type: "field", label: "Field Activity" },
    due: { label: "In 3 days" },
    tags: ["C1 PARTNER", "CRM"],
    comments: 4,
    assignee: { name: "Sarah El-Sayed", initials: "SE" },
    checklist: [
      { id: "c1", label: "Book transport", done: true },
      { id: "c2", label: "Confirm lodging", done: false },
    ],
  },
  {
    id: "t3",
    code: "PRM_TASK_204",
    title: "Partner Documentation Review",
    description:
      "Final review of the partnership documentation package for World Health Initiative.",
    priority: "medium",
    status: "done",
    org: "World Health Initiative",
    segment: { label: "C1 PARTNER", tone: "partner" },
    source: { type: "system", label: "Internal Review" },
    due: { label: "Finished Yesterday" },
    checklist: [
      { id: "c1", label: "Legal sign-off", done: true },
      { id: "c2", label: "Archive documents", done: true },
    ],
  },
  {
    id: "t4",
    code: "CRM_TASK_071",
    title: "Onboarding Kick-off",
    description:
      "Introductory call to walk Amani Relief Foundation through the onboarding process.",
    priority: "medium",
    status: "todo",
    org: "Amani Relief Foundation",
    segment: { label: "C2 PROSPECT", tone: "prospect" },
    source: { type: "call", label: "Scheduled Call" },
    due: { label: "14 Nov · 09:30" },
    reminder: "Rappel demain",
    assignee: { name: "Jane Doe", initials: "JD" },
    checklist: [{ id: "c1", label: "Send welcome pack", done: false }],
  },
];

export const stats = [
  { key: "total", label: "TOTAL TASKS", value: "1,284", hint: "+12% this week", hintTone: "up" as const },
  { key: "due", label: "DUE TODAY", value: "24", hint: "6 High Priority", hintTone: "neutral" as const },
  { key: "overdue", label: "OVERDUE", value: "08", hint: "High Alert", hintTone: "down" as const },
  { key: "completed", label: "COMPLETED", value: "842", hint: "92% Target", hintTone: "up" as const },
];
