export default function AdminLogin() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#0b0f14] text-gray-100">
      <h1 className="text-3xl font-bold mb-6">Connexion Admin</h1>

      <p className="text-gray-400 mb-6">
        Cette page sera utilisée par Vallheim pour mettre à jour les builds.
      </p>

      <div className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Identifiant"
          className="p-2 rounded border border-gray-700 bg-[#121826] text-white"
        />
        <input
          type="password"
          placeholder="Mot de passe"
          className="p-2 rounded border border-gray-700 bg-[#121826] text-white"
        />
        <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded">
          Se connecter
        </button>
      </div>
    </main>
  );
}
