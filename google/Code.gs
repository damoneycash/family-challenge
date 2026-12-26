/**
 * Le petit serveur du January Challenge. Il vit dans la feuille Google (Extensions > Apps Script).
 * @OnlyCurrentDoc
 */

// Compte admin. Ne mets JAMAIS le vrai mot de passe ni son empreinte dans la version publiée sur GitHub.
const ADMIN_USER = "A_REMPLIR";
const ADMIN_SALT = "A_REMPLIR";
const ADMIN_HASH = "A_REMPLIR";

// Doit correspondre à docs/challenge.js : participant, activité, unité de l’objectif.
const GOALS = {
  "marie-claude:run": ["Marie - Claude","Course","km"],
  "marie-claude:swim": ["Marie - Claude","Natation","km"],
  "marie-claude:walk": ["Marie - Claude","Marche","km"],
  "marie-claude:stretching": ["Marie - Claude","Étirements","h"],
  "christophe:walk": ["Christophe","Marche","km"],
  "christophe:cycle": ["Christophe","Vélo","h"],
  "christophe:boca": ["Christophe","Pétanque","wins"],
  "christophe:stretching": ["Christophe","Étirements","h"],
  "manon:walk": ["Manon","Marche","km"],
  "manon:swim": ["Manon","Natation","km"],
  "manon:cycle": ["Manon","Vélo","km"],
  "manon:run": ["Manon","Course","km"],
  "tim:walk": ["Tim","Marche","km"],
  "tim:run": ["Tim","Course","km"],
  "tim:swim": ["Tim","Natation","km"],
  "tim:bike": ["Tim","Vélo","km"],
  "damien:walk": ["Damien","Marche","km"],
  "damien:gym": ["Damien","Salle de sport","h"],
  "damien:run": ["Damien","Course","km"],
  "damien:bike": ["Damien","Vélo","km"],
  "alex:run": ["Alex","Course","km"],
  "alex:walk": ["Alex","Marche","km"],
  "alex:gym": ["Alex","Salle de sport","h"],
  "liann:run": ["Liann","Course","km"],
  "liann:walk": ["Liann","Marche","km"],
  "liann:gym": ["Liann","Salle de sport","h"],
  "liann:stretching": ["Liann","Étirements","h"],
};

const HEADER = ['Date', 'Participant', 'Activité', 'Quantité', 'Unité', 'Objectif', 'Horodatage', 'Identifiant'];
const LIMITS = { km: [0.01, 1000], h: [1, 1440], wins: [1, 100] };
const ZONE = 'Europe/Paris';

function doGet() {
  return answer(() => ({ entries: readEntries(sheet('Activités')) }));
}

function doPost(event) {
  return answer(() => {
    const body = JSON.parse(event.postData.contents);
    if (body.action === 'add') return locked(() => add(body));
    if (body.action === 'login') return login(body);
    if (body.action === 'delete') return locked(() => remove(body));
    throw problem(400, 'Demande inconnue.');
  });
}

// À lancer une seule fois : prépare les onglets et reprend les totaux de l’ancien site.
function installer() {
  const activities = sheet('Activités');
  sheet('Supprimées');
  if (activities.getLastRow() > 1) return;
  write(activities, 'ancien-site-1', 'marie-claude:walk', 6.74, '');
  write(activities, 'ancien-site-2', 'damien:run', 13.17, '');
  write(activities, 'ancien-site-3', 'damien:walk', 6, '');
}

function add(body) {
  const goal = GOALS[body.goalId];
  const amount = body.amount;
  const limits = goal && LIMITS[goal[2]];
  const valid = goal && typeof amount === 'number' && isFinite(amount) && amount >= limits[0] && amount <= limits[1]
    && (goal[2] === 'km' || Math.floor(amount) === amount) && /^[0-9a-f-]{36}$/i.test(body.entryId || '');
  if (!valid) throw problem(400, 'Cette activité n’est pas valide.');
  const activities = sheet('Activités');
  // Un même appui sur « Ajouter » envoyé deux fois compte une fois, et une activité supprimée le reste.
  if (!findRow(activities, body.entryId) && !findRow(sheet('Supprimées'), body.entryId)) {
    write(activities, body.entryId, body.goalId, Math.round(amount * 100) / 100, new Date().toISOString());
  }
  return { entries: readEntries(activities) };
}

// Les lignes supprimées par l’admin vont dans l’onglet « Supprimées ».
function remove(body) {
  if (!/^[0-9a-f-]{36,80}$/.test(body.token || '') || !CacheService.getScriptCache().get('session-' + body.token)) {
    throw problem(401, 'Reconnecte-toi.');
  }
  const activities = sheet('Activités');
  const row = findRow(activities, body.id);
  if (row) {
    const values = activities.getRange(row, 1, 1, HEADER.length).getValues()[0];
    sheet('Supprimées').appendRow(values);
    activities.deleteRow(row);
  }
  return { deleted: body.id };
}

function login(body) {
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('fails')) || 0;
  if (fails >= 20) throw problem(429, 'Trop d’essais. Réessaie dans 10 minutes.');
  const right = String(body.user || '').trim() === ADMIN_USER && fingerprint(String(body.password || '').slice(0, 200)) === ADMIN_HASH;
  if (!right) {
    cache.put('fails', String(fails + 1), 600);
    throw problem(401, 'Pseudo ou mot de passe incorrect.');
  }
  const token = Utilities.getUuid() + '-' + Utilities.getUuid();
  cache.put('session-' + token, '1', 21600);
  return { token: token };
}

function fingerprint(password) {
  let value = ADMIN_SALT + password;
  for (let i = 0; i < 300; i++) {
    value = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8)
      .map((b) => ('0' + (b & 255).toString(16)).slice(-2)).join('');
  }
  return value;
}

function sheet(name) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let found = book.getSheetByName(name);
  if (!found) {
    found = book.insertSheet(name);
    found.getRange('A:C').setNumberFormat('@');
    found.getRange('E:H').setNumberFormat('@');
    found.appendRow(HEADER);
    found.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
    found.setFrozenRows(1);
  }
  return found;
}

function write(target, id, goalId, amount, at) {
  const goal = GOALS[goalId];
  const unit = { h: 'min', wins: 'victoires', km: 'km' }[goal[2]];
  const shown = at ? Utilities.formatDate(new Date(at), ZONE, 'dd/MM/yyyy HH:mm') : 'Ancien site';
  target.appendRow([shown, goal[0], goal[1], amount, unit, goalId, at, id]);
}

function readEntries(source) {
  const last = source.getLastRow();
  if (last < 2) return [];
  return source.getRange(2, 1, last - 1, HEADER.length).getValues()
    .filter((row) => GOALS[row[5]] && Number(row[3]) > 0 && row[7])
    .map((row) => ({ id: String(row[7]), goalId: row[5], amount: Number(row[3]), at: row[6] ? new Date(row[6]).toISOString() : null }));
}

function findRow(source, id) {
  const last = source.getLastRow();
  if (last < 2) return 0;
  const index = source.getRange(2, 8, last - 1, 1).getValues().findIndex((row) => String(row[0]) === String(id));
  return index < 0 ? 0 : index + 2;
}

function locked(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const result = work();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

function problem(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function answer(work) {
  let result;
  try {
    result = work();
  } catch (error) {
    if (!error.status) console.error(error);
    result = { error: error.status ? error.message : 'Le serveur a rencontré un problème.', status: error.status || 500 };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
