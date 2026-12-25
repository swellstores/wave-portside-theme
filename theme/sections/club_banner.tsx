import type { ImageData } from 'ui-kit';
import { Container, Image, sectionColours } from 'ui-kit';

// A band that points to the club from anywhere (a product page under the tasting notes, the cart, the home page): the
// merchant's words and a link, with an optional photo in an arched frame. It promises nothing by itself: what members get
// is what the merchant writes, and the club's tiers and prices live on the club page.
export const schema = {
  label: 'Club band',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'The club' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Join the club' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'button_label', type: 'text', label: 'Button label', default: 'Explore the club' },
    { id: 'button_href', type: 'url', label: 'Button link', default: '/pages/club' },
    { id: 'image', type: 'image', label: 'Photo', help: 'Optional.' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['band', 'centred'], default: 'band' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  eyebrow?: string; heading?: string; text?: string; button_label?: string; button_href?: string; image?: ImageData | null; layout?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function ClubBanner(p: Props) {
  const eyebrow = p.eyebrow ?? 'The club';
  const heading = p.heading ?? 'Join the club';
  const label = p.button_label ?? 'Explore the club';
  if (!heading && !p.text) return null;
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  const centred = p.layout === 'centred';
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', background: 'var(--uk-color-muted-bg)', ...sectionColours(p) }}>
      <Container>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: centred ? 'center' : 'space-between', gap: 'var(--uk-space-6)', textAlign: centred ? 'center' : 'start' }}>
          {image && !centred ? (
            <div className="uk-media" style={{ flex: '0 0 auto', width: 'clamp(120px, 14vw, 168px)', aspectRatio: '3 / 4', borderRadius: '999px 999px 0 0' }}>
              <Image image={image} sizes="168px" />
            </div>
          ) : null}
          <div style={{ flex: '1 1 380px', display: 'grid', gap: 'var(--uk-space-3)', justifyItems: centred ? 'center' : 'start', maxWidth: centred ? 720 : undefined }}>
            {eyebrow ? <p className="uk-eyebrow" style={{ margin: 0 }}>{eyebrow}</p> : null}
            {heading ? <h2 className="uk-heading uk-heading--lg" style={{ margin: 0 }}>{heading}</h2> : null}
            {p.text ? <p style={{ margin: 0, maxWidth: '40em', fontSize: 'var(--uk-text-lg)', lineHeight: 1.55, color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{p.text}</p> : null}
          </div>
          {label ? <div style={{ flex: centred ? '1 1 100%' : '0 0 auto' }}><a className="uk-button uk-button--primary" href={p.button_href ?? '/pages/club'}>{label}</a></div> : null}
        </div>
      </Container>
    </section>
  );
}
