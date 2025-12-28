// Fetch holidays from Nager.Date API
export async function fetchHolidays({ countryCode, year }) {
  try {
    const response = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch holidays');
    }
    
    const holidays = await response.json();
    
    // Map to FullCalendar all-day event format
    return holidays.map(holiday => ({
      id: `holiday-${countryCode}-${holiday.date}-${holiday.name.replace(/\s+/g, '-')}`,
      title: holiday.name,
      start: holiday.date,
      end: holiday.date,
      allDay: true,
      extendedProps: {
        kind: 'holiday',
        source: 'holiday',
        countryCode,
        localName: holiday.localName,
        global: holiday.global
      }
    }));
  } catch (error) {
    console.error('Error fetching holidays:', error);
    return [];
  }
}