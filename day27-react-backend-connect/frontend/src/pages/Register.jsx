import { useState }          from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth }           from '../context/AuthContext'

function Register() {
  const navigate = useNavigate()
  const { register, loading } = useAuth()
  const [form,  setForm ] = useState({ name:'', email:'', password:'', confirm:'' })
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]:e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    const result = await register(form.name, form.email, form.password)
    if (result.success) navigate('/')
    else setError(result.message)
  }

  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.header}>
          <h1 style={s.title}>Create account</h1>
          <p style={s.sub}>Join BlogApp and start writing</p>
        </div>

        {error && <div style={s.errorBanner}>❌ {error}</div>}

        <form onSubmit={handleSubmit} style={s.form}>
          {[
            { name:'name',     label:'Full Name',       type:'text',     ph:'Josheel Bharat'    },
            { name:'email',    label:'Email',           type:'email',    ph:'your@email.com'    },
            { name:'password', label:'Password',        type:'password', ph:'Min 6 characters'  },
            { name:'confirm',  label:'Confirm Password',type:'password', ph:'Repeat password'   },
          ].map(f => (
            <div key={f.name} style={s.field}>
              <label style={s.label}>{f.label}</label>
              <input
                type={f.type} name={f.name} value={form[f.name]}
                onChange={handleChange} placeholder={f.ph}
                style={s.input} required
              />
            </div>
          ))}
          <button type="submit" disabled={loading} style={s.submitBtn}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
        </form>

        <p style={s.footer}>
          Already have an account?{' '}
          <Link to="/login" style={s.link}>Log in</Link>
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
  errorBanner:{ padding:'11px 16px', background:'#FCEBEB', color:'#A32D2D', borderRadius:'8px', fontSize:'13px', fontWeight:'600', marginBottom:'16px' },
  form:       { display:'flex', flexDirection:'column', gap:'14px' },
  field:      { display:'flex', flexDirection:'column', gap:'5px' },
  label:      { fontSize:'13px', fontWeight:'600', color:'#374151' },
  input:      { padding:'11px 14px', border:'2px solid #E5E7EB', borderRadius:'8px', fontFamily:'inherit', fontSize:'14px', outline:'none', transition:'border-color 0.2s' },
  submitBtn:  { padding:'13px', background:'#1D9E75', color:'#fff', border:'none', borderRadius:'10px', fontFamily:'inherit', fontSize:'15px', fontWeight:'700', cursor:'pointer', marginTop:'4px' },
  footer:     { textAlign:'center', marginTop:'20px', fontSize:'14px', color:'#6B7280' },
  link:       { color:'#1D9E75', fontWeight:'700', textDecoration:'none' },
}

export default Register