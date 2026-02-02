import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: { autoRefreshToken: false, persistSession: false },
      },
    )

    const { data, error } = await supabase.from("builds").select("*").order("enemy_champion")

    if (error) {
      console.error("[builds-debug] error:", error)
      return NextResponse.json({ error: error.message, code: error.code }, { status: 400 })
    }

    console.log("[builds-debug] Found", data?.length || 0, "builds")
    return NextResponse.json({ ok: true, count: data?.length || 0, rows: data })
  } catch (err) {
    console.error("[builds-debug] exception:", err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
