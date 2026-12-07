import { useState, FormEvent } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import {
  HelpdeskTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  UserRole,
} from '../types/campus';
import {
  filterTickets,
  getNextTicketStatus,
  NewTicketInput,
  validateTicketInput,
} from '../utils/campusLogic';

interface HelpdeskViewProps {
  tickets: HelpdeskTicket[];
  activeRole: UserRole;
  onCreateTicket: (input: NewTicketInput) => HelpdeskTicket;
  onUpdateTicketStatus: (ticketId: string, nextStatus: TicketStatus, note?: string) => void;
}

const CATEGORIES: TicketCategory[] = [
  'IT & Wi-Fi',
  'Academics',
  'Hostel & Facilities',
  'Library',
  'Finance & Fees',
  'ID & Records',
];

const STATUS_FILTERS: (TicketStatus | 'All')[] = [
  'All',
  'Pending',
  'In Progress',
  'Resolved',
];

export function HelpdeskView({
  tickets,
  activeRole,
  onCreateTicket,
  onUpdateTicketStatus,
}: HelpdeskViewProps) {
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'All'>('All');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(tickets[0]?.id ?? null);
  const [createdBannerId, setCreatedBannerId] = useState<string | null>(null);
  const [staffNotes, setStaffNotes] = useState<Record<string, string>>({});

  const [formState, setFormState] = useState<NewTicketInput>({
    subject: '',
    category: 'IT & Wi-Fi',
    priority: 'Medium',
    location: '',
    description: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filteredTickets = filterTickets(tickets, statusFilter, query);

  const counts = {
    All: tickets.length,
    Pending: tickets.filter((t) => t.status === 'Pending').length,
    'In Progress': tickets.filter((t) => t.status === 'In Progress').length,
    Resolved: tickets.filter((t) => t.status === 'Resolved').length,
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateTicketInput(formState);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    const created = onCreateTicket(formState);
    setCreatedBannerId(created.id);
    setExpandedId(created.id);
    setStatusFilter('All');
    setQuery('');
    setFormErrors({});
    setFormState({
      subject: '',
      category: 'IT & Wi-Fi',
      priority: 'Medium',
      location: '',
      description: '',
    });
  };

  const handleAdvanceStatus = (ticket: HelpdeskTicket) => {
    const next = getNextTicketStatus(ticket.status);
    const customNote = staffNotes[ticket.id]?.trim();
    const fallbackNote =
      next === 'In Progress'
        ? 'Assigned to campus operations team for active resolution.'
        : 'Issue verified and resolved by Campus Helpdesk staff.';
    onUpdateTicketStatus(ticket.id, next, customNote || fallbackNote);
    setStaffNotes((prev) => ({ ...prev, [ticket.id]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Student Helpdesk &amp; Support Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Submit campus complaints or service requests, receive a unique Ticket ID, and track resolution progress.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
          <span className="font-medium text-amber-700">{counts.Pending} Pending</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-blue-700">{counts['In Progress']} In Progress</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-emerald-700">{counts.Resolved} Resolved</span>
        </div>
      </div>

      {/* Confirmation Notice */}
      {createdBannerId && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-5 py-3.5 text-sm text-emerald-900"
        >
          <div>
            Support request submitted successfully. Assigned Ticket ID:{' '}
            <span className="font-mono font-semibold tabular-nums">{createdBannerId}</span>{' '}
            (Status: Pending).
          </div>
          <button
            type="button"
            onClick={() => setCreatedBannerId(null)}
            className="text-xs font-medium text-emerald-800 hover:underline whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-Column Layout: Form + Tracker */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Submit Request Form */}
        <section
          aria-label="Submit a support request"
          className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="border-b border-slate-100 pb-3.5 mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Submit Support Request
            </h2>
            <p className="text-xs text-slate-500">
              Every request receives an automatic tracking ID and saves to your browser.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="ticket-subject"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Request Subject
              </label>
              <input
                id="ticket-subject"
                type="text"
                value={formState.subject}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, subject: e.target.value }))
                }
                placeholder="e.g., Lab workstation monitor flickering in Lab 3"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              {formErrors.subject && (
                <p className="mt-1 text-xs text-rose-700">{formErrors.subject}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ticket-category"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Category
                </label>
                <select
                  id="ticket-category"
                  value={formState.category}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      category: e.target.value as TicketCategory,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ticket-priority"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Priority
                </label>
                <select
                  id="ticket-priority"
                  value={formState.priority}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      priority: e.target.value as TicketPriority,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ticket-location"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Building / Room / Service Area
              </label>
              <input
                id="ticket-location"
                type="text"
                value={formState.location}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="e.g., Hostel Block B, Room 214"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              {formErrors.location && (
                <p className="mt-1 text-xs text-rose-700">{formErrors.location}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="ticket-description"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Issue Details
              </label>
              <textarea
                id="ticket-description"
                rows={4}
                value={formState.description}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Describe when the issue started and any steps you already tried..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              {formErrors.description && (
                <p className="mt-1 text-xs text-rose-700">{formErrors.description}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
            >
              Submit Support Ticket
            </button>
          </form>
        </section>

        {/* Submitted Tickets Tracker */}
        <section
          aria-label="Submitted support tickets"
          className="xl:col-span-7 rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden"
        >
          <div className="border-b border-slate-100 p-4 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Track Submitted Requests
              </h2>
              <div className="relative flex-1 sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <label htmlFor="search-tickets" className="sr-only">
                  Search tickets by ID or subject
                </label>
                <input
                  id="search-tickets"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search ticket ID or keyword..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div
              role="group"
              aria-label="Filter tickets by status"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {STATUS_FILTERS.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st} ({counts[st]})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-900">No support tickets found</p>
              <p className="mt-1 text-xs text-slate-500">
                Adjust the status filter or submit a new support request on the left.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredTickets.map((ticket) => {
                const isExpanded = expandedId === ticket.id;
                const statusColor =
                  ticket.status === 'Pending'
                    ? 'text-amber-700'
                    : ticket.status === 'In Progress'
                      ? 'text-blue-700'
                      : 'text-emerald-700';

                return (
                  <article key={ticket.id} className="p-4 sm:p-5 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-slate-800 tabular-nums">
                            {ticket.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold ${statusColor}`}>
                            Status: {ticket.status}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-500">{ticket.category}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              ticket.priority === 'High'
                                ? 'font-medium text-rose-700'
                                : 'text-slate-500'
                            }
                          >
                            Priority: {ticket.priority}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-sm font-semibold text-slate-900">
                          {ticket.subject}
                        </h3>
                        <div className="mt-1 text-xs text-slate-500">
                          Location: {ticket.location} · Submitted{' '}
                          <span className="font-mono tabular-nums">{ticket.submittedAt}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : ticket.id)}
                        aria-expanded={isExpanded}
                        aria-label={
                          isExpanded
                            ? `Hide details for ${ticket.id}`
                            : `Inspect details for ${ticket.id}`
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700 whitespace-nowrap shrink-0"
                      >
                        Details
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-3 text-sm">
                        <p className="text-slate-700 leading-relaxed">{ticket.description}</p>

                        <div className="text-xs text-slate-500">
                          Submitted by <span className="font-medium text-slate-700">{ticket.submittedBy}</span> · Last updated{' '}
                          <span className="font-mono tabular-nums">{ticket.updatedAt}</span>
                        </div>

                        {ticket.resolutionNote && (
                          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">Latest Staff Update: </span>
                            {ticket.resolutionNote}
                          </div>
                        )}

                        {ticket.status !== 'Resolved' && (
                          <div className="pt-2 space-y-2">
                            <div className="text-xs font-medium text-slate-600">
                              {activeRole === 'student'
                                ? 'Demo Workflow Controls (simulate staff status update)'
                                : 'Staff Status Update'}
                            </div>
                            <div className="flex flex-col gap-2 sm:flex-row">
                              <label htmlFor={`note-${ticket.id}`} className="sr-only">
                                Optional update note for {ticket.id}
                              </label>
                              <input
                                id={`note-${ticket.id}`}
                                type="text"
                                value={staffNotes[ticket.id] ?? ''}
                                onChange={(e) =>
                                  setStaffNotes((prev) => ({
                                    ...prev,
                                    [ticket.id]: e.target.value,
                                  }))
                                }
                                placeholder="Add optional staff resolution note..."
                                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleAdvanceStatus(ticket)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                              >
                                Move to {getNextTicketStatus(ticket.status)}
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
