'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const { data: session, status } = useSession();
  const role = session?.user?.role;
  const brandHref = role === 'staff' ? '/staff' : role === 'student' ? '/dashboard' : '/';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur transition-colors dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link
          href={brandHref}
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-teal-700 transition-colors hover:text-teal-600 dark:text-teal-400 dark:hover:text-teal-300"
        >
          <span aria-hidden="true" className="animate-slow-spin inline-block text-xl">
            💊
          </span>
          <span>Campus Clinic Booking</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium text-slate-700 dark:text-slate-200">
          {!session && (
            <Link
              href="/"
              className="transition-colors hover:text-teal-700 dark:hover:text-teal-400"
            >
              Home
            </Link>
          )}

          <Link
            href="/resources"
            className="transition-colors hover:text-teal-700 dark:hover:text-teal-400"
          >
            Clinic Slots
          </Link>

          {role === 'student' && (
            <Link
              href="/dashboard"
              className="transition-colors hover:text-teal-700 dark:hover:text-teal-400"
            >
              Dashboard
            </Link>
          )}

          {role === 'staff' && (
            <Link
              href="/staff"
              className="transition-colors hover:text-teal-700 dark:hover:text-teal-400"
            >
              Staff Panel
            </Link>
          )}

          <ThemeToggle />

          {status === 'loading' ? (
            <span className="text-xs text-slate-400">Loading...</span>
          ) : session ? (
            <div className="flex items-center gap-3">
              <span className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                {session.user.username} ({session.user.role})
              </span>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/' })}
                className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 transition-all duration-150 hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-all duration-150 hover:bg-teal-800 active:scale-95 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
