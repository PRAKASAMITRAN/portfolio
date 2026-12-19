'use client';

import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Globe,
  Bell,
  BookmarkCheck,
  Settings,
  Sparkles,
  LogOut,
  RefreshCw,
  Shield,
  Menu,
  X,
  ExternalLink,
  Bot,
} from 'lucide-react';
import { fetchSession, signOutUser, AuthUser } from '@/lib/auth-client';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scanningAll, setScanningAll] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const loadUser = async () => {
    const session = await fetchSession();
    if (!session) {
      router.push('/auth/signin');
      return;
    }
    setUser(session);
  };

  useEffect(() => {
    loadUser();
  }, [pathname]);

  const handleScanAll = async () => {
    setScanningAll(true);
    setScanMessage(null);
    try {
      const res = await fetch('/api/worker/run', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setScanMessage(`Scanned ${data.watchesProcessed || 0} watches!`);
        startTransition(() => {
          loadUser();
          router.refresh();
        });
      } else {
        setScanMessage(`Scan error: ${data.error}`);
      }
    } catch {
      setScanMessage('Failed to trigger scan');
    } finally {
      setScanningAll(false);
      setTimeout(() => setScanMessage(null), 4000);
    }
  };

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Website Watches', href: '/dashboard/watches', icon: Globe, count: user?.watchesCount },
    {
      name: 'Opportunity Alerts',
      href: '/dashboard/alerts',
      icon: Bell,
      badge: user?.unreadAlertsCount && user.unreadAlertsCount > 0 ? user.unreadAlertsCount : undefined,
    },
    { name: 'Saved & Applied', href: '/dashboard/opportunities', icon: BookmarkCheck, count: user?.savedCount },
    { name: 'Mock Portals (Test)', href: '/dashboard/demo-sources', icon: Sparkles },
    { name: 'Settings & Quiet Hours', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
            NW
          </div>
          <span className="font-bold text-slate-900">Notice Watch</span>
        </Link>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleScanAll}
            disabled={scanningAll}
            className="p-1.5 text-slate-600 hover:text-blue-600 rounded-md"
            title="Scan Now"
          >
            <RefreshCw className={`h-4 w-4 ${scanningAll ? 'animate-spin text-blue-600' : ''}`} />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar for Desktop & Mobile Overlay */}
      <aside
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } md:block md:w-64 bg-white border-r border-slate-200 shrink-0 flex flex-col justify-between z-20 fixed inset-y-0 left-0 md:static`}
      >
        <div className="flex flex-col h-full">
          {/* Logo Brand */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                NW
              </div>
              <div>
                <span className="font-bold text-slate-900 tracking-tight text-base block">Notice Watch</span>
                <span className="text-[10px] text-emerald-600 font-semibold tracking-wide flex items-center">
                  <Shield className="h-2.5 w-2.5 mr-0.5" /> PRIVATE WORKSPACE
                </span>
              </div>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Quick Boundary Callout */}
          <div className="mx-3 my-3 p-2.5 bg-blue-50/70 border border-blue-100 rounded-lg">
            <div className="flex items-center justify-between text-[11px] font-semibold text-blue-900 mb-0.5">
              <span>Scoped Crawler</span>
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <p className="text-[11px] text-blue-700 leading-tight">
              Monitoring <strong>only</strong> user-added URLs. Never crawls the open web.
            </p>
          </div>

          {/* Nav Links */}
          <nav className="px-3 space-y-1 flex-1 overflow-y-auto">
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        active ? 'bg-white text-blue-600' : 'bg-red-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.count !== undefined && item.badge === undefined && (
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded ${
                        active ? 'bg-blue-500 text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom user profile and sign out */}
          <div className="p-3 border-t border-slate-200 bg-slate-50/50">
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-800 truncate">{user?.name || 'Workspace'}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email || 'Active User'}</p>
              </div>
              <button
                onClick={signOutUser}
                title="Sign out"
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[10px] text-slate-400">
              <Link href="/bot" target="_blank" className="hover:text-blue-600 flex items-center">
                <Bot className="h-3 w-3 mr-1" /> Bot Policy
              </Link>
              <span>v1.0 Production</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar for Desktop */}
        <div className="hidden md:flex bg-white border-b border-slate-200 px-6 py-3.5 items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <span className="text-sm font-medium text-slate-500">Private Workspace</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm font-semibold text-slate-900">
              {navItems.find((n) => n.href === pathname)?.name || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            {scanMessage && (
              <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200 font-medium">
                {scanMessage}
              </span>
            )}
            <button
              onClick={handleScanAll}
              disabled={scanningAll}
              className="inline-flex items-center px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 shadow-sm transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${scanningAll ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
              {scanningAll ? 'Scanning watches...' : 'Scan All Watches Now'}
            </button>
            <Link
              href="/dashboard/demo-sources"
              className="inline-flex items-center px-3 py-1.5 border border-blue-200 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              Test Portal
            </Link>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</div>
      </main>
    </div>
  );
}
