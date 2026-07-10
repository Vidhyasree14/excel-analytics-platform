import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({ baseURL: BASE_URL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh/`, { refresh })
          localStorage.setItem('access_token', data.access)
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch (e) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export const auth = {
  async register(username, email, password) {
    const { data } = await api.post('/auth/register/', { username, email, password })
    return data
  },
  async login(username, password) {
    const { data } = await api.post('/auth/login/', { username, password })
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    localStorage.setItem('username', username)
    return data
  },
  logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('username')
  },
  isAuthenticated() {
    return !!localStorage.getItem('access_token')
  },
  username() {
    return localStorage.getItem('username')
  },
}

export const files = {
  list: () => api.get('/files/').then((r) => r.data),
  upload: (file, onProgress) => {
    const form = new FormData()
    form.append('file', file)
    return api
      .post('/files/', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / e.total)),
      })
      .then((r) => r.data)
  },
  detail: (id) => api.get(`/files/${id}/`).then((r) => r.data),
  remove: (id) => api.delete(`/files/${id}/`),
  summary: (id, sheet) => api.get(`/files/${id}/summary/`, { params: { sheet } }).then((r) => r.data),
  stats: (id, sheet) => api.get(`/files/${id}/stats/`, { params: { sheet } }).then((r) => r.data),
  preview: (id, sheet) => api.get(`/files/${id}/preview/`, { params: { sheet } }).then((r) => r.data),
  chart: (id, type, column, sheet) =>
    api.get(`/files/${id}/chart/`, { params: { type, column, sheet } }).then((r) => r.data),
  askAI: (id, question, sheet) =>
    api.post(`/files/${id}/ai/`, { question, sheet }).then((r) => r.data),
  chatHistory: (id) => api.get(`/files/${id}/chat/`).then((r) => r.data),
}

export default api
