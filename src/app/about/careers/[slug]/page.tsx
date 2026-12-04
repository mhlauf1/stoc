import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { sanityFetch } from "@/sanity/lib/client";
import {
  JOB_POSTING_BY_SLUG_QUERY,
  JOB_POSTING_SLUGS_QUERY,
} from "@/sanity/lib/queries";
import type { JobPostingDetailDoc } from "@/sanity/lib/types";
import PressReleaseBody from "@/components/insights/PressReleaseBody";
import JobApplicationForm from "@/components/about/careers/JobApplicationForm";
import CaptureUtm from "@/components/about/careers/CaptureUtm";
import {
  EMPLOYMENT_TYPE_LABELS,
  jobLocationLabel,
} from "@/components/about/careers/jobPostingLabels";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  const slugs = await sanityFetch<{ slug: string }[]>({
    query: JOB_POSTING_SLUGS_QUERY,
  });
  return slugs.map(({ slug }) => ({ slug }));
}

async function fetchJobPosting(slug: string) {
  return sanityFetch<JobPostingDetailDoc | null>({
    query: JOB_POSTING_BY_SLUG_QUERY,
    params: { slug },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const jobPosting = await fetchJobPosting(slug);
  if (!jobPosting) return {};

  const title = `${jobPosting.title}, ${jobPosting.department ?? "Transaction Advisory Services"} (${jobLocationLabel(jobPosting)}) | STOC Advisory Careers`;
  const description = `Apply for ${jobPosting.title} in Transaction Advisory Services at STOC Advisory, ${jobLocationLabel(jobPosting)}.`;
  return {
    title,
    description,
    alternates: { canonical: `/about/careers/${jobPosting.slug}` },
    openGraph: { title, description, type: "website" },
  };
}

export default async function JobPostingPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const jobPosting = await fetchJobPosting(slug);
  if (!jobPosting) notFound();

  const locationLabel = jobLocationLabel(jobPosting);
  const roleFacts = [
    { label: "Practice", value: jobPosting.department },
    { label: "Location", value: locationLabel },
    {
      label: "Type",
      value: jobPosting.employmentType
        ? EMPLOYMENT_TYPE_LABELS[jobPosting.employmentType] ??
          jobPosting.employmentType
        : undefined,
    },
  ].filter((fact): fact is { label: string; value: string } =>
    Boolean(fact.value)
  );
  const roleTitleForApplicant = jobPosting.isOpenApplication
    ? "our Transaction Advisory team"
    : `${jobPosting.title} (${locationLabel})`;

  return (
    <main className="bg-[#F7F7F7] min-h-screen">
      <CaptureUtm />
      <div className="px-4 md:px-[5%] pt-[15vh] pb-16 md:pb-24 flex flex-col gap-12 md:gap-16">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16 lg:items-start">
          <article className="flex flex-col gap-10 md:gap-12">
            <header className="flex flex-col gap-4 max-w-3xl">
              <Link
                href="/about/careers"
                className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-[#16333A] transition-colors w-fit"
              >
                <ArrowLeft size={16} />
                All openings
              </Link>
              <div className="flex items-center gap-4">
                <div className="h-[1px] bg-neutral-300 w-[30px]" />
                <span
                  style={{ letterSpacing: "2px" }}
                  className="uppercase text-neutral-600 text-xs"
                >
                  {jobPosting.department ?? "Careers"}
                </span>
              </div>
              <h1 className="text-neutral-800 text-3xl md:text-4xl lg:text-5xl font-gambetta tracking-tight leading-tight">
                {jobPosting.title}
              </h1>
              <p className="text-neutral-600 md:text-lg tracking-tight">
                {roleFacts
                  .filter((fact) => fact.label !== "Practice")
                  .map((fact) => fact.value)
                  .join(" · ")}
              </p>
              <a
                href="#apply"
                className="mt-2 inline-flex items-center justify-center gap-1.5 bg-[#18598b] hover:bg-[#59809f] text-white font-medium px-8 py-3 rounded-full transition-colors w-fit tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18598b]"
              >
                Apply
                <ArrowDown size={18} />
              </a>
            </header>

            {jobPosting.description && (
              <PressReleaseBody body={jobPosting.description} />
            )}
          </article>

          <aside className="hidden lg:block sticky top-28">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 flex flex-col gap-5">
              <dl className="flex flex-col gap-4">
                {roleFacts.map((fact) => (
                  <div key={fact.label} className="flex flex-col gap-0.5">
                    <dt
                      style={{ letterSpacing: "2px" }}
                      className="uppercase text-neutral-500 text-xs"
                    >
                      {fact.label}
                    </dt>
                    <dd className="text-neutral-800 tracking-tight">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <a
                href="#apply"
                className="inline-flex items-center justify-center gap-1.5 bg-[#18598b] hover:bg-[#59809f] text-white font-medium px-6 py-3 rounded-full transition-colors tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18598b]"
              >
                Apply for this role
              </a>
            </div>
          </aside>
        </div>

        <section
          id="apply"
          aria-labelledby="apply-heading"
          className="scroll-mt-28 flex flex-col gap-6 max-w-3xl"
        >
          <div className="flex flex-col gap-2">
            <h2
              id="apply-heading"
              className="text-2xl md:text-3xl font-gambetta tracking-tight text-neutral-800"
            >
              {jobPosting.isOpenApplication
                ? "Submit an open application"
                : `Apply for ${jobPosting.title}`}
            </h2>
            <p className="text-neutral-600 tracking-tight">
              {jobPosting.isOpenApplication
                ? "Tell us the level and office that fit you. We review applications on a rolling basis."
                : `${jobPosting.department ?? "Transaction Advisory Services"} · ${locationLabel}`}
            </p>
          </div>
          <JobApplicationForm
            jobPostingSlug={jobPosting.slug}
            roleTitle={roleTitleForApplicant}
            isOpenApplication={Boolean(jobPosting.isOpenApplication)}
          />
        </section>
      </div>
    </main>
  );
}
