import { base44 } from "@/api/base44Client";

async function getCurrentUserId() {
  if (base44?.auth?.me) {
    const me = await base44.auth.me();
    return me?.id || me?.userId || me?.uid;
  }
  const u = base44?.user || base44?.auth?.user;
  if (u?.id || u?.userId || u?.uid) return u.id || u.userId || u.uid;
  throw new Error("Wire getCurrentUserId() to your Base44 auth user.");
}

export async function listEvents({ rangeStartISO, rangeEndISO, includeSchool, includeHome }) {
  const userId = await getCurrentUserId();
  const calendars = [];
  if (includeSchool) calendars.push("school");
  if (includeHome) calendars.push("home");

  const res = await base44.entities.CalendarEvent.list({
    filter: {
      userId,
      calendar: { $in: calendars },
      start: { $lt: rangeEndISO },
      $or: [{ end: null }, { end: { $gt: rangeStartISO } }],
    },
    limit: 5000,
  });

  return res?.items ?? res ?? [];
}

export async function createHomeCustomEvent({ title, startISO, endISO }) {
  const userId = await getCurrentUserId();
  return base44.entities.CalendarEvent.create({
    userId,
    calendar: "home",
    kind: "custom",
    title,
    start: startISO,
    end: endISO,
    allDay: false,
    source: "manual",
  });
}

export async function deleteEvent(id) {
  return base44.entities.CalendarEvent.delete(id);
}