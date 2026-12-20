'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion } from 'motion/react';
import {
  Bookmark,
  BookMarked,
  BookOpen,
  Check,
  Download,
  Flame,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Monitor,
  Moon,
  PanelLeft,
  RotateCcw,
  Search,
  Settings2,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { SearchItem } from '@/lib/curriculum-index';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { CommandSearch } from '@/components/shell/CommandSearch';

interface TrackCountMap {
  [slug: string]: { generated: number; total: number };
}

interface AppShellProps {
  children: ReactNode;
  searchItems: SearchItem[];
  trackCounts?: TrackCountMap;
}

type ThemeMode = 'light' | 'dark' | 'system';

const RAIL_STORAGE_KEY = 'pfs_rail_collapsed';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tracks', label: 'Tracks', icon: Layers },
  { href: '/library', label: 'Library', icon: BookMarked },
  { href: '/library?tab=saved', label: 'Bookmarks', icon: Bookmark },
] as const;

const SKILL_TRACK_LINKS = [
  { slug: 'foundations', shortCode: 'FD', label: 'Foundations', href: '/tracks/foundations' },
  { slug: 'strategy', shortCode: 'ST', label: 'Strategy', href: '/tracks/strategy' },
  { slug: 'data-analytics', shortCode: 'DA', label: 'Data & Analytics', href: '/tracks/data-analytics' },
  { slug: 'execution-design', shortCode: 'ED', label: 'Execution & Design', href: '/tracks/execution-design' },
] as const;

function GitHubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1.5A10.5 10.5 0 0 0 8.68 21.96c.53.1.72-.23.72-.51v-1.8c-2.92.63-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.05.07 1.61 1.08 1.61 1.08.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.09 1.08-2.82-.11-.27-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08a10.03 10.03 0 0 1 5.26 0c2.01-1.36 2.89-1.08 2.89-1.08.57 1.45.21 2.51.1 2.78.67.73 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.72.97.72 1.96v2.9c0 .28.19.62.73.51A10.5 10.5 0 0 0 12 1.5Z" />
    </svg>
  );
}

export function AppShell({ children, searchItems, trackCounts = {} }: AppShellProps) {
  const pathname = usePathname() || '/dashboard';
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [resetOpen, setResetOpen] = useState(false);
  const streakCount = 0;

  useEffect(() => {
    try {
      if (window.localStorage.getItem(RAIL_STORAGE_KEY) === 'true') {
        setCollapsed(true);
      }
      const savedTheme = window.localStorage.getItem('theme') as ThemeMode | null;
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
        setThemeMode(savedTheme);
      }
    } catch {
      // ignore
    }
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const applyTheme = (mode: ThemeMode) => {
    const html = document.documentElement;
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const nextDark = mode === 'dark' || (mode === 'system' && prefersDark);

    html.classList.toggle('dark', nextDark);
    html.classList.toggle('light', !nextDark);
    html.style.colorScheme = nextDark ? 'dark' : 'light';
    try {
      window.localStorage.setItem('theme', mode);
    } catch {
      // ignore
    }
    setThemeMode(mode);
    setIsDark(nextDark);
  };

  const toggleTheme = () => {
    applyTheme(isDark ? 'light' : 'dark');
  };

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

  const handleExportProgress = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        bookmarks: JSON.parse(window.localStorage.getItem('pfs_bookmarked_tracks_v1') || '[]'),
        progress: JSON.parse(window.localStorage.getItem('pfs_progress_v1') || 'null'),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'product-from-scratch-backup.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore export errors
    }
  };

  const handleResetProgress = () => {
    try {
      window.localStorage.removeItem('pfs_bookmarked_tracks_v1');
      window.localStorage.removeItem('pfs_progress_v1');
    } catch {
      // ignore
    }
    setResetOpen(false);
    window.location.reload();
  };

  const isNavActive = (href: string) => {
    if (href.includes('?')) return false;
    return href === '/tracks'
      ? pathname === '/tracks'
      : pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh flex-col overflow-hidden bg-muted/30 text-foreground dark:bg-background">
        {/* Pinned Top Bar */}
        <header className="sticky top-0 z-30 h-14 shrink-0 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex h-full items-center justify-between gap-2.5 px-3 sm:px-4">
            {/* Left: Rail Collapse + Brand aligned to rail width */}
            <div
              className={[
                'flex shrink-0 items-center gap-2 transition-[width] duration-200',
                collapsed ? 'md:w-12' : 'md:w-52',
              ].join(' ')}
            >
              <button
                type="button"
                onClick={toggleRail}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden md:inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <PanelLeft className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <Link
                href="/"
                className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border bg-primary font-mono text-[11px] font-bold text-primary-foreground">
                  P
                </span>
                {!collapsed && <span className="hidden sm:inline truncate">Product From Scratch</span>}
              </Link>
            </div>

            {/* Search Trigger aligned with content container */}
            <div className="flex flex-1 items-center justify-start md:pl-4">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-8 w-full max-w-sm cursor-pointer items-center justify-between gap-2 rounded-md border border-border bg-muted/40 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span className="sm:hidden">Search...</span>
                  <span className="hidden sm:inline truncate">Search lessons, frameworks, cases...</span>
                </span>
                <kbd className="hidden sm:inline-block rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Right: XP Popover + Streak Popover + Theme Toggle + Settings + GitHub */}
            <div className="flex shrink-0 items-center gap-1.5">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="hidden sm:inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium tabular-nums text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>0 XP</span>
                    </button>
                  }
                />
                <DropdownMenuContent align="end" className="w-56 p-3">
                  <p className="text-xs font-medium text-foreground">Experience Points</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    +50 XP per lesson · Saved in this browser
                  </p>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium tabular-nums text-foreground transition-colors hover:bg-accent"
                    >
                      <Flame
                        className={
                          streakCount > 0 ? 'h-3.5 w-3.5 text-amber-500' : 'h-3.5 w-3.5 text-muted-foreground'
                        }
                        strokeWidth={1.75}
                      />
                      <span>{streakCount}</span>
                    </button>
                  }
                />
                <DropdownMenuContent align="end" className="w-56 p-3">
                  <p className="text-xs font-medium text-foreground">Daily Streak</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Complete 1 lesson (+50 XP) per day · Saved in this browser
                  </p>
                </DropdownMenuContent>
              </DropdownMenu>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Moon className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Settings and local data"
                      className="hidden sm:inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Settings2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  }
                />
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Theme</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => applyTheme('light')}>
                    <Sun className="h-3.5 w-3.5" />
                    <span className="flex-1">Light</span>
                    {themeMode === 'light' && <Check className="h-3.5 w-3.5" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => applyTheme('dark')}>
                    <Moon className="h-3.5 w-3.5" />
                    <span className="flex-1">Dark</span>
                    {themeMode === 'dark' && <Check className="h-3.5 w-3.5" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => applyTheme('system')}>
                    <Monitor className="h-3.5 w-3.5" />
                    <span className="flex-1">System</span>
                    {themeMode === 'system' && <Check className="h-3.5 w-3.5" />}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Local Data</DropdownMenuLabel>
                  <DropdownMenuItem onClick={handleExportProgress}>
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Progress (JSON)</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => setResetOpen(true)}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Local Progress</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <a
                      href="https://github.com/amitswain84/product-from-scratch"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open source on GitHub"
                      className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <GitHubIcon className="h-4 w-4" />
                    </a>
                  }
                />
                <TooltipContent side="bottom">Open source on GitHub</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </header>

        {/* Locked Middle Row: Fixed Sidebar + Independently Scrolling Main Content */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <aside
            className={[
              'hidden md:flex flex-col justify-between shrink-0 overflow-y-auto border-r border-border bg-background transition-[width] duration-200 dark:bg-sidebar',
              collapsed ? 'w-16' : 'w-56',
            ].join(' ')}
          >
            <nav className="flex flex-col p-2.5 pt-3" aria-label="Primary">
              {/* Group 1: LEARN */}
              <div className="space-y-0.5">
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
                        'relative flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors',
                        collapsed ? 'justify-center px-0' : '',
                        active
                          ? 'font-medium text-foreground'
                          : 'font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                      ].join(' ')}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-md border border-border/70 bg-background dark:bg-accent"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={1.75} />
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

              <Separator className="my-3" />

              {/* Group 2: SKILL TRACKS */}
              <div className="mt-2 space-y-0.5">
                {!collapsed && (
                  <p className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Skill Tracks
                  </p>
                )}
                {SKILL_TRACK_LINKS.map((track) => {
                  const active = pathname === track.href;
                  const counts = trackCounts[track.slug];
                  const hasLive = Boolean(counts && counts.generated > 0);
                  const linkNode = (
                    <Link
                      href={track.href}
                      className={[
                        'flex h-8 w-full items-center justify-between rounded-md px-2.5 text-sm transition-colors',
                        collapsed ? 'justify-center px-0' : '',
                        active
                          ? 'border border-border/70 bg-background font-medium text-foreground dark:bg-accent'
                          : 'font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                      ].join(' ')}
                    >
                      {collapsed ? (
                        <span className="font-mono text-[11px] font-medium text-muted-foreground">
                          {track.shortCode}
                        </span>
                      ) : (
                        <span className="truncate">{track.label}</span>
                      )}
                      {!collapsed && hasLive && counts && (
                        <span className="ml-2 shrink-0 text-[11px] text-muted-foreground/80 tabular-nums">
                          {counts.generated} lessons
                        </span>
                      )}
                    </Link>
                  );

                  if (!collapsed) {
                    return <div key={track.href}>{linkNode}</div>;
                  }

                  return (
                    <Tooltip key={track.href}>
                      <TooltipTrigger render={linkNode} />
                      <TooltipContent side="right">{track.label}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </nav>

            {/* Anchored Sidebar Footer */}
            {!collapsed && (
              <div className="space-y-2.5 border-t border-border/60 px-3 py-3 pb-14 md:pb-14">
                <Link
                  href="/tracks/foundations"
                  className="block rounded-lg border border-border/70 bg-muted/40 p-2.5 transition-colors hover:border-foreground/20"
                >
                  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Now Available
                  </p>
                  <p className="mt-0.5 text-xs font-medium leading-snug text-foreground">
                    Start with Foundations — new lessons added weekly
                  </p>
                </Link>

                <a
                  href="https://github.com/amitswain84/product-from-scratch"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between px-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span>Open Source · MIT</span>
                  <GitHubIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </aside>

          {/* Independently Scrollable Main Content Area */}
          <main className="min-w-0 flex-1 overflow-y-auto pb-24 md:pb-8">
            <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
              {children}
            </div>
          </main>
        </div>

        {/* 5-Item Floating Mobile Bottom Dock */}
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed bottom-4 inset-x-4 z-40 mx-auto max-w-sm rounded-2xl border border-border/80 bg-background/85 backdrop-blur-xl shadow-lg shadow-black/10 dark:bg-zinc-950/85 dark:border-white/[0.1] dark:shadow-black/40 mb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid h-14 grid-cols-5 items-center px-1.5">
            {/* 1. Home */}
            <Link
              href="/dashboard"
              aria-current={isNavActive('/dashboard') ? 'page' : undefined}
              className="relative flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium"
            >
              {isNavActive('/dashboard') && (
                <motion.span
                  layoutId="mobile-nav-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-accent"
                />
              )}
              <LayoutGrid
                className={[
                  'relative z-10 h-4 w-4',
                  isNavActive('/dashboard') ? 'text-foreground' : 'text-muted-foreground',
                ].join(' ')}
                strokeWidth={1.75}
              />
              <span
                className={[
                  'relative z-10 leading-none',
                  isNavActive('/dashboard') ? 'text-foreground' : 'text-muted-foreground',
                ].join(' ')}
              >
                Home
              </span>
            </Link>

            {/* 2. Tracks */}
            <Link
              href="/tracks"
              aria-current={isNavActive('/tracks') ? 'page' : undefined}
              className="relative flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium"
            >
              {isNavActive('/tracks') && (
                <motion.span
                  layoutId="mobile-nav-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-accent"
                />
              )}
              <Layers
                className={[
                  'relative z-10 h-4 w-4',
                  isNavActive('/tracks') ? 'text-foreground' : 'text-muted-foreground',
                ].join(' ')}
                strokeWidth={1.75}
              />
              <span
                className={[
                  'relative z-10 leading-none',
                  isNavActive('/tracks') ? 'text-foreground' : 'text-muted-foreground',
                ].join(' ')}
              >
                Tracks
              </span>
            </Link>

            {/* 3. Search (Center Action Button) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="mx-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-foreground text-background shadow-sm transition-transform active:scale-95"
            >
              <Search className="h-4 w-4" strokeWidth={1.9} />
            </button>

            {/* 4. Library */}
            <Link
              href="/library"
              aria-current={pathname === '/library' ? 'page' : undefined}
              className="relative flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium"
            >
              {pathname === '/library' && (
                <motion.span
                  layoutId="mobile-nav-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-accent"
                />
              )}
              <BookOpen
                className={[
                  'relative z-10 h-4 w-4',
                  pathname === '/library' ? 'text-foreground' : 'text-muted-foreground',
                ].join(' ')}
                strokeWidth={1.75}
              />
              <span
                className={[
                  'relative z-10 leading-none',
                  pathname === '/library' ? 'text-foreground' : 'text-muted-foreground',
                ].join(' ')}
              >
                Library
              </span>
            </Link>

            {/* 5. Saved */}
            <Link
              href="/library?tab=saved"
              className="relative flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium text-muted-foreground"
            >
              <Bookmark className="relative z-10 h-4 w-4" strokeWidth={1.75} />
              <span className="relative z-10 leading-none">Saved</span>
            </Link>
          </div>
        </nav>

        <CommandSearch items={searchItems} open={searchOpen} onOpenChange={setSearchOpen} />

        {/* Reset Local Progress Confirm Dialog */}
        <Dialog open={resetOpen} onOpenChange={setResetOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset local progress?</DialogTitle>
              <DialogDescription>
                This clears your saved track bookmarks and lesson progress stored in this browser.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setResetOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleResetProgress}>
                Reset Progress
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MotionConfig>
  );
}
