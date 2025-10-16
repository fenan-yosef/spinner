"use client"

import React, { useEffect, useImperativeHandle, useRef } from "react"
import type { Prize } from "@/lib/types"

interface PrizeWheelProps {
  prizes: Prize[]
  onSpinComplete: (prize: Prize) => void
  isSpinning?: boolean
}

export type PrizeWheelHandle = {
  spinToItem: (index: number, duration?: number, revolutions?: number, direction?: number) => void
  spin: (speed?: number) => void
}

export const PrizeWheel = React.forwardRef<PrizeWheelHandle, PrizeWheelProps>(function PrizeWheel(
  { prizes, onSpinComplete },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const wheelRef = useRef<any | null>(null)

  useEffect(() => {
    let mounted = true

    async function init() {
      if (!containerRef.current) return
      const mod = await import("spin-wheel")
      if (!mounted) return

      const items = prizes.map((p) => ({
        label: p.name,
        value: p.id,
        backgroundColor: p.color,
        weight: (p as any).probabilityWeight ?? 1,
      }))

      const Wheel = mod.Wheel || mod.default || mod
      const wheel = new Wheel(containerRef.current, { items })
      wheelRef.current = wheel

      wheel.onRest = () => {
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
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prizes, onSpinComplete])

  useImperativeHandle(ref, () => ({
    spinToItem(index: number, duration = 4000, revolutions = 3, direction = 1) {
      if (!wheelRef.current) return
      wheelRef.current.spinToItem(index, duration, true, revolutions, direction)
    },
    spin(speed = 300) {
      if (!wheelRef.current) return
      wheelRef.current.spin(speed)
    },
  }))

  return (
    <div className="relative flex items-center justify-center">
      {/* Pointer at top (accessible) */}
      <div className="absolute top-0 z-20 -translate-y-1/2" role="img" aria-label="Wheel pointer">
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
})
