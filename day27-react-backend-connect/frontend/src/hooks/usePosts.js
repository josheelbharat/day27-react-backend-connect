// ══════════════════════════════════════
// usePosts — custom hook for posts data
// ══════════════════════════════════════

import { useState, useEffect, useCallback } from 'react'
import { postsApi } from '../api/posts'

export function usePosts(initialParams = {}) {
  const [posts,   setPosts  ] = useState([])
  const [meta,    setMeta   ] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError  ] = useState(null)
  const [params,  setParams ] = useState(initialParams)

  const fetchPosts = useCallback(async (overrideParams) => {
    setLoading(true); setError(null)
    try {
      const data = await postsApi.getAll(overrideParams || params)
      setPosts(data.data)
      setMeta(data.meta)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load posts')
    } finally { setLoading(false) }
  }, [params])

  useEffect(() => { fetchPosts() }, [fetchPosts])

  const search   = useCallback((q) => setParams(p => ({ ...p, search:q, page:1 })), [])
  const filter   = useCallback((cat) => setParams(p => ({ ...p, category:cat, page:1 })), [])
  const paginate = useCallback((page) => setParams(p => ({ ...p, page })), [])
  const refresh  = useCallback(() => fetchPosts(), [fetchPosts])

  return { posts, meta, loading, error, params, search, filter, paginate, refresh, setPosts }
}

export function usePost(id) {
  const [post,    setPost   ] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError  ] = useState(null)

  const fetchPost = useCallback(async () => {
    if (!id) return
    setLoading(true); setError(null)
    try {
      const data = await postsApi.getById(id)
      setPost(data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load post')
    } finally { setLoading(false) }
  }, [id])

  useEffect(() => { fetchPost() }, [fetchPost])

  return { post, loading, error, refetch:fetchPost, setPost }
}