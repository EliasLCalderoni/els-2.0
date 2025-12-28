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

    // Process each Google event for upsert
    const eventsToUpsert = [];
    for (const event of googleEvents) {
      // Skip if no start time
      if (!event.start?.dateTime && !event.start?.date) continue;

      // All-day events only have .date, not .dateTime
      const isAllDay = !!event.start.date && !event.start.dateTime;
      const startISO = event.start.dateTime || event.start.date;
      const endISO = event.end?.dateTime || event.end?.date || startISO;

      eventsToUpsert.push({
        externalId: event.id,
        externalUpdated: event.updated,
        data: {
          user_id: user.id,
          title: event.summary || '(No title)',
          description: event.description || '',
          start: startISO,
          end: endISO,
          kind: 'home',
          allDay: isAllDay,
          source: 'google',
          externalProvider: 'google',
          externalId: event.id,
          externalUpdated: event.updated
        }
      });
    }

    // Fetch existing Google events for this user
    const existingGoogleEvents = await base44.asServiceRole.entities.CalendarEvent.filter({
      user_id: user.id,
      externalProvider: 'google'
    });

    // Build lookup map by externalId
    const existingMap = new Map();
    existingGoogleEvents.forEach(evt => {
      if (evt.externalId) {
        existingMap.set(evt.externalId, evt);
      }
    });

    let created = 0;
    let updated = 0;
    let skipped = 0;

    // Upsert logic
    for (const { externalId, externalUpdated, data } of eventsToUpsert) {
      const existing = existingMap.get(externalId);
      
      if (!existing) {
        // Create new event
        await base44.asServiceRole.entities.CalendarEvent.create(data);
        created++;
      } else if (existing.externalUpdated !== externalUpdated) {
        // Update if changed
        await base44.asServiceRole.entities.CalendarEvent.update(existing.id, data);
        updated++;
      } else {
        // Skip if unchanged
        skipped++;
      }
    }

    return Response.json({
      success: true,
      imported: created,
      updated,
      skipped,
      message: `Imported ${created} new, updated ${updated}, skipped ${skipped} unchanged`,
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});