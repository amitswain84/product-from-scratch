'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion } from 'motion/react';
import {
  BookMarked,
  ExternalLink,
  Layers,
  LayoutDashboard,
  Moon,
  PanelLeft,
  Search,
  Sun,
} from 'lucide-react';
import type { SearchItem } from '@/lib/curriculum-index';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { CommandSearch } from '@/components/shell/CommandSearch';

interface AppShellProps {
  children: ReactNode;
  searchItems: SearchItem[];
}

const RAIL_STORAGE_KEY = 'pfs_rail_collapsed';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tracks', label: 'Tracks', icon: Layers },
  { href: '/library', label: 'Library', icon: BookMarked },
] as const;

export function AppShell({ children, searchItems }: AppShellProps) {
  const pathname = usePathname() || '/dashboard';
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(RAIL_STORAGE_KEY) === 'true') {
        setCollapsed(true);
      }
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
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col overflow-x-hidden bg-fd-background text-fd-foreground">
        {/* Slim Sticky Top Bar */}
        <header className="sticky top-0 z-40 h-14 border-b border-fd-border bg-fd-background/90 backdrop-blur">
          <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-4">
            {/* Left: Brand + Desktop Rail Collapse */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={toggleRail}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden md:inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
              >
                <PanelLeft className="h-4 w-4" />
              </button>
              <Link
                href="/"
                className="flex items-center gap-2 text-sm font-semibold tracking-tight text-fd-foreground"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-fd-border bg-zinc-900 font-mono text-[11px] font-bold text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950">
                  P
                </span>
                <span className="hidden sm:inline">Product From Scratch</span>
              </Link>
            </div>

            {/* Center/Flex: Search Trigger Pill */}
            <div className="flex flex-1 justify-center px-1 sm:px-4">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-9 w-full max-w-sm cursor-pointer items-center justify-between gap-2 rounded-lg border border-fd-border bg-fd-muted/40 px-3 text-xs text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Search lessons, tracks, IDs...</span>
                </span>
                <kbd className="hidden sm:inline-block rounded border border-fd-border bg-fd-background px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Right: Streak Pill + Theme Toggle + GitHub Link */}
            <div className="flex shrink-0 items-center gap-1.5">
              <Badge variant="outline" className="px-2.5 py-1 font-mono text-xs tabular-nums">
                🔥 0
              </Badge>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <a
                href="https://github.com/amitswain84/product-from-scratch"
                target="_blank"
                rel="noreferrer"
                aria-label="Open source on GitHub"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </header>

        {/* Body: Collapsible Left Rail + Main Region */}
        <div className="flex flex-1">
          <aside
            className={[
              'hidden md:flex flex-col justify-between shrink-0 border-r border-fd-border bg-fd-background transition-[width] duration-200',
              collapsed ? 'w-16' : 'w-56',
            ].join(' ')}
          >
            <nav className="sticky top-14 flex flex-col gap-1 p-2.5" aria-label="Primary">
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(item.href);
                const Icon = item.icon;
                return (
                  <Tooltip key={item.href} label={item.label} enabled={collapsed}>
                    <Link
                      href={item.href}
                      className={[
                        'relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        collapsed ? 'justify-center px-0' : '',
                        active
                          ? 'text-fd-foreground'
                          : 'text-fd-muted-foreground hover:bg-fd-accent/50 hover:text-fd-foreground',
                      ].join(' ')}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-lg border border-fd-border bg-fd-accent"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 shrink-0" />
                      {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
                    </Link>
                  </Tooltip>
                );
              })}
            </nav>

            <div className="p-3">
              {collapsed ? (
                <p className="text-center font-mono text-[10px] text-fd-muted-foreground">v1</p>
              ) : (
                <div className="flex items-center justify-between rounded-lg border border-fd-border bg-fd-muted/30 px-2.5 py-2">
                  <span className="font-mono text-[11px] text-fd-muted-foreground">
                    v1 · Local-first
                  </span>
                  <Badge variant="outline">MIT</Badge>
                </div>
              )}
            </div>
          </aside>

          <main className="min-w-0 flex-1 pb-20 md:pb-8">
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
          <div className="grid grid-cols-3">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    'flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors',
                    active ? 'text-fd-foreground' : 'text-fd-muted-foreground',
                  ].join(' ')}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <CommandSearch items={searchItems} open={searchOpen} onOpenChange={setSearchOpen} />
      </div>
    </MotionConfig>
  );
}
