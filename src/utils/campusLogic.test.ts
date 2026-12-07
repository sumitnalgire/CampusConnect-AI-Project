import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialCampusState } from '../data/seedData';
import {
  cancelEventRegistration,
  computeDashboardMetrics,
  filterAnnouncements,
  filterEvents,
  filterResources,
  filterTickets,
  filterTimetableByDay,
  generateTicketId,
  getNextTicketStatus,
  registerForEvent,
  validateAnnouncementInput,
  validateEventRegistration,
  validateTicketInput,
} from './campusLogic';

test('filterAnnouncements filters by category, search query, and pinned order', () => {
  const state = createInitialCampusState();
  const examNotices = filterAnnouncements(state.announcements, '', 'Examinations');
  assert.equal(examNotices.length, 1);
  assert.equal(examNotices[0].id, 'ann-101');

  const wifiNotices = filterAnnouncements(state.announcements, 'wi-fi', 'All');
  assert.equal(wifiNotices.length, 1);
  assert.equal(wifiNotices[0].id, 'ann-105');

  const allSorted = filterAnnouncements(state.announcements, '', 'All');
  assert.equal(allSorted[0].pinned, true);
});

test('validateAnnouncementInput rejects empty/short fields and accepts valid input', () => {
  const invalid = validateAnnouncementInput({
    title: 'Hi',
    category: 'Academic',
    author: '',
    department: 'CSE',
    priority: 'Standard',
    summary: 'Short',
    content: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.author);
  assert.ok(invalid.errors.summary);
  assert.ok(invalid.errors.content);

  const valid = validateAnnouncementInput({
    title: 'Winter Lab Schedule Update',
    category: 'Academic',
    author: 'Dr. Meera Deshmukh',
    department: 'CSE',
    priority: 'Important',
    summary: 'Updated timings for Algorithms Lab this week.',
    content: 'The Friday lab slot has shifted to 2:00 PM in Innovation Center Lab 3.',
  });
  assert.equal(valid.valid, true);
});

test('registerForEvent and cancelEventRegistration update seat counts and prevent overbooking', () => {
  const state = createInitialCampusState();
  const targetBefore = state.events.find((e) => e.id === 'evt-2')!;
  assert.equal(targetBefore.isRegistered, false);

  const res = registerForEvent(
    state.events,
    'evt-2',
    {
      studentName: 'Aarav Kulkarni',
      email: 'aarav@campusconnect.edu',
      studentId: 'CS24B1084',
      department: 'CSE',
    },
    '2026-12-07'
  );
  assert.equal(res.error, undefined);
  assert.equal(res.registeredEvent?.isRegistered, true);
  assert.equal(res.registeredEvent?.registeredCount, targetBefore.registeredCount + 1);

  // Duplicate registration rejected
  const dup = registerForEvent(
    res.events,
    'evt-2',
    {
      studentName: 'Aarav Kulkarni',
      email: 'aarav@campusconnect.edu',
      studentId: 'CS24B1084',
      department: 'CSE',
    },
    '2026-12-07'
  );
  assert.ok(dup.error);

  // Cancellation restores count
  const cancelled = cancelEventRegistration(res.events, 'evt-2');
  const afterCancel = cancelled.find((e) => e.id === 'evt-2')!;
  assert.equal(afterCancel.isRegistered, false);
  assert.equal(afterCancel.registeredCount, targetBefore.registeredCount);
});

test('validateEventRegistration validates email and required fields', () => {
  const invalid = validateEventRegistration({
    studentName: '',
    email: 'not-an-email',
    studentId: '12',
    department: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.studentName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.studentId);
  assert.ok(invalid.errors.department);
});

test('generateTicketId increments highest existing ID and validateTicketInput enforces constraints', () => {
  const state = createInitialCampusState();
  assert.equal(generateTicketId(state.tickets, 2026), 'CC-2026-1042');

  const invalid = validateTicketInput({
    subject: 'Bug',
    category: 'IT & Wi-Fi',
    priority: 'High',
    location: 'A',
    description: 'Too brief',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.location);
  assert.ok(invalid.errors.description);

  assert.equal(getNextTicketStatus('Pending'), 'In Progress');
  assert.equal(getNextTicketStatus('In Progress'), 'Resolved');
  assert.equal(getNextTicketStatus('Resolved'), 'Resolved');
});

test('filterTimetableByDay, filterResources, filterEvents, filterTickets, and computeDashboardMetrics work accurately', () => {
  const state = createInitialCampusState();

  const monday = filterTimetableByDay(state.timetable, 'Mon');
  assert.equal(monday.length, 4);
  assert.equal(monday[0].startTime, '09:00');

  const cs301Res = filterResources(state.resources, 'CS301', '');
  assert.equal(cs301Res.length, 1);

  const regEvents = filterEvents(state.events, 'All', '', true);
  assert.equal(regEvents.length, 1);

  const pendingTickets = filterTickets(state.tickets, 'Pending', '');
  assert.equal(pendingTickets.length, 1);

  const metrics = computeDashboardMetrics(state, 'Mon');
  assert.equal(metrics.totalAnnouncements, state.announcements.length);
  assert.equal(metrics.todaysClasses, 4);
  assert.equal(metrics.pendingRequests, 1);
  assert.equal(metrics.registeredEvents, 1);
});
