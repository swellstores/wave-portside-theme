import { Container, Heading, safeUrl, sectionColours } from 'ui-kit';

// Awards and press, as the merchant lists them: each a seal (the award or score, "Gold", "95 pts"), what gave it (a
// competition or a publication), the year and the wine, with an optional link to the review. Nothing is shown that the
// merchant hasn't written; nothing without awards.
export const schema = {
  label: 'Awards and press',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Awards & press' },
    {
      id: 'items', type: 'list', label: 'Awards', max: 12,
      item: [
        { id: 'award', type: 'text', label: 'Award or score', help: 'For example, Gold or 95 pts.' },
        { id: 'source', type: 'text', label: 'From', help: 'Name of a competition or publication.' },
        { id: 'year', type: 'text', label: 'Year' },
        { id: 'wine', type: 'text', label: 'For', help: 'Name of a wine.' },
        { id: 'href', type: 'url', label: 'Link', help: 'Link to a review.' },
      ],
      default: [],
    },
    { id: 'style', type: 'select', label: 'Style', options: ['seals', 'list'], default: 'seals' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Award = { award?: string; source?: string; year?: string; wine?: string; href?: string };
type Props = { eyebrow?: string; heading?: string; items?: Award[]; style?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string };

export default function AwardsRow(p: Props) {
  const items = (p.items ?? []).filter((x) => x && (x.award || x.source));
  if (!items.length) return null;
  const seals = p.style !== 'list';
  const heading = p.heading ?? 'Awards & press';
  // the seals are the theme's highlight, or the merchant's text color on a background of their own
  const seal = p.background_colour ? 'var(--uk-color-heading)' : 'var(--uk-color-highlight)';
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || heading ? (
          <div style={{ display: 'grid', justifyItems: 'center', gap: 8, marginBottom: 'var(--uk-space-7)', textAlign: 'center' }}>
            {p.eyebrow ? <p className="uk-eyebrow" style={{ margin: 0 }}>{p.eyebrow}</p> : null}
            {heading ? <Heading level={2} size="md">{heading}</Heading> : null}
          </div>
        ) : null}
        <ul style={{ display: 'grid', gridTemplateColumns: seals ? 'repeat(auto-fit, minmax(min(46%, 170px), 1fr))' : 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: seals ? 'var(--uk-space-6) var(--uk-space-4)' : 0, margin: 0, padding: 0, listStyle: 'none', borderTop: seals ? undefined : '1px solid var(--uk-color-line-strong)' }}>
          {items.map((x, i) => {
            const link = { href: safeUrl(x.href) };
            const words = (
              <span style={{ display: 'grid', gap: 4, justifyItems: seals ? 'center' : 'start', textAlign: seals ? 'center' : 'start' }}>
                {x.source ? <span style={{ fontWeight: 600, color: 'var(--uk-color-heading)' }}>{x.source}</span> : null}
                {x.year || x.wine ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{[x.wine, x.year].filter(Boolean).join(' · ')}</span> : null}
              </span>
            );
            return (
              <li key={i} style={{ display: 'grid', alignContent: seals ? 'start' : undefined, gridTemplateColumns: seals ? undefined : 'auto minmax(0, 1fr)', justifyItems: seals ? 'center' : undefined, alignItems: seals ? undefined : 'center', gap: seals ? 'var(--uk-space-3)' : 16, padding: seals ? undefined : 'var(--uk-space-4) 0', borderBottom: seals ? undefined : '1px solid var(--uk-color-line)' }}>
                {x.award ? (
                  <span style={{
                    display: 'grid', placeItems: 'center', width: seals ? 104 : 64, height: seals ? 104 : 64, padding: 10, borderRadius: 999, textAlign: 'center',
                    boxShadow: `0 0 0 1px ${seal}`, outline: `1px solid ${seal}`, outlineOffset: seals ? -7 : -5,
                    fontFamily: 'var(--uk-font-heading)', fontSize: seals ? 21 : 15, lineHeight: 1.05, color: seal, overflowWrap: 'anywhere',
                  }}>
                    {x.award.slice(0, 24)}
                  </span>
                ) : null}
                {link.href ? <a href={link.href} style={{ color: 'inherit', textDecoration: 'none' }}>{words}</a> : words}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
