import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  LifeBuoy,
  Megaphone,
  MessageSquareText,
} from 'lucide-react';
import { USER_PROFILES } from '../data/seedData';
import { CampusState, NavSection, Weekday } from '../types/campus';
import {
  computeDashboardMetrics,
  filterTimetableByDay,
  formatReadableDate,
} from '../utils/campusLogic';

interface DashboardViewProps {
  state: CampusState;
  todayWeekday: Weekday;
  onNavigate: (section: NavSection) => void;
}

const WEEKDAY_NAMES: Record<Weekday, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
};

export function DashboardView({
  state,
  todayWeekday,
  onNavigate,
}: DashboardViewProps) {
  const profile = USER_PROFILES[state.activeRole];
  const metrics = computeDashboardMetrics(state, todayWeekday);
  const todaysSlots = filterTimetableByDay(state.timetable, todayWeekday);
  const upcomingEvents = [...state.events]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  const activeTickets = state.tickets
    .filter((t) => t.status !== 'Resolved')
    .slice(0, 4);
  const recentActivities = state.activities.slice(0, 5);

  const quickActions: {
    label: string;
    detail: string;
    section: NavSection;
    icon: typeof Megaphone;
  }[] = [
    {
      label: 'Campus Notices',
      detail: 'Search & filter updates',
      section: 'announcements',
      icon: Megaphone,
    },
    {
      label: 'Academic Hub',
      detail: 'Timetable & study notes',
      section: 'academics',
      icon: BookOpen,
    },
    {
      label: 'Event Directory',
      detail: 'Browse & register',
      section: 'events',
      icon: Calendar,
    },
    {
      label: 'Student Helpdesk',
      detail: 'Submit or track tickets',
      section: 'helpdesk',
      icon: LifeBuoy,
    },
    {
      label: 'AI Assistant',
      detail: 'Instant campus answers',
      section: 'assistant',
      icon: MessageSquareText,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>Fall Semester 2026</span>
              <span aria-hidden="true">·</span>
              <span>{WEEKDAY_NAMES[todayWeekday]}, Dec 7, 2026</span>
              <span aria-hidden="true">·</span>
              <span>{profile.department}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Welcome back, {profile.name}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              {state.activeRole === 'student'
                ? `You have ${metrics.todaysClasses} classes scheduled today, ${metrics.openDeadlines} upcoming academic deadlines, and ${metrics.registeredEvents} confirmed campus event registration(s).`
                : state.activeRole === 'faculty'
                  ? `Review your ${metrics.todaysClasses} scheduled teaching sessions, publish department notices, and coordinate student academic requests.`
                  : `Monitor ${metrics.totalAnnouncements} active campus notices, ${metrics.pendingRequests + metrics.inProgressRequests} open helpdesk tickets, and ${metrics.upcomingEvents} scheduled campus events.`}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                onNavigate(state.activeRole === 'student' ? 'assistant' : 'announcements')
              }
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
            >
              {state.activeRole === 'student' ? 'Ask AI Assistant' : 'Manage Notices'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 4 Key Statistics Row */}
      <section aria-label="Campus summary metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('announcements')}
          className="group rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="text-xs font-medium text-slate-500">Total Announcements</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {metrics.totalAnnouncements}
            </span>
            <span className="text-xs font-medium text-rose-700">
              {metrics.urgentAnnouncements} Urgent
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 group-hover:text-blue-700 transition-colors">
            View campus notices →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('events')}
          className="group rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="text-xs font-medium text-slate-500">Upcoming Campus Events</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {metrics.upcomingEvents}
            </span>
            <span className="text-xs font-medium text-blue-700 tabular-nums">
              {metrics.registeredEvents} Registered
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 group-hover:text-blue-700 transition-colors">
            Browse event calendar →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('academics')}
          className="group rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="text-xs font-medium text-slate-500">
            Today&apos;s Classes ({todayWeekday})
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {metrics.todaysClasses}
            </span>
            <span className="text-xs font-medium text-slate-600 tabular-nums">
              {metrics.openDeadlines} Deadlines due
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 group-hover:text-blue-700 transition-colors">
            Open class timetable →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('helpdesk')}
          className="group rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="text-xs font-medium text-slate-500">Pending Support Requests</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {metrics.pendingRequests}
            </span>
            <span className="text-xs font-medium text-amber-700 tabular-nums">
              {metrics.inProgressRequests} In Progress
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 group-hover:text-blue-700 transition-colors">
            Track helpdesk tickets →
          </div>
        </button>
      </section>

      {/* Quick Access Navigation */}
      <section aria-label="Quick access navigation" className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-900">Quick Access</h2>
          <span className="text-xs text-slate-500">Direct campus services</span>
        </div>
        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => onNavigate(item.section)}
                className="flex items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-blue-50/50"
              >
                <Icon className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-500 truncate">{item.detail}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column: Today's Timetable & Upcoming Events */}
        <div className="space-y-6 xl:col-span-7">
          {/* Today's Timetable */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Today&apos;s Timetable ({WEEKDAY_NAMES[todayWeekday]})
                </h2>
                <p className="text-xs text-slate-500">
                  Scheduled lectures, tutorials, and laboratory sessions
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                Full schedule
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {todaysSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex flex-col gap-1.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-24 shrink-0 font-mono text-xs font-medium text-blue-700 tabular-nums pt-0.5">
                      {slot.startTime}–{slot.endTime}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {slot.courseCode} · {slot.courseName}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{slot.instructor}</span>
                        <span aria-hidden="true">·</span>
                        <span>{slot.room}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-medium text-slate-600 sm:text-right shrink-0">
                    {slot.type}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Upcoming Campus Events Preview */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Upcoming Campus Events
                </h2>
                <p className="text-xs text-slate-500">
                  Workshops, hackathons, and career sessions open for registration
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                All events
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-blue-700">{evt.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatReadableDate(evt.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.location}</span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900 truncate">
                      {evt.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {evt.registeredCount}/{evt.capacity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('events')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        evt.isRegistered
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                      }`}
                    >
                      {evt.isRegistered ? 'Registered' : 'Details'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Pending Support Requests & Recent Campus Activities */}
        <div className="space-y-6 xl:col-span-5">
          {/* Pending & Open Support Requests */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Active Support Requests
                </h2>
                <p className="text-xs text-slate-500">
                  Open helpdesk tickets awaiting resolution
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('helpdesk')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                Open helpdesk
              </button>
            </div>
            {activeTickets.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm font-medium text-slate-700">No open support requests</p>
                <p className="mt-1 text-xs text-slate-500">
                  All submitted tickets have been resolved.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeTickets.map((ticket) => (
                  <div key={ticket.id} className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-medium text-slate-600 tabular-nums">
                        {ticket.id}
                      </span>
                      <span
                        className={`font-medium ${
                          ticket.status === 'Pending'
                            ? 'text-amber-700'
                            : ticket.status === 'In Progress'
                              ? 'text-blue-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        Status: {ticket.status}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-medium text-slate-900">
                      {ticket.subject}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span>{ticket.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Priority: {ticket.priority}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Campus Activities */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Campus Activities
              </h2>
              <p className="text-xs text-slate-500">
                Live log of notices, registrations, and support updates
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate(act.section)}
                  className="flex w-full items-start justify-between gap-3 px-5 py-3.5 text-left hover:bg-slate-50/80 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900">{act.action}</div>
                    <div className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                      {act.detail}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0 whitespace-nowrap pt-0.5">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{act.timestamp}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
