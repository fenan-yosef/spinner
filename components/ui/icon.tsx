"use client"

import React from "react"
import * as Icons from "lucide-react"
import { renderToStaticMarkup } from "react-dom/server"

export type IconName = keyof typeof Icons

export function LucideIconByName({ name, className, size = 20, strokeWidth = 2, color, ...rest }: {
    name?: string | null
    className?: string
    size?: number
    strokeWidth?: number
    color?: string
} & React.SVGProps<SVGSVGElement>) {
    const IconComp = (Icons as any)[name as string] || (Icons as any)["Gift"]
    return IconComp ? (
        <IconComp className={className} size={size} strokeWidth={strokeWidth} color={color} {...rest} />
    ) : null
}

export function iconNameExists(name?: string | null): boolean {
    if (!name) return false
    return Boolean((Icons as any)[name])
}

// Render a Lucide icon to a data URL (SVG) so it can be used as an image by the spin-wheel library
export function iconToDataUrl(name?: string | null, options?: { size?: number; color?: string; strokeWidth?: number }) {
    const { size = 64, color = "#E7B84B", strokeWidth = 2 } = options || {}
    const IconComp = (Icons as any)[name as string] || (Icons as any)["Gift"]
    const svg = renderToStaticMarkup(
        React.createElement(IconComp, {
            size,
            color,
            strokeWidth,
        }),
    )
    const encoded = encodeURIComponent(svg)
    return `data:image/svg+xml;charset=utf-8,${encoded}`
}

export function getAllIconNames(): string[] {
    return Object.keys(Icons).filter((k) => {
        const v = (Icons as any)[k]
        return typeof v === "function" && /^[A-Z]/.test(k)
    })
}
