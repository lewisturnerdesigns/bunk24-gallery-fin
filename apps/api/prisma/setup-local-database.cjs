const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const mysql = require('mysql2/promise');

const databaseName = 'bunk24_db';
const appUser = 'bunk24_app';
const databaseHost = '127.0.0.1';
const databasePort = 3306;
const adminUser = process.env.MYSQL_ADMIN_USER || 'root';
const adminPassword = process.env.MYSQL_ADMIN_PASSWORD;
const appPassword = crypto.randomBytes(32).toString('base64url');
const adminPasswordForSite = crypto.randomBytes(24).toString('base64url');
const jwtSecret = crypto.randomBytes(48).toString('base64url');
const appDirectory = path.resolve(__dirname, '..');
const envPath = path.join(appDirectory, '.env');

function quoteSql(value) {
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
}

function writeEnvValue(contents, key, value) {
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, 'm');
  return pattern.test(contents)
    ? contents.replace(pattern, line)
    : `${contents.trimEnd()}\n${line}\n`;
}

async function provision() {
  if (!adminPassword) throw new Error('MYSQL_ADMIN_PASSWORD was not supplied by the secure PowerShell prompt.');

  const connection = await mysql.createConnection({
    host: databaseHost,
    port: databasePort,
    user: adminUser,
    password: adminPassword,
    connectTimeout: 5000,
  });

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    for (const host of ['localhost', '127.0.0.1']) {
      const identity = `${quoteSql(appUser)}@${quoteSql(host)}`;
      await connection.query(`CREATE USER IF NOT EXISTS ${identity} IDENTIFIED BY ${quoteSql(appPassword)}`);
      await connection.query(`ALTER USER ${identity} IDENTIFIED BY ${quoteSql(appPassword)}`);
      await connection.query(`GRANT ALL PRIVILEGES ON \`${databaseName}\`.* TO ${identity}`);
    }
    await connection.query('FLUSH PRIVILEGES');
  } finally {
    await connection.end();
  }

  let env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : [
    'NODE_ENV=development',
    'PORT=4000',
    'FRONTEND_URL=http://localhost:3000',
    'JWT_EXPIRES_IN=7d',
    'CHECKOUT_MODE=simulated',
    'ADMIN_EMAIL=admin@bunk24.com',
    'ADMIN_NAME=Gallery Admin',
  ].join('\n') + '\n';

  const databaseUrl = `mysql://${appUser}:${appPassword}@${databaseHost}:${databasePort}/${databaseName}`;
  env = writeEnvValue(env, 'DATABASE_URL', `"${databaseUrl}"`);
  env = writeEnvValue(env, 'JWT_SECRET', jwtSecret);
  env = writeEnvValue(env, 'ADMIN_PASSWORD', adminPasswordForSite);
  fs.writeFileSync(envPath, env, { mode: 0o600 });

  for (const args of [
    ['run', 'db:generate'],
    ['run', 'db:push'],
    ['run', 'db:seed'],
  ]) {
    const result = spawnSync('npm', args, { cwd: appDirectory, stdio: 'inherit', shell: process.platform === 'win32' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`npm ${args.join(' ')} failed with exit code ${result.status}`);
  }

  process.stdout.write(`\nLocal MySQL is ready. Database: ${databaseName}. App user: ${appUser}.\n`);
  process.stdout.write('Admin login: admin@bunk24.com; a random password is stored in apps/api/.env.\n');
}

provision().catch((error) => {
  process.stderr.write(`Local database setup failed: ${error.message}\n`);
  process.exitCode = 1;
});
