"use client"

import React, { useEffect, useImperativeHandle, useRef } from "react"
import type { Prize } from "@/lib/types"
import { iconToDataUrl } from "@/components/ui/icon"

interface PrizeWheelProps {
  prizes: Prize[]
  onSpinComplete: (prize: Prize) => void
  isSpinning?: boolean
  onRequestSpin?: () => void
}

export type PrizeWheelHandle = {
  spinToItem: (index: number, duration?: number, revolutions?: number, direction?: number) => void
  spin: (speed?: number) => void
}

export const PrizeWheel = React.forwardRef<PrizeWheelHandle, PrizeWheelProps>(function PrizeWheel(
  { prizes, onSpinComplete, onRequestSpin, isSpinning },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const wheelRef = useRef<any | null>(null)

  // Helper: create a combined image where the icon is on top and the text is centered below it.
  async function createPrizeImage(iconDataUrl: string, text: string, size = 220): Promise<string> {
    // Use devicePixelRatio for crisp images on HiDPI screens
    const DPR = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(size * DPR)
    canvas.height = Math.round(size * DPR)
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`
    const ctx = canvas.getContext("2d")
    if (!ctx) return ""
    ctx.scale(DPR, DPR)

    // Transparent background (wheel will draw behind)

    // Load icon image
    const img = new Image()
    await new Promise<void>((resolve) => {
      img.onload = () => resolve()
      img.src = iconDataUrl
    })

    // Layout math
    const w = size
    const centerX = w / 2
    // Icon occupies the top portion
    const iconSize = Math.floor(w * 0.2)
    const iconY = Math.floor(w * 0.30)
    const iconX = Math.round(centerX - iconSize / 2)

    // Draw icon
    try {
      ctx.drawImage(img, iconX, iconY, iconSize, iconSize)
    } catch (e) {
      // ignore draw failures
    }

    // Draw text below icon, center aligned, with simple wrapping
    const maxTextWidth = Math.floor(w * 0.86)
    const fontSize = Math.max(10, Math.floor(w * 0.10))
    ctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto`
    ctx.fillStyle = "#355B8C"
    ctx.textAlign = "center"
    ctx.textBaseline = "top"

    // Simple word-wrap
    const words = text.split(" ")
    const lines: string[] = []
    let line = ""
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i]
      const measure = ctx.measureText(test).width
      if (measure > maxTextWidth && line) {
        lines.push(line)
        line = words[i]
      } else {
        line = test
      }
    }
    if (line) lines.push(line)

    const textStartY = iconY + iconSize + Math.floor(w * 0.06)
    const lineHeight = Math.floor(fontSize * 1.08)
    const totalTextHeight = lines.length * lineHeight
    let textY = textStartY

    // If text overflows the canvas, reduce font size iteratively
    if (textStartY + totalTextHeight > w - 8) {
      const available = w - textStartY - 8
      const newLineHeight = Math.max(12, Math.floor(available / lines.length))
      // adjust font proportionally
      const scale = newLineHeight / lineHeight
      ctx.font = `600 ${Math.floor(fontSize * scale)}px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto`
    }

    // draw each line
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], centerX, textY)
      textY += lineHeight
    }

    return canvas.toDataURL()
  }

  useEffect(() => {
    let mounted = true

    async function init() {
      if (!containerRef.current) return
      const mod = await import("spin-wheel")
      if (!mounted) return

      // Determine container size to scale assets appropriately on small screens
      const containerEl = containerRef.current
      const containerWidth = containerEl?.clientWidth ?? 500
      const isSmall = containerWidth < 420
      // Base size for the combined image (icon+text) we render per slice
      // Keep within [160, 260] and proportional to container width
      const imageBaseSize = Math.max(160, Math.min(260, Math.round(containerWidth * 0.5)))

      // build icons as data URLs and then composite icon+text into a single image per prize
      const iconUrls = prizes.map((p) =>
        iconToDataUrl(p.icon || "Gift", { size: 128, color: "#E7B84B", strokeWidth: 2 }),
      )
      const combinedDataUrls = await Promise.all(
        prizes.map((p, idx) => createPrizeImage(iconUrls[idx], p.name, imageBaseSize)),
      )

      // create HTMLImageElements from combined data urls
      const images = await Promise.all(
        combinedDataUrls.map(
          (url) =>
            new Promise<HTMLImageElement>((resolve) => {
              const img = new Image()
              img.onload = () => resolve(img)
              img.src = url
            }),
        ),
      )

      // Alternate cyan/cream like the reference if prize.color not provided
      const items = prizes.map((p, idx) => ({
        // The library would normally draw labels from `label` — we use a combined image instead
        label: "",
        value: p.id,
        backgroundColor: p.color || (idx % 2 === 0 ? "#FFF9F2" : "#79B8E8"),
        weight: (p as any).probabilityWeight ?? 1,
        image: images[idx],
        imageScale: isSmall ? 0.78 : 0.85, // slightly smaller on small screens for padding
        imageRadius: isSmall ? 0.60 : 0.62, // tuck in a touch on small screens
      }))

      const Wheel = mod.Wheel || mod.default || mod
      const wheel = new Wheel(containerRef.current, {
        items,
        borderWidth: 0,
        lineColor: "#355B8C",
        lineWidth: 3,
        itemLabelFont: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto',
        itemLabelAlign: "center",
        itemLabelRotation: 0, // Horizontal text
        itemLabelRadius: 0.5, // Text below icon, closer to center
        itemLabelRadiusMax: 0.4,
        itemLabelFontSizeMax: 16,
        itemLabelStrokeColor: '#FFF9F2',
        itemLabelStrokeWidth: 2,
        pointerAngle: 0,
        pixelRatio: 0,
      })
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
    <div className="relative flex items-center justify-center px-4 sm:px-0">
      {/* Pointer at top (accessible) */}
      <div className="absolute top-0 z-20 -translate-y-1/2" role="img" aria-label="Wheel pointer">
        <div className="wheel-pointer" />
      </div>

      {/* Wheel container: responsive size with mobile padding */}
      <div
        className="relative w-[min(calc(100vw-2rem),360px)] h-[min(calc(100vw-2rem),360px)] sm:w-[min(calc(100vw-4rem),420px)] sm:h-[min(calc(100vw-4rem),420px)] md:w-[500px] md:h-[500px]"
      >
        <div ref={containerRef} data-wheel-container className="absolute inset-0 rounded-full" />

        {/* Golden rim */}
        <div className="wheel-rim absolute inset-0 rounded-full" />

        {/* Center hub */}
        {/* Center hub - clickable to request a spin if a handler is provided */}
        <button
          type="button"
          aria-label="Spin wheel"
          onClick={() => {
            if (isSpinning) return
            onRequestSpin?.()
          }}
          className="wheel-hub"
        />
      </div>
    </div>
  )
})
