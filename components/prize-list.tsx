"use client"

import type { Prize } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LucideIconByName } from "@/components/ui/icon"

interface PrizeListProps {
  prizes: Prize[]
}

export function PrizeList({ prizes }: PrizeListProps) {
  const totalWeight = prizes.reduce((sum, prize) => sum + prize.probabilityWeight, 0)

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">Available Prizes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {prizes.map((prize) => {
            const probability = ((prize.probabilityWeight / totalWeight) * 100).toFixed(1)
            return (
              <div key={prize.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full" style={{ backgroundColor: prize.color }} />
                  <div>
                    <p className="flex items-center gap-2 font-medium">
                      <LucideIconByName name={prize.icon || "Gift"} className="h-4 w-4 text-foreground/80" />
                      {prize.name}
                    </p>
                    <p className="text-sm text-muted-foreground">{prize.description}</p>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">{probability}%</div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
