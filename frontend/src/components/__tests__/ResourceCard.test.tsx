import { render, screen } from '@testing-library/react';
import { ResourceCard } from '../ResourceCard';
import type { ClinicSlot } from '@/lib/api';

const baseSlot: ClinicSlot = {
  _id: 'slot-1',
  name: 'General Consultation - Morning Slot 1',
  doctorName: 'Dr. Ayesha Khan',
  department: 'General Medicine',
  date: '2026-05-10',
  startTime: '09:00',
  endTime: '09:30',
  room: 'Room 101',
  description: 'Routine campus health checkup.',
  isAvailable: true,
};

describe('ResourceCard', () => {
  it('displays Available badge when clinic slot is available', () => {
    render(<ResourceCard slot={baseSlot} />);
    expect(screen.getByText('General Consultation - Morning Slot 1')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  it('displays Taken badge when clinic slot is already booked', () => {
    render(<ResourceCard slot={{ ...baseSlot, isAvailable: false }} />);
    expect(screen.getByText('Taken')).toBeInTheDocument();
  });
});
