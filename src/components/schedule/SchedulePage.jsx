import React, { useEffect, useMemo, useState } from "react";
import ScheduleCalendar from "./ScheduleCalendar";
import { listEvents, createHomeCustomEvent, deleteEvent } from "./scheduleApi";
import { fetchHolidays } from "./holidaysApi";
import EventModal from "./EventModal";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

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
  const [includeHolidays, setIncludeHolidays] = useState(true);

  const [rangeStartISO, setRangeStartISO] = useState(null);
  const [rangeEndISO, setRangeEndISO] = useState(null);

  const [eventsRaw, setEventsRaw] = useState([]);
  const [holidayEvents, setHolidayEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingEvent, setPendingEvent] = useState(null);
  const [uploadingSchedule, setUploadingSchedule] = useState(false);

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
    loadHolidays();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeStartISO, rangeEndISO, includeSchool, includeHome]);

  async function loadHolidays() {
    if (!rangeStartISO || !includeHolidays) return;
    
    try {
      const startYear = new Date(rangeStartISO).getFullYear();
      const endYear = new Date(rangeEndISO).getFullYear();
      
      const years = [...new Set([startYear, endYear])];
      const allHolidays = [];
      
      for (const year of years) {
        const holidays = await fetchHolidays({ countryCode: 'US', year });
        allHolidays.push(...holidays);
      }
      
      setHolidayEvents(allHolidays);
    } catch (error) {
      console.error('Failed to load holidays:', error);
    }
  }

  const fcEvents = useMemo(() => {
    const userEvents = (eventsRaw || []).map((e) => {
      // Color coding: school = blue, home = red
      const bg = e.kind === "school" ? "#3b82f6" : "#ef4444";

      return {
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.end || undefined,
        allDay: !!e.allDay,
        backgroundColor: bg,
        borderColor: bg,
        textColor: "#ffffff",
        extendedProps: e,
      };
    });

    // Add holiday events if enabled
    const holidays = includeHolidays ? holidayEvents.map((h) => ({
      ...h,
      backgroundColor: "#10b981",
      borderColor: "#10b981",
      textColor: "#ffffff",
    })) : [];

    return [...userEvents, ...holidays];
  }, [eventsRaw, holidayEvents, includeHolidays]);

  async function handleSelectCreate(startStr, endStr, allDay) {
    if (allDay) return;
    setPendingEvent({ startStr, endStr });
    setModalOpen(true);
  }

  async function handleModalSubmit({ title, description, kind, startStr, endStr }) {
    try {
      await createHomeCustomEvent({ title, description, kind, startISO: startStr, endISO: endStr });
      await reload();
      toast.success("Event created successfully!");
    } catch (error) {
      toast.error("Failed to create event");
    }
  }

  async function handleEventClick(event) {
    const p = event.extendedProps || {};
    
    // Holidays are read-only
    if (p.kind === 'holiday' || p.source === 'holiday') {
      return;
    }
    
    const ok = window.confirm(`Delete "${event.title}"?`);
    if (!ok) return;

    try {
      await deleteEvent(event.id);
      await reload();
      toast.success("Event deleted");
    } catch (error) {
      toast.error("Failed to delete event");
    }
  }

  async function handleGoogleImport() {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('importGoogleCalendar', {});
      if (response.data.success) {
        toast.success(response.data.message);
        await reload();
      } else {
        toast.error(response.data.error || 'Failed to import');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to import from Google Calendar');
    } finally {
      setLoading(false);
    }
  }

  async function handleScheduleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingSchedule(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            events: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  start: { type: "string" },
                  end: { type: "string" },
                  day: { type: "string" }
                }
              }
            }
          }
        }
      });

      if (result.status === "error") {
        toast.error(result.details || "Failed to extract schedule data from file");
        return;
      }

      const events = result.output?.events || [];
      if (events.length === 0) {
        toast.error("No events found in the uploaded file");
        return;
      }

      // Get existing events to check for duplicates
      const existingEvents = await listEvents({
        rangeStartISO: rangeStartISO || new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
        rangeEndISO: rangeEndISO || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        includeSchool: true,
        includeHome: true
      });

      let imported = 0;
      let skipped = 0;

      for (const evt of events) {
        const isDuplicate = existingEvents.some(existing =>
          existing.title === (evt.title || "Class") &&
          existing.start === evt.start &&
          existing.end === evt.end
        );

        if (!isDuplicate) {
          await createHomeCustomEvent({
            title: evt.title || "Class",
            description: evt.description || "",
            kind: "school",
            startISO: evt.start,
            endISO: evt.end
          });
          imported++;
        } else {
          skipped++;
        }
      }

      await reload();
      toast.success(`Successfully imported ${imported} events${skipped > 0 ? `, skipped ${skipped} duplicates` : ''}!`);
    } catch (error) {
      toast.error(error.message || "Failed to upload and process schedule file");
    } finally {
      setUploadingSchedule(false);
      event.target.value = "";
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl p-3 md:p-6">
      <div className="mb-3 flex flex-col gap-2 md:mb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={`rounded-full border px-3 py-2 text-sm flex items-center gap-2 ${includeSchool ? "bg-blue-500 text-white" : ""}`}
            onClick={() => setIncludeSchool((v) => !v)}
          >
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            School
          </button>
          <button
            type="button"
            className={`rounded-full border px-3 py-2 text-sm flex items-center gap-2 ${includeHome ? "bg-red-500 text-white" : ""}`}
            onClick={() => setIncludeHome((v) => !v)}
          >
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            Home
          </button>
          <button
            type="button"
            className={`rounded-full border px-3 py-2 text-sm flex items-center gap-2 ${includeHolidays ? "bg-green-500 text-white" : ""}`}
            onClick={() => setIncludeHolidays((v) => !v)}
          >
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            Holidays
          </button>
          {loading ? <span className="text-sm opacity-70">Loading…</span> : null}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="rounded-full border px-3 py-2 text-sm hover:bg-muted"
            onClick={handleGoogleImport}
            disabled={loading}
          >
            Import from Google Calendar
          </button>
          <label className="rounded-full border px-3 py-2 text-sm hover:bg-muted cursor-pointer">
            {uploadingSchedule ? "Uploading..." : "Upload School Schedule"}
            <input
              type="file"
              className="hidden"
              accept="image/*,.pdf"
              onChange={handleScheduleUpload}
              disabled={uploadingSchedule}
            />
          </label>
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

      <EventModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setPendingEvent(null);
        }}
        onSubmit={handleModalSubmit}
        startStr={pendingEvent?.startStr}
        endStr={pendingEvent?.endStr}
      />
    </div>
  );
}