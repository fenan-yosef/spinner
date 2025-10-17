"use client"

import { useRef, useState } from "react"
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
  const wheelRef = useRef<any | null>(null)

  const handleSpin = async () => {
    if (isSpinning || prizes.length === 0) return

    setIsSpinning(true)
    setShowConfetti(false)

    // Call server to select winning index
    try {
      const res = await fetch("/api/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prizes }),
      })
      const data = await res.json()
      if (data?.index == null) throw new Error(data?.error || "No index returned")

      // spin the wheel using the ref
      if (wheelRef.current) {
        wheelRef.current.spinToItem(data.index, 4000, 5, 1)
      }

      const prize = prizes[data.index]
      // Show result after spin completes (matching duration)
      setTimeout(() => {
        setSelectedPrize(prize)
        setShowModal(true)
        setShowConfetti(true)
        setIsSpinning(false)
      }, 4200)
    } catch (err) {
      console.error("Spin failed", err)
      setIsSpinning(false)
    }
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
            <PrizeWheel
              ref={wheelRef}
              prizes={prizes}
              onSpinComplete={setSelectedPrize}
              isSpinning={isSpinning}
              onRequestSpin={handleSpin}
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
