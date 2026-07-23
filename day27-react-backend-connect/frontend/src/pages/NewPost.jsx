import { useState }          from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { postsApi }          from '../api/posts'
import { useAuth }           from '../context/AuthContext'

const CATEGORIES = ['Learning','Career','Projects','General']

function NewPost() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [form,     setForm    ] = useState({ title:'', content:'', category:'Learning' })
  const [loading,  setLoading ] = useState(false)
  const [error,    setError   ] = useState('')

  if (!isAuthenticated) {
    return (
      <div style={{ textAlign:'center', padding:'80px 40px' }}>
        <p style={{ fontSize:'32px', marginBottom:'12px' }}>🔒</p>
        <h2 style={{ fontWeight:'700', marginBottom:'8px' }}>Login required</h2>
        <p style={{ color:'#6B7280', marginBottom:'20px' }}>You must be logged in to create a post.</p>
        <Link to="/login" style={{ padding:'10px 24px', background:'#1D9E75', color:'#fff', borderRadius:'8px', textDecoration:'none', fontWeight:'700' }}>
          Log In
        </Link>
      </div>
    )
  }

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]:e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) {
      setError('Title and content are required')
      return
    }
    setLoading(true)
    try {
      const data = await postsApi.create(form)
      navigate(`/posts/${data.data.id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post')
      setLoading(false)
    }
  }

  const wordCount = form.content.trim().split(/\s+/).filter(Boolean).length

  return (
    <div style={s.wrap}>
      <div style={s.inner}>

        <div style={s.pageHeader}>
          <Link to="/" style={s.back}>← Back</Link>
          <h1 style={s.title}>Write a New Post</h1>
        </div>

        {error && <div style={s.errorBanner}>❌ {error}</div>}

        <form onSubmit={handleSubmit} style={s.form}>

          <div style={s.row}>
            <div style={{ flex:1 }}>
              <label style={s.label}>Title *</label>
              <input
                name="title" value={form.title} onChange={handleChange}
                placeholder="What did you learn or build today?"
                style={s.input} required
              />
            </div>
            <div style={{ width:'180px' }}>
              <label style={s.label}>Category</label>
              <select name="category" value={form.category} onChange={handleChange} style={s.input}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'5px' }}>
              <label style={s.label}>Content *</label>
              <span style={{ fontSize:'12px', color:'#9CA3AF' }}>{wordCount} words</span>
            </div>
            <textarea
              name="content" value={form.content} onChange={handleChange}
              placeholder="Share your thoughts, learnings, or project details..."
              rows={14} style={{ ...s.input, resize:'vertical', fontFamily:'inherit', lineHeight:'1.7' }}
              required
            />
          </div>

          <div style={s.preview}>
            <p style={s.previewLabel}>Preview</p>
            {form.title && <h3 style={s.previewTitle}>{form.title}</h3>}
            {form.content && (
              <p style={{ fontSize:'14px', color:'#374151', lineHeight:'1.7', whiteSpace:'pre-wrap' }}>
                {form.content.slice(0, 200)}{form.content.length > 200 ? '...' : ''}
              </p>
            )}
          </div>

          <div style={s.btnRow}>
            <button type="button" onClick={() => navigate('/')} style={s.cancelBtn}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={s.submitBtn}>
              {loading ? 'Publishing...' : '✍️ Publish Post'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

const s = {
  wrap:        { background:'#F8FAFC', minHeight:'100vh', padding:'40px 0' },
  inner:       { maxWidth:'760px', margin:'0 auto', padding:'0 28px' },
  pageHeader:  { marginBottom:'28px' },
  back:        { color:'#6B7280', textDecoration:'none', fontSize:'13px', fontWeight:'600', display:'inline-block', marginBottom:'12px' },
  title:       { fontSize:'28px', fontWeight:'800' },
  errorBanner: { padding:'11px 16px', background:'#FCEBEB', color:'#A32D2D', borderRadius:'8px', fontSize:'13px', fontWeight:'600', marginBottom:'16px' },
  form:        { background:'#fff', border:'1px solid #E5E7EB', borderRadius:'16px', padding:'32px', display:'flex', flexDirection:'column', gap:'18px', boxShadow:'0 2px 10px rgba(0,0,0,0.05)' },
  row:         { display:'flex', gap:'16px', alignItems:'flex-end' },
  label:       { display:'block', fontSize:'13px', fontWeight:'600', color:'#374151', marginBottom:'5px' },
  input:       { width:'100%', padding:'11px 14px', border:'2px solid #E5E7EB', borderRadius:'8px', fontFamily:'inherit', fontSize:'14px', outline:'none', transition:'border-color 0.2s' },
  preview:     { padding:'16px', background:'#F8FAFC', borderRadius:'10px', border:'1px solid #E5E7EB' },
  previewLabel:{ fontSize:'11px', fontWeight:'700', color:'#9CA3AF', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'8px' },
  previewTitle:{ fontSize:'18px', fontWeight:'700', marginBottom:'8px' },
  btnRow:      { display:'flex', gap:'12px', justifyContent:'flex-end' },
  cancelBtn:   { padding:'11px 22px', background:'#F8FAFC', border:'1px solid #E5E7EB', borderRadius:'8px', fontFamily:'inherit', fontSize:'14px', fontWeight:'600', cursor:'pointer', color:'#6B7280' },
  submitBtn:   { padding:'11px 28px', background:'#1D9E75', color:'#fff', border:'none', borderRadius:'8px', fontFamily:'inherit', fontSize:'14px', fontWeight:'700', cursor:'pointer' },
}

export default NewPost