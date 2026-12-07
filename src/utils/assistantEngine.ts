import { AssistantActionLink, CampusState } from '../types/campus';
import { formatReadableDate, getTodayWeekday } from './campusLogic';

export interface AssistantReply {
  text: string;
  sourceLabel: string;
  modeTag: 'Demo Knowledge Base';
  suggestions: string[];
  actions: AssistantActionLink[];
}

interface FaqEntry {
  id: string;
  topic: string;
  keywords: string[];
  answer: string;
  actions: AssistantActionLink[];
  suggestions: string[];
}

const CAMPUS_FAQ_BASE: FaqEntry[] = [
  {
    id: 'faq-library',
    topic: 'Central Library & Study Hours',
    keywords: ['library', 'book', 'reading hall', 'study room', 'hours', 'open', 'borrow'],
    answer:
      'Central Library regular hours are 8:00 AM – 10:00 PM (Mon–Sat) and 10:00 AM – 6:00 PM (Sun). During end-semester finals (Dec 8 – Dec 22), Reading Hall B and Level 2 quiet zones stay open 24/7 with campus ID card tap access. Students may borrow up to 5 textbooks for 14 days.',
    actions: [
      { label: 'View Library Notices', section: 'announcements' },
      { label: 'Browse Study Resources', section: 'academics' },
    ],
    suggestions: ['Show my upcoming deadlines and exams', 'How do I replace a faded library ID barcode?'],
  },
  {
    id: 'faq-wifi',
    topic: 'Campus Wi-Fi & IT Support',
    keywords: ['wifi', 'wi-fi', 'eduroam', 'internet', 'network', 'password', 'login', 'it support', 'router'],
    answer:
      'Connect to the "CampusConnect-Secure" or "Eduroam" SSID using your institutional email and portal password. If your session drops in lecture halls or hostels, clear saved credentials and re-authenticate, or file an IT & Wi-Fi ticket on the Student Helpdesk with your room number for a technician check.',
    actions: [{ label: 'Open Student Helpdesk', section: 'helpdesk' }],
    suggestions: ['Check my support ticket status', 'What are the library hours during finals?'],
  },
  {
    id: 'faq-hostel-dining',
    topic: 'Hostel, Dining & Campus Shuttle',
    keywords: ['hostel', 'mess', 'dining', 'cafeteria', 'food', 'shuttle', 'bus', 'transport', 'dorm'],
    answer:
      'Campus Dining Halls serve breakfast (7:30–9:30 AM), lunch (12:15–2:30 PM), and dinner (7:30–9:45 PM). The electric campus shuttle runs every 15 minutes from 7:45 AM to 9:30 PM linking Hostel Blocks A–D, Turing Block, and the Central Library. Report room maintenance issues under "Hostel & Facilities" in the Helpdesk.',
    actions: [{ label: 'Report Facility Issue', section: 'helpdesk' }],
    suggestions: ['Recommend upcoming campus events', 'How do I renew my scholarship?'],
  },
  {
    id: 'faq-fees-scholarship',
    topic: 'Tuition, Scholarships & Financial Aid',
    keywords: ['scholarship', 'fee', 'fees', 'tuition', 'stipend', 'financial aid', 'renewal', 'payment'],
    answer:
      'Merit-Cum-Means scholarship renewal documents (semester grade sheet and income declaration) are due December 16 at Counter 3, Student Services Center. Tuition receipts and fee extension requests can be tracked through the Finance & Fees helpdesk category.',
    actions: [
      { label: 'Read Admin Notices', section: 'announcements' },
      { label: 'Contact Finance Helpdesk', section: 'helpdesk' },
    ],
    suggestions: ['What are the exam hall ticket rules?', 'Show my upcoming deadlines and exams'],
  },
  {
    id: 'faq-id-attendance',
    topic: 'ID Cards, Hall Tickets & Attendance Policy',
    keywords: ['id card', 'hall ticket', 'attendance', '75%', 'leave', 'medical', 'registrar', 'barcode'],
    answer:
      'A minimum of 75% course attendance is required for End-Semester Exam eligibility (medical condonation up to 10% requires Health Center verification). Physical campus ID cards and verified hall tickets are mandatory for exams. For damaged cards or barcode stickers, submit a Helpdesk ticket under "ID & Records" or "Library".',
    actions: [
      { label: 'Submit ID Request Ticket', section: 'helpdesk' },
      { label: 'Check Exam Notices', section: 'announcements' },
    ],
    suggestions: ['Show my class timetable for today', 'What are the library hours during finals?'],
  },
  {
    id: 'faq-placement',
    topic: 'Career Services & Internships',
    keywords: ['placement', 'internship', 'resume', 'career', 'job', 'interview', 'company'],
    answer:
      'The Training & Placement Cell is hosting the Winter Career Fair & Alumni Portfolio Review on Dec 14 at Convocation Auditorium, plus daily mock interviews in Seminar Room C (4:30–6:30 PM). Make sure your one-page PDF resume is uploaded before Dec 11.',
    actions: [
      { label: 'View Career Events', section: 'events' },
      { label: 'Read Placement Notices', section: 'announcements' },
    ],
    suggestions: ['Recommend upcoming campus events', 'Show my upcoming deadlines and exams'],
  },
];

export function generateAssistantReply(query: string, state: CampusState): AssistantReply {
  const normalized = query.trim().toLowerCase();

  // Live workspace data queries first
  if (
    normalized.includes('timetable') ||
    normalized.includes('schedule') ||
    normalized.includes('class today') ||
    normalized.includes('classes')
  ) {
    const today = getTodayWeekday();
    const todaySlots = state.timetable
      .filter((s) => s.day === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const summaryLines = todaySlots.map(
      (s) => `• ${s.startTime}–${s.endTime}: ${s.courseCode} ${s.courseName} (${s.room})`
    );

    return {
      text:
        todaySlots.length > 0
          ? `Here is your ${today} class timetable (${todaySlots.length} sessions):\n${summaryLines.join('\n')}`
          : `No classes are scheduled for ${today}. Check the Academics tab to browse the full weekly timetable.`,
      sourceLabel: 'Live Campus Timetable (Local Workspace)',
      modeTag: 'Demo Knowledge Base',
      suggestions: ['Show my upcoming deadlines and exams', 'What study resources are available?'],
      actions: [{ label: 'Open Full Timetable', section: 'academics' }],
    };
  }

  if (
    normalized.includes('deadline') ||
    normalized.includes('assignment') ||
    normalized.includes('exam') ||
    normalized.includes('due')
  ) {
    const pendingReminders = state.reminders.filter((r) => !r.completed);
    const lines = pendingReminders
      .slice(0, 4)
      .map(
        (r) =>
          `• ${r.courseCode} (${r.kind}): ${r.title} — Due ${formatReadableDate(r.dueDate)} at ${r.dueTime}`
      );

    return {
      text:
        pendingReminders.length > 0
          ? `You have ${pendingReminders.length} upcoming academic deadlines & exams:\n${lines.join('\n')}\n\nTip: Remember to carry your campus ID and verified hall ticket 25 minutes before written exams.`
          : 'You have completed all tracked assignments and reminders! Check the Academic Resources tab for revision guides.',
      sourceLabel: 'Live Academic Reminders + Exam FAQ',
      modeTag: 'Demo Knowledge Base',
      suggestions: ['What study resources are available?', 'What are the library hours during finals?'],
      actions: [
        { label: 'Manage Deadlines', section: 'academics' },
        { label: 'View Exam Notices', section: 'announcements' },
      ],
    };
  }

  if (
    normalized.includes('resource') ||
    normalized.includes('notes') ||
    normalized.includes('study guide') ||
    normalized.includes('past paper') ||
    normalized.includes('subject')
  ) {
    const topResources = state.resources
      .slice(0, 3)
      .map((r) => `• ${r.subjectCode}: ${r.title} (${r.resourceType})`);
    return {
      text: `There are ${state.resources.length} verified academic resources in your library. Recommended picks:\n${topResources.join('\n')}`,
      sourceLabel: 'Live Academic Repository (Local Workspace)',
      modeTag: 'Demo Knowledge Base',
      suggestions: ['Show my upcoming deadlines and exams', 'Show my class timetable for today'],
      actions: [{ label: 'Open Subject Resources', section: 'academics' }],
    };
  }

  if (
    normalized.includes('event') ||
    normalized.includes('hackathon') ||
    normalized.includes('workshop') ||
    normalized.includes('register') ||
    normalized.includes('club')
  ) {
    const openEvents = state.events.filter((e) => !e.isRegistered);
    const registeredCount = state.events.filter((e) => e.isRegistered).length;
    const picks = (openEvents.length > 0 ? openEvents : state.events)
      .slice(0, 3)
      .map(
        (e) =>
          `• ${e.title} (${formatReadableDate(e.date)}, ${e.location}) — ${e.capacity - e.registeredCount} seats left`
      );

    return {
      text: `You are currently registered for ${registeredCount} event(s). Here are recommended upcoming campus events:\n${picks.join('\n')}`,
      sourceLabel: 'Live Campus Event Directory',
      modeTag: 'Demo Knowledge Base',
      suggestions: ['Show recent campus announcements', 'What are the library hours during finals?'],
      actions: [{ label: 'Browse & Register for Events', section: 'events' }],
    };
  }

  if (
    normalized.includes('ticket') ||
    normalized.includes('helpdesk') ||
    normalized.includes('complaint') ||
    normalized.includes('support') ||
    normalized.includes('status')
  ) {
    const pending = state.tickets.filter((t) => t.status === 'Pending').length;
    const inProgress = state.tickets.filter((t) => t.status === 'In Progress').length;
    const latest = state.tickets[0];
    const latestSummary = latest
      ? `Latest ticket: ${latest.id} — "${latest.subject}" (${latest.status}).`
      : 'You have no submitted helpdesk tickets yet.';

    return {
      text: `Current Helpdesk summary: ${pending} Pending, ${inProgress} In Progress, and ${state.tickets.length} total ticket(s).\n${latestSummary}\nYou can file a new request or track updates anytime in the Student Helpdesk.`,
      sourceLabel: 'Live Helpdesk Tracker',
      modeTag: 'Demo Knowledge Base',
      suggestions: ['How do I fix campus Wi-Fi?', 'What are the hostel & dining timings?'],
      actions: [{ label: 'Go to Student Helpdesk', section: 'helpdesk' }],
    };
  }

  if (
    normalized.includes('announcement') ||
    normalized.includes('notice') ||
    normalized.includes('news') ||
    normalized.includes('update')
  ) {
    const topNotices = state.announcements
      .slice(0, 3)
      .map((a) => `• [${a.category}] ${a.title} (${formatReadableDate(a.date)})`);
    return {
      text: `Here are the latest campus notices (${state.announcements.length} total):\n${topNotices.join('\n')}`,
      sourceLabel: 'Live Campus Announcements Feed',
      modeTag: 'Demo Knowledge Base',
      suggestions: ['Recommend upcoming campus events', 'Show my upcoming deadlines and exams'],
      actions: [{ label: 'View All Announcements', section: 'announcements' }],
    };
  }

  // Keyword match against static Campus FAQ Knowledge Base
  let bestMatch: { entry: FaqEntry; score: number } | null = null;
  for (const entry of CAMPUS_FAQ_BASE) {
    const score = entry.keywords.reduce(
      (acc, keyword) => (normalized.includes(keyword) ? acc + (keyword.includes(' ') ? 2 : 1) : acc),
      0
    );
    if (score > 0 && (!bestMatch || score > bestMatch.score)) {
      bestMatch = { entry, score };
    }
  }

  if (bestMatch) {
    return {
      text: bestMatch.entry.answer,
      sourceLabel: `Predefined Campus FAQ: ${bestMatch.entry.topic}`,
      modeTag: 'Demo Knowledge Base',
      suggestions: bestMatch.entry.suggestions,
      actions: bestMatch.entry.actions,
    };
  }

  // Graceful fallback with helpful guidance
  return {
    text:
      'I matched this against the local Demo Campus FAQ Knowledge Base, but I do not have a specific answer for that query yet. Try asking about library hours, exam schedules, campus Wi-Fi, scholarships, hostel dining, your timetable, upcoming events, or helpdesk ticket status.',
    sourceLabel: 'Demo FAQ Knowledge Base (Fallback)',
    modeTag: 'Demo Knowledge Base',
    suggestions: [
      'What are the library hours during finals?',
      'Show my upcoming deadlines and exams',
      'Recommend upcoming campus events',
      'Check my support ticket status',
    ],
    actions: [
      { label: 'Browse Announcements', section: 'announcements' },
      { label: 'Submit Helpdesk Question', section: 'helpdesk' },
    ],
  };
}
