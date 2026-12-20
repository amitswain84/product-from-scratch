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
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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

const SKILL_TRACK_LINKS = [
  { code: 'S1', label: 'Foundations', href: '/tracks/foundations' },
  { code: 'S2', label: 'Strategy', href: '/tracks/strategy' },
  { code: 'S3', label: 'Data & Analytics', href: '/tracks/data-analytics' },
  { code: 'S4', label: 'Execution & Design', href: '/tracks/execution-design' },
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
    href === '/tracks'
      ? pathname === '/tracks'
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col overflow-x-hidden bg-muted/30 text-foreground dark:bg-background">
        {/* Slim Sticky Top Bar */}
        <header className="sticky top-0 z-40 h-14 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex h-full items-center justify-between gap-3 px-3 sm:px-4">
            {/* Left: Rail Collapse + Brand */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={toggleRail}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden md:inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <PanelLeft className="h-4 w-4" />
              </button>
              <Link
                href="/"
                className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border bg-primary font-mono text-[11px] font-bold text-primary-foreground">
                  P
                </span>
                <span className="hidden sm:inline">Product From Scratch</span>
              </Link>
            </div>

            {/* Left-Aligned Search Trigger Closer to Sidebar Seam */}
            <div className="flex flex-1 items-center justify-start md:pl-3">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-8 w-full max-w-sm cursor-pointer items-center justify-between gap-2 rounded-md border border-border bg-muted/40 px-3 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Search lessons, tracks, IDs...</span>
                </span>
                <kbd className="hidden sm:inline-block rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Right: Streak Pill + Theme Toggle + GitHub Link */}
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="inline-flex h-8 items-center rounded-md border border-border bg-background px-2.5 text-xs font-medium tabular-nums text-foreground">
                🔥 0
              </span>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <a
                href="https://github.com/amitswain84/product-from-scratch"
                target="_blank"
                rel="noreferrer"
                aria-label="Open source on GitHub"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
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
              'hidden md:flex flex-col shrink-0 border-r border-border bg-background pb-12 transition-[width] duration-200 dark:bg-sidebar',
              collapsed ? 'w-16' : 'w-56',
            ].join(' ')}
          >
            <nav className="sticky top-14 flex flex-col gap-4 p-2.5" aria-label="Primary">
              {/* Group 1: LEARN */}
              <div className="space-y-1">
                {!collapsed && (
                  <p className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Learn
                  </p>
                )}
                {NAV_ITEMS.map((item) => {
                  const active = isNavActive(item.href);
                  const Icon = item.icon;
                  const linkNode = (
                    <Link
                      href={item.href}
                      className={[
                        'relative flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-sm font-medium transition-colors',
                        collapsed ? 'justify-center px-0' : '',
                        active
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                      ].join(' ')}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-md border border-border/80 bg-accent"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 shrink-0" />
                      {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
                    </Link>
                  );

                  if (!collapsed) {
                    return <div key={item.href}>{linkNode}</div>;
                  }

                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger render={linkNode} />
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>

              <Separator />

              {/* Group 2: SKILL TRACKS */}
              <div className="space-y-1">
                {!collapsed && (
                  <p className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Skill Tracks
                  </p>
                )}
                {SKILL_TRACK_LINKS.map((track) => {
                  const active = pathname === track.href;
                  const linkNode = (
                    <Link
                      href={track.href}
                      className={[
                        'flex h-8 w-full items-center rounded-md px-2.5 text-sm font-medium transition-colors',
                        collapsed ? 'justify-center px-0' : '',
                        active
                          ? 'border border-border/80 bg-accent text-foreground'
                          : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'font-mono text-[11px] font-medium text-muted-foreground',
                          collapsed ? '' : 'inline-block w-5 shrink-0',
                        ].join(' ')}
                      >
                        {track.code}
                      </span>
                      {!collapsed && <span className="truncate">{track.label}</span>}
                    </Link>
                  );

                  if (!collapsed) {
                    return <div key={track.href}>{linkNode}</div>;
                  }

                  return (
                    <Tooltip key={track.href}>
                      <TooltipTrigger render={linkNode} />
                      <TooltipContent side="right">
                        {track.code} {track.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </nav>
          </aside>

          <main className="min-w-0 flex-1 pb-20 md:pb-8">
            <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 sm:py-8">
              {children}
            </div>
          </main>
        </div>

        {/* Mobile Fixed Bottom Nav Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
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
                    active ? 'text-foreground' : 'text-muted-foreground',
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
