import { base44 } from "@/api/base44Client";

async function getCurrentUserId() {
  const me = await base44.auth.me();
  return me?.id || me?.email;
}

export async function listEvents({ rangeStartISO, rangeEndISO, includeSchool, includeHome }) {
  const userId = await getCurrentUserId();
  const calendars = [];
  if (includeSchool) calendars.push("school");
  if (includeHome) calendars.push("home");

  if (calendars.length === 0) return [];

  const allEvents = await base44.entities.CalendarEvent.list();
  
  // Filter client-side for now (can optimize with backend filters later)
  const filtered = allEvents.filter(e => {
    if (e.userId !== userId) return false;
    if (!calendars.includes(e.calendar)) return false;
    
    const eventStart = new Date(e.start);
    const eventEnd = e.end ? new Date(e.end) : eventStart;
    const rangeStart = new Date(rangeStartISO);
    const rangeEnd = new Date(rangeEndISO);
    
    // Check if event overlaps with range
    return eventStart < rangeEnd && eventEnd > rangeStart;
  });

  return filtered;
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

export async function updateEvent(id, patch) {
  return base44.entities.CalendarEvent.update(id, patch);
}

export async function deleteEvent(id) {
  return base44.entities.CalendarEvent.delete(id);
}

export async function upsertGoogleImportedEvents(googleEvents) {
  const userId = await getCurrentUserId();
  const allEvents = await base44.entities.CalendarEvent.list();
  
  const results = [];
  for (const ge of googleEvents) {
    const existing = allEvents.find(e => 
      e.userId === userId &&
      e.source === "google" &&
      e.externalProvider === "google" &&
      e.externalId === ge.externalId
    );

    if (!existing) {
      results.push(
        await base44.entities.CalendarEvent.create({
          userId,
          calendar: "home",
          kind: "custom",
          title: ge.title,
          start: ge.start,
          end: ge.end || null,
          allDay: !!ge.allDay,
          source: "google",
          externalProvider: "google",
          externalId: ge.externalId,
          externalUpdated: ge.externalUpdated || null,
        })
      );
    } else {
      if (ge.externalUpdated && existing.externalUpdated !== ge.externalUpdated) {
        results.push(
          await base44.entities.CalendarEvent.update(existing.id, {
            title: ge.title,
            start: ge.start,
            end: ge.end || null,
            allDay: !!ge.allDay,
            externalUpdated: ge.externalUpdated,
          })
        );
      }
    }
  }
  return results;
}