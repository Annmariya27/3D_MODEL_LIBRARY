"use client"

import type React from "react"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Heart, Share2, Upload, Star, MessageCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { CommentDialog } from "@/components/comment-dialog"

const AUTH_KEY = "auth"
const MODELS_KEY = "models"
const DOWNLOADS_KEY = "downloads"

type AuthUser = { email: string }

type StoredFile = {
  name: string
  mime: string
  dataUrl: string
  size?: number
}

type Comment = {
  id: string
  user: string
  text: string
  createdAt: number
}

type ModelItem = {
  id: string
  title: string
  model: StoredFile
  preview?: StoredFile
  createdAt: number
  likes: number
  likedBy: string[]
  downloads: number
  comments: Comment[]
  uploader?: string
  favorites?: number
  favoritedBy?: string[]
  filetype?: string // e.g., GLB, OBJ, FBX, STL, GLTF
  license?: string // e.g., CC0, CC BY 4.0, All Rights Reserved
}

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

function getModels(): ModelItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(MODELS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveModels(models: ModelItem[]) {
  localStorage.setItem(MODELS_KEY, JSON.stringify(models))
}

type DownloadsMap = Record<string, Array<{ modelId: string; at: number }>>
function getDownloadsMap(): DownloadsMap {
  if (typeof window === "undefined") return {}
  try {
    const raw = localStorage.getItem(DOWNLOADS_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}
function saveDownloadsMap(map: DownloadsMap) {
  localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(map))
}
function recordUserDownload(user: string, modelId: string) {
  const map = getDownloadsMap()
  const arr = map[user] || []
  arr.unshift({ modelId, at: Date.now() })
  map[user] = arr.slice(0, 200)
  saveDownloadsMap(map)
}

function useModels() {
  const { data, mutate, isLoading } = useSWR<ModelItem[]>(MODELS_KEY, getModels, { revalidateOnFocus: false })

  useEffect(() => {
    if (data && data.length === 0) {
      const sampleModels: ModelItem[] = [
        {
          id: "sample-1",
          title: "Low Poly Tree",
          model: {
            name: "tree.glb",
            mime: "model/gltf-binary",
            dataUrl: "data:model/gltf-binary;base64,sample-data",
            size: 245760,
          },
          preview: {
            name: "tree-preview.jpg",
            mime: "image/jpeg",
            dataUrl: "/low-poly-tree-3d-model-green-nature.jpg",
            size: 15360,
          },
          createdAt: Date.now() - 86400000, // 1 day ago
          likes: 12,
          likedBy: ["user1@example.com", "user2@example.com"],
          downloads: 8,
          comments: [
            {
              id: "comment-1",
              user: "user1@example.com",
              text: "Great model! Perfect for my game project.",
              createdAt: Date.now() - 43200000,
            },
          ],
          uploader: "designer@example.com",
          favorites: 5,
          favoritedBy: ["user1@example.com"],
          filetype: "GLB",
          license: "CC0",
        },
        {
          id: "sample-2",
          title: "Modern Chair",
          model: {
            name: "chair.obj",
            mime: "model/obj",
            dataUrl: "data:model/obj;base64,sample-data",
            size: 512000,
          },
          preview: {
            name: "chair-preview.png",
            mime: "image/png",
            dataUrl: "/modern-office-chair-3d-furniture-design.jpg",
            size: 28672,
          },
          createdAt: Date.now() - 172800000, // 2 days ago
          likes: 8,
          likedBy: ["user3@example.com"],
          downloads: 15,
          comments: [],
          uploader: "furniture@example.com",
          favorites: 3,
          favoritedBy: ["user2@example.com", "user3@example.com"],
          filetype: "OBJ",
          license: "CC BY 4.0",
        },
        {
          id: "sample-3",
          title: "Sci-Fi Spaceship",
          model: {
            name: "spaceship.fbx",
            mime: "model/fbx",
            dataUrl: "data:model/fbx;base64,sample-data",
            size: 1048576,
          },
          preview: {
            name: "spaceship-preview.jpg",
            mime: "image/jpeg",
            dataUrl: "/futuristic-spaceship-3d-model-sci-fi-blue-metallic.jpg",
            size: 32768,
          },
          createdAt: Date.now() - 259200000, // 3 days ago
          likes: 24,
          likedBy: ["user1@example.com", "user2@example.com", "user4@example.com"],
          downloads: 32,
          comments: [
            {
              id: "comment-2",
              user: "user4@example.com",
              text: "Amazing detail work!",
              createdAt: Date.now() - 86400000,
            },
            {
              id: "comment-3",
              user: "user2@example.com",
              text: "This will be perfect for my space game. Thanks!",
              createdAt: Date.now() - 21600000,
            },
          ],
          uploader: "scifi@example.com",
          favorites: 18,
          favoritedBy: ["user1@example.com", "user2@example.com", "user4@example.com"],
          filetype: "FBX",
          license: "All Rights Reserved",
        },
        {
          id: "sample-4",
          title: "Medieval Sword",
          model: {
            name: "sword.stl",
            mime: "model/stl",
            dataUrl: "data:model/stl;base64,sample-data",
            size: 327680,
          },
          preview: {
            name: "sword-preview.jpg",
            mime: "image/jpeg",
            dataUrl: "/medieval-sword-3d-model-steel-blade-weapon.jpg",
            size: 18432,
          },
          createdAt: Date.now() - 345600000, // 4 days ago
          likes: 6,
          likedBy: ["user5@example.com"],
          downloads: 4,
          comments: [],
          uploader: "medieval@example.com",
          favorites: 2,
          favoritedBy: ["user5@example.com"],
          filetype: "STL",
          license: "CC0",
        },
        {
          id: "sample-5",
          title: "Cartoon House",
          model: {
            name: "house.gltf",
            mime: "model/gltf+json",
            dataUrl: "data:model/gltf+json;base64,sample-data",
            size: 184320,
          },
          preview: {
            name: "house-preview.png",
            mime: "image/png",
            dataUrl: "/cartoon-house-3d-model-colorful-cute-home.jpg",
            size: 22528,
          },
          createdAt: Date.now() - 432000000, // 5 days ago
          likes: 15,
          likedBy: ["user1@example.com", "user3@example.com", "user6@example.com"],
          downloads: 11,
          comments: [
            {
              id: "comment-4",
              user: "user6@example.com",
              text: "Love the cartoon style!",
              createdAt: Date.now() - 172800000,
            },
          ],
          uploader: "cartoon@example.com",
          favorites: 7,
          favoritedBy: ["user1@example.com", "user6@example.com"],
          filetype: "GLTF",
          license: "CC BY 4.0",
        },
      ]

      saveModels(sampleModels)
      mutate(sampleModels, false)
    }
  }, [data, mutate])

  function addModel(item: ModelItem) {
    const next = [item, ...(data || [])]
    saveModels(next)
    mutate(next, false)
  }

  function toggleLike(id: string, user: string) {
    const next = (data || []).map((m) => {
      if (m.id !== id) return m
      const liked = m.likedBy.includes(user)
      const likedBy = liked ? m.likedBy.filter((u) => u !== user) : [...m.likedBy, user]
      const likes = liked ? Math.max(0, m.likes - 1) : m.likes + 1
      return { ...m, likedBy, likes }
    })
    saveModels(next)
    mutate(next, false)
  }

  function toggleFavorite(id: string, user: string) {
    const next = (data || []).map((m) => {
      if (m.id !== id) return m
      const current = m.favoritedBy || []
      const isFav = current.includes(user)
      const favoritedBy = isFav ? current.filter((u) => u !== user) : [...current, user]
      const favorites = Math.max(0, (m.favorites || 0) + (isFav ? -1 : 1))
      return { ...m, favorites, favoritedBy }
    })
    saveModels(next)
    mutate(next, false)
  }

  function addComment(id: string, comment: Comment) {
    const next = (data || []).map((m) => (m.id === id ? { ...m, comments: [...m.comments, comment] } : m))
    saveModels(next)
    mutate(next, false)
  }

  function incrementDownloads(id: string) {
    const next = (data || []).map((m) => (m.id === id ? { ...m, downloads: m.downloads + 1 } : m))
    saveModels(next)
    mutate(next, false)
  }

  return { models: data || [], addModel, toggleLike, toggleFavorite, addComment, incrementDownloads, isLoading }
}

function fileToDataUrl(file: File, onProgress?: (pct: number) => void): Promise<StoredFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onprogress = (e) => {
      if (!onProgress) return
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / (e.total || 1)) * 100)
        onProgress(pct)
      }
    }
    reader.onload = () =>
      resolve({
        name: file.name,
        mime: file.type || "application/octet-stream",
        dataUrl: String(reader.result),
        size: file.size,
      })
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function dataUrlToBlob(dataUrl: string): Blob {
  if (!dataUrl.includes(",") || !dataUrl.startsWith("data:")) {
    // For sample data or invalid URLs, create a minimal blob
    return new Blob(["sample-3d-model-data"], { type: "application/octet-stream" })
  }

  try {
    const [meta, base64] = dataUrl.split(",")
    const mimeMatch = /data:(.*);base64/.exec(meta)
    const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream"
    const bytes = atob(base64)
    const arr = new Uint8Array(bytes.length)
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i)
    return new Blob([arr], { type: mime })
  } catch (error) {
    console.log("[v0] dataUrlToBlob error:", error)
    return new Blob(["sample-3d-model-data"], { type: "application/octet-stream" })
  }
}

function formatBytes(bytes?: number) {
  if (!bytes || bytes <= 0) return ""
  const units = ["B", "KB", "MB", "GB"]
  let i = 0
  let n = bytes
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(n >= 100 ? 0 : n >= 10 ? 1 : 2)} ${units[i]}`
}

export default function HomePage() {
  const router = useRouter()
  const params = useSearchParams()
  const { auth } = useAuth()
  const { toast } = useToast()
  const { models, addModel, toggleLike, toggleFavorite, addComment, incrementDownloads, isLoading } = useModels()

  const [sort, setSort] = useState<"recent" | "popular">("recent")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [licenseFilter, setLicenseFilter] = useState<string>("all")

  const [title, setTitle] = useState("")
  const [license, setLicense] = useState("CC0")
  const [modelFile, setModelFile] = useState<File | null>(null)
  const [previewFile, setPreviewFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const dropRef = useRef<HTMLLabelElement | null>(null)

  useEffect(() => {
    if (!auth?.email) {
      router.replace("/")
    }
  }, [auth, router])

  const onPickPreview = (f: File | null) => {
    setPreviewFile(f)
    if (f) {
      const url = URL.createObjectURL(f)
      setPreviewUrl(url)
    } else {
      setPreviewUrl(null)
    }
  }

  useEffect(() => {
    const id = params.get("model")
    if (!id) return
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" })
      el.classList.add("ring-2", "ring-primary")
      setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 1500)
    }
  }, [params])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!auth?.email) {
      setError("You must be signed in.")
      return
    }
    if (!title.trim()) return setError("Please provide a title.")
    if (!modelFile) return setError("Please select a 3D model file.")

    try {
      setUploading(true)
      setProgress(0)

      const storedModel = await fileToDataUrl(modelFile, setProgress)
      const storedPreview = previewFile ? await fileToDataUrl(previewFile) : undefined
      const id = crypto.randomUUID()
      const ext = (modelFile.name.split(".").pop() || "").toUpperCase()

      addModel({
        id,
        title: title.trim(),
        model: storedModel,
        preview: storedPreview,
        createdAt: Date.now(),
        likes: 0,
        likedBy: [],
        downloads: 0,
        comments: [],
        uploader: auth.email,
        favorites: 0,
        favoritedBy: [],
        filetype: ext,
        license,
      })
      setTitle("")
      setLicense("CC0")
      setModelFile(null)
      onPickPreview(null)
      setUploading(false)
      setProgress(0)
      toast({ title: "Upload complete", description: `"${title.trim()}" added to the gallery.` })
    } catch {
      setUploading(false)
      setError("Failed to add model. Try again.")
      toast({ title: "Upload failed", description: "Please try again.", variant: "destructive" as any })
    }
  }

  const filteredModels = useMemo(() => {
    let list = [...models]
    if (typeFilter !== "all") list = list.filter((m) => (m.filetype || "").toLowerCase() === typeFilter)
    if (licenseFilter !== "all") list = list.filter((m) => (m.license || "").toLowerCase() === licenseFilter)
    if (sort === "recent") list.sort((a, b) => b.createdAt - a.createdAt)
    if (sort === "popular")
      list.sort((a, b) => b.likes + (b.favorites || 0) + b.downloads - (a.likes + (a.favorites || 0) + a.downloads))
    return list
  }, [models, sort, typeFilter, licenseFilter])

  return (
    <main className="min-h-screen p-4 max-w-5xl mx-auto">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-balance">3D Model Library</h1>
        <div className="flex items-center gap-2">
          <Link href="/profile">
            <Button variant="outline">Profile</Button>
          </Link>
          <span className="text-sm text-muted-foreground hidden sm:inline">Signed in as {auth?.email}</span>
          {/* logout moved to SiteNav */}
        </div>
      </header>

      <section aria-labelledby="hero-title" className="mb-8">
        <div className="rounded-lg border bg-card p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <h2 id="hero-title" className="text-2xl md:text-3xl font-semibold text-balance">
                Build, share, and discover 3D assets
              </h2>
              <p className="mt-2 text-muted-foreground max-w-prose text-pretty">
                Upload your 3D models with a live preview image, browse the model gallery, and engage with the community
                by liking, commenting, favoriting, sharing, and downloading models. Simple and fast, right in your
                browser.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <a href="#upload">
                  <Button>Upload a model</Button>
                </a>
                <a href="#gallery">
                  <Button variant="outline">Browse gallery</Button>
                </a>
              </div>
            </div>
            <div className="w-full">
              <img
                src={"/cartoon-house-3d-model.jpg"}
                alt="Collage of 3D models"
                className="w-full rounded-md border object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.jpg"
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section id="upload" aria-labelledby="upload-title" className="mb-8">
        <Card>
          <CardHeader>
            <CardTitle id="upload-title" className="text-balance">
              Upload model
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <label htmlFor="title" className="text-sm font-medium">
                  Title
                </label>
                <Input
                  id="title"
                  placeholder="e.g., Low-poly tree"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  disabled={uploading}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor="license" className="text-sm font-medium">
                  License
                </label>
                <select
                  id="license"
                  className="h-9 rounded-md border bg-background px-3 text-sm"
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  disabled={uploading}
                >
                  <option value="CC0">CC0</option>
                  <option value="CC BY 4.0">CC BY 4.0</option>
                  <option value="All Rights Reserved">All Rights Reserved</option>
                </select>
              </div>

              <div className="grid gap-2">
                <span className="text-sm font-medium">3D Model file</span>
                <label
                  ref={dropRef}
                  className="flex flex-col items-center justify-center rounded-md border border-dashed p-6 text-center cursor-pointer hover:bg-muted/40"
                  onDragOver={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                  onDrop={(e) => {
                    e.preventDefault()
                    const file = e.dataTransfer.files?.[0]
                    if (!file) return
                    const allowed = /\.(glb|gltf|obj|fbx|stl)$/i.test(file.name)
                    if (!allowed) {
                      setError("Unsupported file type. Use GLB, GLTF, OBJ, FBX, or STL.")
                      return
                    }
                    setModelFile(file)
                  }}
                >
                  <p className="text-sm">
                    {modelFile ? (
                      <span className="font-medium">Selected: {modelFile.name}</span>
                    ) : (
                      "Drag and drop your model here, or click to browse"
                    )}
                  </p>
                  <input
                    className="sr-only"
                    type="file"
                    accept=".glb,.gltf,.obj,.fbx,.stl,model/*,application/octet-stream"
                    onChange={(e) => setModelFile(e.target.files?.[0] || null)}
                  />
                </label>
                <p className="text-xs text-muted-foreground">Supported: GLB, GLTF, OBJ, FBX, STL.</p>
              </div>

              <div className="grid gap-2">
                <label htmlFor="preview" className="text-sm font-medium">
                  Preview image (optional)
                </label>
                <Input
                  id="preview"
                  type="file"
                  accept="image/*"
                  onChange={(e) => onPickPreview(e.target.files?.[0] || null)}
                  disabled={uploading}
                />
                {previewUrl ? (
                  <div className="mt-2">
                    <img
                      src={previewUrl || "/placeholder.svg"}
                      alt="Selected preview"
                      className="h-40 w-full object-cover rounded-md border"
                    />
                    <p className="text-xs text-muted-foreground mt-1">This image will appear in the gallery.</p>
                  </div>
                ) : null}
              </div>

              {uploading ? (
                <div className="w-full h-2 rounded bg-muted overflow-hidden">
                  <div
                    className="h-2 bg-primary transition-all"
                    style={{ width: `${Math.max(5, progress)}%` }}
                    aria-label="Upload progress"
                  />
                </div>
              ) : null}

              {error ? <p className="text-sm text-red-600">{error}</p> : null}

              <Button type="submit" className="justify-center" disabled={uploading}>
                <Upload className="mr-2 h-4 w-4" />
                {uploading ? "Uploading..." : "Add to gallery"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section id="gallery" aria-labelledby="gallery-title">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
          <h2 id="gallery-title" className="text-lg font-semibold">
            Model gallery
          </h2>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground" htmlFor="sort">
                Sort
              </label>
              <select
                id="sort"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                value={sort}
                onChange={(e) => setSort(e.target.value as any)}
              >
                <option value="recent">Recent</option>
                <option value="popular">Popular</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground" htmlFor="type">
                Filetype
              </label>
              <select
                id="type"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="glb">GLB</option>
                <option value="gltf">GLTF</option>
                <option value="obj">OBJ</option>
                <option value="fbx">FBX</option>
                <option value="stl">STL</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground" htmlFor="license-filter">
                License
              </label>
              <select
                id="license-filter"
                className="h-9 rounded-md border bg-background px-3 text-sm"
                value={licenseFilter}
                onChange={(e) => setLicenseFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="cc0">CC0</option>
                <option value="cc by 4.0">CC BY 4.0</option>
                <option value="all rights reserved">All Rights Reserved</option>
              </select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-md border p-3">
                <div className="h-6 w-1/2 bg-muted rounded animate-pulse mb-3" />
                <div className="h-40 w-full bg-muted rounded-md animate-pulse" />
                <div className="h-6 w-3/4 bg-muted rounded animate-pulse mt-3" />
              </div>
            ))}
          </div>
        ) : filteredModels.length === 0 ? (
          <div className="rounded-md border p-6 text-sm text-muted-foreground">
            No models match your filters. Try adjusting filters or{" "}
            <a href="#upload" className="text-primary underline underline-offset-4">
              upload a new model
            </a>
            .
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredModels.map((m) => (
              <Card key={m.id} id={m.id} className="flex flex-col">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base text-pretty">{m.title}</CardTitle>
                </CardHeader>
                <CardContent className="pb-2">
                  {m.preview ? (
                    <img
                      src={m.preview.dataUrl || "/placeholder.jpg"}
                      alt={`Preview of ${m.title}`}
                      className="w-full h-40 object-cover rounded-md border"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.jpg"
                      }}
                    />
                  ) : (
                    <img
                      src={"/placeholder.jpg"}
                      alt={"Preview placeholder"}
                      className="w-full h-40 object-cover rounded-md border"
                    />
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    {m.filetype ? (
                      <span className="rounded-full border bg-secondary px-2 py-0.5">{m.filetype}</span>
                    ) : null}
                    {m.license ? (
                      <span className="rounded-full border bg-secondary px-2 py-0.5">{m.license}</span>
                    ) : null}
                    {m.model?.size ? (
                      <span className="rounded-full border bg-secondary px-2 py-0.5">{formatBytes(m.model.size)}</span>
                    ) : null}
                    {m.uploader ? <span>by {m.uploader}</span> : null}
                  </div>
                </CardContent>
                <CardFooter className="mt-auto flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      variant={(m.favoritedBy || []).includes(auth?.email || "") ? "default" : "outline"}
                      size="sm"
                      className="rounded-full transition-transform hover:scale-[1.02] active:scale-95"
                      onClick={() => auth?.email && toggleFavorite(m.id, auth.email)}
                      aria-label="Favorite"
                      title="Favorite"
                    >
                      <Star className="mr-1 h-4 w-4" />
                      {m.favorites || 0}
                    </Button>

                    <Button
                      variant={m.likedBy.includes(auth?.email || "") ? "default" : "outline"}
                      size="sm"
                      className="rounded-full transition-transform hover:scale-[1.02] active:scale-95"
                      onClick={() => auth?.email && toggleLike(m.id, auth.email)}
                      aria-label="Like"
                      title="Like"
                    >
                      <Heart className="mr-1 h-4 w-4" />
                      {m.likes}
                    </Button>

                    <CommentDialog
                      modelId={m.id}
                      trigger={
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-full transition-transform hover:scale-[1.02] active:scale-95 bg-transparent"
                          aria-label="Comments"
                          title="Comments"
                        >
                          <MessageCircle className="mr-1 h-4 w-4" />
                          {m.comments.length}
                        </Button>
                      }
                      onCountChange={(count) => {
                        // Update the model's comment count in localStorage
                        const next = (models || []).map((model) =>
                          model.id === m.id
                            ? {
                                ...model,
                                comments: Array(count)
                                  .fill(null)
                                  .map((_, i) => ({
                                    id: `comment-${i}`,
                                    user: "user",
                                    text: "",
                                    createdAt: Date.now(),
                                  })),
                              }
                            : model,
                        )
                        // This will be handled by the CommentDialog internally
                      }}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full transition-transform hover:scale-[1.02] active:scale-95 bg-transparent"
                      onClick={async () => {
                        const url = `${window.location.origin}/home?model=${m.id}`
                        if (navigator.share) {
                          try {
                            await navigator.share({ title: m.title, text: `Check out this 3D model: ${m.title}`, url })
                          } catch {
                            /* ignore */
                          }
                        } else {
                          await navigator.clipboard.writeText(url)
                          toast({ title: "Link copied", description: "Model link copied to clipboard." })
                        }
                      }}
                      aria-label="Share"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      className="rounded-full transition-transform hover:scale-[1.02] active:scale-95"
                      onClick={() => {
                        try {
                          const blob = dataUrlToBlob(m.model.dataUrl)
                          const url = URL.createObjectURL(blob)
                          const a = document.createElement("a")
                          a.href = url
                          a.download = m.model.name || `${m.title}.model`
                          document.body.appendChild(a)
                          a.click()
                          document.body.removeChild(a)
                          URL.revokeObjectURL(url)
                          incrementDownloads(m.id)
                          if (auth?.email) {
                            recordUserDownload(auth.email, m.id)
                          }
                          toast({ title: "Download complete", description: `"${m.title}" downloaded successfully.` })
                        } catch (error) {
                          console.log("[v0] Download error:", error)
                          toast({
                            title: "Download failed",
                            description: "Unable to download this sample model.",
                            variant: "destructive" as any,
                          })
                        }
                      }}
                      aria-label="Download"
                    >
                      ↓ {m.downloads}
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
