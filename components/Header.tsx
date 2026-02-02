export default function Header() {
  return (
    <header className="bg-[#121826] border-b border-gray-700 p-4 flex justify-between items-center">
      <h1 className="text-2xl font-bold text-white">Vallheim</h1>
      <nav className="space-x-4">
        <a href="/jax" className="text-gray-300 hover:text-blue-400">
          Jax
        </a>
        <a href="/admin/login" className="text-gray-300 hover:text-blue-400">
          Admin
        </a>
      </nav>
    </header>
  );
}
