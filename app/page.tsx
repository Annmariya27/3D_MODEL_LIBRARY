"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import useSWR from "swr"

type AuthUser = { email: string }

const AUTH_KEY = "auth"
const USERS_KEY = "users"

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

  function login(user: AuthUser) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user))
    mutate(user, false)
  }

  return { auth, login }
}

function getUsers(): Array<{ email: string; password: string }> {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export default function Page() {
  const router = useRouter()
  const { auth, login } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  if (auth?.email) {
    // already logged in
    router.replace("/home")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Trial credentials
    const trialEmail = "abhay@gmail.com"
    const trialPassword = "anjanaabhay"

    if (email === trialEmail && password === trialPassword) {
      login({ email })
      router.push("/home")
      return
    }

    // Otherwise, check local registered users
    const users = getUsers()
    const found = users.find((u) => u.email === email && u.password === password)
    if (found) {
      login({ email: found.email })
      router.push("/home")
    } else {
      setError("Invalid credentials. Please register now if you don't have an account.")
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-4">
      <h1 className="text-balance text-center text-3xl md:text-4xl font-semibold">3D Model Library</h1>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-balance">Sign in</CardTitle>
          <CardDescription>Enter your email and password to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>

          <div className="mt-4 text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-primary underline underline-offset-4">
              Register now
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
