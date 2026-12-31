import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { StaffClient } from '@/components/StaffClient';
import { getApiBaseUrl, type Appointment } from '@/lib/api';
import { authOptions } from '@/lib/auth';

// SSR: Staff-only appointment management
export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login?callbackUrl=/staff');
  }

  // Server-side role verification (in addition to middleware)
  if (session.user.role !== 'staff') {
    redirect('/dashboard');
  }

  let initialBookings: Appointment[] = [];
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/v1/bookings`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      cache: 'no-store',
    });
    if (res.ok) {
      const json = await res.json();
      initialBookings = json.data || [];
    }
  } catch {
    initialBookings = [];
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Staff Appointment Management
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Manage all student clinic appointments with forward-only status transitions.
        </p>
      </div>

      <StaffClient initialBookings={initialBookings} />
    </section>
  );
}
