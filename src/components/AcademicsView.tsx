import { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Circle,
  FileText,
  Search,
  X,
} from 'lucide-react';
import {
  AcademicReminder,
  AcademicResource,
  TimetableSlot,
  Weekday,
} from '../types/campus';
import {
  filterResources,
  filterTimetableByDay,
  formatReadableDate,
} from '../utils/campusLogic';

interface AcademicsViewProps {
  timetable: TimetableSlot[];
  resources: AcademicResource[];
  reminders: AcademicReminder[];
  todayWeekday: Weekday;
  onToggleResourceBookmark: (resourceId: string) => void;
  onToggleReminderComplete: (reminderId: string) => void;
}

type AcademicsTab = 'timetable' | 'resources' | 'deadlines';

const WEEKDAYS: { id: Weekday; label: string }[] = [
  { id: 'Mon', label: 'Monday' },
  { id: 'Tue', label: 'Tuesday' },
  { id: 'Wed', label: 'Wednesday' },
  { id: 'Thu', label: 'Thursday' },
  { id: 'Fri', label: 'Friday' },
];

export function AcademicsView({
  timetable,
  resources,
  reminders,
  todayWeekday,
  onToggleResourceBookmark,
  onToggleReminderComplete,
}: AcademicsViewProps) {
  const [activeTab, setActiveTab] = useState<AcademicsTab>('timetable');
  const [selectedDay, setSelectedDay] = useState<Weekday>(todayWeekday);
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [resourceQuery, setResourceQuery] = useState('');
  const [savedResourcesOnly, setSavedResourcesOnly] = useState(false);
  const [previewResource, setPreviewResource] = useState<AcademicResource | null>(null);

  const daySlots = filterTimetableByDay(timetable, selectedDay);
  const subjects = ['All', ...Array.from(new Set(resources.map((r) => r.subjectCode)))];
  const visibleResources = filterResources(
    resources,
    selectedSubject,
    resourceQuery,
    savedResourcesOnly
  );

  const openDeadlinesCount = reminders.filter((r) => !r.completed).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Academic Assistance
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Daily class timetable, subject-wise study materials, and upcoming exam &amp; assignment tracker.
          </p>
        </div>

        {/* Sub-view Switcher */}
        <div
          role="tablist"
          aria-label="Academic workspace tabs"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'timetable'}
            onClick={() => setActiveTab('timetable')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'timetable'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Class Timetable
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'resources'}
            onClick={() => setActiveTab('resources')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'resources'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Subject Resources ({resources.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'deadlines'}
            onClick={() => setActiveTab('deadlines')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'deadlines'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Assignments &amp; Exams ({openDeadlinesCount})
          </button>
        </div>
      </div>

      {/* Tab 1: Class Timetable */}
      {activeTab === 'timetable' && (
        <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Weekly Class Schedule
              </h2>
              <p className="text-xs text-slate-500">
                Select a weekday to view lecture halls, lab rooms, and faculty.
              </p>
            </div>
            <div
              role="group"
              aria-label="Select weekday"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {WEEKDAYS.map((d) => {
                const active = selectedDay === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedDay(d.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {d.id}
                    {d.id === todayWeekday ? ' · Today' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-4 whitespace-nowrap">Time</th>
                  <th className="py-3 px-4 whitespace-nowrap">Course</th>
                  <th className="py-3 px-4 whitespace-nowrap">Instructor</th>
                  <th className="py-3 px-4 whitespace-nowrap">Location</th>
                  <th className="py-3 pl-4 pr-5 text-right whitespace-nowrap">Session Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {daySlots.map((slot) => (
                  <tr key={slot.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-medium text-blue-700 tabular-nums whitespace-nowrap">
                      {slot.startTime} – {slot.endTime}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{slot.courseName}</div>
                      <div className="font-mono text-xs text-slate-500">{slot.courseCode}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      {slot.instructor}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {slot.room}
                    </td>
                    <td className="py-3.5 pl-4 pr-5 text-right text-xs font-medium text-slate-600 whitespace-nowrap">
                      {slot.type}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 2: Subject Resources */}
      {activeTab === 'resources' && (
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <label htmlFor="search-resources" className="sr-only">
                  Search academic resources
                </label>
                <input
                  id="search-resources"
                  type="search"
                  value={resourceQuery}
                  onChange={(e) => setResourceQuery(e.target.value)}
                  placeholder="Search notes, topics, or faculty..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                aria-pressed={savedResourcesOnly}
                onClick={() => setSavedResourcesOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap self-start md:self-auto ${
                  savedResourcesOnly
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                Reading List ({resources.filter((r) => r.bookmarked).length})
              </button>
            </div>

            <div
              role="group"
              aria-label="Filter resources by subject"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {subjects.map((subj) => {
                const active = selectedSubject === subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSubject(subj)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            {visibleResources.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-semibold text-slate-900">
                  No study materials match your filter
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('All');
                    setResourceQuery('');
                    setSavedResourcesOnly(false);
                  }}
                  className="mt-3 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50"
                >
                  Reset Resource Filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {visibleResources.map((res) => (
                  <div
                    key={res.id}
                    className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-blue-700">
                          {res.subjectCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{res.subjectName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{res.resourceType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{res.sizeLabel}</span>
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-slate-900">
                        {res.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">
                        Curated by {res.faculty} · Updated {formatReadableDate(res.updatedAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleResourceBookmark(res.id)}
                        aria-pressed={res.bookmarked}
                        aria-label={
                          res.bookmarked
                            ? `Remove ${res.title} from reading list`
                            : `Save ${res.title} to reading list`
                        }
                        className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                          res.bookmarked
                            ? 'border-blue-200 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${res.bookmarked ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                        {res.bookmarked ? 'Saved' : 'Save'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreviewResource(res)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Preview Notes
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Tab 3: Assignments & Examinations */}
      {activeTab === 'deadlines' && (
        <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Assignments &amp; Examinations
              </h2>
              <p className="text-xs text-slate-500">
                Mark assignments or preparation milestones completed to track your semester progress.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {reminders.filter((r) => r.completed).length}/{reminders.length} Completed
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleReminderComplete(rem.id)}
                    aria-pressed={rem.completed}
                    aria-label={
                      rem.completed
                        ? `Mark ${rem.title} incomplete`
                        : `Mark ${rem.title} complete`
                    }
                    className={`mt-0.5 shrink-0 transition-colors ${
                      rem.completed ? 'text-emerald-600' : 'text-slate-400 hover:text-blue-700'
                    }`}
                  >
                    {rem.completed ? (
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Circle className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-blue-700">
                        {rem.courseCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          rem.kind === 'Examination'
                            ? 'font-medium text-rose-700'
                            : 'font-medium text-slate-700'
                        }
                      >
                        {rem.kind}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{rem.weightage}</span>
                    </div>
                    <div
                      className={`mt-1 text-sm font-semibold ${
                        rem.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {rem.title}
                    </div>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0 pl-8 sm:pl-0">
                  <div className="font-mono text-xs font-medium text-slate-800 tabular-nums">
                    {formatReadableDate(rem.dueDate)}
                  </div>
                  <div className="font-mono text-xs text-slate-500 tabular-nums">
                    Due {rem.dueTime} · {rem.completed ? 'Done' : 'Upcoming'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Resource Preview Modal */}
      {previewResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-preview-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-medium text-blue-700">
                    {previewResource.subjectCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{previewResource.resourceType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{previewResource.sizeLabel}</span>
                </div>
                <h2
                  id="resource-preview-title"
                  className="mt-1 text-lg font-bold text-slate-900"
                >
                  {previewResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                aria-label="Close resource preview"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              {previewResource.previewSummary}
            </p>

            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-2">
                Key Topics Covered
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                {previewResource.keyTopics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span>Prepared by {previewResource.faculty}</span>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
