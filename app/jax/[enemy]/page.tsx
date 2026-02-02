import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Lightbulb } from "lucide-react"
import { createClient } from "@/lib/server"
import Image from "next/image"

export default async function MatchupPage({ params }: { params: Promise<{ enemy: string }> }) {
  const { enemy } = await params
  const supabase = await createClient()

  const { data: build, error } = await supabase
    .from("builds")
    .select("*")
    .eq("enemy_champion", enemy.toLowerCase())
    .single()

  const { data: allItems } = await supabase.from("items").select("*")

  const getItemByName = (name: string) => {
    return allItems?.find((item) => item.name === name)
  }

  const isEmpty = !build || error

  const tipsArray = build?.tips
    ? typeof build.tips === "string"
      ? build.tips.split("\n").filter((t: string) => t.trim())
      : Array.isArray(build.tips)
        ? build.tips
        : []
    : []

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8 flex items-start gap-6">
          {build?.description && (
            <div className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-primary/30 shadow-lg">
              <Image src={build.description || "/placeholder.svg"} alt={enemy} fill className="object-cover" />
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-primary mb-2 capitalize">Jax vs {enemy}</h1>
            <p className="text-muted-foreground">{build?.title || "Build recommandé et conseils pour ce matchup"}</p>
          </div>
        </div>

        {isEmpty ? (
          <Card className="border-primary/20">
            <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
              <p className="text-muted-foreground text-lg">Ce matchup n'a pas encore été configuré.</p>
              <Button asChild>
                <Link href="/admin/panel">Créer le build</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {build.matchup_notes && (
              <Card className="border-primary/20 bg-secondary/50">
                <CardHeader>
                  <CardTitle className="text-2xl text-primary">À propos de ce Matchup</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-foreground leading-relaxed whitespace-pre-wrap">{build.matchup_notes}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {build.summoners && build.summoners.length > 0 && (
                <Card className="border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-xl text-primary">Sorts d'invocateur</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-4">
                      {build.summoners.map((summoner: string, idx: number) => (
                        <div
                          key={idx}
                          className="flex-1 flex items-center justify-center p-4 rounded-lg bg-secondary border border-primary/20"
                        >
                          <span className="text-lg font-bold text-primary">{summoner}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {build.runes && (build.runes.primary || build.runes.keystoneRune) && (
                <Card className="border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-xl text-primary">Runes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {build.runes.primary && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">Principal:</span>
                          <span className="text-base font-bold text-primary">{build.runes.primary}</span>
                        </div>
                      )}
                      {build.runes.keystoneRune && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">Pierre Angulaire:</span>
                          <span className="text-base font-bold text-foreground">{build.runes.keystoneRune}</span>
                        </div>
                      )}
                      {build.runes.secondary && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">Secondaire:</span>
                          <span className="text-base font-bold text-primary">{build.runes.secondary}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {build.items?.mainBuild && build.items.mainBuild.length > 0 && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl text-primary">Build Principal</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {build.items.mainBuild.map((itemName: string, idx: number) => {
                      const item = getItemByName(itemName)
                      return (
                        <div
                          key={idx}
                          className="flex flex-col items-center gap-2 p-3 rounded-lg bg-secondary border border-primary/20"
                        >
                          {item?.icon_url ? (
                            <div className="relative w-16 h-16">
                              <Image
                                src={item.icon_url || "/placeholder.svg"}
                                alt={itemName}
                                fill
                                className="object-contain"
                                unoptimized
                              />
                            </div>
                          ) : (
                            <div className="w-16 h-16 rounded bg-muted flex items-center justify-center">
                              <span className="text-2xl text-muted-foreground">?</span>
                            </div>
                          )}
                          <p className="text-xs text-center font-medium text-foreground">{itemName}</p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {build.items?.situationalItems && build.items.situationalItems.length > 0 && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl text-primary">Objets Situationnels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {build.items.situationalItems.map((itemName: string, idx: number) => {
                      const item = getItemByName(itemName)
                      return (
                        <div
                          key={idx}
                          className="flex flex-col items-center gap-2 p-3 rounded-lg bg-secondary border border-primary/20"
                        >
                          {item?.icon_url ? (
                            <div className="relative w-16 h-16">
                              <Image
                                src={item.icon_url || "/placeholder.svg"}
                                alt={itemName}
                                fill
                                className="object-contain"
                                unoptimized
                              />
                            </div>
                          ) : (
                            <div className="w-16 h-16 rounded bg-muted flex items-center justify-center">
                              <span className="text-2xl text-muted-foreground">?</span>
                            </div>
                          )}
                          <p className="text-xs text-center font-medium text-foreground">{itemName}</p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {tipsArray.length > 0 && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl text-primary flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Conseils pour ce Matchup
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {tipsArray.map((tip: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold">
                          {idx + 1}
                        </span>
                        <p className="text-foreground leading-relaxed flex-1">{tip}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
