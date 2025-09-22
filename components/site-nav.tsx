"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

type AuthUser = { email: string }
const AUTH_KEY = "auth"

function useAuth() {
  const { data: auth, mutate } = useSWR<AuthUser | null>(
    AUTH_KEY,
    () => {
      if (typeof window === "undefined") return null
      const raw = localStorage.getItem(AUTH_KEY)
      return raw ? JSON.parse(raw) : null
    },
    { revalidateOnFocus: false },
  )

  function logout() {
    localStorage.removeItem(AUTH_KEY)
    mutate(null, false)
  }

  return { auth, logout }
}

export default function SiteNav() {
  const router = useRouter()
  const pathname = usePathname()
  const { auth, logout } = useAuth()
  const isHome = pathname?.startsWith("/home")

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href={auth?.email ? "/home" : "/"} className="font-semibold">
            3D Model Library
          </Link>
          <div className="hidden sm:flex items-center gap-1">
            <Link href="/home">
              <Button variant={isHome ? "default" : "ghost"} size="sm">
                Home
              </Button>
            </Link>
            <Link href="/home#upload">
              <Button variant="ghost" size="sm">
                Upload
              </Button>
            </Link>
            <Link href="/home#gallery">
              <Button variant="ghost" size="sm">
                Gallery
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost" size="sm">
                Profile
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {auth?.email ? (
            <>
              <div className="hidden sm:block text-sm text-muted-foreground">Signed in as {auth.email}</div>
              <Avatar className={cn("h-8 w-8")}>
                <AvatarFallback aria-label="User avatar">{auth.email.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  logout()
                  router.replace("/")
                }}
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link href="/register">
                <Button variant="ghost" size="sm">
                  Register
                </Button>
              </Link>
              <Link href="/">
                <Button size="sm">Sign in</Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
