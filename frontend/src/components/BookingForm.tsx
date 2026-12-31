'use client';

import { useState } from 'react';
import type { ClinicSlot } from '@/lib/api';

interface BookingFormProps {
  slots: ClinicSlot[];
  defaultSlotId?: string;
  onSubmitBooking: (payload: {
    resourceId: string;
    reason: string;
    notes: string;
  }) => Promise<void>;
  isSubmitting?: boolean;
  apiError?: string | null;
}

export function BookingForm({
  slots,
  defaultSlotId,
  onSubmitBooking,
  isSubmitting = false,
  apiError = null,
}: BookingFormProps) {
  const initialSlot =
    defaultSlotId && slots.some((s) => s._id === defaultSlotId)
      ? defaultSlotId
      : (slots[0]?._id ?? '');
  const [resourceId, setResourceId] = useState(initialSlot);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setValidationError(null);

    if (!resourceId) {
      setValidationError('Please select a clinic slot.');
      return;
    }

    if (reason.trim().length < 3) {
      setValidationError('Please enter a reason (at least 3 characters).');
      return;
    }

    await onSubmitBooking({
      resourceId,
      reason: reason.trim(),
      notes: notes.trim(),
    });
    setReason('');
    setNotes('');
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900"
      noValidate
    >
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
        Book a Clinic Appointment
      </h2>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Select a clinic slot and provide your reason for visit.
      </p>

      <div className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="slot-select"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Clinic Slot
          </label>
          <select
            id="slot-select"
            value={resourceId}
            onChange={(e) => setResourceId(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {slots.length === 0 && <option value="">No clinic slots available</option>}
            {slots.map((slot) => (
              <option key={slot._id} value={slot._id}>
                {slot.name} ({slot.date} {slot.startTime}) —{' '}
                {slot.isAvailable ? 'Available' : 'Already Taken'}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="reason-input"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Reason for Appointment
          </label>
          <input
            id="reason-input"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Fever and sore throat checkup"
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="notes-input"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Notes (Optional)
          </label>
          <textarea
            id="notes-input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional notes for the doctor"
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        {validationError && (
          <p
            role="alert"
            className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300"
          >
            {validationError}
          </p>
        )}

        {apiError && (
          <div
            role="alert"
            className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300"
          >
            {apiError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-teal-800 active:scale-95 disabled:opacity-50 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          {isSubmitting ? 'Booking...' : 'Book Appointment'}
        </button>
      </div>
    </form>
  );
}
