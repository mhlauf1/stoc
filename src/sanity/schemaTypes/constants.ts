// Shared option lists reused by schema dropdowns AND front-end filtering.
// Keeping these in one place means Studio choices and the eventual Insights
// filter UI never drift apart.

// Industry verticals — `value` matches the industry page slug so Insights can
// be cross-linked/filtered by vertical without a lookup table.
export const INDUSTRY_OPTIONS = [
  { title: "Business Services", value: "business-services" },
  { title: "Healthcare", value: "healthcare" },
  { title: "Hospitality & Entertainment", value: "hospitality-entertainment" },
  { title: "Manufacturing & Distribution", value: "manufacturing-distribution" },
  { title: "Retail & Consumer Products", value: "retail-consumer-products" },
  {
    title: "Technology, Media & Telecommunications",
    value: "technology-media-telecommunications",
  },
  { title: "Cross-Industry", value: "cross-industry" },
] as const;

// Insight content types.
export const CONTENT_TYPE_OPTIONS = [
  { title: "Market Landscape Report", value: "market-landscape-report" },
  { title: "White Paper", value: "white-paper" },
  { title: "Video", value: "video" },
] as const;

// Icon keys available to service/industry documents. Maps to Lucide icons in
// src/utils/icons.ts (Sanity cannot store React components).
export const ICON_OPTIONS = [
  { title: "Trending Up", value: "trendingUp" },
  { title: "Handshake", value: "handshake" },
  { title: "Rocket", value: "rocket" },
  { title: "Bar Chart", value: "barChart3" },
  { title: "Briefcase", value: "briefcase" },
  { title: "Medical", value: "briefcaseMedical" },
  { title: "Music", value: "music" },
  { title: "Box / Package", value: "box" },
  { title: "Shopping Cart", value: "shoppingCart" },
  { title: "TV / Media", value: "tv2" },
] as const;

// ---------- Careers applications ----------
// Shared by the jobApplication schema, the application form and its API route.

export const APPLICATION_STATUS_OPTIONS = [
  { title: "New", value: "new" },
  { title: "Reviewing", value: "reviewing" },
  { title: "Interview", value: "interview" },
  { title: "Offer", value: "offer" },
  { title: "Future follow up", value: "future-follow-up" },
  { title: "Declined", value: "declined" },
] as const;

export const CPA_STATUS_OPTIONS = [
  { title: "Yes", value: "yes" },
  { title: "In progress", value: "in-progress" },
  { title: "No", value: "no" },
] as const;

export const YES_NO_OPTIONS = [
  { title: "Yes", value: "yes" },
  { title: "No", value: "no" },
] as const;

export const HEARD_ABOUT_US_OPTIONS = [
  { title: "LinkedIn", value: "linkedin" },
  { title: "Referral", value: "referral" },
  { title: "STOC website", value: "website" },
  { title: "Other", value: "other" },
] as const;

// Levels the Open Application covers (Senior Associate through Director).
export const OPEN_APPLICATION_LEVEL_OPTIONS = [
  { title: "Senior Associate", value: "senior-associate" },
  { title: "Manager", value: "manager" },
  { title: "Senior Manager", value: "senior-manager" },
  { title: "Director", value: "director" },
] as const;

// `value` matches the officeLocation document IDs.
export const OPEN_APPLICATION_OFFICE_OPTIONS = [
  { title: "Any office", value: "any" },
  { title: "Baltimore, MD", value: "office-baltimore-md" },
  { title: "Dallas, TX", value: "office-dallas-tx" },
  { title: "Minneapolis, MN", value: "office-minneapolis-mn" },
  { title: "Nashville, TN", value: "office-nashville-tn" },
  { title: "Ponte Vedra Beach, FL", value: "office-ponte-vedra-beach-fl" },
] as const;

export const optionTitle = (
  options: readonly { title: string; value: string }[],
  value: string | undefined
): string | undefined => options.find((option) => option.value === value)?.title;
