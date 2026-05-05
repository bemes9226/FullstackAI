import { create } from 'zustand'
import { api } from '../api/client'

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthed: false,
  isBootstrapped: false,
  bootstrap: async () => {
    if (get().isBootstrapped) return
    try {
      const { data } = await api.get('/auth/me')
      set({ user: data.user, isAuthed: true, isBootstrapped: true })
    } catch {
      set({ user: null, isAuthed: false, isBootstrapped: true })
    }
  },
  login: async ({ email, password }) => {
    const { data } = await api.post('/auth/login', { email, password })
    set({ user: data.user, isAuthed: true })
    return data
  },
  signup: async ({ name, email, password }) => {
    const { data } = await api.post('/auth/signup', { name, email, password })
    set({ user: data.user, isAuthed: true })
    return data
  },
  logout: async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      set({ user: null, isAuthed: false })
    }
  },
}))

