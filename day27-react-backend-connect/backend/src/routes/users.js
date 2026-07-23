const express   = require('express')
const router    = express.Router()
const { query } = require('../db/connection')
const { requireAuth, requireAdmin } = require('../middleware/auth')

// GET /api/users  (admin only)
router.get('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const users = await query(
      'SELECT id, name, email, role, avatar_color, created_at FROM users ORDER BY created_at DESC'
    )
    res.json({ success:true, data:users })
  } catch (err) { next(err) }
})

// GET /api/users/:id/posts
router.get('/:id/posts', async (req, res, next) => {
  try {
    const posts = await query(`
      SELECT p.id, p.title, p.category, p.likes, p.created_at,
             COUNT(c.id) AS comment_count
      FROM posts p
      LEFT JOIN comments c ON c.post_id = p.id
      WHERE p.user_id = ?
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `, [req.params.id])
    res.json({ success:true, data:posts })
  } catch (err) { next(err) }
})

// PATCH /api/users/me  (update own profile)
router.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const { name, avatar_color } = req.body
    const updates = []; const values = []
    if (name)         { updates.push('name = ?');         values.push(name.trim()) }
    if (avatar_color) { updates.push('avatar_color = ?'); values.push(avatar_color) }
    if (!updates.length) return res.status(400).json({ success:false, message:'Nothing to update' })
    values.push(req.user.id)
    await query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values)
    const [user] = await query(
      'SELECT id, name, email, role, avatar_color FROM users WHERE id = ?',
      [req.user.id]
    )
    res.json({ success:true, message:'Profile updated', user })
  } catch (err) { next(err) }
})

module.exports = router