'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import {
  MapPin,
  BarChart3,
  Zap,
  Lightbulb,
  Shield,
  FileText,
  UserCircle,
  LogOut,
  LogIn
} from 'lucide-react';

export default function MainNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const getNavItems = () => {
    if (user?.role === 'ADMIN') {
      return [
        { href: '/dashboard', label: 'Command Hub', icon: MapPin },
        { href: '/dashboard/analytics', label: 'Risk Analytics', icon: BarChart3 },
        { href: '/dashboard/analyzer', label: 'Geo-Analyzer', icon: Zap },
        { href: '/dashboard/insights', label: 'AI Intelligence', icon: Lightbulb },
        { href: '/dashboard/admin-reports', label: 'Citizen Reports', icon: FileText },
      ];
    } else if (user?.role === 'USER') {
      return [
        { href: '/dashboard', label: 'Heatmap View', icon: MapPin },
        { href: '/dashboard/report', label: 'Submit Issue', icon: FileText },
        { href: '/dashboard/analyzer', label: 'Local Risk Test', icon: Zap },
      ];
    } else {
      return [
        { href: '/dashboard', label: 'Public Map', icon: MapPin },
      ];
    }
  };

  const navItems = getNavItems();

  return (
    <nav className="glass-panel border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 flex-shrink-0">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-lg border border-white/10 ${user?.role === 'ADMIN' ? 'bg-gradient-to-br from-indigo-600 to-blue-700 shadow-indigo-500/20' : 'bg-gradient-to-br from-purple-600 to-indigo-700 shadow-purple-500/20'}`}>
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="font-bold text-white text-base leading-tight tracking-wide">
                {user?.role === 'ADMIN' ? 'MoRTH Safety Command' : 'Citizen Safety Network'}
              </span>
              <span className="text-[10px] text-blue-300 font-medium tracking-wider uppercase">
                {user?.role === 'ADMIN' ? 'Govt. of India | National Highways' : 'Community Hazard Tracking'}
              </span>
            </div>
          </Link>

          {/* Right Side Controls */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1">
              {navItems.map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`
                      flex items-center gap-2 px-3 py-2 rounded-lg
                      text-sm font-medium transition-colors duration-200
                      ${isActive ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden lg:inline">{label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="h-6 w-px bg-white/10 mx-2 hidden md:block"></div>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-white">{user.name}</p>
                  <p className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider bg-indigo-500/10 inline-block px-1.5 rounded">{user.role}</p>
                </div>
                <button onClick={logout} className="p-2 bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-colors border border-white/5" title="Logout">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link href="/login" className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-400 rounded-lg text-sm font-semibold transition-all">
                <LogIn className="w-4 h-4" /> Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
