"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Prize } from "@/lib/types"

interface PrizeFormModalProps {
  prize: Prize | null
  open: boolean
  onClose: () => void
  onSave: (prize: Omit<Prize, "id"> & { id?: string }) => void
}

const COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#FFD93D",
  "#95E1D3",
  "#F38181",
  "#AA96DA",
  "#FCBAD3",
  "#A8D8EA",
  "#FFA07A",
  "#98D8C8",
]

export function PrizeFormModal({ prize, open, onClose, onSave }: PrizeFormModalProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [probabilityWeight, setProbabilityWeight] = useState("10")
  const [color, setColor] = useState(COLORS[0])

  useEffect(() => {
    if (prize) {
      setName(prize.name)
      setDescription(prize.description)
      setProbabilityWeight(prize.probabilityWeight.toString())
      setColor(prize.color)
    } else {
      setName("")
      setDescription("")
      setProbabilityWeight("10")
      setColor(COLORS[0])
    }
  }, [prize, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      id: prize?.id,
      name,
      description,
      probabilityWeight: Number(probabilityWeight),
      color,
    })
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{prize ? "Edit Prize" : "Add New Prize"}</DialogTitle>
          <DialogDescription>
            {prize ? "Update the prize details below" : "Create a new prize for the wheel"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Prize Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Grand Prize"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Win the ultimate reward!"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="weight">Probability Weight</Label>
            <Input
              id="weight"
              type="number"
              min="1"
              max="100"
              value={probabilityWeight}
              onChange={(e) => setProbabilityWeight(e.target.value)}
              required
            />
            <p className="text-sm text-muted-foreground">Higher weight = higher chance of winning</p>
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="h-10 w-10 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    borderColor: color === c ? "white" : "transparent",
                  }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {prize ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
