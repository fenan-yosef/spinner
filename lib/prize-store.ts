"use client"

import { create } from "zustand"
import type { Prize } from "./types"
import { DEFAULT_PRIZES } from "./prize-data"

interface PrizeStore {
  prizes: Prize[]
  setPrizes: (prizes: Prize[]) => void
  addPrize: (prize: Prize) => void
  updatePrize: (id: string, prize: Partial<Prize>) => void
  deletePrize: (id: string) => void
  exportPrizes: () => string
  importPrizes: (json: string) => void
}

export const usePrizeStore = create<PrizeStore>((set, get) => ({
  prizes: DEFAULT_PRIZES,

  setPrizes: (prizes) => set({ prizes }),

  addPrize: (prize) =>
    set((state) => ({
      prizes: [...state.prizes, prize],
    })),

  updatePrize: (id, updatedPrize) =>
    set((state) => ({
      prizes: state.prizes.map((prize) => (prize.id === id ? { ...prize, ...updatedPrize } : prize)),
    })),

  deletePrize: (id) =>
    set((state) => ({
      prizes: state.prizes.filter((prize) => prize.id !== id),
    })),

  exportPrizes: () => {
    return JSON.stringify(get().prizes, null, 2)
  },

  importPrizes: (json) => {
    try {
      const prizes = JSON.parse(json)
      set({ prizes })
    } catch (error) {
      console.error("Failed to import prizes:", error)
    }
  },
}))
