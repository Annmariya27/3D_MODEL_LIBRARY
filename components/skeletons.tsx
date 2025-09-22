import { Card } from "@/components/ui/card"

export function GallerySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="h-64 animate-pulse rounded-md border border-zinc-200 bg-zinc-100" />
      ))}
    </div>
  )
}
