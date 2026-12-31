'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { Appointment } from '@/lib/api';

const NEXT_STATUS_OPTIONS: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

async function fetchAllBookings(): Promise<Appointment[]> {
  const res = await fetch('/api/staff/bookings');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to load staff appointments');
  }
  const json = await res.json();
  return json.data || [];
}

export function StaffClient({ initialBookings }: { initialBookings: Appointment[] }) {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: bookings = initialBookings } = useQuery({
    queryKey: ['staff-bookings'],
    queryFn: fetchAllBookings,
    initialData: initialBookings,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/staff/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || 'Status update failed');
      }
      return json.data;
    },
    onSuccess: () => {
      setActionError(null);
      queryClient.invalidateQueries({ queryKey: ['staff-bookings'] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Status update failed');
    },
  });

  return (
    <div className="animate-fade-in space-y-4">
      {actionError && (
        <div
          role="alert"
          className="rounded-md bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-300"
        >
          {actionError}
        </div>
      )}

      {bookings.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">No appointments found.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Clinic Slot</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Forward Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {bookings.map((b) => {
                const nextOptions = NEXT_STATUS_OPTIONS[b.status] || [];
                return (
                  <tr key={b._id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      {b.resource?.name || 'Clinic Slot'}
                      <div className="text-xs font-normal text-slate-500 dark:text-slate-400">
                        {b.resource?.date} {b.resource?.startTime}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                      {b.student?.name || b.student?.username || 'Student'}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{b.reason}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {nextOptions.length === 0 ? (
                        <span className="text-xs text-slate-400">Finalized</span>
                      ) : (
                        <div className="flex gap-2">
                          {nextOptions.map((nextStatus) => (
                            <button
                              key={nextStatus}
                              type="button"
                              disabled={statusMutation.isPending}
                              onClick={() =>
                                statusMutation.mutate({ id: b._id, status: nextStatus })
                              }
                              className="rounded-md border border-teal-700 px-2.5 py-1 text-xs font-semibold capitalize text-teal-700 transition-all duration-150 hover:bg-teal-50 active:scale-95 disabled:opacity-50 dark:border-teal-500 dark:text-teal-400 dark:hover:bg-teal-950"
                            >
                              Mark {nextStatus}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
