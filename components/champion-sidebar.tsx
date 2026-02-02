import { createClient } from "@/lib/server"
import Link from "next/link"
import Image from "next/image"

export async function ChampionSidebar() {
  try {
    const supabase = await createClient()

    const { data: builds, error } = await supabase.from("builds").select("enemy_champion, description").order("enemy_champion")

    if (error) {
      console.error("ChampionSidebar error:", error)
      return null
    }

    if (!builds || builds.length === 0) {
      return null
    }

    return (
      <aside className="fixed left-0 top-0 h-screen w-52 bg-sidebar border-r border-sidebar-border overflow-y-auto z-50 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-sidebar">
        <div className="flex flex-col py-4 gap-2">
          <Link
            href="/"
            className="mx-4 mb-4 flex items-center gap-3 p-2 rounded-lg border-2 border-primary/50 hover:border-primary transition-all hover:scale-105 bg-card group"
          >
            <div className="relative w-12 h-12 rounded overflow-hidden flex-shrink-0">
              <Image src="/images/jax-hero.svg" alt="Jax" fill className="object-cover" unoptimized />
            </div>
            <span className="text-base font-bold text-primary group-hover:text-primary/80 transition-colors">
              Jax Builds
            </span>
          </Link>

          <div className="mx-4 h-px bg-border mb-2" />

          {builds.map((build) => (
            <Link
              key={build.enemy_champion}
              href={`/jax/${build.enemy_champion}`}
              className="group mx-2 flex items-center gap-3 p-2 rounded-lg border border-sidebar-border hover:border-primary hover:bg-secondary/50 transition-all"
            >
              <div className="relative w-12 h-12 rounded overflow-hidden border-2 border-sidebar-border group-hover:border-primary transition-all flex-shrink-0 bg-card">
                {build.description ? (
                  <Image
                    src={build.description}
                    alt={build.enemy_champion}
                    fill
                    className="object-cover group-hover:opacity-80 transition-opacity"
                    unoptimized
                    onError={() => null}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-secondary text-primary font-bold text-sm uppercase">
                    {build.enemy_champion.slice(0, 2)}
                  </div>
                )}
              </div>
              <span className="text-sm font-medium capitalize text-foreground group-hover:text-primary transition-colors">
                {build.enemy_champion}
              </span>
            </Link>
          ))}
        </div>
      </aside>
    )
  } catch (error) {
    console.error("ChampionSidebar exception:", error)
    return null
  }
}
