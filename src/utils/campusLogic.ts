import {
  AcademicResource,
  Announcement,
  AnnouncementCategory,
  CampusEvent,
  CampusState,
  EventCategory,
  EventRegistrationInfo,
  HelpdeskTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  TimetableSlot,
  Weekday,
} from '../types/campus';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function getTodayWeekday(date: Date = new Date()): Weekday {
  const dayIndex = date.getDay(); // 0=Sun, 1=Mon...
  const map: Record<number, Weekday> = {
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
  };
  return map[dayIndex] ?? 'Mon';
}

export function filterAnnouncements(
  announcements: Announcement[],
  query: string,
  category: AnnouncementCategory | 'All',
  bookmarkedOnly = false,
  bookmarkedIds: string[] = []
): Announcement[] {
  const normalizedQuery = query.trim().toLowerCase();
  return announcements
    .filter((item) => {
      if (category !== 'All' && item.category !== category) {
        return false;
      }
      if (bookmarkedOnly && !bookmarkedIds.includes(item.id)) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.summary.toLowerCase().includes(normalizedQuery) ||
        item.content.toLowerCase().includes(normalizedQuery) ||
        item.author.toLowerCase().includes(normalizedQuery) ||
        item.department.toLowerCase().includes(normalizedQuery)
      );
    })
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      return b.date.localeCompare(a.date);
    });
}

export interface NewAnnouncementInput {
  title: string;
  category: AnnouncementCategory;
  author: string;
  department: string;
  priority: 'Standard' | 'Important' | 'Urgent';
  summary: string;
  content: string;
}

export function validateAnnouncementInput(input: NewAnnouncementInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.title.trim().length < 6) {
    errors.title = 'Enter a descriptive notice title (at least 6 characters).';
  }
  if (input.author.trim().length < 2) {
    errors.author = 'Specify the issuing person or office.';
  }
  if (input.summary.trim().length < 12) {
    errors.summary = 'Provide a short summary (at least 12 characters).';
  }
  if (input.content.trim().length < 20) {
    errors.content = 'Include full notice details (at least 20 characters).';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterTimetableByDay(slots: TimetableSlot[], day: Weekday): TimetableSlot[] {
  return slots
    .filter((slot) => slot.day === day)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function filterResources(
  resources: AcademicResource[],
  subjectCode: string,
  query: string,
  savedOnly = false
): AcademicResource[] {
  const q = query.trim().toLowerCase();
  return resources.filter((res) => {
    if (subjectCode !== 'All' && res.subjectCode !== subjectCode) {
      return false;
    }
    if (savedOnly && !res.bookmarked) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      res.title.toLowerCase().includes(q) ||
      res.subjectName.toLowerCase().includes(q) ||
      res.subjectCode.toLowerCase().includes(q) ||
      res.faculty.toLowerCase().includes(q) ||
      res.keyTopics.some((t) => t.toLowerCase().includes(q))
    );
  });
}

export function filterEvents(
  events: CampusEvent[],
  category: EventCategory | 'All',
  query: string,
  registeredOnly = false
): CampusEvent[] {
  const q = query.trim().toLowerCase();
  return events
    .filter((evt) => {
      if (category !== 'All' && evt.category !== category) {
        return false;
      }
      if (registeredOnly && !evt.isRegistered) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q) ||
        evt.organizer.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

export interface EventRegistrationInput {
  studentName: string;
  email: string;
  studentId: string;
  department: string;
}

export function validateEventRegistration(input: EventRegistrationInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.studentName.trim().length < 2) {
    errors.studentName = 'Enter your full name.';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(input.email.trim())) {
    errors.email = 'Enter a valid campus email address.';
  }
  if (input.studentId.trim().length < 4) {
    errors.studentId = 'Enter your college ID or roll number (at least 4 characters).';
  }
  if (input.department.trim().length < 2) {
    errors.department = 'Specify your academic department.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function registerForEvent(
  events: CampusEvent[],
  eventId: string,
  info: Omit<EventRegistrationInfo, 'registeredAt'>,
  registeredDate: string
): { events: CampusEvent[]; registeredEvent?: CampusEvent; error?: string } {
  const target = events.find((e) => e.id === eventId);
  if (!target) {
    return { events, error: 'Event not found.' };
  }
  if (target.isRegistered) {
    return { events, error: 'You are already registered for this event.' };
  }
  if (target.registeredCount >= target.capacity) {
    return { events, error: 'This event has reached full seat capacity.' };
  }

  let registeredEvent: CampusEvent | undefined;
  const updated = events.map((evt) => {
    if (evt.id !== eventId) return evt;
    registeredEvent = {
      ...evt,
      isRegistered: true,
      registeredCount: evt.registeredCount + 1,
      registrationDetails: {
        ...info,
        registeredAt: registeredDate,
      },
    };
    return registeredEvent;
  });

  return { events: updated, registeredEvent };
}

export function cancelEventRegistration(
  events: CampusEvent[],
  eventId: string
): CampusEvent[] {
  return events.map((evt) => {
    if (evt.id !== eventId || !evt.isRegistered) return evt;
    return {
      ...evt,
      isRegistered: false,
      registeredCount: Math.max(0, evt.registeredCount - 1),
      registrationDetails: undefined,
    };
  });
}

export interface NewTicketInput {
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  location: string;
  description: string;
}

export function validateTicketInput(input: NewTicketInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.subject.trim().length < 6) {
    errors.subject = 'Provide a clear ticket subject (at least 6 characters).';
  }
  if (input.location.trim().length < 3) {
    errors.location = 'Specify the building, room, or service area.';
  }
  if (input.description.trim().length < 15) {
    errors.description = 'Describe the issue in detail (at least 15 characters).';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateTicketId(existingTickets: HelpdeskTicket[], year = 2026): string {
  let maxNumber = 1041;
  for (const ticket of existingTickets) {
    const match = ticket.id.match(/CC-\d{4}-(\d+)/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }
  return `CC-${year}-${maxNumber + 1}`;
}

export function filterTickets(
  tickets: HelpdeskTicket[],
  status: TicketStatus | 'All',
  query: string
): HelpdeskTicket[] {
  const q = query.trim().toLowerCase();
  return tickets.filter((ticket) => {
    if (status !== 'All' && ticket.status !== status) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      ticket.id.toLowerCase().includes(q) ||
      ticket.subject.toLowerCase().includes(q) ||
      ticket.category.toLowerCase().includes(q) ||
      ticket.location.toLowerCase().includes(q) ||
      ticket.description.toLowerCase().includes(q)
    );
  });
}

export function getNextTicketStatus(status: TicketStatus): TicketStatus {
  if (status === 'Pending') return 'In Progress';
  if (status === 'In Progress') return 'Resolved';
  return 'Resolved';
}

export interface DashboardMetrics {
  totalAnnouncements: number;
  urgentAnnouncements: number;
  upcomingEvents: number;
  registeredEvents: number;
  todaysClasses: number;
  pendingRequests: number;
  inProgressRequests: number;
  openDeadlines: number;
}

export function computeDashboardMetrics(
  state: CampusState,
  todayDay: Weekday
): DashboardMetrics {
  const todaysClasses = state.timetable.filter((slot) => slot.day === todayDay).length;
  const pendingRequests = state.tickets.filter((t) => t.status === 'Pending').length;
  const inProgressRequests = state.tickets.filter((t) => t.status === 'In Progress').length;
  const registeredEvents = state.events.filter((e) => e.isRegistered).length;
  const urgentAnnouncements = state.announcements.filter((a) => a.priority === 'Urgent').length;
  const openDeadlines = state.reminders.filter((r) => !r.completed).length;

  return {
    totalAnnouncements: state.announcements.length,
    urgentAnnouncements,
    upcomingEvents: state.events.length,
    registeredEvents,
    todaysClasses,
    pendingRequests,
    inProgressRequests,
    openDeadlines,
  };
}

export function formatReadableDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const monthIndex = Number.parseInt(month, 10) - 1;
  const monthName = months[monthIndex] ?? month;
  return `${monthName} ${Number.parseInt(day, 10)}, ${year}`;
}

export function getNowTimestamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function getShortTimeLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
