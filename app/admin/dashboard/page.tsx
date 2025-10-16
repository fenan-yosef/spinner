"use client"

import { useState } from "react"
import { AdminGuard } from "@/components/admin-guard"
import { AdminSidebar } from "@/components/admin-sidebar"
import { PrizeFormModal } from "@/components/prize-form-modal"
import { DeleteConfirmationDialog } from "@/components/delete-confirmation-dialog"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { usePrizeStore } from "@/lib/prize-store"
import type { Prize } from "@/lib/types"
import { Pencil, Trash2, Plus, Download, Upload, AlertCircle } from "lucide-react"

export default function AdminDashboardPage() {
  const { toast } = useToast()
  const { prizes, addPrize, updatePrize, deletePrize, exportPrizes, importPrizes } = usePrizeStore()

  const [editingPrize, setEditingPrize] = useState<Prize | null>(null)
  const [showPrizeModal, setShowPrizeModal] = useState(false)
  const [deletingPrize, setDeletingPrize] = useState<Prize | null>(null)

  const handleAddPrize = () => {
    setEditingPrize(null)
    setShowPrizeModal(true)
  }

  const handleEditPrize = (prize: Prize) => {
    setEditingPrize(prize)
    setShowPrizeModal(true)
  }

  const handleSavePrize = (prize: Omit<Prize, "id"> & { id?: string }) => {
    if (prize.id) {
      updatePrize(prize.id, prize)
      toast({
        title: "Prize updated",
        description: "Changes saved to demo state (will reset on reload)",
      })
    } else {
      addPrize({
        ...prize,
        id: Date.now().toString(),
      })
      toast({
        title: "Prize added",
        description: "New prize saved to demo state (will reset on reload)",
      })
    }
  }

  const handleDeletePrize = () => {
    if (deletingPrize) {
      deletePrize(deletingPrize.id)
      toast({
        title: "Prize deleted",
        description: "Prize removed from demo state (will reset on reload)",
      })
      setDeletingPrize(null)
    }
  }

  const handleExport = () => {
    const json = exportPrizes()
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "prizes.json"
    a.click()
    URL.revokeObjectURL(url)
    toast({
      title: "Prizes exported",
      description: "Downloaded prizes.json",
    })
  }

  const handleNormalize = () => {
    const total = prizes.reduce((s, p) => s + p.probabilityWeight, 0)
    if (total === 0) return
    const normalized = prizes.map((p) => ({ ...p, probabilityWeight: Math.max(1, Math.round((p.probabilityWeight / total) * 100)) }))
    // adjust rounding error
    const sumNow = normalized.reduce((s, p) => s + p.probabilityWeight, 0)
    const diff = 100 - sumNow
    if (diff !== 0) {
      normalized[0].probabilityWeight += diff
    }
    // save back
    // setPrizes is not exposed directly here; use import/export hack
    // We'll call importPrizes with the serialized normalized set
    importPrizes(JSON.stringify(normalized))
    toast({ title: "Normalized", description: "Weights normalized to sum to 100%" })
  }

  const handleImport = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "application/json"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (event) => {
          const json = event.target?.result as string
          importPrizes(json)
          toast({
            title: "Prizes imported",
            description: "Prizes loaded from file",
          })
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />

        <main className="flex-1 p-8">
          <div className="mx-auto max-w-6xl space-y-6">
            <Alert className="border-primary/50 bg-primary/10">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This is a demo environment. All changes are stored in memory and will reset when you reload the page.
                Use Export/Import to persist your changes locally.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Prize Management</CardTitle>
                    <CardDescription>Manage prizes for the wheel</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleImport}>
                      <Upload className="mr-2 h-4 w-4" />
                      Import
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleExport}>
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleNormalize}>
                      Normalize
                    </Button>
                    <Button onClick={handleAddPrize}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Prize
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Color</TableHead>
                      <TableHead>Prize Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Weight</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {prizes.map((prize) => (
                      <TableRow key={prize.id}>
                        <TableCell>
                          <div className="h-8 w-8 rounded-full" style={{ backgroundColor: prize.color }} />
                        </TableCell>
                        <TableCell className="font-medium">{prize.name}</TableCell>
                        <TableCell className="text-muted-foreground">{prize.description}</TableCell>
                        <TableCell className="text-right">{prize.probabilityWeight}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleEditPrize(prize)}>
                              <Pencil className="h-4 w-4" />
                              <span className="sr-only">Edit {prize.name}</span>
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setDeletingPrize(prize)}>
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete {prize.name}</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <PrizeFormModal
        prize={editingPrize}
        open={showPrizeModal}
        onClose={() => setShowPrizeModal(false)}
        onSave={handleSavePrize}
      />

      <DeleteConfirmationDialog
        open={!!deletingPrize}
        onClose={() => setDeletingPrize(null)}
        onConfirm={handleDeletePrize}
        prizeName={deletingPrize?.name || ""}
      />
    </AdminGuard>
  )
}
