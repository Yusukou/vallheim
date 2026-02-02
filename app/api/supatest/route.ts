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

    const { data, error } = await supabase.from("items").select("*").limit(10)

    if (error) {
      console.error("[supatest] supabase error:", error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ ok: true, rows: data })
  } catch (err) {
    console.error("[supatest] exception:", err)
    return NextResponse.json({ error: "internal" }, { status: 500 })
  }
}
