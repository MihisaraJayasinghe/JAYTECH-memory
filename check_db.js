const Database = require('better-sqlite3');
const path = require('path');

const dbPath = '/Users/hts/Library/Application Support/memory/memory.db';
console.log('Checking database at:', dbPath);

try {
  const db = new Database(dbPath, { readonly: true });
  const stmt = db.prepare('SELECT * FROM records');
  const records = stmt.all();
  console.log(`Found ${records.length} records.`);
  console.log(records);
} catch (error) {
  console.error('Error reading database:', error);
}
