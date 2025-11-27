import { ipcMain } from 'electron';
import { db } from './db';
import { records } from './db/schema';
import { eq, desc } from 'drizzle-orm';

export function setupIPC() {
  ipcMain.handle('get-records', async () => {
    try {
      return await db.select().from(records).orderBy(desc(records.createdAt));
    } catch (error) {
      console.error('Failed to fetch records:', error);
      return [];
    }
  });

  ipcMain.handle('create-record', async (_, record) => {
    try {
      const [newRecord] = await db.insert(records).values(record).returning();
      return newRecord;
    } catch (error) {
      console.error('Failed to create record:', error);
      throw error;
    }
  });

  ipcMain.handle('update-record', async (_, id, updates) => {
    try {
      const [updatedRecord] = await db
        .update(records)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(records.id, id))
        .returning();
      return updatedRecord;
    } catch (error) {
      console.error('Failed to update record:', error);
      throw error;
    }
  });

  ipcMain.handle('delete-record', async (_, id) => {
    try {
      await db.delete(records).where(eq(records.id, id));
      return true;
    } catch (error) {
      console.error('Failed to delete record:', error);
      throw error;
    }
  });
}
