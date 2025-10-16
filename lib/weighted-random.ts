import type { Prize } from "./types"

/**
 * Selects a prize based on weighted probability
 * @param prizes Array of prizes with probabilityWeight
 * @returns Selected prize
 */
export function selectWeightedPrize(prizes: Prize[]): Prize {
  const totalWeight = prizes.reduce((sum, prize) => sum + prize.probabilityWeight, 0)
  let random = Math.random() * totalWeight

  for (const prize of prizes) {
    random -= prize.probabilityWeight
    if (random <= 0) {
      return prize
    }
  }

  // Fallback to first prize (should never happen)
  return prizes[0]
}

/**
 * Calculates the rotation angle for a prize on the wheel
 * @param prizeIndex Index of the prize in the array
 * @param totalPrizes Total number of prizes
 * @param extraRotations Number of full rotations before landing
 * @returns Rotation angle in degrees
 */
export function calculateRotation(prizeIndex: number, totalPrizes: number, extraRotations = 5): number {
  const segmentAngle = 360 / totalPrizes
  const targetAngle = prizeIndex * segmentAngle + segmentAngle / 2
  const fullRotations = extraRotations * 360
  return fullRotations + (360 - targetAngle)
}
