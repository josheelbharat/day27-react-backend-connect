// ══════════════════════════════════════
// Auth Routes — register / login / me
// ══════════════════════════════════════

const express = require('express')
const router  = express.Router()
const bcrypt  = require('bcryptjs')
const jwt     = require('jsonwebtoken')
const { query } = require('../db/connection')
const { requireAuth } = require('../middleware/auth')

function makeToken(user) {
  return jwt.sign(
    { id:user.id, email:user.email, name:user.name, role:user.role, avatar_color:user.avatar_color },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ success:false, message:'name, email and password are required' })
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ success:false, message:'Invalid email format' })
    }
    if (password.length < 6) {
      return res.status(400).json({ success:false, message:'Password must be at least 6 characters' })
    }

    const [existing] = await query('SELECT id FROM users WHERE email = ?', [email])
    if (existing) {
      return res.status(409).json({ success:false, message:'Email already registered' })
    }

    const colors  = ['#1D9E75','#185FA5','#534AB7','#BA7517','#A32D2D']
    const color   = colors[Math.floor(Math.random() * colors.length)]
    const hashed  = await bcrypt.hash(password, 12)

    const result  = await query(
      'INSERT INTO users (name, email, password, avatar_color) VALUES (?, ?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), hashed, color]
    )
    const [user]  = await query(
      'SELECT id, name, email, role, avatar_color, created_at FROM users WHERE id = ?',
      [result.insertId]
    )

    res.status(201).json({
      success: true,
      message: 'Account created',
      token:   makeToken(user),
      user:    { id:user.id, name:user.name, email:user.email, role:user.role, avatar_color:user.avatar_color },
    })
  } catch (err) { next(err) }
})

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ success:false, message:'email and password are required' })
    }

    const [user] = await query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()])
    if (!user) {
      return res.status(401).json({ success:false, message:'Invalid email or password' })
    }

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      return res.status(401).json({ success:false, message:'Invalid email or password' })
    }

    res.json({
      success: true,
      message: 'Logged in',
      token:   makeToken(user),
      user:    { id:user.id, name:user.name, email:user.email, role:user.role, avatar_color:user.avatar_color },
    })
  } catch (err) { next(err) }
})

// GET /api/auth/me  (protected)
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const [user] = await query(
      'SELECT id, name, email, role, avatar_color, created_at FROM users WHERE id = ?',
      [req.user.id]
    )
    if (!user) return res.status(404).json({ success:false, message:'User not found' })
    res.json({ success:true, user })
  } catch (err) { next(err) }
})

// POST /api/auth/logout
router.post('/logout', requireAuth, (req, res) => {
  // JWT is stateless — client just deletes the token
  res.json({ success:true, message:'Logged out' })
})

module.exports = router