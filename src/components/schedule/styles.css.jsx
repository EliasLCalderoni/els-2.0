/* Minimal "Notion-like" FullCalendar tweaks */
.fc {
  font-family: inherit;
}

.fc .fc-toolbar-title {
  font-size: 14px;
  font-weight: 600;
}

.fc .fc-button {
  border-radius: 9999px;
  padding: 6px 10px;
  font-size: 12px;
}

.fc .fc-scrollgrid,
.fc .fc-scrollgrid-section > * {
  border-color: rgba(0,0,0,0.08);
}

.fc .fc-timegrid-slot,
.fc .fc-timegrid-axis,
.fc .fc-col-header-cell {
  border-color: rgba(0,0,0,0.06);
}

.fc .fc-event {
  border: none;
  border-radius: 10px;
  padding: 2px 6px;
}

.fc .fc-event-title,
.fc .fc-event-time {
  font-size: 11px;
  line-height: 1.1;
}

.fc .fc-daygrid-event {
  padding: 2px 6px;
}

@media (max-width: 768px) {
  .fc .fc-toolbar {
    flex-direction: column;
    gap: 8px;
  }
  .fc .fc-toolbar-chunk {
    display: flex;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
  }
}