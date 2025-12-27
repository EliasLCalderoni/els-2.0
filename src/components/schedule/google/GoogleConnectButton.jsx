import React from "react";
import { startGoogleOAuth } from "./googleClient";

export default function GoogleConnectButton() {
  return (
    <button
      className="rounded-full border px-3 py-2 text-sm hover:bg-muted"
      onClick={() => startGoogleOAuth()}
      type="button"
    >
      Connect Google Calendar
    </button>
  );
}