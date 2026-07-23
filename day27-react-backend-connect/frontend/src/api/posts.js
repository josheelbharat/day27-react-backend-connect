// ══════════════════════════════════════
// Posts API calls
// ══════════════════════════════════════

import api from './axios'

export const postsApi = {

  getAll: (params = {}) =>
    api.get('/posts', { params }).then(r => r.data),

  getById: (id) =>
    api.get(`/posts/${id}`).then(r => r.data),

  getCategories: () =>
    api.get('/posts/categories').then(r => r.data),

  create: (data) =>
    api.post('/posts', data).then(r => r.data),

  update: (id, data) =>
    api.put(`/posts/${id}`, data).then(r => r.data),

  delete: (id) =>
    api.delete(`/posts/${id}`).then(r => r.data),

  like: (id) =>
    api.patch(`/posts/${id}/like`).then(r => r.data),

  addComment: (postId, content) =>
    api.post(`/posts/${postId}/comments`, { content }).then(r => r.data),
}

export const authApi = {

  register: (data) =>
    api.post('/auth/register', data).then(r => r.data),

  login: (data) =>
    api.post('/auth/login', data).then(r => r.data),

  logout: () =>
    api.post('/auth/logout').then(r => r.data),

  me: () =>
    api.get('/auth/me').then(r => r.data),

  updateProfile: (data) =>
    api.patch('/users/me', data).then(r => r.data),
}