import Link from 'next/link';
import { ResourceCard } from '@/components/ResourceCard';
import { fetchResources } from '@/lib/api';

// SSR: Dynamic rendering so search queries and slot availability are always fresh
export const dynamic = 'force-dynamic';

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const q = (params.q || '').trim();

  let data = [] as Awaited<ReturnType<typeof fetchResources>>['data'];
  let meta = { page: 1, limit: 6, total: 0, totalPages: 1 };
  let loadError: string | null = null;

  try {
    const result = await fetchResources({ page, limit: 6, q });
    data = result.data;
    meta = result.meta;
  } catch (err) {
    loadError = err instanceof Error ? err.message : 'Unable to reach clinic API';
  }

  return (
    <section className="animate-fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Clinic Slots</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Browse and search available campus clinic appointment slots.
          </p>
        </div>

        <form method="GET" action="/resources" className="flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search doctor, department..."
            className="w-56 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            type="submit"
            className="rounded-md bg-teal-700 px-4 py-1.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-teal-800 active:scale-95 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            Search
          </button>
        </form>
      </div>

      {loadError ? (
        <div role="alert" className="rounded border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {loadError}
        </div>
      ) : data.length === 0 ? (
        <p className="rounded border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          No clinic slots matched your search.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((slot) => (
            <ResourceCard key={slot._id} slot={slot} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
        <span className="text-slate-600 dark:text-slate-400">
          Page {meta.page} of {meta.totalPages} ({meta.total} total slots)
        </span>
        <div className="flex gap-2">
          {meta.page > 1 && (
            <Link
              href={`/resources?page=${meta.page - 1}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className="rounded-md border border-slate-300 bg-white px-3 py-1 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Previous
            </Link>
          )}
          {meta.page < meta.totalPages && (
            <Link
              href={`/resources?page=${meta.page + 1}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className="rounded-md border border-slate-300 bg-white px-3 py-1 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Next
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
