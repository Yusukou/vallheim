import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import { createClient } from "@/lib/server"
import Image from "next/image"

export default async function MatchupsPage() {
  const supabase = await createClient()

  const { data: builds, error } = await supabase.from("builds").select("*").order("enemy_champion")

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Link>
        </Button>
        

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Tous les Matchups Jax</h1>
          <p className="text-muted-foreground">Découvrez les builds pour chaque adversaire</p>
        </div>

        {!builds || builds.length === 0 ? (
          <Card className="border-primary/20">
            <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
              <p className="text-muted-foreground text-lg">Aucun matchup configuré pour le moment.</p>
              <Button asChild>
                <Link href="/admin/panel">Créer un build</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {builds.map((build) => (
              <Link key={build.id} href={`/jax/${build.enemy_champion}`}>
                <Card className="border-primary/20 hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10 cursor-pointer h-full">
                  <CardHeader>
                    <CardTitle className="text-xl text-primary capitalize flex items-center gap-3">
                      {build.description && (
                        <div className="relative w-12 h-12 rounded overflow-hidden border-2 border-primary/30">
                          <Image
                            src={build.description || "/placeholder.svg"}
                            alt={build.enemy_champion}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      Jax vs {build.enemy_champion}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2">{build.title}</p>
                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {build.items?.mainBuild?.length || 0} items + {build.items?.situationalItems?.length || 0}{" "}
                        situationnels
                      </span>
                      <span>{build.tips?.length || 0} conseils</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
