// ══════════════════════════════════════
// DB Setup — Run: node src/db/setup.js
// ══════════════════════════════════════

const mysql   = require('mysql2/promise')
const bcrypt  = require('bcryptjs')
require('dotenv').config()

async function setup() {
  console.log('\n╔══════════════════════════════════════╗')
  console.log('║   Day 27 — DB Setup                  ║')
  console.log('╚══════════════════════════════════════╝\n')

  const conn = await mysql.createConnection({
    host:               process.env.DB_HOST     || 'localhost',
    user:               process.env.DB_USER     || 'root',
    password:           process.env.DB_PASSWORD || 'root123',
    multipleStatements: true,
  })

  const hashed = await bcrypt.hash('Password@123', 12)

  const SCHEMA = `
    CREATE DATABASE IF NOT EXISTS day27_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    USE day27_db;

    CREATE TABLE IF NOT EXISTS users (
      id           INT          NOT NULL AUTO_INCREMENT,
      name         VARCHAR(100) NOT NULL,
      email        VARCHAR(150) NOT NULL UNIQUE,
      password     VARCHAR(255) NOT NULL,
      role         ENUM('user','admin') NOT NULL DEFAULT 'user',
      avatar_color VARCHAR(7)   NOT NULL DEFAULT '#1D9E75',
      created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS posts (
      id         INT          NOT NULL AUTO_INCREMENT,
      title      VARCHAR(200) NOT NULL,
      content    TEXT         NOT NULL,
      category   VARCHAR(50)  NOT NULL DEFAULT 'General',
      user_id    INT          NOT NULL,
      likes      INT          NOT NULL DEFAULT 0,
      created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_user_id  (user_id),
      INDEX idx_category (category)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS comments (
      id         INT       NOT NULL AUTO_INCREMENT,
      content    TEXT      NOT NULL,
      post_id    INT       NOT NULL,
      user_id    INT       NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `

  try {
    await conn.query(SCHEMA)
    console.log('✅ Schema created')

    // Clear and reseed
    await conn.query('USE day27_db')
    await conn.query('DELETE FROM comments')
    await conn.query('DELETE FROM posts')
    await conn.query('DELETE FROM users')
    await conn.query('ALTER TABLE comments AUTO_INCREMENT = 1')
    await conn.query('ALTER TABLE posts    AUTO_INCREMENT = 1')
    await conn.query('ALTER TABLE users    AUTO_INCREMENT = 1')

    await conn.query(`
      INSERT INTO users (name, email, password, role, avatar_color) VALUES
      ('Josheel Bharat', 'jbofficials17@gmail.com', '${hashed}', 'admin',  '#1D9E75'),
      ('Rintu Hazarika',  'rintu@example.com',       '${hashed}', 'user',   '#185FA5'),
      ('Priya Sharma',    'priya@example.com',        '${hashed}', 'user',   '#534AB7')
    `)
    console.log('✅ Users seeded (password: Password@123)')

    await conn.query(`
      INSERT INTO posts (title, content, category, user_id, likes) VALUES
      ('Day 27 — React Connects to Backend', 'Today I learned how to connect a React frontend to a Node.js + MySQL backend using Axios, JWT authentication, and proper error handling.', 'Learning', 1, 12),
      ('Why I chose the MERN Stack for my sprint', 'After researching the Indian job market, React and Node.js appear in over 60% of junior developer job descriptions at the 3-6 LPA range.', 'Career', 1, 8),
      ('Building the Assamese Sign Language Generator', 'My capstone project converts spoken Assamese into Indian Sign Language video sequences using a custom-trained Wav2Vec2 model with 78% accuracy.', 'Projects', 1, 15),
      ('Tailwind CSS Changed How I Write Styles', 'Utility-first CSS seemed strange at first. After Day 19, I cannot imagine going back to writing custom CSS for everything.', 'Learning', 2, 6),
      ('From Day 1 to Day 27 — What I have learned', 'HTML, CSS, JavaScript, React, Node.js, Express, MySQL — seven weeks of building one project per day. Here is what stuck.', 'Career', 3, 20)
    `)
    console.log('✅ Posts seeded')

    await conn.query(`
      INSERT INTO comments (content, post_id, user_id) VALUES
      ('Great write-up! The JWT flow was confusing until I read this.', 1, 2),
      ('I had the same experience with CORS errors on Day 23!', 1, 3),
      ('MERN is definitely the right choice for India market.', 2, 2),
      ('The 78% accuracy is impressive for a self-collected dataset!', 3, 2),
      ('How long did training take on your hardware?', 3, 3)
    `)
    console.log('✅ Comments seeded\n')

    const [[{ u }]] = await conn.query('SELECT COUNT(*) AS u FROM day27_db.users')
    const [[{ p }]] = await conn.query('SELECT COUNT(*) AS p FROM day27_db.posts')
    const [[{ c }]] = await conn.query('SELECT COUNT(*) AS c FROM day27_db.comments')
    console.log(`   Users: ${u} · Posts: ${p} · Comments: ${c}`)
    console.log('\n╔══════════════════════════════════════╗')
    console.log('║  Done! Run: node server.js           ║')
    console.log('╚══════════════════════════════════════╝\n')

  } catch (err) {
    console.error('❌ Setup failed:', err.message)
  } finally {
    await conn.end()
  }
}

setup()