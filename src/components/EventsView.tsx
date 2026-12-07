import { useState, FormEvent } from 'react';
import {
  Calendar,
  Check,
  MapPin,
  Search,
  Users,
  X,
} from 'lucide-react';
import { USER_PROFILES } from '../data/seedData';
import {
  CampusEvent,
  EventCategory,
  UserRole,
} from '../types/campus';
import {
  EventRegistrationInput,
  filterEvents,
  formatReadableDate,
  validateEventRegistration,
} from '../utils/campusLogic';

interface EventsViewProps {
  events: CampusEvent[];
  activeRole: UserRole;
  onRegisterEvent: (eventId: string, info: EventRegistrationInput) => void;
  onCancelRegistration: (eventId: string) => void;
}

const EVENT_CATEGORIES: (EventCategory | 'All')[] = [
  'All',
  'Tech & Hackathon',
  'Workshop',
  'Career',
  'Cultural',
  'Sports',
];

export function EventsView({
  events,
  activeRole,
  onRegisterEvent,
  onCancelRegistration,
}: EventsViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<EventCategory | 'All'>('All');
  const [registeredOnly, setRegisteredOnly] = useState(false);

  const [registeringEvent, setRegisteringEvent] = useState<CampusEvent | null>(null);
  const [passEvent, setPassEvent] = useState<CampusEvent | null>(null);

  const profile = USER_PROFILES[activeRole];
  const [formState, setFormState] = useState<EventRegistrationInput>({
    studentName: profile.name,
    email: profile.email,
    studentId: profile.idNumber,
    department: profile.department,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const visibleEvents = filterEvents(events, category, query, registeredOnly);
  const totalRegistered = events.filter((e) => e.isRegistered).length;

  const openRegistrationModal = (evt: CampusEvent) => {
    setFormState({
      studentName: profile.name,
      email: profile.email,
      studentId: profile.idNumber,
      department: profile.department,
    });
    setFormErrors({});
    setRegisteringEvent(evt);
  };

  const handleRegistrationSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!registeringEvent) return;
    const validation = validateEventRegistration(formState);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    onRegisterEvent(registeringEvent.id, formState);
    setRegisteringEvent(null);
    setFormErrors({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Campus Event Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore upcoming hackathons, workshops, career fairs, and student activities with instant seat registration.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
          Registered for <span className="font-mono font-semibold text-blue-700">{totalRegistered}</span> of {events.length} events
        </div>
      </div>

      {/* Filter Toolbar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="search-events" className="sr-only">
              Search campus events
            </label>
            <input
              id="search-events"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by event name, venue, or organizer..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            aria-pressed={registeredOnly}
            onClick={() => setRegisteredOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap self-start md:self-auto ${
              registeredOnly
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
            }`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            My Registrations ({totalRegistered})
          </button>
        </div>

        <div
          role="group"
          aria-label="Filter events by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {EVENT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Events Grid */}
      {visibleEvents.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <p className="text-sm font-semibold text-slate-900">No campus events match your filter</p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust the category or search keywords to browse all scheduled events.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setRegisteredOnly(false);
            }}
            className="mt-4 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50"
          >
            Show All Events
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visibleEvents.map((evt) => {
            const seatsLeft = Math.max(0, evt.capacity - evt.registeredCount);
            const fillPct = Math.min(100, Math.round((evt.registeredCount / evt.capacity) * 100));

            return (
              <article
                key={evt.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-500">
                      <span className="font-medium text-blue-700">{evt.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.organizer}</span>
                    </div>
                    {evt.isRegistered ? (
                      <span className="font-medium text-emerald-700">Status: Registered</span>
                    ) : seatsLeft === 0 ? (
                      <span className="font-medium text-rose-700">Status: Full</span>
                    ) : (
                      <span className="font-mono text-slate-500 tabular-nums">
                        {seatsLeft} seats open
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-lg font-semibold text-slate-900">{evt.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {evt.description}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="font-mono tabular-nums">
                        {formatReadableDate(evt.date)} · {evt.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{evt.location}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        Attendance Capacity
                      </span>
                      <span className="font-mono font-medium text-slate-700 tabular-nums">
                        {evt.registeredCount} / {evt.capacity} ({fillPct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          evt.isRegistered ? 'bg-emerald-600' : 'bg-blue-700'
                        }`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {evt.isRegistered ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setPassEvent(evt)}
                          className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors whitespace-nowrap"
                        >
                          View Registration Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => onCancelRegistration(evt.id)}
                          aria-label={`Cancel registration for ${evt.title}`}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors whitespace-nowrap"
                        >
                          Cancel Seat
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={seatsLeft === 0}
                        onClick={() => openRegistrationModal(evt)}
                        aria-label={`Register for ${evt.title}`}
                        className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-medium text-white hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-500 transition-colors whitespace-nowrap"
                      >
                        {seatsLeft === 0 ? 'Event Full' : 'Register for Event'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Event Registration Modal */}
      {registeringEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-reg-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-medium text-blue-700">Event Registration</div>
                <h2 id="event-reg-title" className="mt-0.5 text-lg font-bold text-slate-900">
                  {registeringEvent.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                  {formatReadableDate(registeringEvent.date)} · {registeringEvent.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRegisteringEvent(null)}
                aria-label="Close registration modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleRegistrationSubmit} noValidate className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={formState.studentName}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, studentName: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {formErrors.studentName && (
                  <p className="mt-1 text-xs text-rose-700">{formErrors.studentName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Campus Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {formErrors.email && (
                  <p className="mt-1 text-xs text-rose-700">{formErrors.email}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="reg-id"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Student / Faculty ID
                  </label>
                  <input
                    id="reg-id"
                    type="text"
                    value={formState.studentId}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, studentId: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  {formErrors.studentId && (
                    <p className="mt-1 text-xs text-rose-700">{formErrors.studentId}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-dept"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Department
                  </label>
                  <input
                    id="reg-dept"
                    type="text"
                    value={formState.department}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, department: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  {formErrors.department && (
                    <p className="mt-1 text-xs text-rose-700">{formErrors.department}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRegisteringEvent(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Registration Pass Modal */}
      {passEvent && passEvent.registrationDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-pass-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-medium text-emerald-700">
                  Confirmed Campus Event Pass
                </div>
                <h2 id="event-pass-title" className="mt-1 text-lg font-bold text-slate-900">
                  {passEvent.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPassEvent(null)}
                aria-label="Close registration pass"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
              <div>
                <dt className="text-slate-500">Attendee</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {passEvent.registrationDetails.studentName}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Campus ID</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                  {passEvent.registrationDetails.studentId}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Date &amp; Time</dt>
                <dd className="mt-0.5 font-mono text-slate-900 tabular-nums">
                  {formatReadableDate(passEvent.date)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Venue</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{passEvent.location}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Pass Reference</dt>
                <dd className="mt-0.5 font-mono font-medium text-blue-700 tabular-nums">
                  PASS-{passEvent.id.toUpperCase()}-{passEvent.registrationDetails.studentId}
                </dd>
              </div>
            </dl>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setPassEvent(null)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
