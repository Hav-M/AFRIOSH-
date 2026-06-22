const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Interpret/store all DATETIME/TIMESTAMP values as UTC so behavior is
  // consistent regardless of the server's local timezone.
  timezone: 'Z',
  charset: 'utf8mb4',
});

const testConnection = async () => {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    connection.release();
  }
};

module.exports = {
  pool,
  testConnection,
};
