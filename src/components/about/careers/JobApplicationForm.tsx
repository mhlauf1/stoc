"use client";

import { useEffect, useRef, useState } from "react";
import { PrimaryButton } from "@/components/Button";
import { getRecaptchaToken, loadRecaptcha } from "@/utils/recaptcha";
import { readStoredUtm } from "@/utils/utm";
import {
  CPA_STATUS_OPTIONS,
  HEARD_ABOUT_US_OPTIONS,
  OPEN_APPLICATION_LEVEL_OPTIONS,
  OPEN_APPLICATION_OFFICE_OPTIONS,
  YES_NO_OPTIONS,
} from "@/sanity/schemaTypes/constants";

// Mirrors the server limits in api/careers/apply/applicationValidation.ts so
// applicants hear about an oversized file before uploading it.
const MAX_RESUME_BYTES = 3 * 1024 * 1024;
const MAX_COVER_LETTER_BYTES = 1 * 1024 * 1024;
const ACCEPTED_DOCUMENT_TYPES = ".pdf,.doc,.docx";

const inputClassName =
  "w-full border border-neutral-300 rounded-lg px-4 py-3 bg-white text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#18598b] focus:border-[#18598b]";
const labelClassName = "block text-sm font-medium text-neutral-800 mb-1";
const optionalHint = (
  <span className="text-neutral-500 font-normal">(optional)</span>
);

function FormSectionHeading({
  children,
  showDividerAbove = true,
}: {
  children: React.ReactNode;
  showDividerAbove?: boolean;
}) {
  return (
    <h3
      style={{ letterSpacing: "2px" }}
      className={`uppercase text-neutral-500 text-xs ${
        showDividerAbove ? "border-t border-neutral-200 pt-6" : ""
      }`}
    >
      {children}
    </h3>
  );
}

function TextField({
  name,
  label,
  type = "text",
  autoComplete,
  required = true,
  inputMode,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <div className="flex flex-col">
      <label htmlFor={name} className={labelClassName}>
        {label} {!required && optionalHint}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className={inputClassName}
      />
    </div>
  );
}

function RadioGroup({
  name,
  legend,
  options,
}: {
  name: string;
  legend: string;
  options: readonly { title: string; value: string }[];
}) {
  return (
    <fieldset className="flex flex-col">
      <legend className={labelClassName}>{legend}</legend>
      <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="inline-flex items-center gap-2 text-neutral-700 cursor-pointer"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              required
              className="size-4 accent-[#18598b]"
            />
            {option.title}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SelectField({
  name,
  label,
  options,
  onChange,
}: {
  name: string;
  label: string;
  options: readonly { title: string; value: string }[];
  onChange?: (value: string) => void;
}) {
  return (
    <div className="flex flex-col">
      <label htmlFor={name} className={labelClassName}>
        {label}
      </label>
      <select
        id={name}
        name={name}
        required
        defaultValue=""
        onChange={(event) => onChange?.(event.target.value)}
        className={inputClassName}
      >
        <option value="" disabled>
          Select…
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.title}
          </option>
        ))}
      </select>
    </div>
  );
}

function fileSizeError(
  file: FormDataEntryValue | null,
  maxBytes: number,
  documentName: string
): string | null {
  if (file instanceof File && file.size > maxBytes) {
    return `Your ${documentName} is over ${maxBytes / (1024 * 1024)} MB. Please upload a smaller file.`;
  }
  return null;
}

export default function JobApplicationForm({
  jobPostingSlug,
  roleTitle,
  isOpenApplication,
}: {
  jobPostingSlug: string;
  roleTitle: string;
  isOpenApplication: boolean;
}) {
  const [heardAboutUs, setHeardAboutUs] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadRecaptcha();
  }, []);

  useEffect(() => {
    if (submitted) successHeadingRef.current?.focus();
  }, [submitted]);

  useEffect(() => {
    if (errorMessage) errorRef.current?.focus();
  }, [errorMessage]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const tooLargeMessage =
      fileSizeError(formData.get("resume"), MAX_RESUME_BYTES, "resume") ??
      fileSizeError(
        formData.get("coverLetter"),
        MAX_COVER_LETTER_BYTES,
        "cover letter"
      );
    if (tooLargeMessage) {
      setErrorMessage(tooLargeMessage);
      return;
    }

    setSubmitting(true);
    formData.set("jobPostingSlug", jobPostingSlug);
    for (const [field, value] of Object.entries(readStoredUtm())) {
      if (value) formData.set(field, value);
    }
    const recaptchaToken = await getRecaptchaToken("job_application");
    if (recaptchaToken) formData.set("recaptchaToken", recaptchaToken);

    try {
      const response = await fetch("/api/careers/apply", {
        method: "POST",
        body: formData,
      });
      if (response.ok) {
        setSubmitted(true);
        return;
      }
      const data = await response.json().catch(() => ({}));
      setErrorMessage(
        data.error ||
          "Something went wrong. Please try again, or email your resume to inquiry@stocadvisory.com."
      );
    } catch {
      setErrorMessage(
        "Network error. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 md:p-10 flex flex-col gap-3">
        <h3
          ref={successHeadingRef}
          tabIndex={-1}
          className="text-2xl md:text-3xl font-gambetta tracking-tight text-neutral-800 focus:outline-none"
        >
          Thank you for applying.
        </h3>
        <p className="text-neutral-600 md:text-lg tracking-tight leading-relaxed">
          We&apos;ve received your application for {roleTitle}. Our team
          reviews every application and will be in touch if there&apos;s a
          fit.
        </p>
      </div>
    );
  }

  const referralSelected = heardAboutUs === "referral";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-neutral-200 bg-white p-6 md:p-10 flex flex-col gap-6"
      encType="multipart/form-data"
    >
      {errorMessage && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="bg-red-100 text-red-800 p-4 rounded-lg focus:outline-none"
        >
          {errorMessage}
        </div>
      )}

      {/* Honeypot: hidden from real users, bots tend to fill it */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="company-website">Company website</label>
        <input
          id="company-website"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {isOpenApplication && (
        <FormSectionHeading showDividerAbove={false}>
          Role preferences
        </FormSectionHeading>
      )}
      {isOpenApplication && (
        <div className="grid gap-6 md:grid-cols-2">
          <SelectField
            name="desiredLevel"
            label="Level"
            options={OPEN_APPLICATION_LEVEL_OPTIONS}
          />
          <SelectField
            name="preferredOffice"
            label="Preferred office"
            options={OPEN_APPLICATION_OFFICE_OPTIONS}
          />
        </div>
      )}

      <FormSectionHeading showDividerAbove={isOpenApplication}>
        Your details
      </FormSectionHeading>
      <div className="grid gap-6 md:grid-cols-2">
        <TextField name="fullName" label="Full name" autoComplete="name" />
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
        />
        <TextField
          name="phone"
          label="Phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
        />
        <TextField
          name="currentCity"
          label="Current city"
          autoComplete="address-level2"
        />
        <TextField
          name="currentEmployer"
          label="Current employer"
          autoComplete="organization"
        />
        <TextField
          name="currentTitle"
          label="Current title"
          autoComplete="organization-title"
        />
      </div>

      <FormSectionHeading>Experience</FormSectionHeading>
      <RadioGroup name="cpaStatus" legend="CPA" options={CPA_STATUS_OPTIONS} />

      <RadioGroup
        name="authorizedToWorkInUsWithoutSponsorship"
        legend="Are you authorized to work in the US without visa sponsorship?"
        options={YES_NO_OPTIONS}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col">
          <label
            htmlFor="yearsOfTransactionAdvisoryExperience"
            className={labelClassName}
          >
            Years of transaction advisory experience
          </label>
          <input
            id="yearsOfTransactionAdvisoryExperience"
            name="yearsOfTransactionAdvisoryExperience"
            type="number"
            min={0}
            max={50}
            step={1}
            required
            inputMode="numeric"
            className={inputClassName}
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="earliestStartDate" className={labelClassName}>
            Earliest start date
          </label>
          <input
            id="earliestStartDate"
            name="earliestStartDate"
            type="date"
            required
            className={inputClassName}
          />
        </div>
      </div>

      <FormSectionHeading>Documents</FormSectionHeading>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col">
          <label htmlFor="resume" className={labelClassName}>
            Resume
          </label>
          <input
            id="resume"
            name="resume"
            type="file"
            accept={ACCEPTED_DOCUMENT_TYPES}
            required
            aria-describedby="resume-hint"
            className={`${inputClassName} file:mr-4 file:rounded-full file:border-0 file:bg-neutral-100 file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-neutral-700`}
          />
          <p id="resume-hint" className="mt-1.5 text-xs text-neutral-500">
            PDF or Word, up to 3 MB.
          </p>
        </div>
        <div className="flex flex-col">
          <label htmlFor="coverLetter" className={labelClassName}>
            Cover letter {optionalHint}
          </label>
          <input
            id="coverLetter"
            name="coverLetter"
            type="file"
            accept={ACCEPTED_DOCUMENT_TYPES}
            aria-describedby="cover-letter-hint"
            className={`${inputClassName} file:mr-4 file:rounded-full file:border-0 file:bg-neutral-100 file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-neutral-700`}
          />
          <p id="cover-letter-hint" className="mt-1.5 text-xs text-neutral-500">
            PDF or Word, up to 1 MB.
          </p>
        </div>
      </div>

      <FormSectionHeading>Anything else</FormSectionHeading>
      <div className="grid gap-6 md:grid-cols-2">
        <SelectField
          name="heardAboutUs"
          label="How did you hear about us?"
          options={HEARD_ABOUT_US_OPTIONS}
          onChange={setHeardAboutUs}
        />
        {(referralSelected || heardAboutUs === "other") && (
          <TextField
            key={heardAboutUs}
            name="heardAboutUsDetail"
            label={referralSelected ? "Who referred you?" : "Please tell us where"}
            required={referralSelected}
          />
        )}
      </div>

      <label className="flex items-start gap-3 text-neutral-700 cursor-pointer">
        <input
          type="checkbox"
          name="consentToFutureOpenings"
          value="true"
          className="mt-1 size-4 shrink-0 accent-[#18598b]"
        />
        <span className="text-sm leading-6">
          STOC Advisory may keep my details on file and contact me about future
          openings. {optionalHint}
        </span>
      </label>

      <div className="flex flex-col items-start gap-4 border-t border-neutral-200 pt-6">
        <div className="w-full md:w-auto">
          <PrimaryButton type="submit" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit application"}
          </PrimaryButton>
        </div>
        <p className="text-xs text-neutral-500 max-w-xl leading-5">
          We use the information you provide to consider you for this role.
          See our{" "}
          <a href="/privacy-policy" className="underline">
            Privacy Policy
          </a>
          . This site is protected by reCAPTCHA and the Google{" "}
          <a
            href="https://policies.google.com/privacy"
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Policy
          </a>{" "}
          and{" "}
          <a
            href="https://policies.google.com/terms"
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms of Service
          </a>{" "}
          apply.
        </p>
      </div>
    </form>
  );
}
