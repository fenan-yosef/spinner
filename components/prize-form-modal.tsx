"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { usePrizeStore } from "@/lib/prize-store"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Prize } from "@/lib/types"
import { IconPicker } from "@/components/ui/icon-picker"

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
  const [icon, setIcon] = useState<string | undefined>("Gift")
  const prizes = usePrizeStore((s) => s.prizes)
  const setPrizes = usePrizeStore((s) => s.setPrizes)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    if (prize) {
      setName(prize.name)
      setDescription(prize.description)
      setProbabilityWeight(prize.probabilityWeight.toString())
      setColor(prize.color)
      setIcon(prize.icon || "Gift")
    } else {
      setName("")
      setDescription("")
      setProbabilityWeight("10")
      setColor(COLORS[0])
      setIcon("Gift")
    }
  }, [prize, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newWeight = Number(probabilityWeight)
    const existingSum = prizes.reduce((sum, p) => sum + p.probabilityWeight, 0)
    const currentPrizeWeight = prize ? prize.probabilityWeight : 0
    const total = existingSum - currentPrizeWeight + newWeight
    if (total !== 100) {
      setError(`Total probability must be 100. Current total would be ${total}. Use "Save & Normalize" to auto-fix.`)
      return
    }

    setError(null)
    onSave({
      id: prize?.id,
      name,
      description,
      probabilityWeight: newWeight,
      color,
      icon,
    })
    onClose()
  }

  const handleSaveAndNormalize = () => {
    const newWeight = Number(probabilityWeight)

    // build new prize object
    const newPrize: Prize = {
      id: prize?.id ?? Date.now().toString(),
      name,
      description,
      probabilityWeight: newWeight,
      color,
      icon,
    }

    // construct new list
    let newList: Prize[] = []
    if (prize) {
      newList = prizes.map((p) => (p.id === prize.id ? newPrize : p))
    } else {
      newList = [...prizes, newPrize]
    }

    const total = newList.reduce((s, p) => s + p.probabilityWeight, 0)
    if (total === 0) return

    // normalize proportionally and round
    const normalized = newList.map((p) => ({
      ...p,
      probabilityWeight: Math.max(1, Math.round((p.probabilityWeight / total) * 100)),
    }))

    // fix rounding drift
    const sumNow = normalized.reduce((s, p) => s + p.probabilityWeight, 0)
    const diff = 100 - sumNow
    if (diff !== 0) {
      normalized[0].probabilityWeight += diff
    }

    // commit
    setPrizes(normalized)
    toast({ title: "Normalized", description: "Prizes weights normalized to sum 100%" })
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
            {/* projected total */}
            {(() => {
              const newWeight = Number(probabilityWeight)
              const existingSum = prizes.reduce((sum, p) => sum + p.probabilityWeight, 0)
              const currentPrizeWeight = prize ? prize.probabilityWeight : 0
              const projected = existingSum - currentPrizeWeight + newWeight
              return (
                <p className={`text-sm ${projected > 100 ? "text-red-500" : projected < 100 ? "text-yellow-500" : "text-green-600"}`}>
                  Projected total: {projected}%
                </p>
              )
            })()}
            {error && <p className="text-sm text-red-500">{error}</p>}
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

          <div className="space-y-2">
            <Label htmlFor="icon">Icon</Label>
            <IconPicker value={icon} onChange={setIcon} />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button type="button" variant="secondary" onClick={handleSaveAndNormalize} className="flex-1">
              Save & Normalize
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
