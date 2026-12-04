import { defineType, defineField } from "sanity";
import { UserIcon } from "@sanity/icons";
import {
  APPLICATION_STATUS_OPTIONS,
  CPA_STATUS_OPTIONS,
  HEARD_ABOUT_US_OPTIONS,
  OPEN_APPLICATION_LEVEL_OPTIONS,
  OPEN_APPLICATION_OFFICE_OPTIONS,
  YES_NO_OPTIONS,
  optionTitle,
} from "./constants";

// Applications are created only by /api/careers/apply, with IDs under the
// `applications.` path. The dataset is public, but documents whose ID contains
// a dot are never returned to unauthenticated API requests, so applicant data
// is only visible to signed-in Studio users. Creating or duplicating these in
// Studio is disabled (sanity.config.ts) because that would give them a public ID.
//
// Everything except Status is read-only: it is what the applicant submitted.
// liveEdit saves a Status change immediately, without a Publish step.

const submitted = { readOnly: true };

export const jobApplication = defineType({
  name: "jobApplication",
  title: "Job Application",
  type: "document",
  icon: UserIcon,
  liveEdit: true,
  groups: [
    { name: "applicant", title: "Applicant", default: true },
    { name: "source", title: "Source" },
  ],
  fields: [
    defineField({
      name: "status",
      type: "string",
      options: { list: [...APPLICATION_STATUS_OPTIONS], layout: "dropdown" },
      initialValue: "new",
      validation: (rule) => rule.required(),
      group: "applicant",
    }),
    defineField({
      name: "submittedAt",
      title: "Submitted",
      type: "datetime",
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "roleTitle",
      title: "Role Applied For",
      type: "string",
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "jobPosting",
      title: "Job Posting",
      type: "reference",
      to: [{ type: "jobPosting" }],
      weak: true,
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "desiredLevel",
      title: "Level (Open Application)",
      type: "string",
      options: { list: [...OPEN_APPLICATION_LEVEL_OPTIONS] },
      hidden: ({ document }) => !document?.desiredLevel,
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "preferredOffice",
      title: "Preferred Office (Open Application)",
      type: "string",
      options: { list: [...OPEN_APPLICATION_OFFICE_OPTIONS] },
      hidden: ({ document }) => !document?.preferredOffice,
      group: "applicant",
      ...submitted,
    }),
    defineField({ name: "fullName", title: "Name", type: "string", group: "applicant", ...submitted }),
    defineField({ name: "email", type: "string", group: "applicant", ...submitted }),
    defineField({ name: "phone", type: "string", group: "applicant", ...submitted }),
    defineField({ name: "currentCity", title: "Current City", type: "string", group: "applicant", ...submitted }),
    defineField({ name: "currentEmployer", title: "Current Employer", type: "string", group: "applicant", ...submitted }),
    defineField({ name: "currentTitle", title: "Current Title", type: "string", group: "applicant", ...submitted }),
    defineField({
      name: "cpaStatus",
      title: "CPA",
      type: "string",
      options: { list: [...CPA_STATUS_OPTIONS] },
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "yearsOfTransactionAdvisoryExperience",
      title: "Years of Transaction Advisory Experience",
      type: "number",
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "authorizedToWorkInUsWithoutSponsorship",
      title: "Authorized to Work in the US Without Sponsorship",
      type: "string",
      options: { list: [...YES_NO_OPTIONS] },
      group: "applicant",
      ...submitted,
    }),
    defineField({ name: "earliestStartDate", title: "Earliest Start Date", type: "date", group: "applicant", ...submitted }),
    defineField({
      name: "resumeFileName",
      title: "Resume",
      type: "string",
      description:
        "File name only. The resume is attached to the application email sent to inquiry@stocadvisory.com.",
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "coverLetterFileName",
      title: "Cover Letter",
      type: "string",
      description: "Attached to the same email, if provided.",
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "consentToFutureOpenings",
      title: "OK to Keep Details for Future Openings",
      type: "boolean",
      group: "applicant",
      ...submitted,
    }),
    defineField({
      name: "heardAboutUs",
      title: "How They Heard About Us",
      type: "string",
      options: { list: [...HEARD_ABOUT_US_OPTIONS] },
      group: "source",
      ...submitted,
    }),
    defineField({
      name: "heardAboutUsDetail",
      title: "Referrer Name / Details",
      type: "string",
      group: "source",
      ...submitted,
    }),
    defineField({ name: "utmSource", title: "UTM Source", type: "string", group: "source", ...submitted }),
    defineField({ name: "utmMedium", title: "UTM Medium", type: "string", group: "source", ...submitted }),
    defineField({ name: "utmCampaign", title: "UTM Campaign", type: "string", group: "source", ...submitted }),
    defineField({ name: "utmTerm", title: "UTM Term", type: "string", group: "source", ...submitted }),
    defineField({ name: "utmContent", title: "UTM Content", type: "string", group: "source", ...submitted }),
  ],
  orderings: [
    {
      title: "Submitted, New → Old",
      name: "submittedAtDesc",
      by: [{ field: "submittedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      fullName: "fullName",
      roleTitle: "roleTitle",
      status: "status",
      submittedAt: "submittedAt",
    },
    prepare({ fullName, roleTitle, status, submittedAt }) {
      const submittedDate = submittedAt
        ? new Date(submittedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "";
      return {
        title: fullName,
        subtitle: [
          optionTitle(APPLICATION_STATUS_OPTIONS, status),
          roleTitle,
          submittedDate,
        ]
          .filter(Boolean)
          .join(" · "),
      };
    },
  },
});
