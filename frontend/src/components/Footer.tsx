export function Footer() {
  const studentName = process.env.NEXT_PUBLIC_STUDENT_NAME || 'Faryal Shariq';
  const regNo = process.env.NEXT_PUBLIC_REG_NO || 'FA23-BCS-027';

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-600 sm:flex-row dark:text-slate-400">
        <p>
          Campus Resource Booking Service — Variant 3 (Clinic Slot &amp; Appointment)
        </p>
        <p className="font-medium text-slate-800 dark:text-slate-200">
          {studentName} | Reg No: {regNo}
        </p>
      </div>
    </footer>
  );
}
