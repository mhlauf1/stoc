import type { JobPostingDoc } from "@/sanity/lib/types";

export const EMPLOYMENT_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
};

export const jobLocationLabel = (
  jobPosting: Pick<JobPostingDoc, "isOpenApplication" | "location">
): string =>
  jobPosting.isOpenApplication ? "All offices" : jobPosting.location ?? "";
