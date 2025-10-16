"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AdminLoginForm } from "@/components/admin-login-form"
import { useAuthStore } from "@/lib/auth-store"

export default function AdminLoginPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/admin/dashboard")
    }
  }, [isAuthenticated, router])

  return <AdminLoginForm />
}
