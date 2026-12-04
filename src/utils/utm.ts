"use client";

// Captures UTM values from tagged links (e.g. ?utm_source=linkedin) so a
// candidate who lands on /about/careers and clicks into a role still carries
// the source onto the application. Kept for the browser session only.

const STORAGE_KEY = "stoc-utm";

export const UTM_PARAMETER_TO_FIELD = {
  utm_source: "utmSource",
  utm_medium: "utmMedium",
  utm_campaign: "utmCampaign",
  utm_term: "utmTerm",
  utm_content: "utmContent",
} as const;

export type UtmFields = Partial<
  Record<(typeof UTM_PARAMETER_TO_FIELD)[keyof typeof UTM_PARAMETER_TO_FIELD], string>
>;

// Call on page load. A visit with new UTM values replaces the stored ones.
export function captureUtmFromUrl(): void {
  const searchParams = new URLSearchParams(window.location.search);
  const capturedUtmFields: UtmFields = {};
  for (const [parameter, field] of Object.entries(UTM_PARAMETER_TO_FIELD)) {
    const value = searchParams.get(parameter)?.trim();
    if (value) capturedUtmFields[field] = value.slice(0, 200);
  }
  if (Object.keys(capturedUtmFields).length === 0) return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(capturedUtmFields));
  } catch {
    // Storage can be blocked (private mode); UTMs are best-effort.
  }
}

export function readStoredUtm(): UtmFields {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}") as UtmFields;
  } catch {
    return {};
  }
}
