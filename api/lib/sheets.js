// api/lib/sheets.js
// Wraps the Google Sheets API for persisting character state, memory log,
// global events, and NPC/contacts. Uses a service account (no OAuth flow).

import { google } from 'googleapis';

function getAuth() {
  const email = process.env.GOOGLE_CLIENT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!email || !key) {
    throw new Error('Missing GOOGLE_CLIENT_EMAIL or GOOGLE_PRIVATE_KEY env vars');
  }
  return new google.auth.JWT({
    email,
    key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

function getSheetsClient() {
  const auth = getAuth();
  return google.sheets({ version: 'v4', auth });
}

const SHEET_ID = () => process.env.GOOGLE_SHEET_ID;

// Ensures the tabs we need exist; safe to call repeatedly (checks first).
async function ensureTabs() {
  const sheets = getSheetsClient();
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID() });
  const existing = new Set(meta.data.sheets.map(s => s.properties.title));

  const required = ['CharacterState', 'MemoryLog', 'EventLog', 'Contacts', 'OpenThreads'];
  const toAdd = required.filter(name => !existing.has(name));

  if (toAdd.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID(),
      requestBody: {
        requests: toAdd.map(title => ({ addSheet: { properties: { title } } })),
      },
    });
  }
  return required;
}

// CharacterState: single row of JSON per active character, keyed by characterId
async function saveCharacterState(characterId, stateObj) {
  const sheets = getSheetsClient();
  await ensureTabs();
  const range = 'CharacterState!A:C';
  const existing = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID(), range });
  const rows = existing.data.values || [];
  const rowIndex = rows.findIndex(r => r[0] === characterId);

  const newRow = [characterId, new Date().toISOString(), JSON.stringify(stateObj)];

  if (rowIndex === -1) {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID(),
      range,
      valueInputOption: 'RAW',
      requestBody: { values: [newRow] },
    });
  } else {
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID(),
      range: `CharacterState!A${rowIndex + 1}:C${rowIndex + 1}`,
      valueInputOption: 'RAW',
      requestBody: { values: [newRow] },
    });
  }
}

async function loadCharacterState(characterId) {
  const sheets = getSheetsClient();
  const range = 'CharacterState!A:C';
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID(), range });
  const rows = res.data.values || [];
  const row = rows.find(r => r[0] === characterId);
  if (!row) return null;
  try {
    return JSON.parse(row[2]);
  } catch {
    return null;
  }
}

// EventLog: append-only, timestamped global world events
async function appendEvent(eventText, category = 'event') {
  const sheets = getSheetsClient();
  await ensureTabs();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID(),
    range: 'EventLog!A:C',
    valueInputOption: 'RAW',
    requestBody: { values: [[new Date().toISOString(), category, eventText]] },
  });
}

async function getRecentEvents(limit = 10) {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID(), range: 'EventLog!A:C' });
  const rows = res.data.values || [];
  return rows.slice(-limit).map(([timestamp, category, text]) => ({ timestamp, category, text }));
}

// MemoryLog: append-only chapter summaries + running story-so-far digest
async function appendMemory(characterId, chapterSummary, openThreads = []) {
  const sheets = getSheetsClient();
  await ensureTabs();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID(),
    range: 'MemoryLog!A:D',
    valueInputOption: 'RAW',
    requestBody: {
      values: [[characterId, new Date().toISOString(), chapterSummary, JSON.stringify(openThreads)]],
    },
  });
}

async function getMemory(characterId) {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID(), range: 'MemoryLog!A:D' });
  const rows = res.data.values || [];
  return rows
    .filter(r => r[0] === characterId)
    .map(([, timestamp, summary, threads]) => ({
      timestamp,
      summary,
      openThreads: JSON.parse(threads || '[]'),
    }));
}

export {
  ensureTabs,
  saveCharacterState,
  loadCharacterState,
  appendEvent,
  getRecentEvents,
  appendMemory,
  getMemory,
};
