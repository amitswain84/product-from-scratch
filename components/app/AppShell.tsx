'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SearchItem } from '@/lib/search-index';
import { useProgress } from '@/lib/progress-store';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Tooltip } from '@/components/ui/tooltip';
import { CommandSearch } from '@/components/app/CommandSearch';

interface AppShellProps {
  children: ReactNode;
  searchItems: SearchItem[];
  activeRoute?: string;
}

const RAIL_STORAGE_KEY = 'pfs_rail_collapsed';

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: '/learn',
    label: 'Learn Path',
    shortLabel: 'Path',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="6" cy="19" r="3" />
        <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
        <circle cx="18" cy="5" r="3" />
      </svg>
    ),
  },
  {
    href: '/tracks',
    label: 'Tracks',
    shortLabel: 'Tracks',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="7" height="7" x="3" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="14" rx="1" />
        <rect width="7" height="7" x="3" y="14" rx="1" />
      </svg>
    ),
  },
  {
    href: '/cheatsheets',
    label: 'Cheatsheets',
    shortLabel: 'Sheets',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
      </svg>
    ),
  },
  {
    href: '/progress',
    label: 'Progress',
    shortLabel: 'Progress',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    ),
  },
];

export function AppShell({ children, searchItems, activeRoute }: AppShellProps) {
  const pathname = usePathname();
  const currentPath = activeRoute || pathname || '/learn';
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const { progress, hydrated } = useProgress();

  useEffect(() => {
    try {
      const savedRail = window.localStorage.getItem(RAIL_STORAGE_KEY);
      if (savedRail === 'true') setCollapsed(true);
    } catch {
      // ignore
    }
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleRail = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(RAIL_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleTheme = () => {
    const html = document.documentElement;
    const nextDark = !html.classList.contains('dark');
    html.classList.toggle('dark', nextDark);
    html.classList.toggle('light', !nextDark);
    html.style.colorScheme = nextDark ? 'dark' : 'light';
    try {
      window.localStorage.setItem('theme', nextDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    setIsDark(nextDark);
  };

  const isNavActive = (href: string) =>
    currentPath === href || currentPath.startsWith(`${href}/`);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-fd-background text-fd-foreground">
      {/* Slim Sticky Top Bar */}
      <header className="sticky top-0 z-40 h-14 border-b border-fd-border bg-fd-background/95 backdrop-blur">
        <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-4">
          {/* Left: Collapse Toggle + Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleRail}
              aria-label={collapsed ? 'Expand navigation rail' : 'Collapse navigation rail'}
              className="hidden md:inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="18" height="18" x="3" y="3" rx="2" />
                <path d="M9 3v18" />
              </svg>
            </button>
            <Link
              href="/learn"
              className="flex items-center gap-2 font-semibold tracking-tight text-sm text-fd-foreground"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-fd-border bg-zinc-900 font-mono text-[11px] font-bold text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950">
                P
              </span>
              <span className="hidden sm:inline">Product From Scratch</span>
            </Link>
          </div>

          {/* Center: Compact Search Trigger Pill */}
          <div className="flex flex-1 justify-center px-1 sm:px-4">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-full max-w-xs cursor-pointer items-center justify-between gap-2 rounded-lg border border-fd-border bg-fd-muted/40 px-3 text-xs text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
            >
              <span className="flex items-center gap-2 truncate">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span className="truncate">Search lessons...</span>
              </span>
              <kbd className="hidden sm:inline-block rounded border border-fd-border bg-fd-background px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Right: Streak + XP + Theme + Lang + Account */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5 rounded-lg border border-fd-border bg-fd-muted/40 px-2.5 py-1 font-mono text-xs tabular-nums">
              <span>🔥 {hydrated ? progress.streakCount : 0}</span>
              <span className="hidden sm:inline text-fd-border">|</span>
              <span className="hidden sm:inline text-fd-muted-foreground">
                {hydrated ? progress.xp : 0} XP
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
            >
              {isDark ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
            </button>

            <DropdownMenu
              trigger={
                <button
                  type="button"
                  aria-label="Select language"
                  className="hidden sm:inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-fd-border px-2 font-mono text-[11px] font-semibold text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
                >
                  EN
                </button>
              }
            >
              <DropdownMenuItem>
                <span>English (EN)</span>
                <Badge variant="secondary">Active</Badge>
              </DropdownMenuItem>
              <DropdownMenuItem disabled>
                <span>Hindi (HI)</span>
                <Badge variant="outline">Soon</Badge>
              </DropdownMenuItem>
            </DropdownMenu>

            <DropdownMenu
              trigger={
                <button
                  type="button"
                  aria-label="Account status"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </button>
              }
            >
              <div className="px-2.5 py-2 text-xs">
                <p className="font-medium text-fd-foreground">Local Mode</p>
                <p className="mt-0.5 text-[11px] text-fd-muted-foreground">
                  Cloud sync coming soon
                </p>
              </div>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Body: Collapsible Left Rail + Main Region */}
      <div className="flex flex-1">
        <aside
          className={[
            'hidden md:flex flex-col shrink-0 border-r border-fd-border bg-fd-background transition-all duration-200',
            collapsed ? 'w-16' : 'w-56',
          ].join(' ')}
        >
          <nav className="sticky top-14 flex flex-col gap-1 p-2.5" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Tooltip key={item.href} label={item.label} enabled={collapsed}>
                  <Link
                    href={item.href}
                    className={[
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      collapsed ? 'justify-center px-0' : '',
                      active
                        ? 'border-l-2 border-zinc-900 bg-fd-accent text-fd-foreground dark:border-zinc-100'
                        : 'text-fd-muted-foreground hover:bg-fd-accent/50 hover:text-fd-foreground',
                    ].join(' ')}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                </Tooltip>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 pb-20 md:pb-0">
          <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Fixed Bottom Nav Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-fd-border bg-fd-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors',
                  active ? 'text-fd-foreground' : 'text-fd-muted-foreground',
                ].join(' ')}
              >
                {item.icon}
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CommandSearch items={searchItems} open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
