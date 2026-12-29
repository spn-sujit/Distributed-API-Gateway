import { pool } from '../config/database.js';

try {
  const result = await pool.query('SELECT 1 AS connected');
  console.log(`Database connection succeeded (SELECT returned ${result.rows[0].connected}).`);
} catch (error) {
  console.error(`Database connection failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
