import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SlotActionLink } from '@/components/SlotActionLink';
import { fetchResourceById } from '@/lib/api';

// ISR: Revalidate clinic slot details every 30 seconds
export const revalidate = 30;

export async function generateStaticParams() {
  return [];
}

export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const slot = await fetchResourceById(id, 30);

  if (!slot) {
    notFound();
  }

  return (
    <section className="animate-fade-in mx-auto max-w-2xl space-y-6">
      <Link
        href="/resources"
        className="inline-block text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
      >
        &larr; Back to Clinic Slots
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{slot.name}</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {slot.doctorName} &bull; {slot.department}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              slot.isAvailable
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
            }`}
          >
            {slot.isAvailable ? 'Available' : 'Already Taken'}
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Date</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{slot.date}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Time</dt>
            <dd className="font-medium text-slate-900 dark:text-white">
              {slot.startTime} - {slot.endTime}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Room</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{slot.room}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Department</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{slot.department}</dd>
          </div>
        </dl>

        {slot.description && (
          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Description</h2>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{slot.description}</p>
          </div>
        )}

        <div className="mt-6">
          <SlotActionLink slotId={slot._id} />
        </div>
      </div>
    </section>
  );
}
