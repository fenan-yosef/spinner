"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

interface AuthStore {
  isAuthenticated: boolean
  login: (username: string, password: string) => boolean
  logout: () => void
}

const DEMO_USERNAME = "admin"
const DEMO_PASSWORD = "1234"

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      isAuthenticated: false,

      login: (username: string, password: string) => {
        if (username === DEMO_USERNAME && password === DEMO_PASSWORD) {
          set({ isAuthenticated: true })
          return true
        }
        return false
      },

      logout: () => {
        set({ isAuthenticated: false })
      },
    }),
    {
      name: "auth-storage",
    },
  ),
)
