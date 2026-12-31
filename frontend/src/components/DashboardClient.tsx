'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { Appointment, ClinicSlot } from '@/lib/api';
import { BookingForm } from './BookingForm';

async function fetchMyBookings(): Promise<Appointment[]> {
  const res = await fetch('/api/bookings/mine');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to load your appointments');
  }
  const json = await res.json();
  return json.data || [];
}

export function DashboardClient({
  initialSlots,
  preselectedSlotId,
}: {
  initialSlots: ClinicSlot[];
  preselectedSlotId?: string;
}) {
  const queryClient = useQueryClient();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    data: bookings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: fetchMyBookings,
  });

  const createBookingMutation = useMutation({
    mutationFn: async (payload: { resourceId: string; reason: string; notes: string }) => {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || `Booking failed (HTTP ${res.status})`);
      }
      return json.data as Appointment;
    },
    onMutate: async (newBooking) => {
      setApiError(null);
      await queryClient.cancelQueries({ queryKey: ['my-bookings'] });

      const previousBookings = queryClient.getQueryData<Appointment[]>(['my-bookings']) || [];
      const matchedSlot =
        initialSlots.find((s) => s._id === newBooking.resourceId) ||
        ({
          _id: newBooking.resourceId,
          name: 'Selected Clinic Slot',
          doctorName: 'Assigned Doctor',
          department: 'Clinic',
          date: '',
          startTime: '',
          endTime: '',
          room: '',
          description: '',
          isAvailable: false,
        } satisfies ClinicSlot);

      const optimisticBooking: Appointment = {
        _id: `temp-${Date.now()}`,
        resource: matchedSlot,
        reason: newBooking.reason,
        notes: newBooking.notes,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueryData<Appointment[]>(['my-bookings'], [
        optimisticBooking,
        ...previousBookings,
      ]);

      return { previousBookings };
    },
    onError: (err, _variables, context) => {
      if (context?.previousBookings) {
        queryClient.setQueryData(['my-bookings'], context.previousBookings);
      }
      setApiError(err instanceof Error ? err.message : 'Unable to book slot');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
    },
  });

  async function handleBook(payload: { resourceId: string; reason: string; notes: string }) {
    try {
      await createBookingMutation.mutateAsync(payload);
    } catch {
      // Handled via onError state
    }
  }

  return (
    <div className="animate-fade-in grid gap-8 lg:grid-cols-2">
      <div>
        <BookingForm
          slots={initialSlots}
          defaultSlotId={preselectedSlotId}
          onSubmitBooking={handleBook}
          isSubmitting={createBookingMutation.isPending}
          apiError={apiError}
        />
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">My Appointments</h2>

        {isLoading && (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Loading your appointments...
          </p>
        )}

        {isError && (
          <div
            role="alert"
            className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-300"
          >
            {error instanceof Error ? error.message : 'Failed to load appointments'}
          </div>
        )}

        {!isLoading && !isError && bookings.length === 0 && (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            You have no appointments yet. Book a clinic slot using the form.
          </p>
        )}

        {!isLoading && !isError && bookings.length > 0 && (
          <ul className="mt-4 space-y-3">
            {bookings.map((booking) => (
              <li
                key={booking._id}
                className="rounded-md border border-slate-200 p-3 text-sm transition-all duration-150 hover:border-teal-300 dark:border-slate-700 dark:hover:border-teal-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {booking.resource?.name || 'Clinic Slot'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {booking.resource?.doctorName} &bull; {booking.resource?.date}{' '}
                      {booking.resource?.startTime}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {booking.status}
                  </span>
                </div>
                <p className="mt-2 text-slate-700 dark:text-slate-300">
                  <span className="font-medium">Reason:</span> {booking.reason}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
