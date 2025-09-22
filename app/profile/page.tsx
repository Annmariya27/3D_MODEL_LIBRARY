"use client"

import { useEffect, useRef } from "react"
import useSWR from "swr"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { ToastAction } from "@/components/ui/toast"

const AUTH_KEY = "auth"
const MODELS_KEY = "models"
const DOWNLOADS_KEY = "downloads"

type AuthUser = { email: string }
type StoredFile = { name: string; mime: string; dataUrl: string }
type Comment = { id: string; user: string; text: string; createdAt: number }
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
}

type DownloadsMap = Record<string, Array<{ modelId: string; at: number }>>

function getAuth(): AuthUser | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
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

function getDownloadsMap(): DownloadsMap {
  if (typeof window === "undefined") return {}
  try {
    const raw = localStorage.getItem(DOWNLOADS_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export default function ProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const { data: auth } = useSWR<AuthUser | null>(AUTH_KEY, getAuth, { revalidateOnFocus: false })
  const { data: models = [], mutate: mutateModels } = useSWR<ModelItem[]>(MODELS_KEY, getModels, {
    revalidateOnFocus: false,
  })
  const { data: downloadsMap = {} } = useSWR<DownloadsMap>(DOWNLOADS_KEY, getDownloadsMap, {
    revalidateOnFocus: false,
  })
  const lastDeleted = useRef<ModelItem | null>(null)

  useEffect(() => {
    if (auth === null) router.replace("/")
  }, [auth, router])

  const email = auth?.email || ""
  const uploads = models.filter((m) => m.uploader === email)
  const liked = models.filter((m) => m.likedBy.includes(email))
  const favorites = models.filter((m) => (m.favoritedBy || []).includes(email))
  const myComments = models
    .flatMap((m) => m.comments.map((c) => ({ model: m, comment: c })))
    .filter(({ comment }) => comment.user === email)
    .sort((a, b) => b.comment.createdAt - a.comment.createdAt)

  const myDownloadsEntries = (downloadsMap[email] || []).slice(0, 100)
  const downloadsSet = new Set(myDownloadsEntries.map((d) => d.modelId))
  const downloadedModels = models.filter((m) => downloadsSet.has(m.id))

  const deleteModel = (id: string) => {
    const email = auth?.email || ""
    const target = models.find((m) => m.id === id)
    if (!target) return
    if (target.uploader !== email) return
    const ok = window.confirm(`Delete "${target.title}"? This can be undone for a short time.`)
    if (!ok) return
    const next = models.filter((m) => m.id !== id)
    saveModels(next)
    mutateModels(next, false)
    lastDeleted.current = target

    toast({
      title: "Model deleted",
      description: `"${target.title}" was removed.`,
      action: (
        <ToastAction
          altText="Undo delete"
          onClick={() => {
            const prev = lastDeleted.current
            if (!prev) return
            const restored = [prev, ...getModels()].sort((a, b) => b.createdAt - a.createdAt)
            saveModels(restored)
            mutateModels(restored, false)
            lastDeleted.current = null
          }}
        >
          Undo
        </ToastAction>
      ),
    })
  }

  return (
    <main className="min-h-screen p-4 max-w-5xl mx-auto">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-balance">Your Profile</h1>
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Button variant="outline">Home</Button>
          </Link>
        </div>
      </header>

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        <SummaryCard label="Uploads" value={uploads.length} />
        <SummaryCard label="Likes" value={liked.length} />
        <SummaryCard label="Favorites" value={favorites.length} />
        <SummaryCard label="Downloads" value={downloadedModels.length} />
        <SummaryCard label="Comments" value={myComments.length} />
      </section>

      <div className="grid gap-8">
        <ModelsSection
          title="Your uploads"
          items={uploads}
          empty="You haven't uploaded any models yet."
          canDelete
          onDelete={deleteModel}
        />
        <ModelsSection title="Liked models" items={liked} empty="You haven't liked any models yet." />
        <ModelsSection title="Favorite models" items={favorites} empty="You haven't favorited any models yet." />
        <ModelsSection title="Downloaded models" items={downloadedModels} empty="No downloads recorded yet." />

        <section aria-labelledby="comments-title">
          <div className="flex items-center justify-between mb-3">
            <h2 id="comments-title" className="text-lg font-semibold">
              Your comments
            </h2>
            <Badge variant="secondary">{myComments.length}</Badge>
          </div>
          {myComments.length === 0 ? (
            <p className="text-sm text-muted-foreground">You haven't left any comments yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myComments.map(({ model, comment }) => (
                <Card key={comment.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-pretty">On: {model.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-2">
                    <p className="text-sm">{comment.text}</p>
                    <p className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleString()}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  )
}

function ModelsSection({
  title,
  items,
  empty,
  canDelete = false,
  onDelete,
}: {
  title: string
  items: ModelItem[]
  empty: string
  canDelete?: boolean
  onDelete?: (id: string) => void
}) {
  return (
    <section aria-labelledby={`${title}-title`}>
      <div className="flex items-center justify-between mb-3">
        <h2 id={`${title}-title`} className="text-lg font-semibold">
          {title}
        </h2>
        <Badge variant="secondary">{items.length}</Badge>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((m) => (
            <Card key={`${title}-${m.id}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base text-pretty">{m.title}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2">
                {m.preview ? (
                  <img
                    src={m.preview.dataUrl || "/placeholder.svg"}
                    alt={`Preview of ${m.title}`}
                    className="w-full h-40 object-cover rounded-md border"
                  />
                ) : (
                  <img
                    src={"/placeholder.svg?height=160&width=320&query=3D%20model%20preview"}
                    alt=""
                    className="w-full h-40 object-cover rounded-md border"
                  />
                )}
                <div className="text-xs text-muted-foreground flex items-center gap-3">
                  <span>Likes: {m.likes}</span>
                  <span>Favs: {m.favorites || 0}</span>
                  <span>Downloads: {m.downloads}</span>
                  <span>Comments: {m.comments.length}</span>
                </div>
                {canDelete && onDelete ? (
                  <div className="flex items-center justify-end">
                    <Button
                      variant="destructive"
                      size="sm"
                      aria-label={`Delete ${m.title}`}
                      onClick={() => onDelete(m.id)}
                      title="Delete this upload"
                    >
                      Delete
                    </Button>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
