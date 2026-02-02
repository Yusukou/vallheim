import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Image from "next/image"
import { createClient } from "@/lib/server"

export default async function HomePage() {
  const supabase = await createClient()

  const { data: builds, error } = await supabase.from("builds").select("enemy_champion, title").order("enemy_champion")

  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center gap-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-40 h-40 rounded-full overflow-hidden border-4 border-primary/50 shadow-xl shadow-primary/20">
              <Image src="/images/jax-hero.png" alt="Jax - Maître d'Armes" fill className="object-cover" />
            </div>
            <h1 className="text-5xl font-bold text-primary tracking-tight">VALLHEIM</h1>
          </div>

          <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Bienvenue sur le site de builds League of Legends de Vallheim. Découvrez les meilleurs builds pour Jax
            contre tous les adversaires.
          </p>

          <Card className="p-8 max-w-md w-full bg-card border-primary/20">
            <h2 className="text-2xl font-semibold mb-4 text-primary">Builds Jax</h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Consultez les builds détaillés pour chaque matchup ou gérez la bibliothèque d'items depuis le panel admin.
            </p>
            <div className="flex flex-col gap-3">
              <Button asChild variant="default" size="lg">
                <Link href="/matchups">Voir tous les matchups ({builds?.length || 0})</Link>
              </Button>

              {!error && builds && builds.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {builds.slice(0, 3).map((build) => (
                    <Button
                      key={build.enemy_champion}
                      asChild
                      variant="outline"
                      size="sm"
                      className="text-xs bg-transparent"
                    >
                      <Link href={`/jax/${build.enemy_champion}`} className="capitalize">
                        vs {build.enemy_champion}
                      </Link>
                    </Button>
                  ))}
                </div>
              )}

              <Button asChild variant="outline" className="w-full mt-2 bg-transparent">
                <Link href="/admin/panel">{user ? "Panel Admin" : "Connexion Admin"}</Link>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
