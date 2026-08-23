import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Contact, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Brand / Logo */}
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded bg-zinc-900 flex items-center justify-center text-white">
            <Contact className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-zinc-900">
            Contact Manager
          </span>
        </div>

        {/* User Profile & Logout */}
        {user && (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-600">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-medium text-zinc-900 leading-none">
                  {user.name}
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5 leading-none">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="h-4 w-px bg-zinc-200" />

            <button
              onClick={handleLogout}
              className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-transparent hover:bg-zinc-100 rounded border border-transparent hover:border-zinc-200 transition-colors"
              title="Log out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
