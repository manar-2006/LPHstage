# LPH Portal — TO-DO Management

Next.js 16 (App Router) + Tailwind CSS v4 rebuild of the TO-DO Management screens.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## What's included

- `app/page.tsx` — page composition + state (tasks, selected task, modal)
- `components/Sidebar.tsx` — left nav
- `components/TopHeader.tsx` — search bar, notifications, avatar
- `components/StatsCards.tsx` — Total / Due Today / Overdue / Completed cards
- `components/FiltersBar.tsx` — filter pills + quick filters
- `components/KanbanBoard.tsx` + `TaskCard.tsx` — À faire / En cours / Terminé / Annulé columns
- `components/TaskDetailPanel.tsx` — right-hand slide-over (checklist toggling, recurring toggle, mark completed, delete)
- `components/CreateTaskModal.tsx` — "Créer une nouvelle tâche" form
- `lib/types.ts`, `lib/mock-data.ts` — data model + sample tasks

Everything is wired with real React state: click a card to open its detail panel, check off checklist items, toggle "Tâche récurrente", mark a task completed, delete it, or create a new task from the button above the filters.

Colors, spacing and typography are matched to the reference screenshots (dark ink sidebar, green/brand accent, red/orange/green priority system). Swap the mock data in `lib/mock-data.ts` for a real API whenever you're ready.
