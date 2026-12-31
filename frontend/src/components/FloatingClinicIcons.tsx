'use client';

const ITEMS = [
  { icon: '💊', left: '6%', top: '14%', delay: '0s', duration: '9s' },
  { icon: '🩺', left: '88%', top: '18%', delay: '1.5s', duration: '11s' },
  { icon: '➕', left: '14%', top: '72%', delay: '0.8s', duration: '10s' },
  { icon: '💊', left: '82%', top: '76%', delay: '2.2s', duration: '12s' },
  { icon: '✨', left: '50%', top: '10%', delay: '3s', duration: '8s' },
  { icon: '❤️', left: '92%', top: '48%', delay: '1.1s', duration: '10.5s' },
];

export function FloatingClinicIcons() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {ITEMS.map((item, idx) => (
        <span
          key={idx}
          style={{
            left: item.left,
            top: item.top,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
          className="animate-float-spin absolute text-2xl opacity-15 dark:opacity-20"
        >
          {item.icon}
        </span>
      ))}
    </div>
  );
}
