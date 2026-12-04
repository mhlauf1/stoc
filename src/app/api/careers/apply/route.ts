import { randomUUID } from "node:crypto";
import { Resend } from "resend";
import {
  createRateLimiter,
  getClientIp,
  isHoneypotFilled,
  verifyRecaptcha,
} from "../../formSecurity";
import { client } from "@/sanity/lib/client";
import { createApplicationsWriteClient } from "@/sanity/lib/applicationsWriteClient";
import { JOB_POSTING_BY_SLUG_QUERY } from "@/sanity/lib/queries";
import type { JobPostingDetailDoc } from "@/sanity/lib/types";
import {
  CPA_STATUS_OPTIONS,
  HEARD_ABOUT_US_OPTIONS,
  OPEN_APPLICATION_LEVEL_OPTIONS,
  OPEN_APPLICATION_OFFICE_OPTIONS,
  YES_NO_OPTIONS,
  optionTitle,
} from "@/sanity/schemaTypes/constants";
import {
  JOB_APPLICATION_RECAPTCHA_ACTION,
  MAX_APPLICATION_REQUEST_BYTES,
  MAX_COVER_LETTER_BYTES,
  MAX_RESUME_BYTES,
  applicationFieldsSchema,
  checkUploadedDocument,
  cleanAttachmentFileName,
  resolveOpenApplicationChoices,
} from "./applicationValidation";

const resend = new Resend(process.env.RESEND_API_KEY);

const isRateLimited = createRateLimiter({
  maxRequests: 5,
  windowMs: 10 * 60 * 1000,
});

const APPLICATION_EMAIL_RECIPIENTS = [
  "inquiry@stocadvisory.com",
  "aswihart@stocadvisory.com",
  "moheir@stocadvisory.com",
];

const FALLBACK_CONTACT =
  "Please try again, or email your resume to inquiry@stocadvisory.com.";

const jsonResponse = (body: object, status: number, headers?: HeadersInit) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

const failure = (error: string, status: number) =>
  jsonResponse({ success: false, error }, status);

async function readUploadedDocument(value: FormDataEntryValue | null) {
  if (!(value instanceof File) || value.size === 0) return null;
  return {
    fileName: cleanAttachmentFileName(value.name),
    bytes: new Uint8Array(await value.arrayBuffer()),
  };
}

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req) ?? "unknown";
    if (isRateLimited(clientIp)) {
      return jsonResponse(
        {
          success: false,
          error: "Too many requests. Please wait a few minutes and try again.",
        },
        429,
        { "Retry-After": "600" }
      );
    }

    const declaredLength = Number(req.headers.get("content-length"));
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > MAX_APPLICATION_REQUEST_BYTES
    ) {
      return failure(
        "Your files are too large. The resume can be up to 3 MB and the cover letter up to 1 MB.",
        413
      );
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return failure("Invalid request body", 400);
    }

    // Return the normal success response so the honeypot is not disclosed.
    if (isHoneypotFilled(formData.get("companyWebsite"))) {
      console.warn("Job application honeypot triggered; submission discarded");
      return jsonResponse({ success: true }, 200);
    }

    const textFields = Object.fromEntries(
      [...formData.entries()].filter(
        (entry): entry is [string, string] => typeof entry[1] === "string"
      )
    );
    const parsedFields = applicationFieldsSchema.safeParse(textFields);
    if (!parsedFields.success) {
      return failure("Please check the form fields and try again.", 400);
    }
    const fields = parsedFields.data;

    const jobPosting = await client.fetch<JobPostingDetailDoc | null>(
      JOB_POSTING_BY_SLUG_QUERY,
      { slug: fields.jobPostingSlug }
    );
    if (!jobPosting) {
      return failure(
        "This role is no longer open. Please see our current openings.",
        400
      );
    }

    const openApplicationChoices = resolveOpenApplicationChoices(
      fields,
      Boolean(jobPosting.isOpenApplication)
    );
    if (openApplicationChoices.status === "missing-choices") {
      return failure("Please choose a level and a preferred office.", 400);
    }

    const resume = await readUploadedDocument(formData.get("resume"));
    const resumeCheck = checkUploadedDocument(resume, MAX_RESUME_BYTES);
    if (resumeCheck.status !== "valid") {
      return failure(
        {
          missing: "Please attach your resume.",
          "too-large": "Your resume is over 3 MB. Please upload a smaller file.",
          "wrong-type": "Please upload your resume as a PDF or Word document.",
        }[resumeCheck.status],
        400
      );
    }

    const coverLetter = await readUploadedDocument(formData.get("coverLetter"));
    if (coverLetter) {
      const coverLetterCheck = checkUploadedDocument(
        coverLetter,
        MAX_COVER_LETTER_BYTES
      );
      if (coverLetterCheck.status === "too-large") {
        return failure(
          "Your cover letter is over 1 MB. Please upload a smaller file.",
          400
        );
      }
      if (coverLetterCheck.status !== "valid") {
        return failure(
          "Please upload your cover letter as a PDF or Word document.",
          400
        );
      }
    }

    const writeClient = createApplicationsWriteClient();
    if (!writeClient) {
      console.error("SANITY_APPLICATIONS_WRITE_TOKEN is not set");
      return failure(
        `Applications are temporarily unavailable. ${FALLBACK_CONTACT}`,
        503
      );
    }

    const recaptchaVerification = await verifyRecaptcha(
      fields.recaptchaToken,
      JOB_APPLICATION_RECAPTCHA_ACTION
    );
    if (recaptchaVerification.status === "misconfigured") {
      console.error("RECAPTCHA_SECRET_KEY is missing in a production environment");
      return failure(
        `Applications are temporarily unavailable. ${FALLBACK_CONTACT}`,
        503
      );
    }
    if (recaptchaVerification.status === "rejected") {
      return failure(`Verification failed. ${FALLBACK_CONTACT}`, 400);
    }
    const recaptchaUnavailable = recaptchaVerification.status === "unavailable";

    const roleTitle = `${jobPosting.title}, ${
      jobPosting.department ?? "Transaction Advisory Services"
    } (${jobPosting.isOpenApplication ? "All offices" : jobPosting.location ?? "No office"})`;
    const submittedAt = new Date().toISOString();

    // The `applications.` path keeps the record out of public API reads.
    const applicationDocumentId = `applications.${randomUUID()}`;
    await writeClient.create({
      _id: applicationDocumentId,
      _type: "jobApplication",
      status: "new",
      submittedAt,
      roleTitle,
      jobPosting: { _type: "reference", _ref: jobPosting._id, _weak: true },
      desiredLevel: openApplicationChoices.desiredLevel,
      preferredOffice: openApplicationChoices.preferredOffice,
      fullName: fields.fullName,
      email: fields.email,
      phone: fields.phone,
      currentCity: fields.currentCity,
      currentEmployer: fields.currentEmployer,
      currentTitle: fields.currentTitle,
      cpaStatus: fields.cpaStatus,
      yearsOfTransactionAdvisoryExperience:
        fields.yearsOfTransactionAdvisoryExperience,
      authorizedToWorkInUsWithoutSponsorship:
        fields.authorizedToWorkInUsWithoutSponsorship,
      earliestStartDate: fields.earliestStartDate,
      resumeFileName: resume!.fileName,
      coverLetterFileName: coverLetter?.fileName,
      consentToFutureOpenings: fields.consentToFutureOpenings,
      heardAboutUs: fields.heardAboutUs,
      heardAboutUsDetail: fields.heardAboutUsDetail || undefined,
      utmSource: fields.utmSource || undefined,
      utmMedium: fields.utmMedium || undefined,
      utmCampaign: fields.utmCampaign || undefined,
      utmTerm: fields.utmTerm || undefined,
      utmContent: fields.utmContent || undefined,
    });

    const utmSummary = [
      ["source", fields.utmSource],
      ["medium", fields.utmMedium],
      ["campaign", fields.utmCampaign],
      ["term", fields.utmTerm],
      ["content", fields.utmContent],
    ]
      .filter(([, value]) => value)
      .map(([name, value]) => `${name}=${value}`)
      .join(", ");

    const emailLines = [
      `New application: ${roleTitle}`,
      ``,
      ...(recaptchaUnavailable
        ? [
            `Security notice: Google reCAPTCHA could not be reached after two attempts. This application was delivered to avoid losing a legitimate candidate.`,
            ``,
          ]
        : []),
      ...(openApplicationChoices.desiredLevel
        ? [
            `Level: ${optionTitle(OPEN_APPLICATION_LEVEL_OPTIONS, openApplicationChoices.desiredLevel)}`,
            `Preferred office: ${optionTitle(OPEN_APPLICATION_OFFICE_OPTIONS, openApplicationChoices.preferredOffice)}`,
            ``,
          ]
        : []),
      `Name: ${fields.fullName}`,
      `Email: ${fields.email}`,
      `Phone: ${fields.phone}`,
      `Current city: ${fields.currentCity}`,
      `Current employer: ${fields.currentEmployer}`,
      `Current title: ${fields.currentTitle}`,
      `CPA: ${optionTitle(CPA_STATUS_OPTIONS, fields.cpaStatus)}`,
      `Years of transaction advisory experience: ${fields.yearsOfTransactionAdvisoryExperience}`,
      `Authorized to work in the US without sponsorship: ${optionTitle(YES_NO_OPTIONS, fields.authorizedToWorkInUsWithoutSponsorship)}`,
      `Earliest start date: ${fields.earliestStartDate}`,
      `Heard about us: ${optionTitle(HEARD_ABOUT_US_OPTIONS, fields.heardAboutUs)}${
        fields.heardAboutUsDetail ? ` (${fields.heardAboutUsDetail})` : ""
      }`,
      `OK to keep details for future openings: ${fields.consentToFutureOpenings ? "Yes" : "No"}`,
      `UTM: ${utmSummary || "(none)"}`,
      ``,
      `Attached: resume${coverLetter ? " and cover letter" : ""}.`,
      ``,
      `Track this applicant in Studio:`,
      `https://www.stocadvisory.com/studio/intent/edit/id=${applicationDocumentId};type=jobApplication`,
    ].join("\n");

    const { error: emailError } = await resend.emails.send({
      from: "STOC Advisory <inquiry@stocadvisory.com>",
      to: APPLICATION_EMAIL_RECIPIENTS,
      subject: `${recaptchaUnavailable ? "[reCAPTCHA unavailable] " : ""}New Application: ${jobPosting.title} (${
        jobPosting.isOpenApplication ? "Open Application" : jobPosting.location
      }) - ${fields.fullName}`,
      replyTo: fields.email,
      text: emailLines,
      attachments: [
        { filename: resume!.fileName, content: Buffer.from(resume!.bytes) },
        ...(coverLetter
          ? [
              {
                filename: coverLetter.fileName,
                content: Buffer.from(coverLetter.bytes),
              },
            ]
          : []),
      ],
    });

    // The resume only reaches the team through this email, so a failed send
    // removes the record and asks the applicant to retry instead of leaving
    // a tracker entry with no resume behind it.
    if (emailError) {
      console.error("Job application email failed:", emailError);
      await writeClient.delete(applicationDocumentId).catch((deleteError) =>
        console.error("Could not remove unsent application:", deleteError)
      );
      return failure(`We couldn't submit your application. ${FALLBACK_CONTACT}`, 500);
    }

    return jsonResponse({ success: true }, 200);
  } catch (error) {
    console.error("Job application error:", error);
    return failure(`We couldn't submit your application. ${FALLBACK_CONTACT}`, 500);
  }
}
