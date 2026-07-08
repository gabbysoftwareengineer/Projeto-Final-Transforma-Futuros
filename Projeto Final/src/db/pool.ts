import 'dotenv/config';
import mysql from 'mysql2/promise';

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_NAME'] as const;
const missing = requiredEnvVars.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(
    `[db] Variáveis de ambiente ausentes: ${missing.join(', ')}. ` +
      `Copie .env.example para .env e preencha os dados de conexão do MySQL.`
  );
}

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'aprova_plus',
  waitForConnections: true,
  connectionLimit: process.env.DB_CONNECTION_LIMIT ? Number(process.env.DB_CONNECTION_LIMIT) : 10,
  queueLimit: 0,
  dateStrings: true,
  namedPlaceholders: true,
});

export async function testConnection(): Promise<void> {
  const conn = await pool.getConnection();
  try {
    await conn.query('SELECT 1');
  } finally {
    conn.release();
  }
}

