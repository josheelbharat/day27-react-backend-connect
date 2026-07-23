import { useNavigate } from 'react-router-dom'
import { useState }    from 'react'
import { postsApi }    from '../api/posts'
import { useAuth }     from '../context/AuthContext'
import { Avatar }      from './Navbar'

const CATEGORY_COLORS = {
  Learning: { bg:'#E1F5EE', color:'#1D9E75' },
  Career:   { bg:'#E6F1FB', color:'#185FA5' },
  Projects: { bg:'#EEEDFE', color:'#534AB7' },
  General:  { bg:'#F1EFE8', color:'#6B7280' },
}

function PostCard({ post, onDelete, onLike }) {
  const navigate  = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [liking,  setLiking ] = useState(false)
  const [deleting,setDeleting] = useState(false)
  const catStyle  = CATEGORY_COLORS[post.category] || CATEGORY_COLORS.General
  const isOwner   = user?.id === post.author_id || user?.role === 'admin'

  async function handleLike(e) {
    e.stopPropagation()
    if (!isAuthenticated || liking) return
    setLiking(true)
    try {
      const data = await postsApi.like(post.id)
      onLike?.(post.id, data.likes)
    } finally { setLiking(false) }
  }

  async function handleDelete(e) {
    e.stopPropagation()
    if (!window.confirm('Delete this post?')) return
    setDeleting(true)
    try {
      await postsApi.delete(post.id)
      onDelete?.(post.id)
    } catch { setDeleting(false) }
  }

  return (
    <div
      style={s.card}
      onClick={() => navigate(`/posts/${post.id}`)}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.10)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)';     e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)' }}
    >
      <div style={s.top}>
        <span style={{ ...s.catBadge, background:catStyle.bg, color:catStyle.color }}>
          {post.category}
        </span>
        {isOwner && (
          <button
            style={s.deleteBtn}
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? '...' : '🗑'}
          </button>
        )}
      </div>

      <h3 style={s.title}>{post.title}</h3>
      <p style={s.excerpt}>{post.content.slice(0, 120)}{post.content.length > 120 ? '...' : ''}</p>

      <div style={s.footer}>
        <div style={s.author}>
          <Avatar user={{ name:post.author_name, avatar_color:post.author_color }} size={28} />
          <span style={s.authorName}>{post.author_name}</span>
        </div>
        <div style={s.meta}>
          <button style={{ ...s.likeBtn, color: liking ? '#E5E7EB' : '#6B7280' }} onClick={handleLike}>
            ❤️ {post.likes}
          </button>
          <span style={s.commentCount}>💬 {post.comment_count}</span>
          <span style={s.date}>{new Date(post.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}</span>
        </div>
      </div>
    </div>
  )
}

const s = {
  card:        { background:'#fff', border:'1px solid #E5E7EB', borderRadius:'14px', padding:'22px', cursor:'pointer', transition:'all 0.3s', boxShadow:'0 2px 10px rgba(0,0,0,0.05)', display:'flex', flexDirection:'column', gap:'10px' },
  top:         { display:'flex', justifyContent:'space-between', alignItems:'center' },
  catBadge:    { fontSize:'11px', fontWeight:'700', padding:'3px 10px', borderRadius:'50px' },
  deleteBtn:   { background:'none', border:'none', cursor:'pointer', fontSize:'14px', opacity:0.6, padding:'2px 6px' },
  title:       { fontSize:'17px', fontWeight:'700', color:'#0D0D0D', lineHeight:'1.4' },
  excerpt:     { fontSize:'13px', color:'#6B7280', lineHeight:'1.7', flex:1 },
  footer:      { display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:'10px', borderTop:'1px solid #F1EFE8' },
  author:      { display:'flex', alignItems:'center', gap:'8px' },
  authorName:  { fontSize:'13px', fontWeight:'600', color:'#374151' },
  meta:        { display:'flex', alignItems:'center', gap:'10px' },
  likeBtn:     { background:'none', border:'none', cursor:'pointer', fontSize:'12px', fontWeight:'600', fontFamily:'inherit', padding:0 },
  commentCount:{ fontSize:'12px', color:'#6B7280' },
  date:        { fontSize:'11px', color:'#9CA3AF' },
}

export default PostCard