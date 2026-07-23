// ══════════════════════════════════════
// MySQL Connection — Day 27
// ══════════════════════════════════════

const mysql = require('mysql2/promise')
require('dotenv').config()

const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || 'root123',
  database:           process.env.DB_NAME     || 'day27_db',
  waitForConnections: true,
  connectionLimit:    10,
  timezone:           'Z',
})

async function query(sql, params = []) {
  try {
    const [rows] = await pool.execute(sql, params)
    return rows
  } catch (err) {
    console.error('\x1b[31m[SQL]\x1b[0m', err.message)
    throw err
  }
}

async function withTransaction(callback) {
  const conn = await pool.getConnection()
  await conn.beginTransaction()
  try {
    const result = await callback(conn)
    await conn.commit()
    return result
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}

async function testConnection() {
  try {
    const conn = await pool.getConnection()
    console.log('\x1b[32m✅ MySQL connected —\x1b[0m', process.env.DB_NAME)
    conn.release()
  } catch (err) {
    console.error('\x1b[31m❌ MySQL failed:\x1b[0m', err.message)
    process.exit(1)
  }
}

module.exports = { pool, query, withTransaction, testConnection }