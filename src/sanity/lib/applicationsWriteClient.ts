import { createClient } from "next-sanity";

import { apiVersion, dataset, projectId } from "../env";

// Server-only: used by /api/careers/apply to save applicants. Returns null when
// the token is missing so the route can fail with a clear 503.
export function createApplicationsWriteClient() {
  const token = process.env.SANITY_APPLICATIONS_WRITE_TOKEN;
  if (!token) return null;
  return createClient({ projectId, dataset, apiVersion, token, useCdn: false });
}
