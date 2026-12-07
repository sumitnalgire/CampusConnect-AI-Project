import { useState, FormEvent } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Pin,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { USER_PROFILES } from '../data/seedData';
import {
  Announcement,
  AnnouncementCategory,
  UserRole,
} from '../types/campus';
import {
  filterAnnouncements,
  formatReadableDate,
  NewAnnouncementInput,
  validateAnnouncementInput,
} from '../utils/campusLogic';

interface AnnouncementsViewProps {
  announcements: Announcement[];
  bookmarkedIds: string[];
  activeRole: UserRole;
  onToggleBookmark: (id: string) => void;
  onCreateAnnouncement: (input: NewAnnouncementInput) => void;
}

const CATEGORIES: (AnnouncementCategory | 'All')[] = [
  'All',
  'Examinations',
  'Academic',
  'Campus Life',
  'Administration',
  'Career & Placement',
];

export function AnnouncementsView({
  announcements,
  bookmarkedIds,
  activeRole,
  onToggleBookmark,
  onCreateAnnouncement,
}: AnnouncementsViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AnnouncementCategory | 'All'>('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(announcements[0]?.id ?? null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const profile = USER_PROFILES[activeRole];
  const [formState, setFormState] = useState<NewAnnouncementInput>({
    title: '',
    category: 'Academic',
    author: profile.name,
    department: profile.department,
    priority: 'Standard',
    summary: '',
    content: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filtered = filterAnnouncements(
    announcements,
    query,
    category,
    savedOnly,
    bookmarkedIds
  );

  const handleOpenCreate = () => {
    setFormState({
      title: '',
      category: 'Academic',
      author: profile.name,
      department: profile.department,
      priority: 'Standard',
      summary: '',
      content: '',
    });
    setFormErrors({});
    setShowCreateForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateAnnouncementInput(formState);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    onCreateAnnouncement(formState);
    setShowCreateForm(false);
    setFormErrors({});
    setCategory('All');
    setSavedOnly(false);
    setQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Campus Announcements
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Official college circulars, exam schedules, library notices, and placement updates.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Publish Notice
        </button>
      </div>

      {/* Publish Notice Form Panel */}
      {showCreateForm && (
        <section
          aria-label="Publish new campus notice"
          className="rounded-xl border border-blue-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Publish New Campus Notice
              </h2>
              <p className="text-xs text-slate-500">
                Notices appear immediately in the announcements feed and persist locally.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              aria-label="Close publish notice form"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="notice-title"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Notice Title
                </label>
                <input
                  id="notice-title"
                  type="text"
                  value={formState.title}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g., Library Extended Study Hours for Finals"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
                {formErrors.title && (
                  <p className="mt-1 text-xs text-rose-700">{formErrors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="notice-category"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="notice-category"
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        category: e.target.value as AnnouncementCategory,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="notice-priority"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Priority
                  </label>
                  <select
                    id="notice-priority"
                    value={formState.priority}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        priority: e.target.value as 'Standard' | 'Important' | 'Urgent',
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Standard">Standard</option>
                    <option value="Important">Important</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="notice-author"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Issued By
                </label>
                <input
                  id="notice-author"
                  type="text"
                  value={formState.author}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, author: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {formErrors.author && (
                  <p className="mt-1 text-xs text-rose-700">{formErrors.author}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="notice-department"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Department / Office
                </label>
                <input
                  id="notice-department"
                  type="text"
                  value={formState.department}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, department: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="notice-summary"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Short Summary
              </label>
              <input
                id="notice-summary"
                type="text"
                value={formState.summary}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, summary: e.target.value }))
                }
                placeholder="One-sentence takeaway shown in the notice list"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              {formErrors.summary && (
                <p className="mt-1 text-xs text-rose-700">{formErrors.summary}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="notice-content"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Full Notice Details
              </label>
              <textarea
                id="notice-content"
                rows={3}
                value={formState.content}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, content: e.target.value }))
                }
                placeholder="Include dates, venues, eligibility, or required actions..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              {formErrors.content && (
                <p className="mt-1 text-xs text-rose-700">{formErrors.content}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
              >
                Post Announcement
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Category Filter Toolbar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="search-announcements" className="sr-only">
              Search announcements
            </label>
            <input
              id="search-announcements"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by keyword, department, or issuer..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                savedOnly
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              Saved Only ({bookmarkedIds.length})
            </button>
            <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
              Showing {filtered.length} of {announcements.length}
            </span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter announcements by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {CATEGORIES.map((cat) => {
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

      {/* Announcements List */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">No matching notices found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search term or selecting a different category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
                setSavedOnly(false);
              }}
              className="mt-4 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => {
              const isExpanded = expandedId === item.id;
              const isSaved = bookmarkedIds.includes(item.id);

              return (
                <article key={item.id} className="p-5 transition-colors hover:bg-slate-50/50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        {item.pinned && (
                          <>
                            <span className="inline-flex items-center gap-1 font-medium text-blue-700">
                              <Pin className="h-3 w-3" aria-hidden="true" />
                              Pinned
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="font-medium text-slate-700">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatReadableDate(item.date)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-medium ${
                            item.priority === 'Urgent'
                              ? 'text-rose-700'
                              : item.priority === 'Important'
                                ? 'text-amber-700'
                                : 'text-slate-500'
                          }`}
                        >
                          Priority: {item.priority}
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">{item.summary}</p>

                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                          <p className="text-sm leading-relaxed text-slate-700">
                            {item.content}
                          </p>
                          <div className="text-xs text-slate-500">
                            Issued by <span className="font-medium text-slate-700">{item.author}</span> · {item.department}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(item.id)}
                        aria-label={
                          isSaved ? `Remove bookmark for ${item.title}` : `Bookmark ${item.title}`
                        }
                        aria-pressed={isSaved}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                          isSaved
                            ? 'border-blue-200 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        aria-expanded={isExpanded}
                        aria-label={
                          isExpanded ? `Collapse ${item.title}` : `Read full notice ${item.title}`
                        }
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors whitespace-nowrap"
                      >
                        {isExpanded ? 'Less' : 'Read'}
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
