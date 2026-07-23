// ══════════════════════════════════════
// Posts Routes — full CRUD
// ══════════════════════════════════════

const express   = require('express')
const router    = express.Router()
const { query } = require('../db/connection')
const { requireAuth } = require('../middleware/auth')

const POST_SELECT = `
  SELECT p.id, p.title, p.content, p.category, p.likes, p.created_at,
         u.id           AS author_id,
         u.name         AS author_name,
         u.avatar_color AS author_color,
         COUNT(c.id)    AS comment_count
  FROM posts p
  INNER JOIN users u ON u.id = p.user_id
  LEFT  JOIN comments c ON c.post_id = p.id
`

// GET /api/posts
router.get('/', async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query
    let sql    = POST_SELECT + ' WHERE 1=1'
    const params = []

    if (category) { sql += ' AND p.category = ?'; params.push(category) }
    if (search)   {
      sql += ' AND (p.title LIKE ? OR p.content LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }

    sql += ' GROUP BY p.id, u.id ORDER BY p.created_at DESC'
    sql += ' LIMIT ? OFFSET ?'
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit))

    const posts = await query(sql, params)

    // total count
    let countSql = 'SELECT COUNT(*) AS total FROM posts WHERE 1=1'
    const countParams = []
    if (category) { countSql += ' AND category = ?'; countParams.push(category) }
    if (search)   { countSql += ' AND (title LIKE ? OR content LIKE ?)'; countParams.push(`%${search}%`,`%${search}%`) }
    const [{ total }] = await query(countSql, countParams)

    res.json({ success:true, data:posts, meta:{ total, page:parseInt(page), limit:parseInt(limit), pages:Math.ceil(total/limit) } })
  } catch (err) { next(err) }
})

// GET /api/posts/categories
router.get('/categories', async (req, res, next) => {
  try {
    const rows = await query('SELECT DISTINCT category, COUNT(*) AS count FROM posts GROUP BY category ORDER BY count DESC')
    res.json({ success:true, data:rows })
  } catch (err) { next(err) }
})

// GET /api/posts/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [post] = await query(POST_SELECT + ' WHERE p.id = ? GROUP BY p.id, u.id', [req.params.id])
    if (!post) return res.status(404).json({ success:false, message:'Post not found' })

    const comments = await query(`
      SELECT c.id, c.content, c.created_at,
             u.name AS author_name, u.avatar_color AS author_color
      FROM comments c
      INNER JOIN users u ON u.id = c.user_id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `, [req.params.id])

    res.json({ success:true, data:{ ...post, comments } })
  } catch (err) { next(err) }
})

// POST /api/posts  (auth required)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { title, content, category = 'General' } = req.body
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ success:false, message:'title and content are required' })
    }
    const result = await query(
      'INSERT INTO posts (title, content, category, user_id) VALUES (?, ?, ?, ?)',
      [title.trim(), content.trim(), category, req.user.id]
    )
    const [post] = await query(POST_SELECT + ' WHERE p.id = ? GROUP BY p.id, u.id', [result.insertId])
    res.status(201).json({ success:true, message:'Post created', data:post })
  } catch (err) { next(err) }
})

// PUT /api/posts/:id  (auth + own post)
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const [post] = await query('SELECT * FROM posts WHERE id = ?', [req.params.id])
    if (!post) return res.status(404).json({ success:false, message:'Post not found' })
    if (post.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success:false, message:'Not your post' })
    }
    const { title, content, category } = req.body
    await query(
      'UPDATE posts SET title = ?, content = ?, category = ? WHERE id = ?',
      [title || post.title, content || post.content, category || post.category, req.params.id]
    )
    const [updated] = await query(POST_SELECT + ' WHERE p.id = ? GROUP BY p.id, u.id', [req.params.id])
    res.json({ success:true, message:'Post updated', data:updated })
  } catch (err) { next(err) }
})

// PATCH /api/posts/:id/like  (auth required)
router.patch('/:id/like', requireAuth, async (req, res, next) => {
  try {
    const [post] = await query('SELECT id, likes FROM posts WHERE id = ?', [req.params.id])
    if (!post) return res.status(404).json({ success:false, message:'Post not found' })
    await query('UPDATE posts SET likes = likes + 1 WHERE id = ?', [req.params.id])
    res.json({ success:true, likes: post.likes + 1 })
  } catch (err) { next(err) }
})

// DELETE /api/posts/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const [post] = await query('SELECT * FROM posts WHERE id = ?', [req.params.id])
    if (!post) return res.status(404).json({ success:false, message:'Post not found' })
    if (post.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success:false, message:'Not your post' })
    }
    await query('DELETE FROM posts WHERE id = ?', [req.params.id])
    res.json({ success:true, message:'Post deleted' })
  } catch (err) { next(err) }
})

// POST /api/posts/:id/comments
router.post('/:id/comments', requireAuth, async (req, res, next) => {
  try {
    const { content } = req.body
    if (!content?.trim()) return res.status(400).json({ success:false, message:'content is required' })
    const [post] = await query('SELECT id FROM posts WHERE id = ?', [req.params.id])
    if (!post) return res.status(404).json({ success:false, message:'Post not found' })
    const result = await query(
      'INSERT INTO comments (content, post_id, user_id) VALUES (?, ?, ?)',
      [content.trim(), req.params.id, req.user.id]
    )
    const [comment] = await query(`
      SELECT c.id, c.content, c.created_at,
             u.name AS author_name, u.avatar_color AS author_color
      FROM comments c INNER JOIN users u ON u.id = c.user_id
      WHERE c.id = ?
    `, [result.insertId])
    res.status(201).json({ success:true, message:'Comment added', data:comment })
  } catch (err) { next(err) }
})

module.exports = router