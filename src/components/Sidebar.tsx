import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  MessageSquareText,
  RotateCcw,
  X,
} from 'lucide-react';
import { USER_PROFILES } from '../data/seedData';
import { NavSection, UserRole } from '../types/campus';

interface SidebarProps {
  activeSection: NavSection;
  activeRole: UserRole;
  pendingTicketCount: number;
  mobileOpen: boolean;
  onSelectSection: (section: NavSection) => void;
  onChangeRole: (role: UserRole) => void;
  onResetDemoData: () => void;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'academics', label: 'Academics', icon: BookOpen },
  { id: 'events', label: 'Campus Events', icon: Calendar },
  { id: 'helpdesk', label: 'Student Helpdesk', icon: LifeBuoy },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquareText },
];

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'student', label: 'Student' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'admin', label: 'Admin' },
];

export function Sidebar({
  activeSection,
  activeRole,
  pendingTicketCount,
  mobileOpen,
  onSelectSection,
  onChangeRole,
  onResetDemoData,
  onCloseMobile,
}: SidebarProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const profile = USER_PROFILES[activeRole];

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white shrink-0">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            CampusConnect AI
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Role Switcher */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-100">
        <div className="text-xs font-medium text-slate-500 mb-2">Workspace View</div>
        <div
          role="group"
          aria-label="Switch campus role"
          className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
        >
          {ROLES.map((role) => {
            const isActive = activeRole === role.value;
            return (
              <button
                key={role.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChangeRole(role.value)}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {role.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Main campus navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-blue-700' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'helpdesk' && pendingTicketCount > 0 && (
                    <span className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                      {pendingTicketCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Active Profile & Demo Reset */}
      <div className="border-t border-slate-200 p-4 space-y-3 shrink-0">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900 truncate">{profile.name}</div>
          <div className="text-xs text-slate-500 truncate">{profile.title}</div>
          <div className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
            {profile.idNumber}
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Demo Data
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setConfirmReset(false);
              }}
              className="flex-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/40 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
}
