import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import type { Prize } from "@/lib/types"
import { selectWeightedPrize } from "@/lib/weighted-random"
import { DEFAULT_PRIZES } from "@/lib/prize-data"

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}))
        const prizes: Prize[] = body.prizes && Array.isArray(body.prizes) ? body.prizes : DEFAULT_PRIZES

        if (prizes.length === 0) {
            return NextResponse.json({ error: "No prizes available" }, { status: 400 })
        }

        const selected = selectWeightedPrize(prizes)
        const index = prizes.findIndex((p) => p.id === selected.id)

        return NextResponse.json({ index, prizeId: selected.id })
    } catch (err) {
        return NextResponse.json({ error: String(err) }, { status: 500 })
    }
}
