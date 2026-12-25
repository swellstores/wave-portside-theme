import type { ImageData } from 'ui-kit';
import { Container, Heading, Image, sectionColours } from 'ui-kit';

// The maker's story: a photo in an arched (or square, or round) frame beside the merchant's words, a signature, and a row of
// facts the merchant gives about the estate, vineyard or distillery (founded, hectares, elevation, stills…). Swell holds
// none of this, so it is all the merchant's own; nothing is shown that they haven't written. Without a photo, the theme's
// art fills the frame.
export const schema = {
  label: 'Maker\'s story',
  fields: [
    { id: 'image', type: 'image', label: 'Photo' },
    { id: 'shape', type: 'select', label: 'Frame', options: ['arch', 'square', 'circle'], default: 'arch' },
    { id: 'image_side', type: 'select', label: 'Photo side', options: ['left', 'right'], default: 'left' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'text', type: 'textarea', label: 'Text', help: 'A blank line starts a new paragraph.' },
    { id: 'quote', type: 'textarea', label: 'Pull quote' },
    { id: 'signature', type: 'text', label: 'Signed by', help: 'Enter a name.' },
    { id: 'role', type: 'text', label: 'Their role', help: 'For example, Winemaker.' },
    {
      id: 'facts', type: 'list', label: 'Facts', help: 'For example, 1987 · Founded.', max: 4,
      item: [
        { id: 'value', type: 'text', label: 'Value' },
        { id: 'label', type: 'text', label: 'Label' },
      ],
      default: [],
    },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  image?: ImageData | null; shape?: string; image_side?: string; eyebrow?: string; heading?: string; text?: string; quote?: string; signature?: string; role?: string;
  facts?: { value?: string; label?: string }[]; link_label?: string; link_href?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

// Nested cellar arches with a bottle and a glass, in the text color: drawn over the theme's art where a photo goes.
function VaultArt() {
  return (
    <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'end center', opacity: 0.5 }}>
      <svg viewBox="0 0 300 380" width="78%" style={{ maxHeight: '92%' }} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M20 380V160a130 130 0 0 1 260 0v220" />
        <path d="M44 380V164a106 106 0 0 1 212 0v216" opacity=".7" />
        <path d="M68 380V170a82 82 0 0 1 164 0v210" opacity=".45" />
        <path d="M140 210h14v40c0 9 13 15 13 36v84a6 6 0 0 1-6 6h-28a6 6 0 0 1-6-6v-84c0-21 13-27 13-36z" />
        <path d="M140 222h14" />
        <path d="M128 300h38v38h-38z" opacity=".6" />
        <path d="M186 290h34c0 22-6 34-17 36v40m-12 0h24" />
        <path d="M188 304h30" opacity=".6" />
      </svg>
    </span>
  );
}

export default function MakerStory(p: Props) {
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const facts = (p.facts ?? []).filter((f) => f && (f.value || f.label));
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  if (!p.heading && !paragraphs.length && !image && !facts.length && !p.quote) return null;
  const right = p.image_side === 'right';
  const frame = p.shape === 'circle' ? { ratio: '1 / 1', radius: '999px' } : p.shape === 'square' ? { ratio: '4 / 5', radius: '0' } : { ratio: '4 / 5', radius: '999px 999px 0 0' };
  const photo = (
    <div className="uk-media" style={{ position: 'relative', width: '100%', maxWidth: 540, justifySelf: 'center', aspectRatio: frame.ratio, borderRadius: frame.radius, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>
      {image ? <Image image={image} sizes="(max-width: 900px) 100vw, 45vw" /> : (
        <>
          <svg width="0" height="0" aria-hidden="true" />
          <VaultArt />
        </>
      )}
    </div>
  );
  const words = (
    <div style={{ display: 'grid', gap: 'var(--uk-space-5)', alignContent: 'center' }}>
      <div>
        {p.eyebrow ? <p className="uk-eyebrow">{p.eyebrow}</p> : null}
        {p.heading ? <Heading level={2}>{p.heading}</Heading> : null}
      </div>
      {paragraphs.map((x, i) => <p key={i} style={{ margin: 0, fontSize: i === 0 ? 'var(--uk-text-lg)' : 'var(--uk-text-md)', lineHeight: 1.7, color: i === 0 ? 'var(--uk-color-ink)' : 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{x}</p>)}
      {p.quote ? (
        <blockquote style={{ margin: 0, paddingBlock: 'var(--uk-space-2)', paddingInline: 'var(--uk-space-5) 0', borderInlineStart: '2px solid var(--uk-color-accent)', fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.35, color: 'var(--uk-color-heading)' }}>
          <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{p.quote}</p>
        </blockquote>
      ) : null}
      {p.signature ? (
        <p style={{ display: 'grid', gap: 2, margin: 0 }}>
          <span style={{ fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-heading-sm)', color: 'var(--uk-color-heading)' }}>{p.signature}</span>
          {p.role ? <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{p.role}</span> : null}
        </p>
      ) : null}
      {facts.length ? (
        <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 120px), 1fr))', gap: 'var(--uk-space-5)', margin: 0, paddingTop: 'var(--uk-space-5)', borderTop: '1px solid var(--uk-color-line)' }}>
          {facts.map((f, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column-reverse', gap: 4 }}>
              <dt style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{f.label}</dt>
              <dd style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(28px, 3vw, 36px)', lineHeight: 1, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {p.link_label ? <p style={{ margin: 0 }}><a className="uk-link" href={p.link_href}>{p.link_label}</a></p> : null}
    </div>
  );
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-md) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 'clamp(40px, 7vw, 112px)', alignItems: 'center', gridAutoFlow: 'dense' }}>
          <div style={{ gridColumn: right ? '-2 / -1' : undefined, display: 'grid' }}>{photo}</div>
          <div>{words}</div>
        </div>
      </Container>
    </section>
  );
}
