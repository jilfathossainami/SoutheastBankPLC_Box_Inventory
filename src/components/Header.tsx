import React from 'react';
import { useApp } from '../context/AppContext';
import logoImg from '../assets/southeast-bank-logo.png';
import { 
  RotateCcw, 
  LogOut
} from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    currentUser, 
    logout,
    t, 
    resetToFactory
  } = useApp();

  const isCustomer = currentUser.role === 'CUSTOMER';
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          
          {/* Brand Identity with Authentic Southeast Bank Logo */}
          <div className="flex items-center gap-3">
            <img 
              src={logoImg} 
              alt="Southeast Bank PLC" 
              className="h-8 w-8 object-contain rounded-md"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/southeast-bank-logo.png';
              }}
            />
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-sm sm:text-base text-slate-900 tracking-tight">
                Southeast Bank PLC
              </span>
              {!isCustomer && (
                <span className="text-xs text-slate-400 font-normal hidden sm:inline">
                  / {t.cardOps}
                </span>
              )}
            </div>
          </div>

          {/* User & Settings Toolbar */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* User Profile Pill - Strict Identity (No mid-session account switching!) */}
            <div className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">
              <div className="w-6 h-6 rounded-full bg-[#006747] text-white font-semibold text-[11px] flex items-center justify-center">
                {currentUser.name.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <span className="text-xs font-semibold text-slate-900 block leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-slate-500 block leading-tight">
                  {isCustomer ? 'Customer' : (currentUser.designation || currentUser.role.replace('_', ' '))}
                </span>
              </div>
            </div>

            {/* Sign Out Action Button */}
            <button
              onClick={logout}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 px-2 py-1 rounded hover:bg-rose-50 transition"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

            {/* Reset Seed Button (Staff only) */}
            {!isCustomer && (
              <button
                onClick={() => {
                  if (confirm('Reset to standard Southeast Bank records?')) {
                    resetToFactory();
                  }
                }}
                className="text-[11px] text-slate-400 hover:text-slate-600 p-1.5 rounded hover:bg-slate-100 transition hidden lg:inline-flex items-center gap-1"
                title="Reset sample database"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
