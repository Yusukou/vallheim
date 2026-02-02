import { redirect } from "next/navigation"
import { createClient } from "@/lib/server"
import { AdminPanel } from "@/components/admin-panel"

export default async function AdminPanelPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminPanel user={data.user} />
    </div>
  )
}
