"use client"

import { useState } from "react"
import { PrizeWheel } from "@/components/prize-wheel"
import { PrizeResultModal } from "@/components/prize-result-modal"
import { PrizeList } from "@/components/prize-list"
import { Confetti } from "@/components/confetti"
import { Button } from "@/components/ui/button"
import { usePrizeStore } from "@/lib/prize-store"
import { selectWeightedPrize, calculateRotation } from "@/lib/weighted-random"
import type { Prize } from "@/lib/types"
import Link from "next/link"

export default function HomePage() {
  const prizes = usePrizeStore((state) => state.prizes)
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedPrize, setSelectedPrize] = useState<Prize | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [rotation, setRotation] = useState(0)

  const handleSpin = () => {
    if (isSpinning || prizes.length === 0) return

    setIsSpinning(true)
    setShowConfetti(false)

    // Select prize using weighted random (should be done server-side for fairness)
    const prize = selectWeightedPrize(prizes)
    const prizeIndex = prizes.findIndex((p) => p.id === prize.id)

    // Dispatch custom event to the wheel container so it will spin to the chosen item
    const wheelContainer = document.querySelector('[data-wheel-container]')
    if (wheelContainer) {
      const ev = new CustomEvent('spin-to-item', { detail: { index: prizeIndex, duration: 4000, revolutions: 5, direction: 1 } })
      wheelContainer.dispatchEvent(ev)
    }

    // Show result after spin completes (matching duration)
    setTimeout(() => {
      setSelectedPrize(prize)
      setShowModal(true)
      setShowConfetti(true)
      setIsSpinning(false)
    }, 4200)
  }

  return (
    <div className="min-h-screen bg-background">
      <Confetti active={showConfetti} />

      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <h1 className="text-2xl font-bold">Prize Wheel</h1>
          <Link href="/admin">
            <Button variant="outline" size="sm">
              Admin
            </Button>
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center gap-8">
          {/* Title */}
          <div className="text-center">
            <h2 className="text-balance text-4xl font-bold md:text-5xl">Spin to Win Amazing Prizes!</h2>
            <p className="mt-2 text-muted-foreground">Try your luck and see what you can win</p>
          </div>

          {/* Wheel */}
          <div className="relative">
            <PrizeWheel prizes={prizes} onSpinComplete={setSelectedPrize} isSpinning={isSpinning} />
            <div
              className="absolute inset-0 rounded-full transition-transform duration-[4000ms] ease-out"
              style={{
                transform: `rotate(${rotation}deg)`,
                transitionTimingFunction: "cubic-bezier(0.17, 0.67, 0.12, 0.99)",
              }}
            />
          </div>

          {/* Spin button */}
          <Button
            size="lg"
            onClick={handleSpin}
            disabled={isSpinning || prizes.length === 0}
            className="animate-pulse-glow px-12 py-6 text-xl font-bold"
          >
            {isSpinning ? "SPINNING..." : "SPIN TO WIN!"}
          </Button>

          {/* Prize list */}
          <div className="w-full max-w-2xl">
            <PrizeList prizes={prizes} />
          </div>
        </div>
      </main>

      {/* Result modal */}
      <PrizeResultModal
        prize={selectedPrize}
        open={showModal}
        onClose={() => {
          setShowModal(false)
          setShowConfetti(false)
        }}
      />
    </div>
  )
}
