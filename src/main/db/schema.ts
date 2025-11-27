import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const records = sqliteTable('records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  content: text('content').notNull(),
  date: text('date').notNull(), // ISO string for the event date
  type: text('type').notNull().default('memo'), // memo, event, log
  tags: text('tags'), // JSON string of tags
  metadata: text('metadata'), // JSON string for extra fields
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(new Date()),
});

export type Record = typeof records.$inferSelect;
export type NewRecord = typeof records.$inferInsert;
