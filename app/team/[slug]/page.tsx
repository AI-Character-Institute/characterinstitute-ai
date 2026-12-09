import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LinkIcon } from "@/components/link-icon";
import { Portrait } from "@/components/portrait";
import { WorkList, workBy } from "@/components/work-list";
import { AFFILIATES, TEAM, WORK, linkLabel } from "@/lib/content";
import { COLORWAYS } from "@/lib/glyphs";
import { hasPhoto } from "@/lib/photos";
import { value } from "@/lib/values";

type Params = { params: Promise<{ slug: string }> };

/** Everyone on the team, co-founders first, each with what their page shows. */
const MEMBERS = [
  ...TEAM.map((p) => ({ slug: p.slug, name: p.name, way: p.way, value: p.value, role: p.role, line: p.affiliation, bio: p.bio, links: p.links })),
  ...[...AFFILIATES]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((a) => ({
      slug: a.slug,
      name: a.name,
      way: a.way,
      value: a.value,
      role: "Research affiliate",
      line: a.role,
      bio: a.bio,
      links: a.href ? [{ label: linkLabel(a.href), href: a.href }] : [],
    })),
];

/** A bio with its [text](url) links made into links. */
function Bio({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        return link ? (
          <a key={i} href={link[2]} rel="noopener">
            {link[1]}
          </a>
        ) : (
          part
        );
      })}
    </>
  );
}

export function generateStaticParams() {
  return MEMBERS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const m = MEMBERS.find((x) => x.slug === slug);
  return m ? { title: m.name, description: `${m.name}, ${m.role.toLowerCase()} at the AI Character Institute.` } : {};
}

export default async function Member({ params }: Params) {
  const { slug } = await params;
  const i = MEMBERS.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const m = MEMBERS[i];
  const prev = MEMBERS[(i - 1 + MEMBERS.length) % MEMBERS.length];
  const next = MEMBERS[(i + 1) % MEMBERS.length];
  const work = workBy(m.slug, WORK);

  return (
    <main className="member">
      <div className="member-banner" style={{ "--ground": COLORWAYS[m.way].ground } as CSSProperties} aria-hidden="true" />
      <div className="wrap member-showcase-wrap">
        <Link href={`/values/#${m.value}`} className="member-showcase" aria-label={value(m.value).label} title={value(m.value).label} style={{ "--ground": COLORWAYS[value(m.value).way].ground } as CSSProperties}>
          <span className="member-showcase-disc">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/art/values/${m.value}.webp`} alt="" width={512} height={512} decoding="async" />
          </span>
        </Link>
      </div>
      <div className="wrap member-grid">
        <aside className="member-side">
          <div className="member-photo">
            <Portrait person={m} photo={hasPhoto(m.slug)} />
          </div>
          <Link href="/about/#team" className="button member-back">
            Back to team
          </Link>
        </aside>
        <div className="member-text">
          <h1 className="member-name">{m.name}</h1>
          <p className="member-role">{m.role}</p>
          <p className="member-bio">{m.bio ? <Bio text={m.bio} /> : m.line}</p>
          {m.links.length > 0 && (
            <p className="member-icons">
              {m.links.map((link) => (
                <a key={link.label} href={link.href} rel="noopener" aria-label={`${m.name} on ${link.label}`} title={link.label}>
                  <LinkIcon label={link.label} />
                </a>
              ))}
            </p>
          )}
        </div>
      </div>
      {work.length > 0 && (
        <section className="wrap member-work" aria-labelledby="h-work">
          <h2 id="h-work">Prior work</h2>
          <WorkList work={work} />
        </section>
      )}
      <nav className="wrap member-nav" aria-label="More of the team">
        <Link href={`/team/${prev.slug}/`}>
          <span aria-hidden="true">&larr;</span> {prev.name}
        </Link>
        <Link href={`/team/${next.slug}/`}>
          {next.name} <span aria-hidden="true">&rarr;</span>
        </Link>
      </nav>
    </main>
  );
}
