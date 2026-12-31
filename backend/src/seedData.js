const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Resource = require('./models/Resource');
const Booking = require('./models/Booking');

async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Booking.deleteMany({});
    await Resource.deleteMany({});
    await User.deleteMany({});
  }

  const userCount = await User.countDocuments();
  if (userCount > 0) {
    return;
  }

  const passwordHash = await bcrypt.hash('pass1234', 10);

  const [student1, staff1] = await User.insertMany([
    {
      username: 'student1',
      passwordHash,
      name: 'Alex Student',
      role: 'student',
    },
    {
      username: 'staff1',
      passwordHash,
      name: 'Dr. Sarah Clinic Staff',
      role: 'staff',
    },
  ]);

  const slots = await Resource.insertMany([
    {
      name: 'General Consultation - Morning Slot 1',
      doctorName: 'Dr. Ayesha Khan',
      department: 'General Medicine',
      date: '2026-05-10',
      startTime: '09:00',
      endTime: '09:30',
      room: 'Room 101',
      description: 'Routine campus health checkup and primary consultation.',
      isAvailable: true,
    },
    {
      name: 'General Consultation - Morning Slot 2',
      doctorName: 'Dr. Ayesha Khan',
      department: 'General Medicine',
      date: '2026-05-10',
      startTime: '09:30',
      endTime: '10:00',
      room: 'Room 101',
      description: 'Follow-up consultation and general wellness advice.',
      isAvailable: false,
    },
    {
      name: 'Dental Checkup - Slot A',
      doctorName: 'Dr. Bilal Ahmed',
      department: 'Dentistry',
      date: '2026-05-10',
      startTime: '10:00',
      endTime: '10:30',
      room: 'Dental Suite 2',
      description: 'Oral examination and preventive dental screening.',
      isAvailable: true,
    },
    {
      name: 'Eye & Vision Screening',
      doctorName: 'Dr. Fatima Noor',
      department: 'Optometry',
      date: '2026-05-10',
      startTime: '11:00',
      endTime: '11:30',
      room: 'Room 204',
      description: 'Visual acuity test and prescription check.',
      isAvailable: true,
    },
    {
      name: 'Student Counseling Session',
      doctorName: 'Dr. Tariq Mehmood',
      department: 'Mental Health & Wellness',
      date: '2026-05-11',
      startTime: '13:00',
      endTime: '13:45',
      room: 'Wellness Room 3',
      description: 'Confidential academic stress and wellbeing counseling.',
      isAvailable: true,
    },
    {
      name: 'Sports Physiotherapy Assessment',
      doctorName: 'Dr. Sana Malik',
      department: 'Physiotherapy',
      date: '2026-05-11',
      startTime: '14:00',
      endTime: '14:30',
      room: 'Rehab Lab 1',
      description: 'Injury evaluation and mobility rehabilitation.',
      isAvailable: true,
    },
    {
      name: 'Vaccination & Immunization Slot',
      doctorName: 'Nurse Maria Joseph',
      department: 'Preventive Care',
      date: '2026-05-12',
      startTime: '09:00',
      endTime: '09:20',
      room: 'Room 105',
      description: 'Seasonal flu shot and campus immunization records.',
      isAvailable: true,
    },
    {
      name: 'Dermatology Consultation',
      doctorName: 'Dr. Zainab Raza',
      department: 'Dermatology',
      date: '2026-05-12',
      startTime: '11:30',
      endTime: '12:00',
      room: 'Room 202',
      description: 'Skin health evaluation and treatment plan.',
      isAvailable: true,
    },
  ]);

  // Seed one existing appointment on the second slot so 409 conflict can be tested immediately
  await Booking.create({
    resource: slots[1]._id,
    student: student1._id,
    reason: 'Seasonal fever and headache checkup',
    notes: 'Prefers morning hours',
    status: 'confirmed',
  });

  console.log('Seeded users (student1, staff1), 8 clinic slots, and 1 sample appointment');
  return { student1, staff1, slots };
}

module.exports = { seedDatabase };
