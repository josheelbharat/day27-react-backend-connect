import { useState, useEffect } from 'react'
import { usePosts }  from '../hooks/usePosts'
import { postsApi }  from '../api/posts'
import PostCard      from '../components/PostCard'

function Home() {
  const { posts, meta, loading, error, params, search, filter, paginate, refresh, setPosts } = usePosts()
  const [categories, setCategories] = useState([])
  const [searchInput, setSearchInput] = useState('')

  useEffect(() => {
    postsApi.getCategories().then(d => setCategories(d.data)).catch(() => {})
  }, [])

  function handleDelete(id) {
    setPosts(prev => prev.filter(p => p.id !== id))
  }

  function handleLike(id, likes) {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, likes } : p))
  }

  function handleSearch(e) {
    e.preventDefault()
    search(searchInput)
  }

  return (
    <div style={s.wrap}>

      <div style={s.hero}>
        <h1 style={s.heroTitle}>Developer Blog</h1>
        <p style={s.heroSub}>Writing about React, Node.js, MySQL and the 40-day sprint journey</p>

        <form onSubmit={handleSearch} style={s.searchForm}>
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search posts..."
            style={s.searchInput}
          />
          <button type="submit" style={s.searchBtn}>Search</button>
          {(searchInput || params.category) && (
            <button
              type="button"
              style={s.clearBtn}
              onClick={() => { setSearchInput(''); search(''); filter('') }}
            >
              Clear
            </button>
          )}
        </form>
      </div>

      <div style={s.main}>

        <aside style={s.sidebar}>
          <h3 style={s.sidebarTitle}>Categories</h3>
          <button
            style={{ ...s.catBtn, ...(params.category ? {} : s.catBtnActive) }}
            onClick={() => filter('')}
          >
            All Posts {meta && <span style={s.catCount}>{meta.total}</span>}
          </button>
          {categories.map(cat => (
            <button
              key={cat.category}
              style={{ ...s.catBtn, ...(params.category === cat.category ? s.catBtnActive : {}) }}
              onClick={() => filter(cat.category)}
            >
              {cat.category}
              <span style={s.catCount}>{cat.count}</span>
            </button>
          ))}
        </aside>

        <div style={s.content}>
          {loading && (
            <div style={s.loadingState}>
              {[1,2,3].map(i => (
                <div key={i} style={s.skeleton}>
                  <div style={{ ...s.skeletonLine, width:'60%' }} />
                  <div style={{ ...s.skeletonLine, width:'90%' }} />
                  <div style={{ ...s.skeletonLine, width:'75%' }} />
                </div>
              ))}
            </div>
          )}

          {error && (
            <div style={s.errorBox}>
              <p style={{ fontWeight:'700', marginBottom:'8px' }}>❌ Failed to load posts</p>
              <p style={{ fontSize:'13px', color:'#6B7280' }}>{error}</p>
              <button style={s.retryBtn} onClick={refresh}>Retry</button>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div style={s.emptyState}>
              <p style={{ fontSize:'32px', marginBottom:'12px' }}>📭</p>
              <p style={{ fontWeight:'700' }}>No posts found</p>
              <p style={{ fontSize:'13px', color:'#6B7280' }}>Try different search terms or filters</p>
            </div>
          )}

          {!loading && posts.length > 0 && (
            <>
              <div style={s.grid}>
                {posts.map(post => (
                  <PostCard key={post.id} post={post} onDelete={handleDelete} onLike={handleLike} />
                ))}
              </div>

              {meta && meta.pages > 1 && (
                <div style={s.pagination}>
                  <button
                    style={s.pageBtn}
                    disabled={params.page <= 1}
                    onClick={() => paginate((params.page || 1) - 1)}
                  >
                    ← Prev
                  </button>
                  <span style={{ fontSize:'13px', color:'#6B7280' }}>
                    Page {meta.page} of {meta.pages}
                  </span>
                  <button
                    style={s.pageBtn}
                    disabled={meta.page >= meta.pages}
                    onClick={() => paginate((params.page || 1) + 1)}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  )
}

const s = {
  wrap:       { minHeight:'100vh', background:'#F8FAFC' },
  hero:       { background:'linear-gradient(135deg,#1A1A2E,#0D2818)', padding:'60px 32px', textAlign:'center' },
  heroTitle:  { fontSize:'40px', fontWeight:'800', color:'#fff', marginBottom:'10px' },
  heroSub:    { fontSize:'15px', color:'rgba(255,255,255,0.6)', marginBottom:'28px' },
  searchForm: { display:'flex', gap:'10px', justifyContent:'center', flexWrap:'wrap' },
  searchInput:{ padding:'12px 18px', background:'rgba(255,255,255,0.1)', border:'2px solid rgba(255,255,255,0.2)', borderRadius:'10px', color:'#fff', fontFamily:'inherit', fontSize:'14px', outline:'none', minWidth:'280px' },
  searchBtn:  { padding:'12px 22px', background:'#1D9E75', color:'#fff', border:'none', borderRadius:'10px', fontFamily:'inherit', fontSize:'14px', fontWeight:'700', cursor:'pointer' },
  clearBtn:   { padding:'12px 18px', background:'transparent', color:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.2)', borderRadius:'10px', fontFamily:'inherit', fontSize:'14px', cursor:'pointer' },
  main:       { maxWidth:'1100px', margin:'0 auto', padding:'40px 28px', display:'grid', gridTemplateColumns:'200px 1fr', gap:'32px', alignItems:'start' },
  sidebar:    { background:'#fff', border:'1px solid #E5E7EB', borderRadius:'12px', padding:'18px', position:'sticky', top:'80px' },
  sidebarTitle:{ fontSize:'13px', fontWeight:'700', color:'#6B7280', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'12px' },
  catBtn:     { display:'flex', justifyContent:'space-between', alignItems:'center', width:'100%', padding:'8px 12px', background:'none', border:'1px solid #E5E7EB', borderRadius:'8px', fontFamily:'inherit', fontSize:'13px', fontWeight:'600', cursor:'pointer', color:'#6B7280', marginBottom:'6px', transition:'all 0.2s' },
  catBtnActive:{ background:'#E1F5EE', borderColor:'#1D9E75', color:'#1D9E75' },
  catCount:   { fontSize:'11px', fontWeight:'700', background:'#F1EFE8', color:'#6B7280', padding:'1px 7px', borderRadius:'50px' },
  content:    {},
  grid:       { display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'18px', marginBottom:'24px' },
  loadingState:{ display:'flex', flexDirection:'column', gap:'16px' },
  skeleton:   { background:'#fff', border:'1px solid #E5E7EB', borderRadius:'14px', padding:'22px', display:'flex', flexDirection:'column', gap:'10px' },
  skeletonLine:{ height:'14px', background:'linear-gradient(90deg,#E5E7EB 25%,#F8FAFC 50%,#E5E7EB 75%)', borderRadius:'6px', animation:'pulse 1.5s ease infinite' },
  errorBox:   { textAlign:'center', padding:'40px', background:'#fff', borderRadius:'14px', border:'1px solid #E5E7EB' },
  retryBtn:   { marginTop:'14px', padding:'8px 20px', background:'#1D9E75', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:'700', cursor:'pointer', fontFamily:'inherit' },
  emptyState: { textAlign:'center', padding:'60px 40px', background:'#fff', borderRadius:'14px', border:'1px solid #E5E7EB' },
  pagination: { display:'flex', justifyContent:'center', alignItems:'center', gap:'16px', marginTop:'8px' },
  pageBtn:    { padding:'8px 18px', background:'#fff', border:'1px solid #E5E7EB', borderRadius:'8px', fontFamily:'inherit', fontSize:'13px', fontWeight:'600', cursor:'pointer', color:'#0D0D0D', transition:'all 0.2s' },
}

export default Home