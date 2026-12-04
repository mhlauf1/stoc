import { z } from "zod";
import { containsControlCharacters } from "../../contact/formValidation.ts";
import {
  CPA_STATUS_OPTIONS,
  HEARD_ABOUT_US_OPTIONS,
  OPEN_APPLICATION_LEVEL_OPTIONS,
  OPEN_APPLICATION_OFFICE_OPTIONS,
  YES_NO_OPTIONS,
} from "../../../../sanity/schemaTypes/constants.ts";

export const JOB_APPLICATION_RECAPTCHA_ACTION = "job_application";

// Vercel rejects function request bodies over 4.5 MB, so the two uploads plus
// the text fields have to fit under that.
export const MAX_RESUME_BYTES = 3 * 1024 * 1024;
export const MAX_COVER_LETTER_BYTES = 1 * 1024 * 1024;
export const MAX_APPLICATION_REQUEST_BYTES = Math.floor(4.4 * 1024 * 1024);

const optionValues = (options: readonly { value: string }[]) =>
  options.map((option) => option.value) as [string, ...string[]];

const singleLineText = (maxLength: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(maxLength)
    .refine((value) => !containsControlCharacters(value), "Invalid characters");

const optionalSingleLineText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .refine((value) => !containsControlCharacters(value), "Invalid characters")
    .optional()
    .default("");

export const applicationFieldsSchema = z
  .object({
    jobPostingSlug: singleLineText(120),
    fullName: singleLineText(100),
    email: z.string().trim().max(254).pipe(z.email()),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+().\-\s]{7,50}$/, "Enter a valid phone number"),
    currentCity: singleLineText(100),
    currentEmployer: singleLineText(150),
    currentTitle: singleLineText(150),
    cpaStatus: z.enum(optionValues(CPA_STATUS_OPTIONS)),
    yearsOfTransactionAdvisoryExperience: z.coerce
      .number()
      .int()
      .min(0)
      .max(50),
    authorizedToWorkInUsWithoutSponsorship: z.enum(
      optionValues(YES_NO_OPTIONS)
    ),
    earliestStartDate: z.iso.date(),
    heardAboutUs: z.enum(optionValues(HEARD_ABOUT_US_OPTIONS)),
    heardAboutUsDetail: optionalSingleLineText(150),
    consentToFutureOpenings: z
      .enum(["true", "false"])
      .optional()
      .transform((value) => value === "true"),
    desiredLevel: z
      .enum(optionValues(OPEN_APPLICATION_LEVEL_OPTIONS))
      .optional(),
    preferredOffice: z
      .enum(optionValues(OPEN_APPLICATION_OFFICE_OPTIONS))
      .optional(),
    utmSource: optionalSingleLineText(200),
    utmMedium: optionalSingleLineText(200),
    utmCampaign: optionalSingleLineText(200),
    utmTerm: optionalSingleLineText(200),
    utmContent: optionalSingleLineText(200),
    recaptchaToken: z.string().max(4096).optional(),
  })
  .refine(
    (fields) =>
      fields.heardAboutUs !== "referral" || fields.heardAboutUsDetail !== "",
    { message: "Enter the name of the person who referred you", path: ["heardAboutUsDetail"] }
  );

export type ApplicationFields = z.infer<typeof applicationFieldsSchema>;

// The level and office pickers only exist on the Open Application. Every other
// listing already fixes both, so anything sent for them is dropped.
export function resolveOpenApplicationChoices(
  fields: ApplicationFields,
  isOpenApplication: boolean
):
  | { status: "valid"; desiredLevel?: string; preferredOffice?: string }
  | { status: "missing-choices" } {
  if (!isOpenApplication) return { status: "valid" };
  if (!fields.desiredLevel || !fields.preferredOffice) {
    return { status: "missing-choices" };
  }
  return {
    status: "valid",
    desiredLevel: fields.desiredLevel,
    preferredOffice: fields.preferredOffice,
  };
}

// ---------------------------------------------------------------------------
// Uploaded documents (resume, cover letter)
// ---------------------------------------------------------------------------

export const ACCEPTED_DOCUMENT_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;

// The first bytes each accepted format must start with, so a renamed file of
// another type is rejected before it is emailed to the team.
const DOCUMENT_SIGNATURES: Record<(typeof ACCEPTED_DOCUMENT_EXTENSIONS)[number], number[]> = {
  ".pdf": [0x25, 0x50, 0x44, 0x46], // %PDF
  ".docx": [0x50, 0x4b, 0x03, 0x04], // ZIP container
  ".doc": [0xd0, 0xcf, 0x11, 0xe0], // OLE compound file
};

export type UploadedDocumentCheck =
  | { status: "valid" }
  | { status: "missing" }
  | { status: "too-large" }
  | { status: "wrong-type" };

export function checkUploadedDocument(
  document: { fileName: string; bytes: Uint8Array } | null,
  maxBytes: number
): UploadedDocumentCheck {
  if (!document || document.bytes.byteLength === 0) return { status: "missing" };
  if (document.bytes.byteLength > maxBytes) return { status: "too-large" };

  const lowerCaseFileName = document.fileName.toLowerCase();
  const extension = ACCEPTED_DOCUMENT_EXTENSIONS.find((acceptedExtension) =>
    lowerCaseFileName.endsWith(acceptedExtension)
  );
  if (!extension) return { status: "wrong-type" };

  const signature = DOCUMENT_SIGNATURES[extension];
  const startsWithSignature = signature.every(
    (byte, index) => document.bytes[index] === byte
  );
  return startsWithSignature ? { status: "valid" } : { status: "wrong-type" };
}

// Keeps attachment names safe for email headers and Studio display.
export function cleanAttachmentFileName(fileName: string): string {
  const cleaned = fileName
    .replace(/[^\w.\- ()]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(-120);
  return cleaned || "document";
}
