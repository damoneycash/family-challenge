import { END_DAY, PARTICIPANTS, START_DAY, TIME_ZONE, entryUnit, findGoal, progressOf, totalsOf, unitLabel } from './challenge.js';
import { loadEntries } from './api.js';
import { createGarden, slugIcon } from './garden.js';

const $ = (selector) => document.querySelector(selector);
const state = $('#progress-state');
const retry = state.querySelector('button');
const note = $('#race-note');
const replay = $('#replay');
const who = $('#who');
const number = new Intl.NumberFormat('fr', { maximumFractionDigits: 2 }).format;
const short = new Intl.NumberFormat('fr', { maximumFractionDigits: 1 }).format;
const percent = (value) => `${value > 0 && value < 0.01 ? '<1' : Math.floor(value * 100 + 1e-6)} %`;
const plural = (n, one, many = `${one}s`) => `${n} ${n < 2 ? one : many}`;

const DAY = 86400e3;
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const timeFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' });
const longDay = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
const shortDay = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const ordinal = (text) => text.replace(/\b1 (?=\D)/, '1er ');
const dayOf = (date) => dayFormat.format(date);
const asDate = (day) => new Date(`${day}T00:00:00Z`);
const nextDay = (day) => new Date(asDate(day).getTime() + DAY).toISOString().slice(0, 10);
const daysBetween = (from, to) => { const list = []; for (let d = from; d <= to; d = nextDay(d)) list.push(d); return list; };

let entries = [];
let busy = false;
let loaded = false;
const garden = createGarden($('#garden'), (id) => choose(id, true));
const progressUpTo = (day) => {
  const totals = totalsOf(entries.filter((e) => !e.at || !day || dayOf(new Date(e.at)) <= day));
  return new Map(PARTICIPANTS.map((p) => [p.id, progressOf(p, totals)]));
};

for (const person of PARTICIPANTS) who.add(new Option(person.name, person.id));

function ranking() {
  const progress = progressUpTo();
  const order = PARTICIPANTS.map((person) => ({ person, value: progress.get(person.id) })).sort((a, b) => b.value - a.value);
  order.forEach((row) => { row.place = order.findIndex((r) => Math.abs(r.value - row.value) < 1e-9) + 1; });
  return order;
}

function mood({ value, place }, count) {
  if (value >= 1) return 'Arrivée au chou. Dégustation en cours.';
  if (!count) return 'Digère encore la bûche. N’a pas quitté la ligne de départ.';
  if (place === 1) return 'En tête, et tout le monde glisse dans sa bave.';
  if (value >= 0.75) return 'A survécu au Désert de Sel et sent déjà le chou.';
  if (value >= 0.5) return 'Plus de la moitié. Les antennes pointent dans la bonne direction.';
  if (value >= 0.25) return 'A trouvé son rythme. Pour une limace, c’est presque un sprint.';
  if (place === PARTICIPANTS.length) return 'En queue de peloton pour l’instant. La limace est un animal patient.';
  return 'C’est parti, et ça glisse bien.';
}

function renderStandings() {
  $('#standings').innerHTML = ranking().map(({ person, value, place }) => `<li><button type="button" data-id="${person.id}" style="--who:${person.color}">
    <span class="place">${place}</span>${slugIcon(person)}<strong>${person.name}</strong>
    <span class="meter"><i style="width:${(value * 100).toFixed(2)}%"></i></span><span class="pct">${percent(value)}</span></button></li>`).join('');
  for (const { person, value, place } of ranking()) garden.describe(person.id, `${person.name}: ${percent(value)}, place n° ${place}`);
}
$('#standings').addEventListener('click', (event) => {
  const row = event.target.closest('button');
  if (row) choose(row.dataset.id, true);
});

function bestStreak(days) {
  let best = 0; let run = 0; let previous = null;
  for (const day of [...days].sort()) { run = previous && nextDay(previous) === day ? run + 1 : 1; best = Math.max(best, run); previous = day; }
  return best;
}

function renderProfile() {
  if (!loaded) return;
  const person = PARTICIPANTS.find((p) => p.id === who.value);
  const mine = entries.filter((e) => findGoal(e.goalId)?.person.id === person.id);
  const dated = mine.filter((e) => e.at).sort((a, b) => b.at.localeCompare(a.at));
  const carried = mine.filter((e) => !e.at);
  const totals = totalsOf(mine);
  const row = ranking().find((r) => r.person === person);
  const perDay = new Map();
  for (const e of dated) { const d = dayOf(new Date(e.at)); perDay.set(d, [...(perDay.get(d) ?? []), e]); }
  const today = dayOf(new Date());
  const daysLeft = today > END_DAY ? 0 : daysBetween(today, END_DAY).length;

  const targets = person.goals.map((goal) => {
    const total = totals[`${person.id}:${goal.key}`] ?? 0;
    const share = Math.min(1, total / goal.target + 1e-9);
    const left = Math.max(0, goal.target - total);
    const sessions = mine.filter((e) => e.goalId === `${person.id}:${goal.key}`);
    const biggest = Math.max(0, ...sessions.map((e) => e.amount));
    const pace = goal.unit === 'h' ? `${Math.ceil((left * 60) / daysLeft)} min` : `${short(left / daysLeft)} km`;
    const advice = left < 1e-6 ? 'Objectif atteint.'
      : !daysLeft ? `Il manquait ${number(left)} ${unitLabel(goal.unit)} à l’arrivée.`
        : goal.unit === 'wins' ? `Encore ${plural(left, 'victoire')}.`
          : `Encore ${number(left)} ${goal.unit}, soit environ ${pace} par jour jusqu’au 31 janvier.`;
    const record = sessions.length > 1 ? ` Record : ${number(biggest)} ${unitLabel(entryUnit(goal))}.` : '';
    return `<div class="target"><div class="target-line"><span>${goal.label}</span><b>${number(total)} / ${goal.target} ${unitLabel(goal.unit)}</b></div>
      <div class="meter" role="img" aria-label="${percent(share)} fait"><i style="width:${(share * 100).toFixed(2)}%"></i></div><small>${advice}${record}</small></div>`;
  }).join('');

  const first = [START_DAY, ...perDay.keys()].sort()[0];
  const last = [END_DAY, ...perDay.keys()].sort().at(-1);
  const blanks = (asDate(first).getUTCDay() + 6) % 7;
  const calendar = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map((d) => `<span class="dow">${d}</span>`).join('')
    + '<span class="blank"></span>'.repeat(blanks)
    + daysBetween(first, last).map((day) => {
      const count = perDay.get(day)?.length ?? 0;
      const label = `${ordinal(shortDay.format(asDate(day)))} : ${count ? plural(count, 'activité') : 'rien de publié'}`;
      return `<span class="${count ? 'on' : ''}${count > 1 ? ' lots' : ''}${day === today ? ' today' : ''}" title="${label}">${Number(day.slice(8))}<i hidden>${label}</i></span>`;
    }).join('');

  const line = (e, when) => {
    const goal = findGoal(e.goalId);
    return `<li>${when}<span>${goal.label}</span><b>${number(e.amount)} ${e.amount === 1 && goal.unit === 'wins' ? 'victoire' : unitLabel(entryUnit(goal))}</b></li>`;
  };
  const log = [...perDay].map(([day, list]) => `<li><h5>${ordinal(longDay.format(asDate(day)))}</h5><ul>${list.map((e) => line(e, `<time datetime="${e.at}">${timeFormat.format(new Date(e.at))}</time>`)).join('')}</ul></li>`).join('')
    + (carried.length ? `<li><h5>Avant le nouveau site (date non conservée)</h5><ul>${carried.map((e) => line(e, '<span class="when"></span>')).join('')}</ul></li>` : '');

  const profile = $('#profile');
  profile.style.setProperty('--who', person.color);
  profile.innerHTML = `<div class="profile-head">${slugIcon(person)}<div><h3>${person.name}</h3><p>${mood(row, mine.length)}</p>
      <dl class="facts"><div><dt>Place</dt><dd>${row.place} sur ${PARTICIPANTS.length}</dd></div><div><dt>Du parcours</dt><dd>${percent(row.value)}</dd></div>
      <div><dt>Activités</dt><dd>${mine.length}</dd></div><div><dt>Jours actifs</dt><dd>${perDay.size}</dd></div><div><dt>Meilleure série</dt><dd>${plural(bestStreak(perDay.keys()), 'jour')}</dd></div></dl></div></div>
    <div class="panels"><div class="panel"><h4>Objectifs</h4>${targets}</div>
      <div class="panel"><h4>Jours actifs</h4><div class="calendar">${calendar}</div><p class="hint">Les jours colorés ont une activité. Une couleur plus vive : plusieurs dans la journée.</p></div></div>
    <div class="panel"><h4>Tout ce qui a été publié</h4>${log ? `<ol class="log">${log}</ol>` : `<p class="empty">Rien pour l’instant. La première activité de ${person.name} apparaîtra ici avec sa date.</p>`}</div>`;
}

function choose(id, scroll) {
  who.value = id;
  garden.pick(id);
  history.replaceState(null, '', `#${id}`);
  renderProfile();
  if (scroll) $('#closer').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
who.addEventListener('change', () => choose(who.value));

function summary() {
  const [first, second] = ranking();
  if (!entries.length) return 'Personne n’a bougé. La première activité prend la tête.';
  if (first.value === second.value) return 'Égalité en tête de course.';
  return first.value >= 1 ? `${first.person.name} a atteint le chou.` : `${first.person.name} est en tête avec ${percent(first.value)}.`;
}

replay.addEventListener('click', async () => {
  if (busy) return;
  busy = true; replay.disabled = true;
  await garden.moveTo(new Map());
  const days = daysBetween(START_DAY, [START_DAY, [dayOf(new Date()), END_DAY].sort()[0]].sort()[1]);
  const step = Math.max(260, Math.min(1600, 9000 / days.length));
  for (const day of days) {
    note.textContent = ordinal(shortDay.format(asDate(day)));
    await garden.moveTo(progressUpTo(day), step);
  }
  await garden.moveTo(progressUpTo());
  note.textContent = summary();
  busy = false; replay.disabled = false;
});

async function load() {
  state.hidden = false; state.removeAttribute('data-error'); retry.hidden = true;
  const status = state.querySelector('[role="status"]');
  status.textContent = 'Réveil des limaces…';
  try {
    entries = (await loadEntries()).filter((e) => findGoal(e.goalId));
    loaded = true;
    state.hidden = true;
    renderStandings();
    choose(PARTICIPANTS.some((p) => p.id === location.hash.slice(1)) ? location.hash.slice(1) : ranking()[0].person.id);
    note.textContent = summary();
    busy = true;
    await garden.moveTo(progressUpTo(), 2400);
    busy = false; replay.disabled = false;
  } catch (problem) {
    console.error(problem);
    state.setAttribute('data-error', '');
    status.textContent = 'Impossible de charger la course.';
    retry.hidden = false;
  }
}
retry.addEventListener('click', load);
addEventListener('resize', () => {
  if (!garden.refit()) return;
  garden.moveTo(progressUpTo());
  if (loaded) { renderStandings(); garden.pick(who.value); }
});
load();
