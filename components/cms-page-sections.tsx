import { RichText } from "@payloadcms/richtext-lexical/react";

type Section = { id?: string; heading?: string; body?: unknown };

export function CMSPageSections({ sections }: { sections?: Section[] }) {
  const visible = sections?.filter((section) => section.heading && section.body);
  if (!visible?.length) return null;

  return (
    <div className="cms-page-sections container">
      {visible.map((section, index) => (
        <section key={section.id ?? `${section.heading}-${index}`}>
          <h2>{section.heading}</h2>
          <RichText data={section.body as never} />
        </section>
      ))}
    </div>
  );
}
