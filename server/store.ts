import fs from 'fs';
import { createSeedState } from './seed.js';
import { DatabaseState } from './types.js';

const DB_PATH = '/tmp/new-heliouse-db.json';

let memoryState: DatabaseState | null = null;

export function getDb(): DatabaseState {
  if (memoryState) return memoryState;
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      memoryState = JSON.parse(raw) as DatabaseState;
      return memoryState;
    }
  } catch {
    // Fall back to fresh seed state
  }
  memoryState = createSeedState();
  saveDb(memoryState);
  return memoryState;
}

export function saveDb(state: DatabaseState): void {
  memoryState = state;
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Ignore write errors in read-only environments
  }
}

export function resetDb(): DatabaseState {
  const fresh = createSeedState();
  saveDb(fresh);
  return fresh;
}
