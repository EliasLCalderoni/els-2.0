import React, { useEffect, useMemo, useState } from "react";
import ScheduleCalendar from "./ScheduleCalendar";
import "./styles.css";
import { listEvents, createHomeCustomEvent, deleteEvent } from "./scheduleApi";
import GoogleConnectButton from "./google/GoogleConnectButton";
import { runGoogleImport } from "./google/googleImportApi";
import { Loader2 } from "lucide-react";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return isMobile;
}

export default function SchedulePage() {
  const isMobile = useIsMobile();

  const [includeSchool, setIncludeSchool] = useState(true);
  const [includeHome, setIncludeHome] = useState(true);

  const [rangeStartISO, setRangeStartISO] = useState(null);
  const [rangeEndISO, setRangeEndISO] = useState(null);

  const [eventsRaw, setEventsRaw] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [importing, setImporting] = useState(false);

  const initialView = isMobile ? "timeGridDay" : "timeGridWeek";

  async function reload() {
    if (!rangeStartISO || !rangeEndISO) return;
    setLoading(true);
    setError(null);
    try {
      const items = await listEvents({
        rangeStartISO,
        rangeEndISO,
        includeSchool,
        includeHome,
      });
      setEventsRaw(items);
    } catch (e) {
      console.error("Failed to load events:", e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeStartISO, rangeEndISO, includeSchool, includeHome]);

  // Show loading state until calendar initializes
  if (!rangeStartISO || !rangeEndISO) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const fcEvents = useMemo(() => {
    return (eventsRaw || []).map((e) => {
      const bg =
        e.calendar === "school"
          ? "rgba(0,0,0,0.06)"
          : e.source === "google"
          ? "rgba(0,0,0,0.09)"
          : "rgba(0,0,0,0.12)";

      return {
        id: e.id,
        title: e.kind === "lesson" ? (e.lessonName || e.title) : e.title,
        start: e.start,
        end: e.end || undefined,
        allDay: !!e.allDay,
        backgroundColor: bg,
        extendedProps: e,
      };
    });
  }, [eventsRaw]);

  async function handleSelectCreate(startStr, endStr, allDay) {
    if (allDay) return;
    const title = window.prompt("New event title");
    if (!title) return;
    await createHomeCustomEvent({ title, startISO: startStr, endISO: endStr });
    await reload();
  }

  async function handleEventClick(event) {
    const p = event.extendedProps || {};
    if (p.calendar === "school") return;

    const ok = window.confirm(`Delete "${event.title}"?`);
    if (!ok) return;
    await deleteEvent(event.id);
    await reload();
  }

  async function handleGoogleImport() {
    if (!rangeStartISO || !rangeEndISO) return;
    setImporting(true);
    try {
      await runGoogleImport({ rangeStartISO, rangeEndISO });
      await reload();
      window.alert("Google events imported into Home calendar.");
    } catch (e) {
      console.error(e);
      window.alert("Google import failed. Ensure backend OAuth/import endpoints exist.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl p-3 md:p-6">
      <div className="mb-3 flex flex-col gap-2 md:mb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={`rounded-full border px-3 py-2 text-sm ${includeSchool ? "bg-muted" : ""}`}
            onClick={() => setIncludeSchool((v) => !v)}
          >
            School
          </button>
          <button
            type="button"
            className={`rounded-full border px-3 py-2 text-sm ${includeHome ? "bg-muted" : ""}`}
            onClick={() => setIncludeHome((v) => !v)}
          >
            Home
          </button>

          {loading && <span className="text-sm opacity-70">Loading…</span>}
          {error && <span className="text-sm text-red-500">Error: {error}</span>}
        </div>

        <div className="flex items-center gap-2">
          <GoogleConnectButton />
          <button
            type="button"
            className="rounded-full border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50"
            onClick={handleGoogleImport}
            disabled={importing}
          >
            {importing ? "Importing…" : "Import from Google"}
          </button>
        </div>
      </div>

      <ScheduleCalendar
        events={fcEvents}
        initialView={initialView}
        onRangeChange={(startISO, endISO) => {
          setRangeStartISO(startISO);
          setRangeEndISO(endISO);
        }}
        onSelectCreate={handleSelectCreate}
        onEventClick={handleEventClick}
      />

      <div className="mt-3 text-xs opacity-70">
        Notes:
        - Tap/click a Home event to delete it (temporary simple UX).
        - School lessons are read-only.
        - Google import requires backend endpoints /api/google/oauth/start and /api/google/import.
      </div>
    </div>
  );
}