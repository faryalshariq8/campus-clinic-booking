import Link from 'next/link';

export default function ResourceNotFound() {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Clinic Slot Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The clinic slot you requested does not exist or has been removed.
      </p>
      <Link
        href="/resources"
        className="mt-6 inline-block rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
      >
        Browse Available Slots
      </Link>
    </div>
  );
}
