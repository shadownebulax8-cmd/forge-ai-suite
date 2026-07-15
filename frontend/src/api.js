const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

function getToken() {
  return localStorage.getItem('token')
}

function setToken(token) {
  localStorage.setItem('token', token)
}

function clearToken() {
  localStorage.removeItem('token')
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  signup: (email, password) => request('/auth/signup', { method: 'POST', body: { email, password }, auth: false }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  me: () => request('/auth/me'),

  blogWriter: (payload) => request('/tools/blog-writer', { method: 'POST', body: payload }),
  emailWriter: (payload) => request('/tools/email-writer', { method: 'POST', body: payload }),
  socialCaptions: (payload) => request('/tools/social-captions', { method: 'POST', body: payload }),
  summarizer: (payload) => request('/tools/summarizer', { method: 'POST', body: payload }),
  chat: (messages) => request('/tools/chat', { method: 'POST', body: { messages } }),

  setToken,
  clearToken,
  getToken,
}
