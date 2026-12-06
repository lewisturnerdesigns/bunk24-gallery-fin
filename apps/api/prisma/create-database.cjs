const { existsSync } = require('node:fs');
const { join } = require('node:path');
const { createConnection } = require('mysql2/promise');

async function createDatabase() {
  if (!process.env.DATABASE_URL) {
    const envPath = join(__dirname, '..', '.env');
    if (existsSync(envPath)) {
      process.loadEnvFile(envPath);
    }
  }

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set. Add it to apps/api/.env or the environment.');
  }

  const databaseUrl = new URL(process.env.DATABASE_URL);
  if (!['mysql:', 'mysqls:'].includes(databaseUrl.protocol)) {
    throw new Error('DATABASE_URL must use the mysql:// or mysqls:// protocol.');
  }

  const databaseName = decodeURIComponent(databaseUrl.pathname.replace(/^\/+/, ''));
  if (!databaseName) {
    throw new Error('DATABASE_URL must include a database name in its path.');
  }

  const connectionOptions = {
    host: databaseUrl.hostname,
    port: Number(databaseUrl.port || 3306),
    user: decodeURIComponent(databaseUrl.username),
    password: decodeURIComponent(databaseUrl.password),
  };
  const tlsMode = databaseUrl.searchParams.get('ssl');
  if (tlsMode === 'true' || tlsMode === 'required') {
    connectionOptions.ssl = { rejectUnauthorized: true };
  }

  const connection = await createConnection(connectionOptions);
  try {
    const escapedName = databaseName.replace(/`/g, '``');
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${escapedName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    console.log(`Database "${databaseName}" is ready.`);
  } finally {
    await connection.end();
  }
}

createDatabase().catch((error) => {
  console.error(`Database creation failed: ${error.message}`);
  process.exitCode = 1;
});
