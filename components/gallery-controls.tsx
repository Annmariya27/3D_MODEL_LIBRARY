"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"

export type Filters = {
  sort: "recent" | "popular"
  type: "all" | "glb" | "gltf" | "obj" | "stl" | "zip"
  license: "all" | "CC-BY-4.0" | "CC0" | "MIT" | "GPL-3.0"
}

export function GalleryControls({
  value,
  onChange,
}: {
  value: Filters
  onChange: (f: Filters) => void
}) {
  const [state, setState] = useState<Filters>(value)

  useEffect(() => setState(value), [value])

  useEffect(() => onChange(state), [state]) // eslint-disable-line

  return (
    <Card className="border-zinc-200">
      <CardContent className="grid gap-4 p-4 md:grid-cols-3">
        <div className="grid gap-1">
          <label htmlFor="sort" className="text-sm font-medium text-zinc-800">
            Sort
          </label>
          <select
            id="sort"
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
            value={state.sort}
            onChange={(e) => setState((s) => ({ ...s, sort: e.target.value as Filters["sort"] }))}
          >
            <option value="recent">Recent</option>
            <option value="popular">Popular</option>
          </select>
        </div>
        <div className="grid gap-1">
          <label htmlFor="type" className="text-sm font-medium text-zinc-800">
            File type
          </label>
          <select
            id="type"
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
            value={state.type}
            onChange={(e) => setState((s) => ({ ...s, type: e.target.value as Filters["type"] }))}
          >
            <option value="all">All</option>
            <option value="glb">GLB</option>
            <option value="gltf">GLTF</option>
            <option value="obj">OBJ</option>
            <option value="stl">STL</option>
            <option value="zip">ZIP</option>
          </select>
        </div>
        <div className="grid gap-1">
          <label htmlFor="license" className="text-sm font-medium text-zinc-800">
            License
          </label>
          <select
            id="license"
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
            value={state.license}
            onChange={(e) => setState((s) => ({ ...s, license: e.target.value as Filters["license"] }))}
          >
            <option value="all">All</option>
            <option>CC-BY-4.0</option>
            <option>CC0</option>
            <option>MIT</option>
            <option>GPL-3.0</option>
          </select>
        </div>
      </CardContent>
    </Card>
  )
}
