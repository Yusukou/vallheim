import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

export async function POST() {
  try {
    // Create admin client with service role
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    // Create admin user
    const { data, error } = await supabase.auth.admin.createUser({
      email: "vallheim54@admin.com",
      password: "vallheim54",
      email_confirm: true,
    })

    if (error) {
      console.error("[v0] Error creating admin:", error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.log("[v0] Admin user created:", data)
    return NextResponse.json({ success: true, user: data.user })
  } catch (error) {
    console.error("[v0] Exception creating admin:", error)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
