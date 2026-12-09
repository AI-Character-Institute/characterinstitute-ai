import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ext } from "@/components/ext";
import { Portrait } from "@/components/portrait";
import { AFFILIATES, TEAM, linkLabel } from "@/lib/content";
import { hasPhoto } from "@/lib/photos";

type Params = { params: Promise<{ slug: string }> };

/** Everyone on the team, co-founders first, each with what their page shows. */
const MEMBERS = [
  ...TEAM.map((p) => ({ slug: p.slug, name: p.name, way: p.way, role: p.role, line: p.affiliation, bio: p.bio, links: p.links })),
  ...[...AFFILIATES]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((a) => ({
      slug: a.slug,
      name: a.name,
      way: a.way,
      role: "Affiliate",
      line: a.role,
      bio: undefined,
      links: a.href ? [{ label: linkLabel(a.href), href: a.href }] : [],
    })),
];

export function generateStaticParams() {
  return MEMBERS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const m = MEMBERS.find((x) => x.slug === slug);
  return m ? { title: m.name, description: `${m.name}, ${m.role.toLowerCase()} of the AI Character Institute.` } : {};
}

export default async function Member({ params }: Params) {
  const { slug } = await params;
  const i = MEMBERS.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const m = MEMBERS[i];
  const prev = MEMBERS[(i - 1 + MEMBERS.length) % MEMBERS.length];
  const next = MEMBERS[(i + 1) % MEMBERS.length];

  return (
    <main>
      <section className="wrap member">
        <p className="crumb">
          <Link href="/about/#team">Team</Link>
        </p>
        <div className="member-body">
          <Portrait person={m} photo={hasPhoto(m.slug)} />
          <div className="member-text">
            <h1 className="member-name">{m.name}</h1>
            <p className="member-role">{m.role}</p>
            {m.line && <p className="member-line">{m.line}</p>}
            {m.bio && <p className="member-bio">{m.bio}</p>}
            {m.links.length > 0 && (
              <p className="person-links">
                {m.links.map((link) => (
                  <Ext key={link.label} href={link.href}>
                    {link.label}
                  </Ext>
                ))}
              </p>
            )}
          </div>
        </div>
        <nav className="member-nav" aria-label="More of the team">
          <Link href={`/team/${prev.slug}/`}>
            <span aria-hidden="true">&larr;</span> {prev.name}
          </Link>
          <Link href={`/team/${next.slug}/`}>
            {next.name} <span aria-hidden="true">&rarr;</span>
          </Link>
        </nav>
      </section>
    </main>
  );
}
