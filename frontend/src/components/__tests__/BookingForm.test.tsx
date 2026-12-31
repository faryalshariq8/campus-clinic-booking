import { fireEvent, render, screen } from '@testing-library/react';
import { BookingForm } from '../BookingForm';
import type { ClinicSlot } from '@/lib/api';

const sampleSlots: ClinicSlot[] = [
  {
    _id: 'slot-1',
    name: 'Dental Checkup - Slot A',
    doctorName: 'Dr. Bilal Ahmed',
    department: 'Dentistry',
    date: '2026-05-10',
    startTime: '10:00',
    endTime: '10:30',
    room: 'Dental Suite 2',
    description: 'Oral examination.',
    isAvailable: true,
  },
];

describe('BookingForm', () => {
  it('shows a validation message when reason is empty', () => {
    const mockSubmit = jest.fn().mockResolvedValue(undefined);
    render(<BookingForm slots={sampleSlots} onSubmitBooking={mockSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /book appointment/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a reason (at least 3 characters).'
    );
    expect(mockSubmit).not.toHaveBeenCalled();
  });

  it('renders API 409 conflict message next to the form', () => {
    const mockSubmit = jest.fn().mockResolvedValue(undefined);
    render(
      <BookingForm
        slots={sampleSlots}
        onSubmitBooking={mockSubmit}
        apiError="Slot already taken"
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Slot already taken');
  });
});
