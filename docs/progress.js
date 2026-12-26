import { PARTICIPANTS, entryLimits, entryUnit, totalsOf, unitLabel } from './challenge.js';
import { addEntry, loadEntries } from './api.js';

const template = document.querySelector('#progress-form');
const progressState = document.querySelector('#progress-state');
const retry = progressState.querySelector('button');
const grid = document.querySelector('.goal-grid');
const nav = document.querySelector('.member-nav');
const format = new Intl.NumberFormat('fr', { maximumFractionDigits: 2 }).format;
const goals = new Map();
const fieldsets = [];

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showTotal(goal, amount) {
  goal.logged.textContent = `${format(amount)} / `;
  goal.completed.hidden = amount + 1e-6 < goal.target;
}

PARTICIPANTS.forEach((person, index) => {
  const link = make('a', '', person.name);
  link.href = `#${person.id}`;
  nav.append(link);

  const card = make('article', 'goal-card');
  card.id = person.id;
  card.setAttribute('aria-labelledby', `${person.id}-name`);
  const header = make('header', 'card-header');
  const face = make('span', `face f${index + 1}`, person.initials);
  const title = make('h3', '', person.name);
  const number = make('span', 'card-index', String(index + 1).padStart(2, '0'));
  face.ariaHidden = number.ariaHidden = 'true';
  title.id = `${person.id}-name`;
  header.append(face, title, number);
  const list = make('dl', 'goal-list');
  card.append(header, list);

  const form = template.content.firstElementChild.cloneNode(true);
  const fieldset = form.querySelector('fieldset');
  const { activity, amount } = form.elements;
  const unitHint = form.querySelector('.entry-unit');
  const status = form.querySelector('.entry-status');
  let pending;
  form.setAttribute('aria-label', `Ajouter une activité pour ${person.name}`);

  for (const goal of person.goals) {
    const id = `${person.id}:${goal.key}`;
    const row = make('div');
    const term = make('dt', '', goal.label);
    const target = make('dd');
    const logged = make('span', 'logged-amount');
    const completed = make('span', 'goal-complete', ' · Objectif atteint');
    completed.hidden = true;
    term.append(completed);
    target.append(logged, `${goal.target} `, make('span', '', unitLabel(goal.unit)));
    row.append(term, target);
    list.append(row);
    goals.set(id, { ...goal, logged, completed });
    activity.add(new Option(goal.label, id));
  }

  function updateUnit() {
    const goal = goals.get(activity.value);
    const limits = entryLimits(goal);
    unitHint.textContent = `(${unitLabel(entryUnit(goal))})`;
    Object.assign(amount, { min: limits.min, max: limits.max, step: limits.step });
    amount.inputMode = limits.step === 1 ? 'numeric' : 'decimal';
  }
  activity.addEventListener('change', () => {
    updateUnit();
    amount.value = '';
    status.textContent = '';
  });
  updateUnit();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (fieldset.disabled || !form.reportValidity()) return;
    const goalId = activity.value;
    const value = amount.valueAsNumber;
    const goal = goals.get(goalId);
    pending = pending?.goalId === goalId && pending.amount === value
      ? pending : { goalId, amount: value, entryId: crypto.randomUUID() };

    fieldset.disabled = true;
    status.removeAttribute('data-error');
    status.textContent = 'Enregistrement…';
    try {
      const { total } = await addEntry(pending);
      if (!Number.isFinite(total)) throw new Error();
      showTotal(goal, total);
      status.textContent = `Ajouté : ${format(value)} ${value === 1 && goal.unit === 'wins' ? 'victoire' : unitLabel(entryUnit(goal))}.${total + 1e-6 >= goal.target ? ' Objectif atteint !' : ''}`;
      amount.value = '';
      pending = undefined;
    } catch {
      status.setAttribute('data-error', '');
      status.textContent = 'L’enregistrement n’a pas pu être confirmé. Appuie encore sur Ajouter.';
    } finally {
      fieldset.disabled = false;
    }
  });

  fieldsets.push(fieldset);
  card.append(form);
  grid.append(card);
});

// The cards are created here, so a link like index.html#liann needs a hand.
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

async function loadProgress() {
  progressState.hidden = false;
  progressState.removeAttribute('data-error');
  retry.hidden = true;
  const status = progressState.querySelector('[role="status"]');
  status.textContent = 'Chargement des activités…';
  try {
    const totals = totalsOf(await loadEntries());
    for (const [id, goal] of goals) showTotal(goal, totals[id] ?? 0);
    for (const fieldset of fieldsets) fieldset.disabled = false;
    progressState.hidden = true;
  } catch {
    progressState.setAttribute('data-error', '');
    status.textContent = 'Impossible de charger les activités.';
    retry.hidden = false;
  }
}
retry.addEventListener('click', loadProgress);
loadProgress();
