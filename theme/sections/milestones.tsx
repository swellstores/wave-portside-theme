import { Container, Heading, sectionColours } from 'ui-kit';

// The producer's story as a timeline: years and what happened, in the merchant's own words (first vintage, new cellar,
// a still installed, a second generation). Nothing without milestones.
export const schema = {
  label: 'Milestones',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    {
      id: 'items', type: 'list', label: 'Milestones', max: 12,
      item: [
        { id: 'year', type: 'text', label: 'Year', help: 'You can also enter a date.' },
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'text', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  eyebrow?: string; heading?: string; intro?: string; items?: { year?: string; title?: string; text?: string }[]; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// A centered heading, then the years down a hairline: each year large in the heading face, its title and text beside it.
export default function Milestones(p: Props) {
  const items = (p.items ?? []).filter((x) => x && (x.year || x.title || x.text));
  if (!items.length) return null;
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-md) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container width="narrow">
        {p.eyebrow || p.heading || p.intro ? (
          <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--uk-space-3)', marginBottom: 'var(--uk-space-7)', textAlign: 'center' }}>
            {p.eyebrow ? <p className="uk-eyebrow" style={{ margin: 0 }}>{p.eyebrow}</p> : null}
            {p.heading ? <Heading level={2}>{p.heading}</Heading> : null}
            {p.intro ? <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{p.intro}</p> : null}
          </div>
        ) : null}
        <ol style={{ position: 'relative', display: 'grid', gap: 'var(--uk-space-7)', margin: 0, padding: 0, listStyle: 'none' }}>
          {items.map((x, i) => (
            <li key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(84px, 24%) minmax(0, 1fr)', gap: 'clamp(16px, 4vw, 48px)', alignItems: 'baseline' }}>
              <p style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(30px, 4.5vw, 52px)', lineHeight: 1, color: 'var(--uk-color-accent-text, var(--uk-color-accent))', textAlign: 'end', overflowWrap: 'anywhere' }}>{x.year}</p>
              <div style={{ paddingInlineStart: 'clamp(16px, 3vw, 32px)', borderInlineStart: '1px solid var(--uk-color-line-strong)' }}>
                {x.title ? <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.2, color: 'var(--uk-color-heading)' }}>{x.title}</h3> : null}
                {x.text ? <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', lineHeight: 1.65, color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{x.text}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
