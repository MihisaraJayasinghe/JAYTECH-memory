import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import { app } from 'electron';
import path from 'path';

const dbPath = app.isPackaged
  ? path.join(app.getPath('userData'), 'memory.db')
  : path.join(__dirname, '../../memory.db');

const sqlite = new Database(dbPath);
export const db = drizzle(sqlite, { schema });

// Helper to initialize DB (run migrations or ensure tables exist)
// For simplicity in this local app, we might just use push or manual migration on startup if needed.
// But better-sqlite3 + drizzle usually needs migrations.
// For now, we'll assume we run `drizzle-kit push` during dev or handle it.
