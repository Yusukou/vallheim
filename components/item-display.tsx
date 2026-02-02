"use client"

import { Card } from "@/components/ui/card"

interface ItemDisplayProps {
  itemName: string
  imageUrl?: string
  onRemove?: () => void
  showRemove?: boolean
}

export function ItemDisplay({ itemName, imageUrl, onRemove, showRemove = false }: ItemDisplayProps) {
  return (
    <Card className="relative group bg-card border-border hover:border-primary/50 transition-colors">
      <div className="aspect-square p-3 flex flex-col items-center justify-center gap-2">
        {imageUrl ? (
          <img src={imageUrl || "/placeholder.svg"} alt={itemName} className="w-16 h-16 object-contain" />
        ) : (
          <div className="w-16 h-16 rounded bg-muted flex items-center justify-center">
            <span className="text-3xl text-muted-foreground">?</span>
          </div>
        )}
        <p className="text-xs text-center text-foreground font-medium leading-tight">{itemName}</p>
      </div>
      {showRemove && onRemove && (
        <button
          onClick={onRemove}
          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-bold"
        >
          ×
        </button>
      )}
    </Card>
  )
}
