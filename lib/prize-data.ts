import type { Prize } from "./types"

export const DEFAULT_PRIZES: Prize[] = [
  {
    id: "1",
    name: "🎁 Grand Prize",
    description: "Win the ultimate reward!",
    probabilityWeight: 5,
    color: "#FF6B6B",
  },
  {
    id: "2",
    name: "💎 Diamond Pack",
    description: "Premium rewards bundle",
    probabilityWeight: 10,
    color: "#4ECDC4",
  },
  {
    id: "3",
    name: "🌟 Gold Coins",
    description: "1000 gold coins",
    probabilityWeight: 15,
    color: "#FFD93D",
  },
  {
    id: "4",
    name: "🎯 Bonus Round",
    description: "Extra spin opportunity",
    probabilityWeight: 20,
    color: "#95E1D3",
  },
  {
    id: "5",
    name: "🎪 Mystery Box",
    description: "Random surprise inside",
    probabilityWeight: 15,
    color: "#F38181",
  },
  {
    id: "6",
    name: "⚡ Power Up",
    description: "Double your next reward",
    probabilityWeight: 15,
    color: "#AA96DA",
  },
  {
    id: "7",
    name: "🎨 Rare Item",
    description: "Exclusive collectible",
    probabilityWeight: 10,
    color: "#FCBAD3",
  },
  {
    id: "8",
    name: "🏆 Trophy",
    description: "Achievement unlocked",
    probabilityWeight: 10,
    color: "#A8D8EA",
  },
]
