import { useState }      from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { usePost }       from '../hooks/usePosts'
import { postsApi }      from '../api/posts'
import { useAuth }       from '../context/AuthContext'
import { Avatar }        from '../components/Navbar'

function PostDetail() {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const { post, loading, error, refetch, setPost } = usePost(id)
  const [comment, setComment] = useState('')
  const [posting, setPosting] = useState(false)
  const [liking,  setLiking ] = useState(false)
  const isOwner = user?.id === post?.author_id || user?.role === 'admin'

  async function handleComment(e) {
    e.preventDefault()
    if (!comment.trim() || posting) return
    setPosting(true)
    try {
      const data = await postsApi.addComment(id, comment.trim())
      setPost(prev => ({ ...prev, comments:[...(prev.comments||[]), data.data] }))
      setComment('')
    } finally { setPosting(false) }
  }

  async function handleLike() {
    if (!isAuthenticated || liking) return
    setLiking(true)
    try {
      const data = await postsApi.like(id)
      setPost(prev => ({ ...prev, likes:data.likes }))
    } finally { setLiking(false) }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this post?')) return
    await postsApi.delete(id)
    navigate('/')
  }

  if (loading) return (
    <div style={{ maxWidth:'720px', margin:'60px auto', padding:'0 28px' }}>
      {[1,2,3,4].map(i => <div key={i} style={{ height:'16px', background:'#E5E7EB', borderRadius:'6px', marginBottom:'12px', width:`${60+i*10}%` }} />)}
    </div>
  )

  if (error || !post) return (
    <div style={{ textAlign:'center', padding:'80px', color:'#6B7280' }}>
      <p style={{ fontSize:'32px', marginBottom:'12px' }}>😕</p>
      <p style={{ fontWeight:'700', marginBottom:'8px' }}>Post not found</p>
      <Link to="/" style={{ color:'#1D9E75', fontWeight:'600', textDecoration:'none' }}>← Back to posts</Link>
    </div>
  )

  return (
    <div style={s.wrap}>
      <div style={s.inner}>

        <Link to="/" style={s.back}>← All Posts</Link>

        <article style={s.article}>
          <div style={s.articleMeta}>
            <span style={s.catBadge}>{post.category}</span>
            <span style={s.date}>{new Date(post.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span>
          </div>

          <h1 style={s.title}>{post.title}</h1>

          <div style={s.authorRow}>
            <Avatar user={{ name:post.author_name, avatar_color:post.author_color }} size={40} />
            <div>
              <p style={{ fontWeight:'700', fontSize:'15px' }}>{post.author_name}</p>
              <p style={{ fontSize:'12px', color:'#6B7280' }}>Author</p>
            </div>
          </div>

          <div style={s.content}>{post.content}</div>

          <div style={s.actions}>
            <button style={s.likeBtn} onClick={handleLike} disabled={!isAuthenticated || liking}>
              ❤️ {post.likes} {isAuthenticated ? 'Like' : '(login to like)'}
            </button>
            {isOwner && (
              <button style={s.deleteBtn} onClick={handleDelete}>🗑 Delete Post</button>
            )}
          </div>
        </article>

        <div style={s.commentsSection}>
          <h2 style={s.commentsTitle}>
            Comments ({post.comments?.length || 0})
          </h2>

          {isAuthenticated ? (
            <form onSubmit={handleComment} style={s.commentForm}>
              <div style={s.commentInputRow}>
                <Avatar user={user} size={36} />
                <textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  rows={3}
                  style={s.commentInput}
                />
              </div>
              <div style={{ textAlign:'right' }}>
                <button type="submit" disabled={!comment.trim() || posting} style={s.commentBtn}>
                  {posting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          ) : (
            <div style={s.loginPrompt}>
              <Link to="/login" style={{ color:'#1D9E75', fontWeight:'700', textDecoration:'none' }}>Log in</Link>
              {' '}to join the conversation
            </div>
          )}

          <div style={s.commentList}>
            {post.comments?.length === 0 && (
              <p style={{ color:'#6B7280', fontSize:'14px', textAlign:'center', padding:'24px' }}>
                No comments yet. Be the first!
              </p>
            )}
            {post.comments?.map(c => (
              <div key={c.id} style={s.comment}>
                <Avatar user={{ name:c.author_name, avatar_color:c.author_color }} size={36} />
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'6px' }}>
                    <span style={{ fontWeight:'700', fontSize:'14px' }}>{c.author_name}</span>
                    <span style={{ fontSize:'11px', color:'#9CA3AF' }}>
                      {new Date(c.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
                    </span>
                  </div>
                  <p style={{ fontSize:'14px', color:'#374151', lineHeight:'1.7' }}>{c.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

const s = {
  wrap:          { background:'#F8FAFC', minHeight:'100vh', padding:'40px 0' },
  inner:         { maxWidth:'720px', margin:'0 auto', padding:'0 28px' },
  back:          { color:'#6B7280', textDecoration:'none', fontSize:'13px', fontWeight:'600', display:'inline-block', marginBottom:'24px' },
  article:       { background:'#fff', border:'1px solid #E5E7EB', borderRadius:'16px', padding:'36px', marginBottom:'28px', boxShadow:'0 2px 10px rgba(0,0,0,0.05)' },
  articleMeta:   { display:'flex', gap:'12px', alignItems:'center', marginBottom:'16px' },
  catBadge:      { fontSize:'11px', fontWeight:'700', background:'#E1F5EE', color:'#1D9E75', padding:'3px 12px', borderRadius:'50px' },
  date:          { fontSize:'12px', color:'#6B7280' },
  title:         { fontSize:'28px', fontWeight:'800', lineHeight:'1.3', marginBottom:'20px', color:'#0D0D0D' },
  authorRow:     { display:'flex', gap:'12px', alignItems:'center', paddingBottom:'20px', borderBottom:'1px solid #E5E7EB', marginBottom:'24px' },
  content:       { fontSize:'16px', lineHeight:'1.9', color:'#374151', whiteSpace:'pre-wrap' },
  actions:       { display:'flex', gap:'12px', marginTop:'28px', paddingTop:'20px', borderTop:'1px solid #E5E7EB' },
  likeBtn:       { padding:'9px 20px', background:'#F8FAFC', border:'1px solid #E5E7EB', borderRadius:'8px', fontFamily:'inherit', fontSize:'13px', fontWeight:'600', cursor:'pointer', color:'#374151', transition:'all 0.2s' },
  deleteBtn:     { padding:'9px 18px', background:'#FCEBEB', border:'1px solid rgba(163,45,45,0.2)', borderRadius:'8px', fontFamily:'inherit', fontSize:'13px', fontWeight:'600', cursor:'pointer', color:'#A32D2D' },
  commentsSection:{ background:'#fff', border:'1px solid #E5E7EB', borderRadius:'16px', padding:'28px', boxShadow:'0 2px 10px rgba(0,0,0,0.05)' },
  commentsTitle: { fontSize:'18px', fontWeight:'700', marginBottom:'20px' },
  commentForm:   { background:'#F8FAFC', borderRadius:'10px', padding:'16px', marginBottom:'20px' },
  commentInputRow:{ display:'flex', gap:'12px', marginBottom:'10px' },
  commentInput:  { flex:1, padding:'10px 14px', border:'2px solid #E5E7EB', borderRadius:'8px', fontFamily:'inherit', fontSize:'14px', resize:'vertical', outline:'none', transition:'border-color 0.2s' },
  commentBtn:    { padding:'9px 22px', background:'#1D9E75', color:'#fff', border:'none', borderRadius:'8px', fontFamily:'inherit', fontSize:'13px', fontWeight:'700', cursor:'pointer' },
  loginPrompt:   { padding:'16px', background:'#F8FAFC', borderRadius:'10px', fontSize:'14px', color:'#6B7280', marginBottom:'20px' },
  commentList:   { display:'flex', flexDirection:'column', gap:'16px' },
  comment:       { display:'flex', gap:'12px', padding:'14px', background:'#F8FAFC', borderRadius:'10px', border:'1px solid #E5E7EB' },
}

export default PostDetail