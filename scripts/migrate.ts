import { syncDatabase } from '../lib/db/models';

async function migrate() {
  try {
    console.log('Starting database migration...');
    await syncDatabase();
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
