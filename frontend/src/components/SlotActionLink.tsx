'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';

export function SlotActionLink({ slotId }: { slotId: string }) {
  const { data: session } = useSession();

  if (session?.user?.role === 'staff') {
    return (
      <Link
        href="/staff"
        className="inline-block rounded-lg border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-700 transition-all duration-150 hover:bg-teal-50 dark:border-teal-500 dark:text-teal-400 dark:hover:bg-teal-950"
      >
        Manage Appointments in Staff Panel
      </Link>
    );
  }

  return (
    <Link
      href={`/dashboard?slotId=${encodeURIComponent(slotId)}`}
      className="inline-block rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-teal-800 active:scale-95 dark:bg-teal-600 dark:hover:bg-teal-500"
    >
      Book in Dashboard
    </Link>
  );
}
