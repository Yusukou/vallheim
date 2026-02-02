"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, CheckCircle2, XCircle } from "lucide-react"

export default function CreateAdminPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = useState("")

  const createAdmin = async () => {
    setStatus("loading")
    try {
      const response = await fetch("/api/create-admin", {
        method: "POST",
      })

      const data = await response.json()

      if (response.ok) {
        setStatus("success")
        setMessage("Compte admin créé avec succès !")
      } else {
        // Check if user already exists
        if (data.error?.includes("already") || data.error?.includes("exists")) {
          setStatus("success")
          setMessage("Le compte admin existe déjà !")
        } else {
          setStatus("error")
          setMessage(data.error || "Erreur lors de la création")
        }
      }
    } catch (error) {
      setStatus("error")
      setMessage("Erreur réseau")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4">
      <Card className="w-full max-w-md bg-slate-800/90 border-amber-500/30 backdrop-blur">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-amber-400" />
          </div>
          <CardTitle className="text-2xl text-amber-400">Configuration Admin</CardTitle>
          <CardDescription className="text-slate-300">Créer le compte administrateur</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === "idle" && (
            <Button onClick={createAdmin} className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold">
              Créer le compte admin
            </Button>
          )}

          {status === "loading" && (
            <div className="text-center py-8">
              <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-slate-300">Création du compte...</p>
            </div>
          )}

          {status === "success" && (
            <div className="text-center py-8 space-y-4">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
              <p className="text-slate-300 text-lg">{message}</p>
              <Button
                onClick={() => (window.location.href = "/auth/login")}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold"
              >
                Aller à la connexion
              </Button>
            </div>
          )}

          {status === "error" && (
            <div className="text-center py-8 space-y-4">
              <XCircle className="w-16 h-16 text-red-500 mx-auto" />
              <p className="text-red-400">{message}</p>
              <Button
                onClick={() => setStatus("idle")}
                variant="outline"
                className="w-full border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
              >
                Réessayer
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
