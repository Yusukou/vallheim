const matchups: string[] = [];

export default function JaxPage() {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-8">Matchups Jax Top</h2>

      {matchups.length === 0 ? (
        <p className="text-gray-400">Les matchups seront bientôt disponibles...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matchups.map((enemy) => (
            <a
              key={enemy}
              href={`/jax/${enemy.toLowerCase()}`}
              className="block p-4 bg-[#121826] rounded-xl border border-gray-700 hover:border-blue-400 transition"
            >
              Jax vs {enemy}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
