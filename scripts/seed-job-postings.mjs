// Seeds the Transaction Advisory job postings (Dec 2026 careers update) from
// scripts/data/job-postings.json, which was converted from the client's JD
// Word documents.
//
// Run with:  node scripts/seed-job-postings.mjs             (writes drafts)
//            node scripts/seed-job-postings.mjs --publish   (goes live)
// Requires SANITY_API_WRITE_TOKEN in .env.local.
//
// Drafts are invisible to the public site, so the postings can be reviewed in
// /studio before the careers pages ship. Re-running replaces the same IDs.

import { createClient } from "@sanity/client";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvLocal() {
  const env = {};
  try {
    for (const line of readFileSync(join(ROOT, ".env.local"), "utf8").split("\n")) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match) env[match[1]] = match[2];
    }
  } catch {}
  return env;
}

const env = loadEnvLocal();
const token = process.env.SANITY_API_WRITE_TOKEN || env.SANITY_API_WRITE_TOKEN;
if (!token) {
  console.error("Missing SANITY_API_WRITE_TOKEN");
  process.exit(1);
}

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID || "seusdtab",
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-06-01",
  token,
  useCdn: false,
});

const shouldPublish = process.argv.includes("--publish");
const postedDate = "2026-12-04";
const postings = JSON.parse(
  readFileSync(join(ROOT, "scripts/data/job-postings.json"), "utf8")
);

const transaction = client.transaction();
for (const posting of postings) {
  const document = {
    _id: shouldPublish ? posting.id : `drafts.${posting.id}`,
    _type: "jobPosting",
    title: posting.title,
    slug: { _type: "slug", current: posting.slug },
    department: posting.department,
    employmentType: "full-time",
    isOpenApplication: posting.isOpenApplication,
    displayOrder: posting.displayOrder,
    description: posting.description,
    postedDate,
    active: true,
    ...(posting.officeId
      ? { location: { _type: "reference", _ref: posting.officeId } }
      : {}),
  };
  transaction.createOrReplace(document);
  // Publishing replaces any review draft so Studio doesn't show stale edits.
  if (shouldPublish) transaction.delete(`drafts.${posting.id}`);
}

await transaction.commit();
console.log(
  `${shouldPublish ? "Published" : "Saved as drafts"}: ${postings.map((p) => p.slug).join(", ")}`
);
