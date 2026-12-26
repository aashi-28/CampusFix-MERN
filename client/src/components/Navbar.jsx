import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="bg-indigo-600 text-white shadow">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <h1 className="text-xl font-bold">🛠️ CampusFix</h1>
        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span>
              {user.name}
              <span className="ml-2 rounded bg-white/20 px-2 py-0.5 text-xs capitalize">{user.role}</span>
            </span>
            <button onClick={logout} className="rounded bg-white px-3 py-1 font-medium text-indigo-700 hover:bg-indigo-50">
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
