import { useState }       from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth }        from '../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login, loading } = useAuth()
  const [form,   setForm ] = useState({ email:'', password:'' })
  const [error,  setError] = useState('')

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const result = await login(form.email, form.password)
    if (result.success) navigate('/')
    else setError(result.message)
  }

  function fillDemo() {
    setForm({ email:'jbofficials17@gmail.com', password:'Password@123' })
    setError('')
  }

  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.header}>
          <h1 style={s.title}>Welcome back</h1>
          <p style={s.sub}>Log in to your BlogApp account</p>
        </div>

        <button type="button" style={s.demoBtn} onClick={fillDemo}>
          🚀 Fill Demo Credentials
        </button>

        {error && <div style={s.errorBanner}>❌ {error}</div>}

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.field}>
            <label style={s.label}>Email</label>
            <input
              type="email" name="email" value={form.email}
              onChange={handleChange} placeholder="your@email.com"
              style={s.input} required
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input
              type="password" name="password" value={form.password}
              onChange={handleChange} placeholder="Your password"
              style={s.input} required
            />
          </div>
          <button type="submit" disabled={loading} style={s.submitBtn}>
            {loading ? 'Logging in...' : 'Log In →'}
          </button>
        </form>

        <p style={s.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={s.link}>Sign up</Link>
        </p>
      </div>
    </div>
  )
}

const s = {
  wrap:       { minHeight:'100vh', background:'#F8FAFC', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 20px' },
  card:       { background:'#fff', border:'1px solid #E5E7EB', borderRadius:'16px', padding:'40px', width:'100%', maxWidth:'420px', boxShadow:'0 4px 20px rgba(0,0,0,0.08)' },
  header:     { textAlign:'center', marginBottom:'24px' },
  title:      { fontSize:'26px', fontWeight:'800', marginBottom:'6px' },
  sub:        { fontSize:'14px', color:'#6B7280' },
  demoBtn:    { width:'100%', padding:'10px', background:'#F8FAFC', border:'2px dashed #E5E7EB', borderRadius:'10px', fontFamily:'inherit', fontSize:'13px', fontWeight:'600', cursor:'pointer', color:'#6B7280', marginBottom:'16px', transition:'all 0.2s' },
  errorBanner:{ padding:'11px 16px', background:'#FCEBEB', color:'#A32D2D', borderRadius:'8px', fontSize:'13px', fontWeight:'600', marginBottom:'16px' },
  form:       { display:'flex', flexDirection:'column', gap:'14px' },
  field:      { display:'flex', flexDirection:'column', gap:'5px' },
  label:      { fontSize:'13px', fontWeight:'600', color:'#374151' },
  input:      { padding:'11px 14px', border:'2px solid #E5E7EB', borderRadius:'8px', fontFamily:'inherit', fontSize:'14px', outline:'none', transition:'border-color 0.2s' },
  submitBtn:  { padding:'13px', background:'#1D9E75', color:'#fff', border:'none', borderRadius:'10px', fontFamily:'inherit', fontSize:'15px', fontWeight:'700', cursor:'pointer', marginTop:'4px' },
  footer:     { textAlign:'center', marginTop:'20px', fontSize:'14px', color:'#6B7280' },
  link:       { color:'#1D9E75', fontWeight:'700', textDecoration:'none' },
}

export default Login