import { defineType, defineField } from "sanity";
import { CaseIcon } from "@sanity/icons";

export const jobPosting = defineType({
  name: "jobPosting",
  title: "Job Posting",
  type: "document",
  icon: CaseIcon,
  fields: [
    defineField({
      name: "title",
      title: "Role Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      type: "reference",
      to: [{ type: "officeLocation" }],
      description:
        "Office this role is based in. Leave empty for the Open Application.",
    }),
    defineField({
      name: "isOpenApplication",
      title: "Open Application",
      type: "boolean",
      description:
        "Evergreen listing for all offices. Its form asks applicants to pick a level and preferred office.",
      initialValue: false,
    }),
    defineField({
      name: "displayOrder",
      title: "Display Order",
      type: "number",
      description: "Lower numbers show first on the Careers page.",
    }),
    defineField({
      name: "department",
      type: "string",
      description: "e.g. Transaction Advisory Services, Business Development.",
    }),
    defineField({
      name: "employmentType",
      title: "Employment Type",
      type: "string",
      options: {
        list: [
          { title: "Full-time", value: "full-time" },
          { title: "Part-time", value: "part-time" },
          { title: "Contract", value: "contract" },
          { title: "Internship", value: "internship" },
        ],
        layout: "radio",
      },
      initialValue: "full-time",
    }),
    defineField({
      name: "description",
      type: "array",
      of: [{ type: "block" }],
      description:
        "The full job description shown on the listing page. Use H2 for section headings.",
    }),
    defineField({
      name: "postedDate",
      title: "Posted Date",
      type: "date",
      initialValue: () => new Date().toISOString().split("T")[0],
    }),
    defineField({
      name: "active",
      title: "Active",
      type: "boolean",
      description: "Uncheck to remove the role from the Careers page.",
      initialValue: true,
    }),
  ],
  orderings: [
    {
      title: "Display Order",
      name: "displayOrderAsc",
      by: [{ field: "displayOrder", direction: "asc" }],
    },
    {
      title: "Posted Date, New → Old",
      name: "postedDateDesc",
      by: [{ field: "postedDate", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      office: "location.city",
      isOpenApplication: "isOpenApplication",
      active: "active",
    },
    prepare({ title, office, isOpenApplication, active }) {
      const where = isOpenApplication ? "All offices" : office || "No office";
      return {
        title,
        subtitle: `${where}${active ? "" : " (inactive)"}`,
      };
    },
  },
});
