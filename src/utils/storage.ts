import { createInitialCampusState } from '../data/seedData';
import { CampusState } from '../types/campus';

export const STORAGE_KEY = 'campusconnect_ai_state_v1';

export function loadCampusState(): CampusState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialCampusState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialCampusState();
    }
    const parsed = JSON.parse(raw) as Partial<CampusState>;
    const defaults = createInitialCampusState();

    return {
      activeRole: parsed.activeRole ?? defaults.activeRole,
      announcements: Array.isArray(parsed.announcements)
        ? parsed.announcements
        : defaults.announcements,
      bookmarkedAnnouncementIds: Array.isArray(parsed.bookmarkedAnnouncementIds)
        ? parsed.bookmarkedAnnouncementIds
        : defaults.bookmarkedAnnouncementIds,
      timetable: Array.isArray(parsed.timetable) ? parsed.timetable : defaults.timetable,
      resources: Array.isArray(parsed.resources) ? parsed.resources : defaults.resources,
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : defaults.reminders,
      events: Array.isArray(parsed.events) ? parsed.events : defaults.events,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : defaults.tickets,
      activities: Array.isArray(parsed.activities) ? parsed.activities : defaults.activities,
      chatMessages:
        Array.isArray(parsed.chatMessages) && parsed.chatMessages.length > 0
          ? parsed.chatMessages
          : defaults.chatMessages,
    };
  } catch {
    return createInitialCampusState();
  }
}

export function saveCampusState(state: CampusState): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully in demo mode
  }
}

export function resetCampusState(): CampusState {
  const fresh = createInitialCampusState();
  saveCampusState(fresh);
  return fresh;
}
