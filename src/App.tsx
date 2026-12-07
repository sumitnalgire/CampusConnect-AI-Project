import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { AcademicsView } from './components/AcademicsView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { AssistantView } from './components/AssistantView';
import { DashboardView } from './components/DashboardView';
import { EventsView } from './components/EventsView';
import { HelpdeskView } from './components/HelpdeskView';
import { Sidebar } from './components/Sidebar';
import { INITIAL_CHAT_MESSAGES, USER_PROFILES } from './data/seedData';
import {
  ActivityItem,
  Announcement,
  CampusState,
  ChatMessage,
  HelpdeskTicket,
  NavSection,
  TicketStatus,
  UserRole,
} from './types/campus';
import { generateAssistantReply } from './utils/assistantEngine';
import {
  cancelEventRegistration,
  EventRegistrationInput,
  generateTicketId,
  getNowTimestamp,
  getShortTimeLabel,
  getTodayWeekday,
  NewAnnouncementInput,
  NewTicketInput,
  registerForEvent,
} from './utils/campusLogic';
import {
  loadCampusState,
  resetCampusState,
  saveCampusState,
} from './utils/storage';

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard Overview',
  announcements: 'Campus Announcements',
  academics: 'Academic Assistance',
  events: 'Campus Events',
  helpdesk: 'Student Helpdesk',
  assistant: 'AI Campus Assistant',
};

export default function App() {
  const [state, setState] = useState<CampusState>(() => loadCampusState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const todayWeekday = getTodayWeekday();
  const profile = USER_PROFILES[state.activeRole];

  useEffect(() => {
    saveCampusState(state);
  }, [state]);

  const appendActivity = (
    activities: ActivityItem[],
    action: string,
    detail: string,
    section: NavSection
  ): ActivityItem[] => {
    const newItem: ActivityItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      detail,
      timestamp: `Today, ${getShortTimeLabel()}`,
      section,
    };
    return [newItem, ...activities].slice(0, 12);
  };

  const handleChangeRole = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      activeRole: role,
    }));
  };

  const handleResetDemoData = () => {
    const fresh = resetCampusState();
    setState(fresh);
    setActiveSection('dashboard');
  };

  const handleToggleAnnouncementBookmark = (id: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedAnnouncementIds.includes(id);
      return {
        ...prev,
        bookmarkedAnnouncementIds: exists
          ? prev.bookmarkedAnnouncementIds.filter((item) => item !== id)
          : [...prev.bookmarkedAnnouncementIds, id],
      };
    });
  };

  const handleCreateAnnouncement = (input: NewAnnouncementInput) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const created: Announcement = {
      id: `ann-${Date.now()}`,
      title: input.title.trim(),
      category: input.category,
      author: input.author.trim(),
      department: input.department.trim() || profile.department,
      date: todayIso,
      priority: input.priority,
      summary: input.summary.trim(),
      content: input.content.trim(),
      pinned: input.priority === 'Urgent',
    };

    setState((prev) => ({
      ...prev,
      announcements: [created, ...prev.announcements],
      activities: appendActivity(
        prev.activities,
        'Campus notice published',
        `${created.title} (${created.category})`,
        'announcements'
      ),
    }));
  };

  const handleToggleResourceBookmark = (resourceId: string) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((res) =>
        res.id === resourceId ? { ...res, bookmarked: !res.bookmarked } : res
      ),
    }));
  };

  const handleToggleReminderComplete = (reminderId: string) => {
    setState((prev) => {
      const target = prev.reminders.find((r) => r.id === reminderId);
      const nextCompleted = target ? !target.completed : false;
      return {
        ...prev,
        reminders: prev.reminders.map((rem) =>
          rem.id === reminderId ? { ...rem, completed: !rem.completed } : rem
        ),
        activities:
          target && nextCompleted
            ? appendActivity(
                prev.activities,
                'Academic milestone completed',
                `${target.courseCode}: ${target.title}`,
                'academics'
              )
            : prev.activities,
      };
    });
  };

  const handleRegisterEvent = (eventId: string, info: EventRegistrationInput) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const result = registerForEvent(prev.events, eventId, info, todayIso);
      if (result.error || !result.registeredEvent) {
        return prev;
      }
      return {
        ...prev,
        events: result.events,
        activities: appendActivity(
          prev.activities,
          'Event registration confirmed',
          `Registered for ${result.registeredEvent.title}.`,
          'events'
        ),
      };
    });
  };

  const handleCancelEventRegistration = (eventId: string) => {
    setState((prev) => {
      const target = prev.events.find((e) => e.id === eventId);
      return {
        ...prev,
        events: cancelEventRegistration(prev.events, eventId),
        activities: target
          ? appendActivity(
              prev.activities,
              'Event seat cancelled',
              `Cancelled registration for ${target.title}.`,
              'events'
            )
          : prev.activities,
      };
    });
  };

  const handleCreateTicket = (input: NewTicketInput): HelpdeskTicket => {
    const timestamp = getNowTimestamp();
    const ticketId = generateTicketId(state.tickets);
    const created: HelpdeskTicket = {
      id: ticketId,
      subject: input.subject.trim(),
      category: input.category,
      priority: input.priority,
      status: 'Pending',
      location: input.location.trim(),
      description: input.description.trim(),
      submittedBy: `${profile.name} (${profile.idNumber})`,
      submittedAt: timestamp,
      updatedAt: timestamp,
    };

    setState((prev) => ({
      ...prev,
      tickets: [created, ...prev.tickets],
      activities: appendActivity(
        prev.activities,
        'Helpdesk ticket created',
        `${created.id} — ${created.subject}`,
        'helpdesk'
      ),
    }));

    return created;
  };

  const handleUpdateTicketStatus = (
    ticketId: string,
    nextStatus: TicketStatus,
    note?: string
  ) => {
    const timestamp = getNowTimestamp();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((ticket) =>
        ticket.id === ticketId
          ? {
              ...ticket,
              status: nextStatus,
              updatedAt: timestamp,
              resolutionNote: note ?? ticket.resolutionNote,
            }
          : ticket
      ),
      activities: appendActivity(
        prev.activities,
        'Helpdesk ticket updated',
        `Ticket ${ticketId} moved to ${nextStatus}.`,
        'helpdesk'
      ),
    }));
  };

  const handleSendAssistantMessage = (query: string) => {
    const nowTime = getShortTimeLabel();
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: nowTime,
    };

    const reply = generateAssistantReply(query, state);
    const assistantMsg: ChatMessage = {
      id: `msg-bot-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      timestamp: nowTime,
      sourceLabel: reply.sourceLabel,
      modeTag: reply.modeTag,
      suggestions: reply.suggestions,
      actions: reply.actions,
    };

    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, userMsg, assistantMsg],
    }));
  };

  const handleClearChat = () => {
    setState((prev) => ({
      ...prev,
      chatMessages: INITIAL_CHAT_MESSAGES,
    }));
  };

  const pendingTicketCount = state.tickets.filter((t) => t.status === 'Pending').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        activeRole={state.activeRole}
        pendingTicketCount={pendingTicketCount}
        mobileOpen={mobileMenuOpen}
        onSelectSection={setActiveSection}
        onChangeRole={handleChangeRole}
        onResetDemoData={handleResetDemoData}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="lg:pl-64 flex min-h-screen flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
                CampusConnect AI
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
              {profile.name} · {state.activeRole.charAt(0).toUpperCase() + state.activeRole.slice(1)}
            </span>
            {activeSection !== 'helpdesk' ? (
              <button
                type="button"
                onClick={() => setActiveSection('helpdesk')}
                className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                New Support Ticket
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('assistant')}
                className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Ask AI Assistant
              </button>
            )}
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              todayWeekday={todayWeekday}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'announcements' && (
            <AnnouncementsView
              announcements={state.announcements}
              bookmarkedIds={state.bookmarkedAnnouncementIds}
              activeRole={state.activeRole}
              onToggleBookmark={handleToggleAnnouncementBookmark}
              onCreateAnnouncement={handleCreateAnnouncement}
            />
          )}

          {activeSection === 'academics' && (
            <AcademicsView
              timetable={state.timetable}
              resources={state.resources}
              reminders={state.reminders}
              todayWeekday={todayWeekday}
              onToggleResourceBookmark={handleToggleResourceBookmark}
              onToggleReminderComplete={handleToggleReminderComplete}
            />
          )}

          {activeSection === 'events' && (
            <EventsView
              events={state.events}
              activeRole={state.activeRole}
              onRegisterEvent={handleRegisterEvent}
              onCancelRegistration={handleCancelEventRegistration}
            />
          )}

          {activeSection === 'helpdesk' && (
            <HelpdeskView
              tickets={state.tickets}
              activeRole={state.activeRole}
              onCreateTicket={handleCreateTicket}
              onUpdateTicketStatus={handleUpdateTicketStatus}
            />
          )}

          {activeSection === 'assistant' && (
            <AssistantView
              messages={state.chatMessages}
              onSendMessage={handleSendAssistantMessage}
              onClearChat={handleClearChat}
              onNavigate={setActiveSection}
            />
          )}
        </main>
      </div>
    </div>
  );
}
