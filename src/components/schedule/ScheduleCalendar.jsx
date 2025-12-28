import React from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

export default function ScheduleCalendar({ events, initialView, onRangeChange, onSelectCreate, onEventClick }) {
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
        select={(arg) => onSelectCreate?.(arg.startStr, arg.endStr, arg.allDay)}
        eventClick={(info) => onEventClick?.(info.event)}
        datesSet={(arg) => onRangeChange?.(arg.startStr, arg.endStr)}
        eventClassNames={(arg) => {
          const p = arg.event.extendedProps || {};
          const classes = ['els-event'];

          if (p.kind === 'school') classes.push('els-event-school');
          else if (p.kind === 'home') classes.push('els-event-home');
          else if (p.kind === 'holiday' || p.source === 'holiday') classes.push('els-event-holiday');

          return classes;
        }}
        eventContent={(arg) => {
          const p = arg.event.extendedProps || {};
          const startTime = arg.event.start ? new Date(arg.event.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }) : '';

          return (
            <div className="px-1 py-0.5 h-full flex flex-col" style={{ backgroundColor: arg.backgroundColor }}>
              <div className="text-[11px] font-semibold truncate text-white">
                {arg.event.title}
              </div>
              {startTime && (
                <div className="text-[10px] opacity-90 text-white">
                  {startTime}
                </div>
              )}
              {p.description && (
                <div className="text-[10px] opacity-80 truncate text-white mt-0.5">
                  {p.description}
                </div>
              )}
            </div>
          );
        }}
        events={events}
      />
    </div>
  );
}