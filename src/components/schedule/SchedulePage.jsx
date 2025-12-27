import React, { useEffect, useMemo, useState } from "react";
import ScheduleCalendar from "./ScheduleCalendar";
import { listEvents, createHomeCustomEvent, deleteEvent } from "./scheduleApi";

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
  const initialView = isMobile ? "timeGridDay" : "timeGridWeek";

  const [includeSchool, setIncludeSchool] = useState(true);
  const [includeHome, setIncludeHome] = useState(true);

  const [rangeStartISO, setRangeStartISO] = useState(null);
  const [rangeEndISO, setRangeEndISO] = useState(null);

  const [eventsRaw, setEventsRaw] = useState([]);
  const [loading, setLoading] = useState(false);

  async function reload() {
    if (!rangeStartISO || !rangeEndISO) return;
    setLoading(true);
    try {
      const items = await listEvents({
        rangeStartISO,
        rangeEndISO,
        includeSchool,
        includeHome,
      });
      setEventsRaw(items);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeStartISO, rangeEndISO, includeSchool, includeHome]);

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
    if (!includeHome) return;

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
          {loading ? <span className="text-sm opacity-70">Loading…</span> : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-full border px-3 py-2 text-sm hover:bg-muted"
            onClick={() => window.alert("Google connect requires backend OAuth endpoints.")}
          >
            Connect Google
          </button>
          <button
            type="button"
            className="rounded-full border px-3 py-2 text-sm hover:bg-muted"
            onClick={() => window.alert("Google import requires backend OAuth + import endpoints.")}
          >
            Import from Google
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
    </div>
  );
}