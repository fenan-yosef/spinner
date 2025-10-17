"use client"

import React, { useMemo, useState } from "react"
import { Input } from "./input"
import { Button } from "./button"
import { LucideIconByName, getAllIconNames } from "./icon"

interface IconPickerProps {
    value?: string
    onChange: (name: string) => void
}

export function IconPicker({ value, onChange }: IconPickerProps) {
    const [query, setQuery] = useState("")
    const names = useMemo(() => getAllIconNames(), [])
    const filtered = useMemo(() => {
        if (!query) return names.slice(0, 100)
        const q = query.toLowerCase().replace(/\s+/g, "")
        return names.filter((n) => n.toLowerCase().includes(q)).slice(0, 100)
    }, [names, query])

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <Input
                    placeholder="Search icons (e.g., Gift, Gem, Coins)"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <div className="flex items-center gap-2 rounded-md border px-2 py-1 text-sm">
                    <LucideIconByName name={value || "Gift"} />
                    <span className="text-muted-foreground">{value || "Gift"}</span>
                </div>
            </div>
            <div className="grid max-h-64 grid-cols-6 gap-2 overflow-auto rounded-md border p-2">
                {filtered.map((name) => (
                    <Button
                        key={name}
                        variant={name === value ? "default" : "ghost"}
                        className="flex h-16 flex-col items-center justify-center gap-1 px-2"
                        type="button"
                        onClick={() => onChange(name)}
                    >
                        <LucideIconByName name={name} />
                        <span className="truncate text-xs">{name}</span>
                    </Button>
                ))}
            </div>
        </div>
    )
}
