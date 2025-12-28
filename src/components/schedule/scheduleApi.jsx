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

  const allEvents = await base44.entities.CalendarEvent.filter({
    user_id: userId,
  });

  return allEvents.filter(event => {
    if (!calendars.includes(event.kind)) return false;
    return true;
  });
}

export async function createHomeCustomEvent({ title, description, kind, startISO, endISO, allDay }) {
  const userId = await getCurrentUserId();
  return base44.entities.CalendarEvent.create({
    user_id: userId,
    kind: kind || "home",
    title,
    description: description || "",
    start: startISO,
    end: endISO,
    allDay: allDay || false,
    source: "manual"
  });
}

export async function deleteEvent(id) {
  return base44.entities.CalendarEvent.delete(id);
}