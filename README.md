# Todo Card — Stage 1a

## Live URL
https://justech-tech.github.io/todo-card/

## What Changed from Stage 0

### New Features
- **Edit Mode** — clicking Edit opens a full inline form with title, description, priority select, and due date inputs. Save commits changes, Cancel restores previous values. Focus is trapped inside the form and returned to the Edit button on close.
- **Status Control** — a dropdown (`<select>`) lets the user switch between Pending, In Progress, and Done. Stays fully in sync with the checkbox and status badge.
- **Priority Indicator** — a coloured left-border accent on the card that updates to red (High), amber (Medium), or green (Low) instantly.
- **Expand / Collapse** — descriptions longer than 120 characters are truncated by default. A "Show more / Show less" toggle reveals the rest with a smooth animation.
- **Overdue Indicator** — a red banner appears automatically when the due date has passed. Updates every 30 seconds. Shows granular time: "Overdue by 2 hours", "Due in 45 minutes", etc.
- **Time stops when Done** — once the task is marked Done, the time remaining shows "Completed" and stops updating.

### All Stage 0 features retained
- `data-testid` values from Stage 0 all still present
- Checkbox toggle, priority badge, due date, tags, subtasks, progress bar, confetti, delete confirmation, toast notifications

## New data-testid Values
| testid | Element |
|---|---|
| `test-todo-edit-form` | The edit form container |
| `test-todo-edit-title-input` | Title text input |
| `test-todo-edit-description-input` | Description textarea |
| `test-todo-edit-priority-select` | Priority dropdown |
| `test-todo-edit-due-date-input` | Due date input |
| `test-todo-save-button` | Save changes button |
| `test-todo-cancel-button` | Cancel edit button |
| `test-todo-status-control` | Status dropdown |
| `test-todo-priority-indicator` | Left border accent div |
| `test-todo-expand-toggle` | Show more / less button |
| `test-todo-collapsible-section` | Hidden description section |
| `test-todo-overdue-indicator` | Overdue red banner |

## Design Decisions
- Edit mode swaps the card view out entirely for a clean form — avoids cluttered inline editing
- Priority indicator uses a left-border accent for a subtle but clear visual hierarchy signal
- Overdue indicator uses both a banner and red colouring on the time-remaining pill for double visibility
- Expand/collapse defaults to collapsed for descriptions over 120 chars to keep the card compact

## Accessibility Notes
- Edit form fields all have `<label for="">` associations
- Status select has `aria-label`
- Expand toggle uses `aria-expanded` and `aria-controls`
- Collapsible section has matching `id` and `aria-hidden`
- Time remaining uses `aria-live="polite"`
- Overdue indicator uses `aria-live="assertive"` and `role="alert"`
- Focus trap implemented inside the edit form
- Escape key closes edit mode and delete confirmation
- Full keyboard navigation: Tab → Checkbox → Status control → Expand toggle → Edit → Delete → Save/Cancel (in edit mode)

## Known Limitations
- Tags are not editable in the edit form (could be added in Stage 2)
- Subtasks are not persisted (no localStorage — resets on refresh)
- Edit form does not validate description length visually

## Tech Stack
Plain HTML, CSS, JavaScript — no frameworks or dependencies.
