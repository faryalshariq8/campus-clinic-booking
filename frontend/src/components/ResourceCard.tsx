import Link from 'next/link';
import type { ClinicSlot } from '@/lib/api';

export function ResourceCard({ slot }: { slot: ClinicSlot }) {
  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">{slot.name}</h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
              slot.isAvailable
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
            }`}
          >
            {slot.isAvailable ? 'Available' : 'Taken'}
          </span>
        </div>

        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {slot.doctorName} &bull; {slot.department}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {slot.date} | {slot.startTime} - {slot.endTime} | {slot.room}
        </p>
        {slot.description && (
          <p className="mt-2 line-clamp-2 text-sm text-slate-700 dark:text-slate-300">
            {slot.description}
          </p>
        )}
      </div>

      <div className="mt-4">
        <Link
          href={`/resources/${slot._id}`}
          className="inline-block rounded-md border border-teal-700 px-3 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50 dark:border-teal-500 dark:text-teal-400 dark:hover:bg-teal-950"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
