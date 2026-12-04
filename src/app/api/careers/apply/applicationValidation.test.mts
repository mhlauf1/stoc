import assert from "node:assert/strict";
import test from "node:test";

import {
  MAX_RESUME_BYTES,
  applicationFieldsSchema,
  checkUploadedDocument,
  resolveOpenApplicationChoices,
} from "./applicationValidation.ts";

const validFields = {
  jobPostingSlug: "transaction-advisory-director-dallas",
  fullName: "Taylor Smith",
  email: "taylor@example.com",
  phone: "(214) 555-0100",
  currentCity: "Dallas, TX",
  currentEmployer: "Example LLP",
  currentTitle: "Senior Manager",
  cpaStatus: "yes",
  yearsOfTransactionAdvisoryExperience: "9",
  authorizedToWorkInUsWithoutSponsorship: "yes",
  earliestStartDate: "2027-01-15",
  heardAboutUs: "linkedin",
};

const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);

// Guards: resumes are emailed to the STOC team, so only real PDF/Word files
// may go through, whatever the file is named.
test("rejects a file renamed to .pdf that is not a PDF", () => {
  const executableBytes = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]);
  assert.deepEqual(
    checkUploadedDocument({ fileName: "resume.pdf", bytes: executableBytes }, MAX_RESUME_BYTES),
    { status: "wrong-type" }
  );
  assert.deepEqual(
    checkUploadedDocument({ fileName: "Resume.PDF", bytes: pdfBytes }, MAX_RESUME_BYTES),
    { status: "valid" }
  );
});

// Guards: uploads must stay under Vercel's 4.5 MB request limit.
test("rejects a resume over the size limit", () => {
  const oversizedPdf = new Uint8Array(MAX_RESUME_BYTES + 1);
  oversizedPdf.set(pdfBytes);
  assert.deepEqual(
    checkUploadedDocument({ fileName: "resume.pdf", bytes: oversizedPdf }, MAX_RESUME_BYTES),
    { status: "too-large" }
  );
});

// Guards the client's rule: only the Open Application asks for level and
// office; every other listing fixes both, so stray values are dropped.
test("Open Application requires level and office; other listings drop them", () => {
  const withoutChoices = applicationFieldsSchema.parse(validFields);
  assert.deepEqual(resolveOpenApplicationChoices(withoutChoices, true), {
    status: "missing-choices",
  });

  const withChoices = applicationFieldsSchema.parse({
    ...validFields,
    desiredLevel: "manager",
    preferredOffice: "office-dallas-tx",
  });
  assert.deepEqual(resolveOpenApplicationChoices(withChoices, true), {
    status: "valid",
    desiredLevel: "manager",
    preferredOffice: "office-dallas-tx",
  });
  assert.deepEqual(resolveOpenApplicationChoices(withChoices, false), {
    status: "valid",
  });
});

// Guards the client's rule that a referral names the referrer.
test("a referral needs the referrer's name", () => {
  const referral = { ...validFields, heardAboutUs: "referral" };
  assert.equal(applicationFieldsSchema.safeParse(referral).success, false);
  assert.equal(
    applicationFieldsSchema.safeParse({ ...referral, heardAboutUsDetail: "Jordan Lee" }).success,
    true
  );
});
