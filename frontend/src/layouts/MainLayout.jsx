import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navLinkBase =
  'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium hover:bg-white/10 hover:text-white transition-colors';

const MainLayout = () => {
  const { user, logout } = useAuth();

  const role = user?.role;

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200">
      {/* Sidebar */}
      <aside className="w-72 bg-gradient-to-b from-primary-700 via-primary-800 to-slate-900 text-white flex flex-col shadow-xl">
        <div className="px-6 py-5 border-b border-white/10">
          <h1 className="text-lg font-semibold">Internal Helpdesk</h1>
          {user && (
            <p className="mt-1 text-xs text-primary-100">
              Signed in as <span className="font-medium">{user.name}</span>
            </p>
          )}
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? 'bg-white/10 text-white' : 'text-primary-100'}`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/raise-ticket"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? 'bg-white/10 text-white' : 'text-primary-100'}`
            }
          >
            Raise Ticket
          </NavLink>
          <NavLink
            to="/my-tickets"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? 'bg-white/10 text-white' : 'text-primary-100'}`
            }
          >
            My Tickets
          </NavLink>
          {role === 'Admin' && (
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `${navLinkBase} ${isActive ? 'bg-white/10 text-white' : 'text-primary-100'}`
              }
            >
              User Management
            </NavLink>
          )}
        </nav>
        <div className="border-t border-white/10 px-4 py-4">
          <button
            onClick={logout}
            className="w-full inline-flex items-center justify-center rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-primary-50 hover:bg-white/20"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white/70 backdrop-blur shadow-sm flex items-center justify-between px-6">
          <div className="font-semibold text-gray-800">Helpdesk Overview</div>
          {user && (
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-sm text-gray-700">{user.name}</span>
                <span className="text-[11px] text-gray-500 uppercase tracking-wide">
                  {user.role}
                </span>
              </div>
              <div className="h-8 w-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold">
                {user.name?.[0] || '?'}
              </div>
            </div>
          )}
        </header>
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;

