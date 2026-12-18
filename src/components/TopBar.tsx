import { Database, GraduationCap, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface TopBarProps {
  onOpenSettings: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function TopBar({ onOpenSettings, onNavigateSection }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'simulasi', label: 'Ringkasan' },
    { id: 'pengaturan-tryout', label: 'Pengaturan TryOut' },
    { id: 'strategi-waktu', label: 'Manajemen Waktu' },
    { id: 'riwayat', label: 'Riwayat' },
  ];

  const handleNav = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B1120]/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#simulasi"
          onClick={(e) => {
            e.preventDefault();
            handleNav('simulasi');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D63ED]"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1D63ED] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#0F1E36] dark:text-slate-100">
            CAT <span className="text-[#1D63ED] dark:text-blue-400">CPNS</span>
          </span>
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.id);
              }}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#1D63ED] dark:hover:text-blue-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0F1E36] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D63ED] whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500 cursor-pointer"
          >
            <Database className="h-4 w-4" aria-hidden="true" />
            <span>Bank Soal</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 md:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.id);
                }}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
