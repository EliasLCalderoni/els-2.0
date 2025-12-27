/**
 * Google Calendar import requires OAuth + calling Google Calendar API.
 * 
 * TODO: Implement backend endpoints:
 * - GET  /api/google/oauth/start
 * - GET  /api/google/oauth/callback
 * - POST /api/google/import
 * 
 * For now, these are stubs that will fail gracefully.
 */

export async function startGoogleOAuth() {
  // TODO: Backend should redirect to Google
  window.location.href = "/api/google/oauth/start";
}

export async function importGoogleEvents({ rangeStartISO, rangeEndISO }) {
  const res = await fetch("/api/google/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rangeStartISO, rangeEndISO }),
  });
  if (!res.ok) throw new Error("Google import failed");
  return res.json();
}