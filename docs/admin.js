import { PARTICIPANTS, TIME_ZONE, entryUnit, findGoal, unitLabel } from './challenge.js';
import { deleteEntry, loadEntries, login } from './api.js';

const $ = (selector) => document.querySelector(selector);
const form = $('#login');
const error = form.querySelector('.error');
const desk = $('#desk');
const status = $('#desk-status');
const list = $('#entries');
const filter = $('#filter');
const number = new Intl.NumberFormat('fr', { maximumFractionDigits: 2 }).format;
const date = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
let token = null;
let entries = [];
try { token = sessionStorage.getItem('admin-token'); } catch { /* storage is optional */ }
const remember = (value) => {
  token = value;
  try { value ? sessionStorage.setItem('admin-token', value) : sessionStorage.removeItem('admin-token'); } catch { /* optional */ }
};

filter.add(new Option('Tout le monde', ''));
for (const person of PARTICIPANTS) filter.add(new Option(person.name, person.id));
filter.addEventListener('change', () => { status.textContent = ''; render(); });

function button(text, className, action) {
  const node = Object.assign(document.createElement('button'), { type: 'button', textContent: text, className });
  node.addEventListener('click', action);
  return node;
}

function render() {
  const shown = entries.filter((e) => findGoal(e.goalId) && (!filter.value || findGoal(e.goalId).person.id === filter.value))
    .sort((a, b) => (b.at ?? '').localeCompare(a.at ?? ''));
  list.replaceChildren(...shown.map((entry) => {
    const goal = findGoal(entry.goalId);
    const what = `${goal.person.name}, ${goal.label.toLowerCase()}, ${number(entry.amount)} ${unitLabel(entryUnit(goal))}`;
    const item = document.createElement('li');
    const when = Object.assign(document.createElement('span'), { className: 'when', textContent: entry.at ? date.format(new Date(entry.at)) : 'Ancien site' });
    const text = document.createElement('span');
    text.append(Object.assign(document.createElement('strong'), { textContent: goal.person.name }), ` ${goal.label} ${number(entry.amount)} ${unitLabel(entryUnit(goal))}`);
    const actions = Object.assign(document.createElement('div'), { className: 'actions' });
    const ask = button('Supprimer', '', () => {
      const sure = button('Oui, supprimer', 'sure', async () => {
        sure.disabled = true;
        try {
          await deleteEntry(entry.id, token);
          entries = entries.filter((e) => e.id !== entry.id);
          render();
          status.textContent = `Activité supprimée : ${what}.`;
        } catch (problem) {
          if (problem.status === 401) return leave('Ta session est terminée. Reconnecte-toi.');
          sure.disabled = false;
          status.textContent = 'Impossible de supprimer cette activité. Réessaie.';
        }
      });
      actions.replaceChildren(sure, button('Garder', 'keep', () => { actions.replaceChildren(ask); ask.focus(); }));
      sure.focus();
    });
    ask.setAttribute('aria-label', `Supprimer ${what}`);
    actions.append(ask);
    item.append(when, text, actions);
    return item;
  }));
  if (!shown.length) status.textContent = 'Aucune activité pour l’instant.';
}

function leave(message = '') {
  remember(null);
  desk.hidden = true;
  form.hidden = false;
  form.reset();
  error.textContent = message;
  error.hidden = !message;
  $('#admin-intro').textContent = 'Connecte-toi pour retirer les activités qui sentent la triche.';
}

async function enter() {
  form.hidden = true;
  desk.hidden = false;
  $('#admin-intro').textContent = 'Une activité supprimée disparaît aussitôt des objectifs et de la course. C’est définitif.';
  status.textContent = 'Chargement des activités…';
  try {
    entries = await loadEntries();
    status.textContent = '';
    render();
  } catch {
    status.textContent = 'Impossible de charger les activités. Recharge la page pour réessayer.';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = form.querySelector('button');
  submit.disabled = true;
  error.hidden = true;
  try {
    const { token: fresh } = await login(form.elements.user.value, form.elements.password.value);
    remember(fresh);
    form.reset();
    await enter();
  } catch (problem) {
    error.textContent = problem.status === 401 || problem.status === 429 ? problem.message : 'Le serveur ne répond pas. Réessaie.';
    error.hidden = false;
  } finally {
    submit.disabled = false;
  }
});
$('#logout').addEventListener('click', () => leave());
if (token) enter();
