import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSeedData } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let memoryDb = null;

export function getDb() {
  if (memoryDb) return memoryDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      const seed = createSeedData();
      if (!parsed.branches) {
        parsed.branches = seed.branches;
        parsed.branchTransfers = seed.branchTransfers;
        parsed.authorizations = seed.authorizations;
        saveDb(parsed);
      }
      memoryDb = parsed;
      return memoryDb;
    } catch {
      memoryDb = createSeedData();
      saveDb(memoryDb);
      return memoryDb;
    }
  }
  memoryDb = createSeedData();
  saveDb(memoryDb);
  return memoryDb;
}

export function saveDb(nextDb = memoryDb) {
  memoryDb = nextDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(memoryDb, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
  return memoryDb;
}

export function resetDb() {
  memoryDb = createSeedData();
  saveDb(memoryDb);
  return memoryDb;
}
