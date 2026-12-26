import { API_URL } from './config.js';
import { totalsOf } from './challenge.js';

// Google Apps Script always answers "200", so the real status is inside the message.
// The body is sent as plain text on purpose: anything else would be blocked by the browser.
async function call(data) {
  const response = await fetch(API_URL, data ? { method: 'POST', body: JSON.stringify(data) } : { cache: 'no-store' });
  const body = await response.json();
  if (body.error) throw Object.assign(new Error(body.error), { status: body.status });
  return body;
}

export async function loadEntries() {
  const { entries } = await call();
  if (!Array.isArray(entries)) throw new Error('Unexpected answer');
  return entries;
}
export async function addEntry(entry) {
  const { entries } = await call({ action: 'add', ...entry });
  return { total: totalsOf(entries)[entry.goalId] ?? 0 };
}
export const login = (user, password) => call({ action: 'login', user, password });
export const deleteEntry = (id, token) => call({ action: 'delete', id, token });
