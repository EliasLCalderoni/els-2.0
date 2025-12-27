import { importGoogleEvents } from "./googleClient";
import { upsertGoogleImportedEvents } from "../scheduleApi";

export async function runGoogleImport({ rangeStartISO, rangeEndISO }) {
  const payload = await importGoogleEvents({ rangeStartISO, rangeEndISO });

  const events = (payload?.events ?? []).map((e) => ({
    externalId: e.id,
    externalUpdated: e.updated,
    title: e.summary ?? "(no title)",
    start: e.start,
    end: e.end ?? null,
    allDay: !!e.allDay,
  }));

  await upsertGoogleImportedEvents(events);
  return { imported: events.length };
}