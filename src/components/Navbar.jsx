import React from 'react';
import { Bell, Receipt, Users, Activity, LogOut } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, clinicName, isDemo, onLogout }) {
  const navItems = [
    { id: 'reminders', label: 'Reminders', icon: Bell },
    { id: 'billing', label: 'Quick Bill', icon: Receipt },
    { id: 'patients', label: 'Patients', icon: Users },
  ];

  return (
    <header className="no-print border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
            <Activity className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white leading-tight">MediPing</h1>
            <p className="text-xs text-slate-400">{clinicName}</p>
          </div>
          {isDemo && (
            <span className="ml-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Demo Mode (LocalStorage)
            </span>
          )}
        </div>

        <nav className="flex items-center gap-2 flex-wrap">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}

          {onLogout && (
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-slate-800 text-rose-300 hover:bg-slate-700 transition"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
