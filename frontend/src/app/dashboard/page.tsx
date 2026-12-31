import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { DashboardClient } from '@/components/DashboardClient';
import { fetchResources } from '@/lib/api';
import { authOptions } from '@/lib/auth';

// SSR: User-specific authenticated dashboard
export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ slotId?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login?callbackUrl=/dashboard');
  }
  if (session.user.role === 'staff') {
    redirect('/staff');
  }

  const params = await searchParams;
  const preselectedSlotId = params.slotId || undefined;

  let initialSlots = [] as Awaited<ReturnType<typeof fetchResources>>['data'];
  try {
    const res = await fetchResources({ page: 1, limit: 20 });
    initialSlots = res.data;
  } catch {
    initialSlots = [];
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Student Dashboard</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Signed in as <span className="font-semibold">{session.user.username}</span> (
          {session.user.role}). View your appointments or book a new clinic slot.
        </p>
      </div>

      <DashboardClient initialSlots={initialSlots} preselectedSlotId={preselectedSlotId} />
    </section>
  );
}
