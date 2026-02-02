"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Plus, Trash2, LogOut, Upload } from "lucide-react"
import { ItemDisplay } from "@/components/item-display"
import { createClient } from "@/lib/client"
import type { User } from "@supabase/supabase-js"

interface Item {
  id: string
  name: string
  description?: string
  icon_url?: string
  stats?: any
}

interface Build {
  id?: string
  enemy_champion: string
  title: string
  description?: string
  matchup_notes?: string
  items: {
    mainBuild: string[]
    situationalItems: string[]
  }
  runes?: {
    primary?: string
    secondary?: string
    keystoneRune?: string
    primaryRunes?: string[]
    secondaryRunes?: string[]
  }
  summoners?: string[]
  tips: string[]
}

interface AdminPanelProps {
  user: User
}

export function AdminPanel({ user }: AdminPanelProps) {
  const router = useRouter()
  const supabase = createClient()

  const [items, setItems] = useState<Item[]>([])
  const [builds, setBuilds] = useState<Build[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [newItemName, setNewItemName] = useState("")
  const [newItemDescription, setNewItemDescription] = useState("")
  const [newItemImage, setNewItemImage] = useState<File | null>(null)
  const [uploadingItem, setUploadingItem] = useState(false)

  const [selectedEnemy, setSelectedEnemy] = useState("darius")
  const [championImage, setChampionImage] = useState<File | null>(null)
  const [uploadingChampion, setUploadingChampion] = useState(false)

  const [newTip, setNewTip] = useState("")

  useEffect(() => {
    loadItems()
    loadBuilds()
  }, [])

  const loadItems = async () => {
    try {
      const { data, error } = await supabase.from("items").select("*").order("name")

      if (error) throw error
      setItems(data || [])
    } catch (error) {
      console.error("Erreur lors du chargement des items:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadBuilds = async () => {
    try {
      const { data, error } = await supabase.from("builds").select("*")

      if (error) throw error
      setBuilds(data || [])
    } catch (error) {
      console.error("Erreur lors du chargement des builds:", error)
    }
  }

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) throw new Error("Upload failed")

      const data = await response.json()
      return data.url
    } catch (error) {
      console.error("Erreur lors de l'upload:", error)
      return null
    }
  }

  const addItem = async () => {
    if (!newItemName.trim()) return

    setUploadingItem(true)
    try {
      let iconUrl = "/placeholder.svg"
      if (newItemImage) {
        const uploadedUrl = await uploadImage(newItemImage)
        if (uploadedUrl) iconUrl = uploadedUrl
      }

      const { data, error } = await supabase
        .from("items")
        .insert([
          {
            name: newItemName,
            description: newItemDescription,
            icon_url: iconUrl,
          },
        ])
        .select()

      if (error) throw error
      if (data) {
        setItems([...items, ...data])
        setNewItemName("")
        setNewItemDescription("")
        setNewItemImage(null)
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout de l'item:", error)
    } finally {
      setUploadingItem(false)
    }
  }

  const removeItem = async (id: string) => {
    try {
      const { error } = await supabase.from("items").delete().eq("id", id)

      if (error) throw error
      setItems(items.filter((item) => item.id !== id))
    } catch (error) {
      console.error("Erreur lors de la suppression de l'item:", error)
    }
  }

  const getCurrentBuild = (): Build => {
    const existing = builds.find((b) => b.enemy_champion === selectedEnemy)
    if (existing) return existing

    return {
      enemy_champion: selectedEnemy,
      title: `Build contre ${selectedEnemy.charAt(0).toUpperCase() + selectedEnemy.slice(1)}`,
      items: {
        mainBuild: [],
        situationalItems: [],
      },
      runes: {
        primary: "",
        secondary: "",
        keystoneRune: "",
        primaryRunes: [],
        secondaryRunes: [],
      },
      summoners: [],
      tips: [],
      matchup_notes: "",
    }
  }

  const uploadChampionImage = async () => {
    if (!championImage) return

    setUploadingChampion(true)
    try {
      const uploadedUrl = await uploadImage(championImage)
      if (uploadedUrl) {
        const currentBuild = getCurrentBuild()
        const updatedBuild = {
          ...currentBuild,
          description: uploadedUrl,
        }
        await saveBuild(updatedBuild)
        setChampionImage(null)
      }
    } catch (error) {
      console.error("Erreur lors de l'upload de l'image du champion:", error)
    } finally {
      setUploadingChampion(false)
    }
  }

  const saveBuild = async (updatedBuild: Build) => {
    try {
      if (updatedBuild.id) {
        const { error } = await supabase
          .from("builds")
          .update({
            title: updatedBuild.title,
            description: updatedBuild.description,
            matchup_notes: updatedBuild.matchup_notes,
            items: updatedBuild.items,
            runes: updatedBuild.runes,
            summoners: updatedBuild.summoners,
            tips: updatedBuild.tips,
            updated_at: new Date().toISOString(),
          })
          .eq("id", updatedBuild.id)

        if (error) throw error

        setBuilds(builds.map((b) => (b.id === updatedBuild.id ? updatedBuild : b)))
      } else {
        const { data, error } = await supabase
          .from("builds")
          .insert([
            {
              enemy_champion: updatedBuild.enemy_champion,
              title: updatedBuild.title,
              description: updatedBuild.description,
              matchup_notes: updatedBuild.matchup_notes,
              items: updatedBuild.items,
              runes: updatedBuild.runes,
              summoners: updatedBuild.summoners,
              tips: updatedBuild.tips,
            },
          ])
          .select()

        if (error) throw error
        if (data) {
          setBuilds([...builds, ...data])
          console.log("[saveBuild] Build saved successfully:", data)
        }
      }
    } catch (error) {
      console.error("[saveBuild] Error:", error)
      alert("Erreur lors de la sauvegarde du build: " + (error instanceof Error ? error.message : String(error)))
    }
  }

  const addItemToBuild = async (itemName: string, buildType: "mainBuild" | "situationalItems") => {
    const currentBuild = getCurrentBuild()
    const updatedBuild = {
      ...currentBuild,
      items: {
        ...currentBuild.items,
        [buildType]: [...currentBuild.items[buildType], itemName],
      },
    }
    await saveBuild(updatedBuild)
  }

  const removeItemFromBuild = async (index: number, buildType: "mainBuild" | "situationalItems") => {
    const currentBuild = getCurrentBuild()
    const updatedBuild = {
      ...currentBuild,
      items: {
        ...currentBuild.items,
        [buildType]: currentBuild.items[buildType].filter((_, i) => i !== index),
      },
    }
    await saveBuild(updatedBuild)
  }

  const addTip = async () => {
    if (!newTip.trim()) return
    const currentBuild = getCurrentBuild()
    const updatedBuild = {
      ...currentBuild,
      tips: [...currentBuild.tips, newTip],
    }
    await saveBuild(updatedBuild)
    setNewTip("")
  }

  const removeTip = async (index: number) => {
    const currentBuild = getCurrentBuild()
    const updatedBuild = {
      ...currentBuild,
      tips: currentBuild.tips.filter((_, i) => i !== index),
    }
    await saveBuild(updatedBuild)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const updateSummoners = async (summoners: string[]) => {
    const currentBuild = getCurrentBuild()
    const updatedBuild = {
      ...currentBuild,
      summoners,
    }
    await saveBuild(updatedBuild)
  }

  const updateRunes = async (runes: Build["runes"]) => {
    const currentBuild = getCurrentBuild()
    const updatedBuild = {
      ...currentBuild,
      runes,
    }
    await saveBuild(updatedBuild)
  }

  const currentBuild = getCurrentBuild()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">Panel Admin</h1>
          <p className="text-muted-foreground">Connecté en tant que {user.email}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Déconnexion
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Link>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="items" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="items">Bibliothèque d'Items</TabsTrigger>
          <TabsTrigger value="builds">Builds</TabsTrigger>
        </TabsList>

        <TabsContent value="items" className="space-y-6">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl text-primary">Ajouter un Item</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="item-name">Nom de l'item</Label>
                  <Input
                    id="item-name"
                    placeholder="ex: Trinity Force"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="item-description">Description (optionnel)</Label>
                  <Input
                    id="item-description"
                    placeholder="Augmente tous les dégâts"
                    value={newItemDescription}
                    onChange={(e) => setNewItemDescription(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-image">Image de l'item</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="item-image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNewItemImage(e.target.files?.[0] || null)}
                    className="flex-1"
                  />
                  {newItemImage && <span className="text-sm text-muted-foreground">{newItemImage.name}</span>}
                </div>
              </div>
              <Button onClick={addItem} disabled={uploadingItem} className="w-full md:w-auto">
                {uploadingItem ? (
                  <>Ajout en cours...</>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter l'item
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl text-primary">Items Disponibles ({items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {items.map((item) => (
                  <div key={item.id} className="relative group">
                    <ItemDisplay itemName={item.name} imageUrl={item.icon_url} />
                    <button
                      onClick={() => removeItem(item.id)}
                      className="absolute top-1 right-1 w-7 h-7 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="builds" className="space-y-6">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl text-primary">Sélectionner un Matchup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="enemy">Adversaire</Label>
                <Input
                  id="enemy"
                  placeholder="ex: darius"
                  value={selectedEnemy}
                  onChange={(e) => setSelectedEnemy(e.target.value.toLowerCase())}
                />
                <p className="text-xs text-muted-foreground">URL: /jax/{selectedEnemy}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="champion-image">Image du champion adverse</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="champion-image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setChampionImage(e.target.files?.[0] || null)}
                    className="flex-1"
                  />
                  <Button onClick={uploadChampionImage} disabled={!championImage || uploadingChampion} size="sm">
                    {uploadingChampion ? (
                      <>Upload...</>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload
                      </>
                    )}
                  </Button>
                </div>
                {currentBuild.description && (
                  <div className="mt-2">
                    <img
                      src={currentBuild.description || "/placeholder.svg"}
                      alt={selectedEnemy}
                      className="w-24 h-24 rounded object-cover border-2 border-primary/20"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-xl text-primary">Sorts d'invocateur</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Sort 1</Label>
                  <select
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={currentBuild.summoners?.[0] || ""}
                    onChange={(e) => {
                      const newSummoners = [...(currentBuild.summoners || [])]
                      newSummoners[0] = e.target.value
                      updateSummoners(newSummoners)
                    }}
                  >
                    <option value="">Sélectionner...</option>
                    <option value="Flash">Flash</option>
                    <option value="Ignite">Ignite</option>
                    <option value="Teleport">Teleport</option>
                    <option value="Ghost">Ghost</option>
                    <option value="Exhaust">Exhaust</option>
                    <option value="Heal">Heal</option>
                    <option value="Barrier">Barrier</option>
                    <option value="Cleanse">Cleanse</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Sort 2</Label>
                  <select
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={currentBuild.summoners?.[1] || ""}
                    onChange={(e) => {
                      const newSummoners = [...(currentBuild.summoners || [])]
                      newSummoners[1] = e.target.value
                      updateSummoners(newSummoners)
                    }}
                  >
                    <option value="">Sélectionner...</option>
                    <option value="Flash">Flash</option>
                    <option value="Ignite">Ignite</option>
                    <option value="Teleport">Teleport</option>
                    <option value="Ghost">Ghost</option>
                    <option value="Exhaust">Exhaust</option>
                    <option value="Heal">Heal</option>
                    <option value="Barrier">Barrier</option>
                    <option value="Cleanse">Cleanse</option>
                  </select>
                </div>
              </div>
              {currentBuild.summoners && currentBuild.summoners.length > 0 && (
                <div className="flex gap-2 items-center">
                  <span className="text-sm font-medium">Choix actuel:</span>
                  <div className="flex gap-2">
                    {currentBuild.summoners.map((sum, idx) => (
                      <span key={idx} className="px-3 py-1 rounded bg-primary/20 text-primary text-sm font-medium">
                        {sum}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-xl text-primary">Runes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label>Arbre Principal</Label>
                  <select
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={currentBuild.runes?.primary || ""}
                    onChange={(e) => {
                      updateRunes({
                        ...currentBuild.runes,
                        primary: e.target.value,
                      })
                    }}
                  >
                    <option value="">Sélectionner...</option>
                    <option value="Precision">Précision</option>
                    <option value="Domination">Domination</option>
                    <option value="Sorcellerie">Sorcellerie</option>
                    <option value="Volonté">Volonté</option>
                    <option value="Inspiration">Inspiration</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Rune Pierre Angulaire</Label>
                  <Input
                    placeholder="ex: Conquérant, Tempo Mortel..."
                    value={currentBuild.runes?.keystoneRune || ""}
                    onChange={(e) => {
                      updateRunes({
                        ...currentBuild.runes,
                        keystoneRune: e.target.value,
                      })
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Arbre Secondaire</Label>
                  <select
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={currentBuild.runes?.secondary || ""}
                    onChange={(e) => {
                      updateRunes({
                        ...currentBuild.runes,
                        secondary: e.target.value,
                      })
                    }}
                  >
                    <option value="">Sélectionner...</option>
                    <option value="Precision">Précision</option>
                    <option value="Domination">Domination</option>
                    <option value="Sorcellerie">Sorcellerie</option>
                    <option value="Volonté">Volonté</option>
                    <option value="Inspiration">Inspiration</option>
                  </select>
                </div>
              </div>
              {currentBuild.runes && currentBuild.runes.primary && (
                <div className="p-3 rounded bg-secondary border border-primary/20">
                  <p className="text-sm font-medium text-primary mb-2">Configuration actuelle:</p>
                  <div className="space-y-1 text-sm">
                    <p>
                      <span className="text-muted-foreground">Principal:</span> {currentBuild.runes.primary}
                    </p>
                    {currentBuild.runes.keystoneRune && (
                      <p>
                        <span className="text-muted-foreground">Pierre Angulaire:</span>{" "}
                        {currentBuild.runes.keystoneRune}
                      </p>
                    )}
                    {currentBuild.runes.secondary && (
                      <p>
                        <span className="text-muted-foreground">Secondaire:</span> {currentBuild.runes.secondary}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-xl text-primary">Build Principal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {currentBuild.items.mainBuild.map((itemName, idx) => (
                  <ItemDisplay
                    key={idx}
                    itemName={itemName}
                    showRemove
                    onRemove={() => removeItemFromBuild(idx, "mainBuild")}
                  />
                ))}
              </div>
              <div>
                <Label>Ajouter un item au build</Label>
                <select
                  className="w-full mt-2 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(e) => {
                    if (e.target.value) {
                      addItemToBuild(e.target.value, "mainBuild")
                      e.target.value = ""
                    }
                  }}
                >
                  <option value="">Sélectionner un item...</option>
                  {items.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-xl text-primary">Objets Situationnels</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {currentBuild.items.situationalItems.map((itemName, idx) => (
                  <ItemDisplay
                    key={idx}
                    itemName={itemName}
                    showRemove
                    onRemove={() => removeItemFromBuild(idx, "situationalItems")}
                  />
                ))}
              </div>
              <div>
                <Label>Ajouter un item situationnel</Label>
                <select
                  className="w-full mt-2 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onChange={(e) => {
                    if (e.target.value) {
                      addItemToBuild(e.target.value, "situationalItems")
                      e.target.value = ""
                    }
                  }}
                >
                  <option value="">Sélectionner un item...</option>
                  {items.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-xl text-primary">Conseils</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {currentBuild.tips.map((tip, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-3 rounded bg-secondary border border-border">
                    <span className="flex-1 text-sm text-foreground leading-relaxed">{tip}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeTip(idx)}
                      className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-tip">Ajouter un conseil</Label>
                <Textarea
                  id="new-tip"
                  placeholder="ex: Évitez les trades courts..."
                  value={newTip}
                  onChange={(e) => setNewTip(e.target.value)}
                  rows={3}
                />
                <Button onClick={addTip}>
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-xl text-primary">Description du Matchup</CardTitle>
              <p className="text-sm text-muted-foreground">
                Zone de texte libre pour décrire les stratégies, le playstyle et les phases de jeu
              </p>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Décrivez comment jouer ce matchup : phase de lane, teamfights, objectifs, combos à utiliser, timings importants, etc..."
                value={currentBuild.matchup_notes || ""}
                onChange={(e) => {
                  const updatedBuild = {
                    ...currentBuild,
                    matchup_notes: e.target.value,
                  }
                  saveBuild(updatedBuild)
                }}
                className="min-h-[200px] resize-y"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Cette description apparaîtra en haut de la page de matchup
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
