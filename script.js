/* ============================================================
   STAGE 1a — TODO CARD  |  script.js
   ============================================================ */
'use strict';

// ── STATE ─────────────────────────────────────────────────────
const state = {
  title:       'Redesign the Onboarding Flow UI',
  description: 'Update all onboarding screens to match the new design system. Ensure mobile responsiveness, accessible colour contrast, and smooth transitions between each step. This involves reviewing every single screen in the flow, updating typography, spacing, button styles, form inputs, and navigation patterns to align with the latest brand guidelines and accessibility standards.',
  priority:    'High',
  status:      'In Progress',
  dueDate:     new Date('2026-04-17T23:59:00'),
  isDone:      false,
  isEditing:   false,
};

// Backup for cancel
let editBackup = {};

// Description truncation length
const DESC_TRUNCATE = 120;

// ── DOM REFS ──────────────────────────────────────────────────
const card              = document.getElementById('todo-card');
const checkbox          = document.getElementById('toggle-done');
const priorityBadge     = document.getElementById('priority-badge');
const priorityTextEl    = document.getElementById('priority-text-display');
const priorityIndicator = document.getElementById('priority-indicator');
const statusBadge       = document.getElementById('status-badge');
const statusTextEl      = document.getElementById('status-text-display');
const statusControl     = document.getElementById('status-control');
const titleDisplay      = document.getElementById('task-title-display');
const descDisplay       = document.querySelector('[data-testid="test-todo-description"]');
const collapsibleSection= document.getElementById('collapsible-section');
const expandToggle      = document.getElementById('expand-toggle');
const expandToggleText  = document.getElementById('expand-toggle-text');
const dueDateDisplay    = document.getElementById('due-date-display');
const trPill            = document.getElementById('tr-pill');
const trText            = document.getElementById('tr-text');
const overdueIndicator  = document.getElementById('overdue-indicator');
const overdueText       = document.getElementById('overdue-text');
const progressFill      = document.getElementById('progress-fill');
const progressPct       = document.getElementById('progress-pct');
const progressWrap      = document.getElementById('progress-bar-wrap');
const subtaskList       = document.getElementById('subtask-list');
const addSubtaskBtn     = document.getElementById('add-subtask-btn');
const newSubtaskWrap    = document.getElementById('new-subtask-wrap');
const newSubtaskInput   = document.getElementById('new-subtask-input');
const confirmSubBtn     = document.getElementById('confirm-subtask');
const cancelSubBtn      = document.getElementById('cancel-subtask');
const editBtn           = document.getElementById('edit-btn');
const deleteBtn         = document.getElementById('delete-btn');
const deleteConfirm     = document.getElementById('delete-confirm');
const cancelDeleteBtn   = document.getElementById('cancel-delete-btn');
const confirmDeleteBtn  = document.getElementById('confirm-delete-btn');
const cardView          = document.getElementById('card-view');
const editFormWrapper   = document.getElementById('edit-form-wrapper');
const editForm          = document.getElementById('edit-form');
const editTitleInput    = document.getElementById('edit-title-input');
const editDescInput     = document.getElementById('edit-desc-input');
const editPrioritySelect= document.getElementById('edit-priority-select');
const editDueDateInput  = document.getElementById('edit-due-date-input');
const saveEditBtn       = document.getElementById('save-edit-btn');
const cancelEditBtn     = document.getElementById('cancel-edit-btn');
const toast             = document.getElementById('toast');
const confettiCanvas    = document.getElementById('confetti-canvas');
const ctx               = confettiCanvas.getContext('2d');

// ── TOAST ─────────────────────────────────────────────────────
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ── RENDER PRIORITY ───────────────────────────────────────────
function renderPriority(p) {
  const map = {
    High:   { badge:'p-high',   indicator:'pi-high',   label:'Priority: High'   },
    Medium: { badge:'p-medium', indicator:'pi-medium', label:'Priority: Medium' },
    Low:    { badge:'p-low',    indicator:'pi-low',    label:'Priority: Low'    },
  };
  const cfg = map[p] || map.High;
  priorityBadge.className     = `badge ${cfg.badge}`;
  priorityBadge.setAttribute('aria-label', cfg.label);
  priorityTextEl.textContent  = p;
  priorityIndicator.className = `priority-indicator ${cfg.indicator}`;
}

// ── RENDER STATUS ─────────────────────────────────────────────
function renderStatus(s) {
  const map = {
    'Pending':     { cls:'badge s-pending',  label:'Status: Pending'     },
    'In Progress': { cls:'badge s-progress', label:'Status: In Progress' },
    'Done':        { cls:'badge s-done',     label:'Status: Done'        },
  };
  const cfg = map[s] || map['In Progress'];
  statusBadge.className = cfg.cls;
  statusBadge.setAttribute('aria-label', cfg.label);
  statusTextEl.textContent = s;
  // Keep select in sync
  statusControl.value = s;
  // Keep checkbox in sync
  checkbox.checked = (s === 'Done');
  // Card done class
  card.classList.toggle('is-done', s === 'Done');
  // Stop/start time updates
  if (s === 'Done') {
    trText.textContent = 'Completed';
    trPill.className = 'info-pill tr-ok';
    overdueIndicator.classList.remove('visible');
    overdueIndicator.setAttribute('aria-hidden', 'true');
  } else {
    updateTimeRemaining();
  }
}

// ── RENDER DESCRIPTION (expand/collapse) ─────────────────────
function renderDescription() {
  const full = state.description;
  if (full.length <= DESC_TRUNCATE) {
    descDisplay.textContent = full;
    expandToggle.style.display = 'none';
    collapsibleSection.style.display = 'none';
    return;
  }
  // Split: show first chunk, hide rest
  const visible = full.slice(0, DESC_TRUNCATE) + '…';
  const hidden  = full.slice(DESC_TRUNCATE);
  descDisplay.textContent = visible;
  collapsibleSection.textContent = hidden;
  expandToggle.style.display = 'inline-flex';
  collapsibleSection.style.display = '';

  // Reset collapsed state
  expandToggle.setAttribute('aria-expanded', 'false');
  collapsibleSection.classList.remove('open');
  collapsibleSection.setAttribute('aria-hidden', 'true');
  expandToggleText.textContent = 'Show more';
}

// ── EXPAND / COLLAPSE ─────────────────────────────────────────
expandToggle.addEventListener('click', () => {
  const expanded = expandToggle.getAttribute('aria-expanded') === 'true';
  if (expanded) {
    expandToggle.setAttribute('aria-expanded', 'false');
    collapsibleSection.classList.remove('open');
    collapsibleSection.setAttribute('aria-hidden', 'true');
    expandToggleText.textContent = 'Show more';
    expandToggle.setAttribute('aria-label', 'Show more description');
  } else {
    expandToggle.setAttribute('aria-expanded', 'true');
    collapsibleSection.classList.add('open');
    collapsibleSection.setAttribute('aria-hidden', 'false');
    expandToggleText.textContent = 'Show less';
    expandToggle.setAttribute('aria-label', 'Show less description');
  }
});

// ── TIME REMAINING ────────────────────────────────────────────
function updateTimeRemaining() {
  if (state.status === 'Done') return;

  const diff = state.dueDate - Date.now();
  const abs  = Math.abs(diff);
  const mins = Math.floor(abs / 60_000);
  const hrs  = Math.floor(abs / 3_600_000);
  const days = Math.floor(abs / 86_400_000);
  let label, cls;
  let isOverdue = false;

  if (diff <= 0) {
    isOverdue = true;
    cls = 'info-pill tr-late';
    if (mins < 1)       label = 'Overdue just now';
    else if (hrs  < 1)  label = `Overdue by ${mins} min${mins>1?'s':''}`;
    else if (days < 1)  label = `Overdue by ${hrs} hr${hrs>1?'s':''}`;
    else                label = `Overdue by ${days} day${days>1?'s':''}`;
  } else {
    cls = 'info-pill';
    if (mins < 1)        { label = 'Due now!';                              cls += ' tr-late'; isOverdue=true; }
    else if (hrs  < 1)   { label = `Due in ${mins} min${mins>1?'s':''}`;   cls += ' tr-warn'; }
    else if (days < 1)   { label = `Due in ${hrs} hr${hrs>1?'s':''}`;      cls += ' tr-warn'; }
    else if (days === 1) { label = 'Due in 1 day';                         cls += ' tr-warn'; }
    else if (days <= 3)  { label = `Due in ${days} days`;                  cls += ' tr-warn'; }
    else                 { label = `Due in ${days} days`;                  cls += ' tr-ok';   }
  }

  trText.textContent = label;
  trPill.className   = cls;

  // Overdue indicator
  if (isOverdue) {
    overdueText.textContent = label;
    overdueIndicator.classList.add('visible');
    overdueIndicator.setAttribute('aria-hidden', 'false');
    document.querySelector('.date-row').classList.add('overdue-date');
  } else {
    overdueIndicator.classList.remove('visible');
    overdueIndicator.setAttribute('aria-hidden', 'true');
    document.querySelector('.date-row').classList.remove('overdue-date');
  }
}

updateTimeRemaining();
setInterval(() => { if (state.status !== 'Done') updateTimeRemaining(); }, 30_000);

// ── DUE DATE DISPLAY ──────────────────────────────────────────
function renderDueDate() {
  const d = state.dueDate;
  const formatted = d.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  dueDateDisplay.textContent = `Due ${formatted}`;
  dueDateDisplay.setAttribute('datetime', d.toISOString().slice(0,10));
}
renderDueDate();

// ── CHECKBOX ──────────────────────────────────────────────────
checkbox.addEventListener('change', () => {
  if (checkbox.checked) {
    state.status = 'Done';
    state.isDone = true;
    renderStatus('Done');
    launchConfetti();
    showToast('🎉 Task completed!');
  } else {
    state.status = 'Pending';
    state.isDone = false;
    renderStatus('Pending');
    showToast('↩ Task reopened');
  }
});

// ── STATUS CONTROL ────────────────────────────────────────────
statusControl.addEventListener('change', () => {
  const s = statusControl.value;
  state.status = s;
  state.isDone = (s === 'Done');
  renderStatus(s);
  if (s === 'Done') launchConfetti();
  showToast(`Status → ${s}`);
});

// ── PROGRESS BAR ──────────────────────────────────────────────
function updateProgress() {
  const all     = subtaskList.querySelectorAll('.sub-check');
  const checked = subtaskList.querySelectorAll('.sub-check:checked');
  const pct     = all.length === 0 ? 0 : Math.round((checked.length / all.length) * 100);
  progressFill.style.width = pct + '%';
  progressPct.textContent  = pct + '%';
  progressWrap.setAttribute('aria-valuenow', pct);
  progressFill.style.background = pct === 100 && all.length > 0
    ? 'linear-gradient(90deg,#4ade80,#06b6d4)'
    : 'linear-gradient(90deg,#7c3aed,#06b6d4)';
}

// ── SUBTASKS ──────────────────────────────────────────────────
function attachSubtaskEvents(item) {
  item.querySelector('.sub-check').addEventListener('change', () => {
    updateProgress();
    checkAllSubtasksDone();
  });
  item.querySelector('.subtask-del').addEventListener('click', () => {
    item.style.transition = 'opacity .25s, transform .25s';
    item.style.opacity = '0'; item.style.transform = 'translateX(16px)';
    setTimeout(() => { item.remove(); updateProgress(); }, 250);
  });
}
subtaskList.querySelectorAll('.subtask-item').forEach(attachSubtaskEvents);
updateProgress();

function checkAllSubtasksDone() {
  const all     = subtaskList.querySelectorAll('.sub-check');
  const checked = subtaskList.querySelectorAll('.sub-check:checked');
  if (all.length > 0 && checked.length === all.length && state.status !== 'Done') {
    state.status = 'Done'; state.isDone = true;
    checkbox.checked = true;
    renderStatus('Done'); launchConfetti();
    showToast('🎉 All subtasks done!');
  }
}

addSubtaskBtn.addEventListener('click', () => {
  newSubtaskWrap.classList.add('open');
  newSubtaskWrap.setAttribute('aria-hidden', 'false');
  newSubtaskInput.focus();
});

function createSubtask() {
  const text = newSubtaskInput.value.trim();
  if (!text) return;
  const id = 'sub-' + Date.now();
  const li = document.createElement('li');
  li.className = 'subtask-item';
  li.innerHTML = `
    <input type="checkbox" id="${id}" class="sub-check" aria-label="Subtask: ${text}" />
    <label for="${id}">${text}</label>
    <button class="subtask-del" aria-label="Remove subtask">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>`;
  subtaskList.appendChild(li);
  attachSubtaskEvents(li);
  updateProgress();
  newSubtaskInput.value = '';
  hideNewSubtask();
  showToast('Subtask added');
}

cancelSubBtn.addEventListener('click', hideNewSubtask);
confirmSubBtn.addEventListener('click', createSubtask);
newSubtaskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter')  createSubtask();
  if (e.key === 'Escape') hideNewSubtask();
});
function hideNewSubtask() {
  newSubtaskWrap.classList.remove('open');
  newSubtaskWrap.setAttribute('aria-hidden', 'true');
  newSubtaskInput.value = '';
}

// ── EDIT MODE ─────────────────────────────────────────────────
function openEditMode() {
  // Backup current state
  editBackup = { ...state };

  // Populate form
  editTitleInput.value = state.title;
  editDescInput.value  = state.description;
  editPrioritySelect.value = state.priority;
  editDueDateInput.value   = state.dueDate.toISOString().slice(0, 10);

  // Swap views
  cardView.style.display = 'none';
  editFormWrapper.classList.add('open');
  editFormWrapper.setAttribute('aria-hidden', 'false');
  state.isEditing = true;

  // Focus first field
  setTimeout(() => editTitleInput.focus(), 50);
  showToast('✏️ Edit mode');
}

function closeEditMode(save) {
  if (save) {
    const newTitle    = editTitleInput.value.trim();
    const newDesc     = editDescInput.value.trim();
    const newPriority = editPrioritySelect.value;
    const newDateVal  = editDueDateInput.value;

    if (!newTitle) { editTitleInput.focus(); return; }

    state.title       = newTitle;
    state.description = newDesc || state.description;
    state.priority    = newPriority;
    if (newDateVal) state.dueDate = new Date(newDateVal + 'T23:59:00');

    // Update display
    titleDisplay.textContent = state.title;
    renderDescription();
    renderPriority(state.priority);
    renderDueDate();
    updateTimeRemaining();
    showToast('💾 Changes saved!');
  } else {
    // Restore backup
    Object.assign(state, editBackup);
    showToast('Edit cancelled');
  }

  // Swap back
  editFormWrapper.classList.remove('open');
  editFormWrapper.setAttribute('aria-hidden', 'true');
  cardView.style.display = '';
  state.isEditing = false;

  // Return focus to edit button
  setTimeout(() => editBtn.focus(), 50);
}

editBtn.addEventListener('click', openEditMode);
saveEditBtn.addEventListener('click', () => closeEditMode(true));
cancelEditBtn.addEventListener('click', () => closeEditMode(false));

// Keyboard: Escape closes edit mode
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (state.isEditing) closeEditMode(false);
    if (deleteConfirm.classList.contains('open')) cancelDeleteBtn.click();
  }
});

// Focus trap inside edit form
editFormWrapper.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const focusable = editFormWrapper.querySelectorAll(
    'input, textarea, select, button, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last  = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault(); last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault(); first.focus();
  }
});

// ── DELETE ────────────────────────────────────────────────────
deleteBtn.addEventListener('click', () => {
  deleteConfirm.classList.add('open');
  deleteConfirm.setAttribute('aria-hidden', 'false');
  confirmDeleteBtn.focus();
});
cancelDeleteBtn.addEventListener('click', () => {
  deleteConfirm.classList.remove('open');
  deleteConfirm.setAttribute('aria-hidden', 'true');
  deleteBtn.focus();
});
confirmDeleteBtn.addEventListener('click', () => {
  card.style.transition = 'opacity .4s, transform .4s';
  card.style.opacity = '0'; card.style.transform = 'scale(.95) translateY(12px)';
  showToast('🗑️ Task deleted');
  setTimeout(() => card.style.display = 'none', 420);
});

// ── CONFETTI ──────────────────────────────────────────────────
let particles = [];
const COLORS = ['#7c3aed','#a855f7','#06b6d4','#4ade80','#fbbf24','#f87171','#818cf8'];
function rnd(a, b) { return a + Math.random() * (b - a); }

function resizeCanvas() {
  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function launchConfetti() {
  resizeCanvas(); particles = [];
  for (let i = 0; i < 110; i++) {
    particles.push({
      x: rnd(0, confettiCanvas.width), y: rnd(-20, -120),
      r: rnd(4, 9), d: rnd(1, 3),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      angle: 0, spin: rnd(-.08, .08), tilt: rnd(-10, 10),
    });
  }
  animateConfetti();
}
function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  particles.forEach(p => {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.r/2, -p.r/2, p.r, p.r * .5);
    ctx.restore();
    p.y += p.d * 3.5; p.x += Math.sin(p.angle) * 1.5;
    p.angle += p.spin; p.d += .01;
  });
  particles = particles.filter(p => p.y < confettiCanvas.height + 20);
  if (particles.length > 0) requestAnimationFrame(animateConfetti);
  else ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

// ── INIT ──────────────────────────────────────────────────────
renderPriority(state.priority);
renderStatus(state.status);
renderDescription();
