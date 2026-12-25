import type { ImageData, SiteInfo } from 'ui-kit';
import { Button, Container, Image, sectionColours } from 'ui-kit';

// The first screen: the merchant's photo and words, three ways.
//   split: words on a color band beside the photo in an arched frame (the default: a new store without photos still looks
//          finished, with the theme's art in the arch).
//   full:  the photo across the page, the words over a scrim.
//   label: the words centered in a framed label on the band, no photo needed (a club or events page).
// The heading falls back to the store's name. It is the page's h1 on the home page, else an h2. (A content page's own
// title and text lead its page through the page banner section instead.)
export const schema = {
  label: 'Cellar hero',
  fields: [
    { id: 'layout', type: 'select', label: 'Layout', options: ['split', 'full', 'label'], default: 'split' },
    { id: 'image', type: 'image', label: 'Photo' },
    { id: 'eyebrow', type: 'text', label: 'Small line above the heading' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the store\'s name.' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'button_label', type: 'text', label: 'Button label', default: 'Shop the wines' },
    { id: 'button_href', type: 'url', label: 'Button link', default: '/products' },
    { id: 'second_label', type: 'text', label: 'Second button label' },
    { id: 'second_href', type: 'url', label: 'Second button link' },
    { id: 'height', type: 'select', label: 'Height', options: ['tall', 'medium', 'short'], default: 'tall' },
    { id: 'scrim', type: 'select', label: 'Shade over the photo', help: 'For the full layout.', options: ['soft', 'strong', 'none'], default: 'soft' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  site?: SiteInfo; layout?: string; image?: ImageData | null; eyebrow?: string; heading?: string; text?: string; button_label?: string; button_href?: string;
  second_label?: string; second_href?: string; height?: string; scrim?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

// The full layout's photo fills its box; the first screen's words wrap inside their column (theme section styles).
export const styles = `
& .ch-photo .uk-image { height: 100%; }
`;

// Nested cellar arches with a bottle and a glass, in the text color: drawn over the theme's art where a photo goes.
function VaultArt() {
  return (
    <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'end center', color: 'currentColor', opacity: 0.55 }}>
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

// The page's h1 on the home page, else an h2.
function HeroTitle({ main, children }: { main: boolean; children?: string }) {
  return main
    ? <h1 className="uk-heading uk-heading--display" style={{ margin: 0, overflowWrap: 'anywhere', color: 'inherit' }}>{children}</h1>
    : <h2 className="uk-heading uk-heading--display" style={{ margin: 0, overflowWrap: 'anywhere', color: 'inherit' }}>{children}</h2>;
}

function Rule() {
  return <span aria-hidden="true" style={{ flex: '0 0 32px', height: 1, background: 'currentColor', opacity: 0.6 }} />;
}

export default function CellarHero(p: Props) {
  const kind = p.site?.page.kind;
  const title = p.heading || p.site?.store.name || '';
  const layout = p.layout === 'full' || p.layout === 'label' ? p.layout : 'split';
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  const min = p.height === 'short' ? '420px' : p.height === 'medium' ? 'min(70svh, 640px)' : 'min(86svh, 820px)';
  const centred = layout === 'label';
  const buttonLabel = p.button_label ?? 'Shop the wines';
  const words = (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-5)', justifyItems: centred ? 'center' : 'start', textAlign: centred ? 'center' : 'start', maxWidth: centred ? 720 : 560 }}>
      {p.eyebrow ? (
        <p className="uk-eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 14, margin: 0, color: 'inherit', opacity: 0.92 }}>
          <Rule />{p.eyebrow}{centred ? <Rule /> : null}
        </p>
      ) : null}
      {title ? <HeroTitle main={kind === 'home'}>{title}</HeroTitle> : null}
      {p.text ? <p style={{ margin: 0, maxWidth: '34em', fontSize: 'var(--uk-text-lg)', lineHeight: 1.55, opacity: 0.92, whiteSpace: 'pre-line' }}>{p.text}</p> : null}
      {buttonLabel || p.second_label ? (
        <div className="uk-cluster" style={{ justifyContent: centred ? 'center' : 'flex-start', marginTop: 'var(--uk-space-2)' }}>
          {buttonLabel ? <Button href={p.button_href ?? '/products'}>{buttonLabel}</Button> : null}
          {p.second_label ? <Button href={p.second_href} variant="secondary">{p.second_label}</Button> : null}
        </div>
      ) : null}
    </div>
  );

  if (layout === 'full' && image) {
    // the scrim is the section's background (the theme's dark ink when none is chosen), under the words' own color
    const veil = p.background_colour ? 'var(--uk-color-bg)' : 'var(--uk-color-heading)';
    const shade = p.scrim === 'none' ? 0 : p.scrim === 'strong' ? 72 : 48;
    return (
      <section style={{ position: 'relative', display: 'grid', alignItems: 'end', minHeight: min, padding: 0, overflow: 'hidden', overflowWrap: 'anywhere', background: 'var(--uk-color-heading)', ...sectionColours(p.background_colour ? p : {}) }}>
        <div className="ch-photo" style={{ position: 'absolute', inset: 0 }}>
          <Image image={image} sizes="100vw" priority />
        </div>
        {shade ? <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, transparent 25%, color-mix(in srgb, ${veil} ${shade}%, transparent))` }} /> : null}
        <div style={{ position: 'relative', padding: 'var(--uk-section-md) 0', color: p.text_colour || p.background_colour ? undefined : 'var(--uk-color-on-accent)', '--uk-color-accent-text': p.text_colour || p.background_colour ? undefined : 'var(--uk-color-on-accent)', ...sectionColours(p.background_colour ? {} : p) }}>
          <Container>{words}</Container>
        </div>
      </section>
    );
  }

  if (layout === 'label' || layout === 'full') {
    return (
      <section style={{ display: 'grid', alignItems: 'center', minHeight: layout === 'full' ? min : undefined, padding: 'var(--uk-section-md) 0', overflowWrap: 'anywhere', background: 'var(--uk-color-muted-bg)', color: 'var(--uk-color-heading)', ...sectionColours(p) }}>
        <Container>
          <div style={{ display: 'grid', justifyItems: 'center', padding: 'clamp(40px, 7vw, 88px) clamp(20px, 5vw, 64px)', border: '1px solid currentColor', outline: '1px solid currentColor', outlineOffset: -9, borderColor: 'color-mix(in srgb, currentColor 45%, transparent)', outlineColor: 'color-mix(in srgb, currentColor 30%, transparent)' }}>
            {words}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section style={{ padding: 0, overflowWrap: 'anywhere', background: 'var(--uk-color-muted-bg)', color: 'var(--uk-color-heading)', overflow: 'hidden', ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 0.9fr)', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'center', minHeight: min, padding: 'var(--uk-space-8) 0' }}>
          {words}
          <div className="uk-media" style={{ position: 'relative', aspectRatio: '4 / 5', width: '100%', maxWidth: 520, justifySelf: 'center', borderRadius: '999px 999px 0 0' }}>
            {image ? <Image image={image} sizes="(max-width: 900px) 100vw, 45vw" priority /> : (
              <>
                <svg width="0" height="0" aria-hidden="true" />
                <VaultArt />
              </>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
