import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { randomUUID } from 'crypto';
import { seedInitialDataForUser } from '../src/db/seed';

async function main() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  if (!DB_HOST || !DB_USER || !DB_NAME) {
    console.error(
      'Defina DB_HOST, DB_USER e DB_NAME (e DB_PASSWORD, DB_PORT se necessário) no arquivo .env antes de migrar.'
    );
    process.exit(1);
  }

  console.log(`Conectando em ${DB_HOST}:${DB_PORT || 3306}/${DB_NAME}...`);
  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT ? Number(DB_PORT) : 3306,
    user: DB_USER,
    password: DB_PASSWORD || '',
    multipleStatements: true,
    namedPlaceholders: true,
  });

  try {

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4`);
    await connection.changeUser({ database: DB_NAME });

    const schemaPath = path.join(__dirname, '..', 'src', 'db', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    console.log('Aplicando schema...');
    await connection.query(schemaSql);
    console.log('Schema aplicado com sucesso.');

    const [rows] = await connection.query('SELECT email FROM users WHERE email = ?', ['default']);
    if ((rows as any[]).length === 0) {
      console.log('Criando usuário "default" com dados de exemplo...');
      const bcrypt = await import('bcryptjs');
      const passwordHash = await bcrypt.hash(randomUUID(), 10);
      await connection.query('INSERT INTO users (email, password_hash) VALUES (?, ?)', ['default', passwordHash]);
      const poolConn = connection as unknown as import('mysql2/promise').PoolConnection;
      await seedInitialDataForUser(poolConn, 'default');
      console.log('Usuário "default" criado.');
    } else {
      console.log('Usuário "default" já existe, pulando seed.');
    }

    console.log('Migração concluída.');
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error('Falha na migração:', err);
  process.exit(1);
});

