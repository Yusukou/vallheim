"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus } from "lucide-react"

interface AddItemFormProps {
  onItemAdded?: () => void
}

export function AddItemForm({ onItemAdded }: AddItemFormProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [iconUrl, setIconUrl] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!name.trim()) {
      setError("Le nom de l'item est requis")
      return
    }

    setIsLoading(true)

    try {
      let finalIconUrl = iconUrl.trim()

      // Upload file if selected
      if (selectedFile) {
        const formData = new FormData()
        formData.append("file", selectedFile)

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        if (!uploadResponse.ok) {
          throw new Error("Upload failed")
        }

        const uploadData = await uploadResponse.json()
        finalIconUrl = uploadData.url
      }

      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          icon_url: finalIconUrl || null,
          stats: null,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Erreur lors de l'ajout de l'item")
      }

      setSuccess(true)
      setName("")
      setDescription("")
      setIconUrl("")
      setSelectedFile(null)

      if (onItemAdded) {
        onItemAdded()
      }

      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur s'est produite")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Ajouter un item
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nom de l'item *</Label>
            <Input
              id="name"
              placeholder="ex: Trinity Force"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Description de l'item..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="file">Image de l'item</Label>
            <Input
              id="file"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null
                setSelectedFile(file)
                if (file) {
                  setIconUrl("") // Clear manual URL if file is selected
                }
              }}
            />
            {selectedFile && (
              <img 
                src={URL.createObjectURL(selectedFile)} 
                alt="Preview" 
                className="w-16 h-16 rounded border" 
              />
            )}
          </div>

          <div className="text-sm text-muted-foreground">OU</div>

          <div className="grid gap-2">
            <Label htmlFor="iconUrl">Lien image (URL)</Label>
            <Input
              id="iconUrl"
              type="url"
              placeholder="ex: https://... ou /images/item.png"
              value={iconUrl}
              onChange={(e) => {
                setIconUrl(e.target.value)
                if (e.target.value) {
                  setSelectedFile(null) // Clear file if URL is entered
                }
              }}
            />
            {iconUrl && (
              <img src={iconUrl} alt="Preview" className="w-16 h-16 rounded border" onError={() => setError("Image non trouvée")} />
            )}
          </div>

          {error && <div className="p-2 bg-destructive/10 border border-destructive/30 rounded text-sm text-destructive">{error}</div>}
          {success && <div className="p-2 bg-green-500/10 border border-green-500/30 rounded text-sm text-green-700">Item ajouté avec succès !</div>}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Ajout en cours..." : "Ajouter l'item"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
