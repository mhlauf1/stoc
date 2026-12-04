import {
  PortableText,
  type PortableTextBlock,
  type PortableTextComponents,
} from "@portabletext/react";

// Job descriptions are long and list-heavy, so they read at a smaller size than
// press releases, and each section gets a rule above it so the page scans as
// clear blocks.
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="text-neutral-700 md:text-[17px] tracking-tight leading-relaxed">
        {children}
      </p>
    ),
    h2: ({ children }) => (
      <h2 className="text-xl md:text-2xl font-gambetta tracking-tight text-neutral-800 border-t border-neutral-200 pt-8 mt-6 first:border-t-0 first:pt-0 first:mt-0">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-lg font-gambetta tracking-tight text-neutral-800 pt-2">
        {children}
      </h3>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc marker:text-[#18598b] pl-5 flex flex-col gap-2 text-neutral-700 md:text-[17px] tracking-tight leading-relaxed">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal marker:text-[#18598b] pl-5 flex flex-col gap-2 text-neutral-700 md:text-[17px] tracking-tight leading-relaxed">
        {children}
      </ol>
    ),
  },
  marks: {
    link: ({ children, value }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#18598b] underline underline-offset-2 hover:text-[#16333A] transition-colors"
      >
        {children}
      </a>
    ),
  },
};

export default function JobDescriptionBody({ body }: { body: unknown[] }) {
  return (
    <div className="flex flex-col gap-4">
      <PortableText
        value={body as PortableTextBlock[]}
        components={components}
      />
    </div>
  );
}
