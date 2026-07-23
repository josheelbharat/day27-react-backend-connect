// ══════════════════════════════════════
// Day 27 — React + Backend Blog App
// ══════════════════════════════════════

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar      from './components/Navbar'
import Home        from './pages/Home'
import PostDetail  from './pages/PostDetail'
import Login       from './pages/Login'
import Register    from './pages/Register'
import NewPost     from './pages/NewPost'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={{ minHeight:'100vh', background:'#F8FAFC' }}>
          <Navbar />
          <Routes>
            <Route path="/"           element={<Home />}       />
            <Route path="/posts/:id"  element={<PostDetail />} />
            <Route path="/login"      element={<Login />}      />
            <Route path="/register"   element={<Register />}   />
            <Route path="/new"        element={<NewPost />}    />
            <Route path="*"           element={
              <div style={{ textAlign:'center', padding:'80px' }}>
                <p style={{ fontSize:'48px' }}>404</p>
                <p style={{ color:'#6B7280' }}>Page not found</p>
              </div>
            } />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App