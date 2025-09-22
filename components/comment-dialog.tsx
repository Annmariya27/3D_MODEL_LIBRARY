"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

export type Comment = {
  id: string
  modelId: string
  author: string
  text: string
  createdAt: number
}

function loadComments(modelId: string): Comment[] {
  if (typeof window === "undefined") return []
  const raw = localStorage.getItem(`comments:${modelId}`)
  return raw ? JSON.parse(raw) : []
}

function saveComments(modelId: string, comments: Comment[]) {
  localStorage.setItem(`comments:${modelId}`, JSON.stringify(comments))
}

export function CommentDialog({
  modelId,
  trigger,
  onCountChange,
}: {
  modelId: string
  trigger: React.ReactNode
  onCountChange?: (count: number) => void
}) {
  const [open, setOpen] = useState(false)
  const [list, setList] = useState<Comment[]>([])
  const [text, setText] = useState("")

  useEffect(() => {
    if (!open) return
    const c = loadComments(modelId)
    setList(c)
    onCountChange?.(c.length)
  }, [open]) // eslint-disable-line

  const submit = () => {
    if (!text.trim()) return
    const user = JSON.parse(localStorage.getItem("currentUser") || "null")
    const author = user?.email || "anonymous"
    const next = [...list, { id: crypto.randomUUID(), modelId, author, text: text.trim(), createdAt: Date.now() }]
    setList(next)
    saveComments(modelId, next)
    onCountChange?.(next.length)
    setText("")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Comments</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          {list.length === 0 ? (
            <p className="text-sm text-zinc-600">No comments yet. Be the first to comment.</p>
          ) : (
            <div className="grid gap-3">
              {list.map((c) => (
                <div key={c.id} className="rounded-md border border-zinc-200 p-3">
                  <div className="text-xs text-zinc-500">
                    {new Date(c.createdAt).toLocaleString()} — {c.author}
                  </div>
                  <div className="text-sm text-zinc-800">{c.text}</div>
                </div>
              ))}
            </div>
          )}
          <div className="grid gap-2">
            <label htmlFor="comment" className="text-sm font-medium">
              Add a comment
            </label>
            <Textarea
              id="comment"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share feedback or tips…"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} className="bg-amber-500 text-white hover:bg-amber-600">
            Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
