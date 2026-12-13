
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-slate-900 text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link
          to="/events"
          className="text-xl font-bold tracking-wide"
        >
          EventBook
        </Link>

        <button
          className="text-2xl md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        <div
          className={`${
            menuOpen ? 'flex' : 'hidden'
          } absolute left-0 top-16 z-50 w-full flex-col gap-4 bg-slate-900 p-5 md:static md:flex md:w-auto md:flex-row md:items-center md:bg-transparent md:p-0`}
        >
          <Link
            to="/events"
            onClick={() => setMenuOpen(false)}
            className="hover:text-blue-300"
          >
            Events
          </Link>

          {user.role === 'user' && (
            <Link
              to="/my-bookings"
              onClick={() => setMenuOpen(false)}
              className="hover:text-blue-300"
            >
              My Bookings
            </Link>
          )}

          {user.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="hover:text-blue-300"
            >
              Admin Dashboard
            </Link>
          )}

          <div className="border-t border-slate-700 pt-3 md:border-0 md:pt-0">
            <span className="mr-4 text-sm text-slate-300">
              {user.name}
            </span>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
