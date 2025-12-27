import React from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

export default function ScheduleCalendar({
  events,
  initialView,
  onRangeChange,
  onSelectCreate,
  onEventClick,
}) {
  return (
    <div className="rounded-2xl border bg-background p-2 md:p-3">
      <FullCalendar
        plugins={[timeGridPlugin, dayGridPlugin, interactionPlugin]}
        initialView={initialView || "timeGridWeek"}
        firstDay={1}
        weekends={true}
        nowIndicator={true}
        height="auto"
        expandRows={true}
        stickyHeaderDates={true}
        slotMinTime="06:00:00"
        slotMaxTime="22:00:00"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "timeGridDay,timeGridWeek,dayGridMonth",
        }}
        selectable={true}
        selectMirror={true}
        select={(arg) => {
          onSelectCreate?.(arg.startStr, arg.endStr, arg.allDay);
        }}
        eventClick={(info) => {
          onEventClick?.(info.event);
        }}
        datesSet={(arg) => {
          onRangeChange?.(arg.startStr, arg.endStr);
        }}
        eventContent={(arg) => {
          const p = arg.event.extendedProps || {};
          if (p.kind === "lesson") {
            return (
              <div className="text-[11px] leading-tight">
                <div className="truncate font-medium">{p.lessonName || arg.event.title}</div>
                <div className="truncate opacity-80">{p.teacherName || ""}</div>
              </div>
            );
          }
          return (
            <div className="text-[11px] leading-tight">
              <div className="truncate font-medium">{arg.event.title}</div>
            </div>
          );
        }}
        events={events}
      />
    </div>
  );
}