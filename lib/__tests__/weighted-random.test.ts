import { describe, it, expect } from "@jest/globals"
import { selectWeightedPrize, calculateRotation } from "../weighted-random"
import type { Prize } from "../types"

describe("weighted-random", () => {
  const mockPrizes: Prize[] = [
    {
      id: "1",
      name: "Prize 1",
      description: "First prize",
      probabilityWeight: 10,
      color: "#FF0000",
    },
    {
      id: "2",
      name: "Prize 2",
      description: "Second prize",
      probabilityWeight: 20,
      color: "#00FF00",
    },
    {
      id: "3",
      name: "Prize 3",
      description: "Third prize",
      probabilityWeight: 30,
      color: "#0000FF",
    },
  ]

  describe("selectWeightedPrize", () => {
    it("should return a prize from the provided array", () => {
      const result = selectWeightedPrize(mockPrizes)
      expect(mockPrizes).toContainEqual(result)
    })

    it("should respect probability weights over many iterations", () => {
      const iterations = 10000
      const results: Record<string, number> = {}

      for (let i = 0; i < iterations; i++) {
        const prize = selectWeightedPrize(mockPrizes)
        results[prize.id] = (results[prize.id] || 0) + 1
      }

      // Prize 3 (weight 30) should appear roughly 3x more than Prize 1 (weight 10)
      const ratio = results["3"] / results["1"]
      expect(ratio).toBeGreaterThan(2.5)
      expect(ratio).toBeLessThan(3.5)
    })

    it("should handle single prize array", () => {
      const singlePrize = [mockPrizes[0]]
      const result = selectWeightedPrize(singlePrize)
      expect(result).toEqual(singlePrize[0])
    })

    it("should handle prizes with equal weights", () => {
      const equalPrizes: Prize[] = mockPrizes.map((p) => ({ ...p, probabilityWeight: 10 }))
      const result = selectWeightedPrize(equalPrizes)
      expect(equalPrizes).toContainEqual(result)
    })
  })

  describe("calculateRotation", () => {
    it("should calculate correct rotation for first prize", () => {
      const rotation = calculateRotation(0, 8, 5)
      expect(rotation).toBeGreaterThan(1800) // 5 full rotations
      expect(rotation).toBeLessThan(1845) // Plus segment angle
    })

    it("should calculate correct rotation for middle prize", () => {
      const rotation = calculateRotation(4, 8, 5)
      expect(rotation).toBeGreaterThan(1800)
      expect(rotation).toBeLessThan(1980)
    })

    it("should include extra rotations in calculation", () => {
      const rotation3 = calculateRotation(0, 8, 3)
      const rotation5 = calculateRotation(0, 8, 5)
      expect(rotation5 - rotation3).toBe(720) // 2 extra rotations = 720 degrees
    })

    it("should handle different numbers of prizes", () => {
      const rotation4 = calculateRotation(0, 4, 0)
      const rotation8 = calculateRotation(0, 8, 0)
      expect(rotation4).not.toBe(rotation8)
    })
  })
})
