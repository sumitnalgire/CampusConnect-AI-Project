export type NavSection =
  | 'dashboard'
  | 'announcements'
  | 'academics'
  | 'events'
  | 'helpdesk'
  | 'assistant';

export type UserRole = 'student' | 'faculty' | 'admin';

export interface UserProfile {
  role: UserRole;
  name: string;
  title: string;
  department: string;
  idNumber: string;
  email: string;
}

export type AnnouncementCategory =
  | 'Academic'
  | 'Examinations'
  | 'Campus Life'
  | 'Administration'
  | 'Career & Placement';

export interface Announcement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  author: string;
  department: string;
  date: string; // ISO YYYY-MM-DD
  summary: string;
  content: string;
  pinned?: boolean;
  priority: 'Standard' | 'Important' | 'Urgent';
}

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface TimetableSlot {
  id: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseName: string;
  instructor: string;
  room: string;
  type: 'Lecture' | 'Lab' | 'Seminar' | 'Tutorial';
}

export interface AcademicResource {
  id: string;
  subjectCode: string;
  subjectName: string;
  title: string;
  resourceType: 'Lecture Notes' | 'Lab Manual' | 'Past Paper' | 'Study Guide' | 'Reference Sheet';
  faculty: string;
  updatedAt: string;
  sizeLabel: string;
  previewSummary: string;
  keyTopics: string[];
  bookmarked: boolean;
}

export interface AcademicReminder {
  id: string;
  courseCode: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string;
  kind: 'Assignment' | 'Examination' | 'Lab Evaluation' | 'Project Milestone';
  weightage: string;
  completed: boolean;
}

export type EventCategory =
  | 'Tech & Hackathon'
  | 'Workshop'
  | 'Cultural'
  | 'Career'
  | 'Sports';

export interface EventRegistrationInfo {
  studentName: string;
  email: string;
  studentId: string;
  department: string;
  registeredAt: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  organizer: string;
  description: string;
  capacity: number;
  registeredCount: number;
  isRegistered: boolean;
  registrationDetails?: EventRegistrationInfo;
}

export type TicketStatus = 'Pending' | 'In Progress' | 'Resolved';
export type TicketPriority = 'Low' | 'Medium' | 'High';
export type TicketCategory =
  | 'IT & Wi-Fi'
  | 'Academics'
  | 'Hostel & Facilities'
  | 'Library'
  | 'Finance & Fees'
  | 'ID & Records';

export interface HelpdeskTicket {
  id: string; // e.g. CC-2026-1042
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  location: string;
  description: string;
  submittedBy: string;
  submittedAt: string; // ISO string or readable date
  updatedAt: string;
  resolutionNote?: string;
}

export interface ActivityItem {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
  section: NavSection;
}

export interface AssistantActionLink {
  label: string;
  section: NavSection;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  sourceLabel?: string;
  modeTag?: 'Demo Knowledge Base';
  suggestions?: string[];
  actions?: AssistantActionLink[];
}

export interface CampusState {
  activeRole: UserRole;
  announcements: Announcement[];
  bookmarkedAnnouncementIds: string[];
  timetable: TimetableSlot[];
  resources: AcademicResource[];
  reminders: AcademicReminder[];
  events: CampusEvent[];
  tickets: HelpdeskTicket[];
  activities: ActivityItem[];
  chatMessages: ChatMessage[];
}
