// =============================================================================
// Usage Counting
// =============================================================================
// Counts a few clicks in Umami, which uses no cookies. Never send a zip code
// or anything else that could point to a person. The state is enough.
// =============================================================================

type EventData = Record<string, string | number>

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void }
  }
}

export function track(event: string, data?: EventData) {
  try {
    window.umami?.track(event, data)
  } catch {
    // Counting must never break the page
  }
}
