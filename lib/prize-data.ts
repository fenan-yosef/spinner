import type { Prize } from "./types"

export const DEFAULT_PRIZES: Prize[] = [
  {
    id: "5",
    name: "Mystery Box",
    description: "Random surprise inside",
    probabilityWeight: 25,
    color: "#FFF9F2",
    icon: "Box",
  },
  {
    id: "6",
    name: "Power Up",
    description: "Double your next reward",
    probabilityWeight: 25,
    color: "#79B8E8",
    icon: "Zap",
  },
  {
    id: "7",
    name: "Rare Item",
    description: "Exclusive collectible",
    probabilityWeight: 30,
    color: "#FFF9F2",
    icon: "Star",
  },
  {
    id: "8",
    name: "Trophy",
    description: "Achievement unlocked",
    probabilityWeight: 20,
    color: "#79B8E8",
    icon: "Trophy",
  },
]
