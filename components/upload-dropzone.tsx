"use client"

import type React from "react"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"

type UploadResult = {
  id: string
  title: string
  fileName: string
  fileType: string
  size: number
  previewDataUrl?: string
  license: string
  createdAt: number
}

const ACCEPTED_MODEL_TYPES = [
  "model/gltf-binary", // .glb
  "model/gltf+json", // .gltf
  "application/octet-stream", // often .obj/.stl
  "model/stl",
  "text/plain", // .obj sometimes
  "application/zip",
]

function isAcceptedModel(file: File) {
  const ext = file.name.toLowerCase().split(".").pop() || ""
  const byExt = ["glb", "gltf", "obj", "stl", "zip"].includes(ext)
  const byMime = ACCEPTED_MODEL_TYPES.includes(file.type)
  return byExt || byMime
}

export function UploadDropzone({
  onComplete,
}: {
  onComplete: (result: UploadResult) => void
}) {
  const { toast } = useToast()
  const [dragOver, setDragOver] = useState(false)
  const [modelFile, setModelFile] = useState<File | null>(null)
  const [previewFile, setPreviewFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | undefined>()
  const [title, setTitle] = useState("")
  const [license, setLicense] = useState("CC-BY-4.0")
  const [progress, setProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)

  const readerRef = useRef<FileReader | null>(null)

  useEffect(() => {
    return () => {
      if (readerRef.current && readerRef.current.readyState === FileReader.LOADING) {
        try {
          readerRef.current.abort()
        } catch {}
      }
    }
  }, [])

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    const model = files.find(isAcceptedModel)
    const img = files.find((f) => f.type.startsWith("image/"))
    if (model) setModelFile(model)
    if (img) handlePreview(img)
  }, [])

  const handlePreview = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid preview",
        description: "Please select an image file for preview.",
        variant: "destructive",
      })
      return
    }
    setPreviewFile(file)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const onBrowseModel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      if (!isAcceptedModel(f)) {
        toast({ title: "Unsupported file", description: "Accepted: GLB, GLTF, OBJ, STL, ZIP.", variant: "destructive" })
        return
      }
      setModelFile(f)
    }
  }

  const onBrowsePreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handlePreview(f)
  }

  async function toDataUrl(file: File): Promise<string | undefined> {
    if (!file) return
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      readerRef.current = reader
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const startUpload = async () => {
    if (!modelFile) {
      toast({ title: "Select a model", description: "Choose a 3D model file to upload.", variant: "destructive" })
      return
    }
    if (!title.trim()) {
      toast({ title: "Add a title", description: "Give your model a short name.", variant: "destructive" })
      return
    }
    setIsUploading(true)
    setProgress(0)

    // Simulate progress (client-only demo)
    const iv = setInterval(() => {
      setProgress((p) => Math.min(p + 12, 90))
    }, 200)

    const previewDataUrl = previewFile ? await toDataUrl(previewFile) : undefined

    setTimeout(() => {
      clearInterval(iv)
      setProgress(100)
      const result: UploadResult = {
        id: crypto.randomUUID(),
        title: title.trim(),
        fileName: modelFile.name,
        fileType: modelFile.name.split(".").pop() || "model",
        size: modelFile.size,
        previewDataUrl,
        license,
        createdAt: Date.now(),
      }
      toast({ title: "Upload complete", description: `${result.title} is ready!` })
      onComplete(result)
      setTimeout(() => {
        setIsUploading(false)
        setModelFile(null)
        setPreviewFile(null)
        setPreviewUrl(undefined)
        setTitle("")
        setLicense("CC-BY-4.0")
        setProgress(0)
      }, 350)
    }, 1400)
  }

  return (
    <Card className="border-zinc-200">
      <CardHeader>
        <CardTitle className="text-zinc-900">Upload a model</CardTitle>
        <CardDescription className="text-zinc-600">
          Drag & drop your 3D model and an optional preview image. Accepted: GLB, GLTF, OBJ, STL.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`flex flex-col items-center justify-center rounded-md border-2 border-dashed p-8 text-center transition-colors ${dragOver ? "border-amber-500 bg-amber-100/50" : "border-zinc-300 hover:bg-amber-50/40"}`}
          aria-label="Upload dropzone"
        >
          <p className="text-sm text-zinc-700">Drop files here, or click to browse</p>
          <div className="mt-3 flex gap-3">
            <div>
              <Label htmlFor="model-file" className="sr-only">
                Model file
              </Label>
              <Input id="model-file" type="file" accept=".glb,.gltf,.obj,.stl,.zip" onChange={onBrowseModel} />
            </div>
            <div>
              <Label htmlFor="preview-file" className="sr-only">
                Preview image
              </Label>
              <Input id="preview-file" type="file" accept="image/*" onChange={onBrowsePreview} />
            </div>
          </div>
          {modelFile && (
            <div className="mt-3 text-xs text-zinc-600">
              Selected: {modelFile.name} ({Math.round(modelFile.size / 1024)} KB)
            </div>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Futuristic Drone"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="license">License</Label>
            <select
              id="license"
              className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
            >
              <option>CC-BY-4.0</option>
              <option>CC0</option>
              <option>MIT</option>
              <option>GPL-3.0</option>
            </select>
          </div>
        </div>

        {previewUrl && (
          <div className="flex items-center gap-4">
            <img
              src={previewUrl || "/placeholder.svg"}
              alt="Preview image"
              className="h-24 w-24 rounded-md border border-zinc-200 object-cover"
            />
            <div className="text-sm text-zinc-700">Preview image selected</div>
          </div>
        )}

        {isUploading && (
          <div className="grid gap-2">
            <Progress value={progress} />
            <p className="text-xs text-zinc-600">Uploading… {progress}%</p>
          </div>
        )}

        <div className="flex justify-end">
          <Button onClick={startUpload} className="bg-amber-500 text-white hover:bg-amber-600">
            Upload
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
