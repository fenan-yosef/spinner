"use client"

import type { Prize } from "@/lib/types"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface PrizeResultModalProps {
  prize: Prize | null
  open: boolean
  onClose: () => void
}

export function PrizeResultModal({ prize, open, onClose }: PrizeResultModalProps) {
  if (!prize) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">Congratulations!</DialogTitle>
          <DialogDescription className="sr-only">You won {prize.name}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-4">
          <div
            className="flex h-24 w-24 items-center justify-center rounded-full text-4xl"
            style={{ backgroundColor: prize.color }}
          >
            {prize.name.split(" ")[0]}
          </div>
          <h3 className="text-xl font-bold">{prize.name}</h3>
          <p className="text-center text-muted-foreground">{prize.description}</p>
        </div>
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          You won {prize.name}: {prize.description}
        </div>
        <Button onClick={onClose} className="w-full">
          Continue
        </Button>
      </DialogContent>
    </Dialog>
  )
}
