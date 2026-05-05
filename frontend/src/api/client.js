import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30_000,
})

let refreshPromise = null

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const status = error?.response?.status
    const original = error?.config

    if (!original || original._retry) throw error

    const url = original.url || ''
    const isAuthRoute = url.includes('/auth/login') || url.includes('/auth/signup') || url.includes('/auth/refresh')

    if (status !== 401 || isAuthRoute) throw error

    original._retry = true
    if (!refreshPromise) {
      refreshPromise = api.post('/auth/refresh').finally(() => {
        refreshPromise = null
      })
    }

    await refreshPromise
    return api.request(original)
  },
)

