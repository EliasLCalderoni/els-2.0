import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the Google Calendar access token
    const accessToken = await base44.asServiceRole.connectors.getAccessToken("googlecalendar");

    // Fetch events from Google Calendar
    const now = new Date();
    const threeMonthsAgo = new Date(now);
    threeMonthsAgo.setMonth(now.getMonth() - 3);
    const threeMonthsFromNow = new Date(now);
    threeMonthsFromNow.setMonth(now.getMonth() + 3);

    const calendarResponse = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
      `timeMin=${threeMonthsAgo.toISOString()}&` +
      `timeMax=${threeMonthsFromNow.toISOString()}&` +
      `singleEvents=true&` +
      `orderBy=startTime`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!calendarResponse.ok) {
      const error = await calendarResponse.text();
      return Response.json({ error: 'Failed to fetch Google Calendar events', details: error }, { status: 500 });
    }

    const calendarData = await calendarResponse.json();
    const googleEvents = calendarData.items || [];

    // Import events into CalendarEvent entity
    const importedCount = 0;
    const eventsToCreate = [];

    for (const event of googleEvents) {
      // Skip if no start time
      if (!event.start?.dateTime && !event.start?.date) continue;

      // All-day events only have .date, not .dateTime
      const isAllDay = !!event.start.date && !event.start.dateTime;
      const startISO = event.start.dateTime || event.start.date;
      const endISO = event.end?.dateTime || event.end?.date || startISO;

      eventsToCreate.push({
        user_id: user.id,
        title: event.summary || '(No title)',
        description: event.description || '',
        start: startISO,
        end: endISO,
        kind: 'home',
        allDay: isAllDay,
      });
    }

    // Batch create events
    if (eventsToCreate.length > 0) {
      await base44.asServiceRole.entities.CalendarEvent.bulkCreate(eventsToCreate);
    }

    return Response.json({
      success: true,
      imported: eventsToCreate.length,
      message: `Successfully imported ${eventsToCreate.length} events from Google Calendar`,
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});