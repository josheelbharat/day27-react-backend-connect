import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Avatar({ user, size = 36 }) {
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase()
  return (
    <div style={{
      width:  size, height:size,
      background:     user.avatar_color || '#1D9E75',
      borderRadius:   '50%',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      fontSize:       size * 0.38,
      fontWeight:     '800',
      color:          '#fff',
      flexShrink:     0,
    }}>
      {initials}
    </div>
  )
}

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <nav style={s.nav}>
      <div style={s.inner}>
        <Link to="/" style={s.logo}>
          ✍️ <span style={{ color:'#1D9E75' }}>BlogApp</span>
        </Link>

        <div style={s.links}>
          <NavLink to="/"      end style={({ isActive }) => ({ ...s.link, color: isActive ? '#1D9E75' : 'rgba(255,255,255,0.7)' })}>Posts</NavLink>
          {isAuthenticated && (
            <NavLink to="/new" style={({ isActive }) => ({ ...s.link, color: isActive ? '#1D9E75' : 'rgba(255,255,255,0.7)' })}>+ New Post</NavLink>
          )}
        </div>

        <div style={s.right}>
          {isAuthenticated ? (
            <>
              <div style={s.userInfo}>
                <Avatar user={user} />
                <span style={{ fontSize:'14px', color:'rgba(255,255,255,0.85)', fontWeight:'600' }}>
                  {user.name.split(' ')[0]}
                </span>
              </div>
              <button style={s.logoutBtn} onClick={handleLogout}>Log Out</button>
            </>
          ) : (
            <>
              <Link to="/login"    style={s.loginBtn}>Log In</Link>
              <Link to="/register" style={s.registerBtn}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

const s = {
  nav:         { background:'#1A1A2E', position:'sticky', top:0, zIndex:100, boxShadow:'0 2px 20px rgba(0,0,0,0.3)' },
  inner:       { maxWidth:'1100px', margin:'0 auto', padding:'0 28px', height:'60px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'24px' },
  logo:        { fontSize:'20px', fontWeight:'800', color:'#fff', textDecoration:'none' },
  links:       { display:'flex', gap:'8px', flex:1, justifyContent:'center' },
  link:        { textDecoration:'none', fontSize:'14px', fontWeight:'500', padding:'6px 14px', borderRadius:'8px', transition:'all 0.2s' },
  right:       { display:'flex', gap:'10px', alignItems:'center' },
  userInfo:    { display:'flex', alignItems:'center', gap:'8px' },
  loginBtn:    { color:'rgba(255,255,255,0.7)', textDecoration:'none', fontSize:'14px', fontWeight:'500', padding:'8px 16px', border:'1px solid rgba(255,255,255,0.2)', borderRadius:'8px' },
  registerBtn: { background:'#1D9E75', color:'#fff', textDecoration:'none', fontSize:'14px', fontWeight:'700', padding:'8px 16px', borderRadius:'8px' },
  logoutBtn:   { background:'transparent', color:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.15)', borderRadius:'8px', padding:'7px 14px', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'inherit' },
}

export { Avatar }
export default Navbar