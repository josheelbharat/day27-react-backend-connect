# Day 27 - React Connects to Backend

## Architecture
frontend (React + Vite :5173) → HTTP requests → backend (Express :5000) → MySQL

## How React talks to the backend
Axios — HTTP client for React
npm install axios

const api = axios.create({ baseURL:'http://localhost:5000/api' })

// Attach JWT automatically — interceptor
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

## CORS — why it matters
Browser blocks requests from :5173 to :5000 by default
Must enable CORS on the backend:
app.use(cors({ origin:'http://localhost:5173', credentials:true }))

Without this — requests fail with CORS error in browser console.

## Auth Context pattern
createContext + Provider wraps entire app
AuthProvider holds: user, isAuthenticated, login(), register(), logout()
Any component calls useAuth() to access auth state
localStorage stores token + user across page refreshes

## Custom Hooks for API calls
usePosts() — wraps loading/error/data state + fetch logic
usePost(id) — single post with comments
Keeps pages clean — no API calls directly in JSX

## Axios interceptors
Request interceptor — runs BEFORE every request (attach token)
Response interceptor — runs AFTER every response (handle 401 globally)

api.interceptors.response.use(
  response => response,           // success — pass through
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'  // auto-redirect
    }
    return Promise.reject(error)
  }
)

## API module pattern
postsApi.getAll(params)     — GET /posts
postsApi.getById(id)        — GET /posts/:id
postsApi.create(data)       — POST /posts
postsApi.like(id)           — PATCH /posts/:id/like
authApi.login(data)         — POST /auth/login
authApi.me()                — GET /auth/me

All return the response .data directly.

## React + Backend data flow
User clicks → component calls postsApi.create(form)
→ Axios adds JWT header automatically
→ Express receives request
→ requireAuth middleware verifies token
→ Route handler queries MySQL
→ Response JSON sent back
→ React updates state → UI re-renders

## What I built today
Backend (port 5000):
- Express API: auth + posts + users routes
- JWT registration + login + me endpoint
- Posts: CRUD + like + comments
- MySQL: users, posts, comments tables

Frontend (port 5173):
- Axios instance with request/response interceptors
- AuthContext — global login state with localStorage
- usePosts + usePost custom hooks
- Home page: post grid, search, category filter, pagination
- PostDetail: full post + comments + like + add comment
- Login page with demo credentials button
- Register page
- NewPost page (protected — redirect if not logged in)
- Avatar component from initials + color