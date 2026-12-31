import Link from 'next/link';

// SSG: Landing page has static content and links (only shown when logged out)
export const dynamic = 'force-static';

export default function HomePage() {
  return (
    <section className="animate-fade-in space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
        <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
          Variant 3 &bull; Campus Health Center
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Campus Clinic Slot &amp; Appointment Booking
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Browse available campus clinic slots, view doctor schedules, and book your
          medical, dental, or counseling appointments online without double-booking
          conflicts.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/resources"
            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-teal-800 active:translate-y-0 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            Browse Clinic Slots
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            My Appointments Dashboard
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-teal-700 px-5 py-2.5 text-sm font-semibold text-teal-700 transition-all duration-150 hover:-translate-y-0.5 hover:bg-teal-50 dark:border-teal-500 dark:text-teal-400 dark:hover:bg-teal-950"
          >
            Sign In
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold text-slate-900 dark:text-white">1. Search Clinic Slots</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Filter available consultation slots by doctor, department, or service name.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold text-slate-900 dark:text-white">2. Book with Conflict Guard</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Each clinic slot can only be booked once. Concurrent attempts return HTTP 409.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold text-slate-900 dark:text-white">3. Track Status</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Students view appointments in their dashboard while clinic staff manage statuses.
          </p>
        </div>
      </div>
    </section>
  );
}
