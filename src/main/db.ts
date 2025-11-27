import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'memory.db')
console.log('DATABASE PATH:', dbPath)
const sqlite = new Database(dbPath)

export const records = sqliteTable('records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  content: text('content').notNull(),
  date: text('date').notNull(),
  type: text('type').notNull(),
  tags: text('tags'),
  metadata: text('metadata'),
  createdAt: integer('createdAt').notNull(),
  updatedAt: integer('updatedAt').notNull()
})

export const reminders = sqliteTable('reminders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  dueDate: text('due_date').notNull(),
  isCompleted: integer('is_completed', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at').notNull()
})

export const db = drizzle(sqlite)

// Ensure table exists (simple migration for now)
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    tags TEXT,
    metadata TEXT,
    createdAt INTEGER NOT NULL,
    updatedAt INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    due_date TEXT NOT NULL,
    is_completed INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
`)

export function getRecords() {
  try {
    const stmt = sqlite.prepare('SELECT * FROM records ORDER BY date DESC, createdAt DESC')
    return stmt.all()
  } catch (error) {
    console.error('Failed to get records:', error)
    return []
  }
}

export function createRecord(record: {
  content: string
  date: string
  type: string
  tags?: string[]
  metadata?: any
}) {
  try {
    const now = Date.now()
    
    const stmt = sqlite.prepare(`
      INSERT INTO records (content, date, type, tags, metadata, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    
    const result = stmt.run(
      record.content,
      record.date,
      record.type,
      record.tags ? JSON.stringify(record.tags) : null,
      record.metadata ? JSON.stringify(record.metadata) : null,
      now,
      now
    )
    
    return result.lastInsertRowid
  } catch (error) {
    console.error('Failed to create record:', error)
    throw error
  }
}

export function updateRecord(id: number, updates: Partial<{
  content: string
  date: string
  type: string
  tags: string[]
  metadata: any
}>) {
  const fields: string[] = []
  const values: any[] = []
  
  if (updates.content !== undefined) {
    fields.push('content = ?')
    values.push(updates.content)
  }
  if (updates.date !== undefined) {
    fields.push('date = ?')
    values.push(updates.date)
  }
  if (updates.type !== undefined) {
    fields.push('type = ?')
    values.push(updates.type)
  }
  if (updates.tags !== undefined) {
    fields.push('tags = ?')
    values.push(JSON.stringify(updates.tags))
  }
  if (updates.metadata !== undefined) {
    fields.push('metadata = ?')
    values.push(JSON.stringify(updates.metadata))
  }
  
  fields.push('updatedAt = ?')
  values.push(Date.now())
  values.push(id)
  
  const stmt = sqlite.prepare(`UPDATE records SET ${fields.join(', ')} WHERE id = ?`)
  return stmt.run(...values)
}

export function deleteRecord(id: number) {
  const stmt = sqlite.prepare('DELETE FROM records WHERE id = ?')
  return stmt.run(id)
}

// Reminders CRUD
export function getReminders() {
  try {
    const stmt = sqlite.prepare('SELECT * FROM reminders ORDER BY due_date ASC')
    return stmt.all()
  } catch (error) {
    console.error('Failed to get reminders:', error)
    return []
  }
}

export function createReminder(reminder: {
  title: string
  dueDate: string
}) {
  try {
    const now = Date.now()
    const stmt = sqlite.prepare(`
      INSERT INTO reminders (title, due_date, is_completed, created_at)
      VALUES (?, ?, 0, ?)
    `)
    const result = stmt.run(reminder.title, reminder.dueDate, now)
    return result.lastInsertRowid
  } catch (error) {
    console.error('Failed to create reminder:', error)
    throw error
  }
}

export function updateReminder(id: number, updates: Partial<{
  title: string
  dueDate: string
  isCompleted: boolean
}>) {
  const fields: string[] = []
  const values: any[] = []
  
  if (updates.title !== undefined) {
    fields.push('title = ?')
    values.push(updates.title)
  }
  if (updates.dueDate !== undefined) {
    fields.push('due_date = ?')
    values.push(updates.dueDate)
  }
  if (updates.isCompleted !== undefined) {
    fields.push('is_completed = ?')
    values.push(updates.isCompleted ? 1 : 0)
  }
  
  values.push(id)
  
  const stmt = sqlite.prepare(`UPDATE reminders SET ${fields.join(', ')} WHERE id = ?`)
  return stmt.run(...values)
}

export function deleteReminder(id: number) {
  const stmt = sqlite.prepare('DELETE FROM reminders WHERE id = ?')
  return stmt.run(id)
}
