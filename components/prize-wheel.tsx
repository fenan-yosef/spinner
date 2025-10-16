"use client"

import { useEffect, useRef } from "react"
import type { Prize } from "@/lib/types"

interface PrizeWheelProps {
  prizes: Prize[]
  onSpinComplete: (prize: Prize) => void
  isSpinning: boolean
}

export function PrizeWheel({ prizes, onSpinComplete, isSpinning }: PrizeWheelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const wheelRef = useRef<any | null>(null)
  const spinHandlerRef = useRef<((ev: Event) => void) | null>(null)

  useEffect(() => {
    let mounted = true

    async function init() {
      if (!containerRef.current) return
      // Dynamically import to avoid SSR/Next issues
      const mod = await import("spin-wheel")
      if (!mounted) return

      // Build items in the shape expected by spin-wheel
      const items = prizes.map((p) => ({
        label: p.name,
        value: p.id,
        backgroundColor: p.color,
        weight: (p as any).probabilityWeight ?? 1,
      }))

      // Create the wheel
      // @ts-ignore - library has default export Wheel in ESM
      const Wheel = mod.Wheel || mod.default || mod
      const wheel = new Wheel(containerRef.current, { items })
      wheelRef.current = wheel

      // Listen for custom events to spin to a specific item
      const el = containerRef.current
      const handler = (ev: Event) => {
        const detail = (ev as CustomEvent).detail || {}
        const { index = 0, duration = 4000, revolutions = 3, direction = 1 } = detail
        wheel.spinToItem(index, duration, true, revolutions, direction)
      }

      spinHandlerRef.current = handler
      el.addEventListener("spin-to-item", handler as EventListener)
      // Wire events
      wheel.onRest = (e: any) => {
        const idx = wheel.getCurrentIndex()
        const prize = prizes[idx]
        onSpinComplete(prize)
      }
    }

    init()

    return () => {
      mounted = false
      if (wheelRef.current) {
        wheelRef.current.remove()
        wheelRef.current = null
      }
      if (containerRef.current && spinHandlerRef.current) {
        containerRef.current.removeEventListener("spin-to-item", spinHandlerRef.current as EventListener)
        spinHandlerRef.current = null
      }
    }
    // We intentionally only initialize once; when prizes change you may want to re-init.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // When isSpinning toggles, trigger a spin if true
    if (isSpinning && wheelRef.current) {
      // pick a random spin if backend not selecting
      wheelRef.current.spin(200 + Math.random() * 800)
    }
  }, [isSpinning])

  return (
    <div className="relative flex items-center justify-center">
      {/* Pointer at top */}
      <div className="absolute top-0 z-20 -translate-y-1/2">
        <div className="h-0 w-0 border-x-[20px] border-t-[30px] border-x-transparent border-t-primary" />
      </div>

      {/* Wheel container */}
      <div className="relative h-[400px] w-[400px] md:h-[500px] md:w-[500px]">
        <div ref={containerRef} data-wheel-container className="absolute inset-0 rounded-full" />

        {/* Outer border */}
        <div className="absolute inset-0 rounded-full border-8 border-border shadow-2xl" />
      </div>
    </div>
  )
}
