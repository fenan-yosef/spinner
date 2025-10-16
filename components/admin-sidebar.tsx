"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/lib/auth-store"
import { Trophy, LogOut, Home } from "lucide-react"

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const logout = useAuthStore((state) => state.logout)

  const handleLogout = () => {
    logout()
    router.push("/admin")
  }

  return (
    <div className="flex h-screen w-64 flex-col border-r border-border bg-card">
      <div className="border-b border-border p-4">
        <h2 className="text-xl font-bold">Admin Dashboard</h2>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        <Link
          href="/admin/dashboard"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
            pathname === "/admin/dashboard"
              ? "bg-primary text-primary-foreground"
              : "hover:bg-accent hover:text-accent-foreground"
          }`}
        >
          <Trophy className="h-5 w-5" />
          <span>Prizes</span>
        </Link>

        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <Home className="h-5 w-5" />
          <span>View Wheel</span>
        </Link>
      </nav>

      <div className="border-t border-border p-4">
        <Button variant="outline" onClick={handleLogout} className="w-full justify-start bg-transparent">
          <LogOut className="mr-2 h-5 w-5" />
          Logout
        </Button>
      </div>
    </div>
  )
}
