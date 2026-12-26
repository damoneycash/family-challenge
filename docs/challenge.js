// The one place where participants, goals and dates live.
// Used by every page AND by the server, so a change here applies everywhere.
const g = (key, label, target, unit) => ({ key, label, target, unit });

export const START_DAY = '2026-12-25';
export const END_DAY = '2027-01-31';
export const TIME_ZONE = 'Europe/Paris';

export const PARTICIPANTS = [
  { id: 'marie-claude', name: 'Marie - Claude', initials: 'MC', color: '#f07ab4',
    goals: [g('run', 'Course', 45, 'km'), g('swim', 'Natation', 8, 'km'), g('walk', 'Marche', 300, 'km'), g('stretching', 'Étirements', 5, 'h')] },
  { id: 'christophe', name: 'Christophe', initials: 'C', color: '#f58a3c',
    goals: [g('walk', 'Marche', 170, 'km'), g('cycle', 'Vélo', 6, 'h'), g('boca', 'Pétanque', 10, 'wins'), g('stretching', 'Étirements', 5, 'h')] },
  { id: 'manon', name: 'Manon', initials: 'M', color: '#5aa9ee',
    goals: [g('walk', 'Marche', 220, 'km'), g('swim', 'Natation', 25, 'km'), g('cycle', 'Vélo', 250, 'km'), g('run', 'Course', 60, 'km')] },
  { id: 'tim', name: 'Tim', initials: 'T', color: '#a98af0',
    goals: [g('walk', 'Marche', 80, 'km'), g('run', 'Course', 500, 'km'), g('swim', 'Natation', 5, 'km'), g('bike', 'Vélo', 100, 'km')] },
  { id: 'damien', name: 'Damien', initials: 'D', color: '#f7cf3d',
    goals: [g('walk', 'Marche', 90, 'km'), g('gym', 'Salle de sport', 10, 'h'), g('run', 'Course', 160, 'km'), g('bike', 'Vélo', 120, 'km')] },
  { id: 'alex', name: 'Alex', initials: 'A', color: '#ee6459',
    goals: [g('run', 'Course', 100, 'km'), g('walk', 'Marche', 100, 'km'), g('gym', 'Salle de sport', 10, 'h')] },
  { id: 'liann', name: 'Liann', initials: 'L', color: '#35c4b5',
    goals: [g('run', 'Course', 30, 'km'), g('walk', 'Marche', 90, 'km'), g('gym', 'Salle de sport', 15, 'h'), g('stretching', 'Étirements', 5, 'h')] },
];

const GOALS = new Map(PARTICIPANTS.flatMap((p) => p.goals.map((goal) => [`${p.id}:${goal.key}`, { ...goal, person: p }])));
export const findGoal = (goalId) => GOALS.get(goalId);

// Time goals are shown in hours but typed in minutes, as the official rules say.
export const entryUnit = (goal) => (goal.unit === 'h' ? 'min' : goal.unit);
// What people read: 'wins' is only the internal name.
export const unitLabel = (unit) => (unit === 'wins' ? 'victoires' : unit);
export const inGoalUnit = (goal, amount) => (goal.unit === 'h' ? amount / 60 : amount);
export const entryLimits = (goal) => ({
  km: { min: 0.01, max: 1000, step: 0.01 },
  h: { min: 1, max: 1440, step: 1 },
  wins: { min: 1, max: 100, step: 1 },
}[goal.unit]);

export function isValidAmount(goal, amount) {
  const { min, max, step } = entryLimits(goal);
  return typeof amount === 'number' && Number.isFinite(amount) && amount >= min && amount <= max
    && (step !== 1 || Number.isInteger(amount));
}

export function totalsOf(entries) {
  const totals = {};
  for (const e of entries) {
    const goal = findGoal(e.goalId);
    if (goal) totals[e.goalId] = (totals[e.goalId] ?? 0) + inGoalUnit(goal, e.amount);
  }
  return totals;
}

// 0 to 1: the average of a person's goals, each capped at 100 %.
export function progressOf(person, totals) {
  const parts = person.goals.map((goal) => Math.min(1, (totals[`${person.id}:${goal.key}`] ?? 0) / goal.target + 1e-9));
  const value = parts.reduce((a, b) => a + b, 0) / parts.length;
  return value > 1 - 1e-6 ? 1 : value < 1e-6 ? 0 : value;
}
