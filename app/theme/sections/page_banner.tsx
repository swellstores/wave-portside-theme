import type { ImageData, PageData, SiteInfo } from 'ui-kit';
import { Container, Image, RichText, sectionColours } from 'ui-kit';

// A content page's opening: its own title and text from Swell (Content › Pages), on a color band. On the page's own
// address the title is the page's h1. Two layouts:
//   label: centered in a framed label (a club or events page, a short text);
//   split: the words on one side and a photo in an arched frame on the other (a story page, a longer text), the theme's
//          art in the arch without a photo.
// The eyebrow and the photo are the merchant's; nothing else is typed here. Nothing without a page.
export const schema = {
  label: 'Page banner',
  fields: [
    { id: 'page', type: 'content_page', label: 'Page', default: 'current' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['label', 'split'], default: 'label' },
    { id: 'eyebrow', type: 'text', label: 'Small line above the title' },
    { id: 'image', type: 'image', label: 'Photo', help: 'For the split layout.' },
    { id: 'text', type: 'select', label: 'The page\'s text', options: ['show', 'hide'], default: 'show' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// A list in the centered label keeps its marks beside its words (theme section styles).
export const styles = `
& .pb-centred ul, & .pb-centred ol { width: fit-content; max-width: 100%; margin-inline: auto; text-align: start; }
`;

type Props = {
  site?: SiteInfo; page?: PageData | null; layout?: string; eyebrow?: string; image?: ImageData | null; text?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// Nested cellar arches with a bottle and a glass, in the text color: drawn over the theme's art where a photo goes.
function VaultArt() {
  return (
    <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'end center', opacity: 0.55 }}>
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

function Rule() {
  return <span aria-hidden="true" style={{ flex: '0 0 32px', height: 1, background: 'currentColor', opacity: 0.6 }} />;
}

// The page's h1 on its own address, else an h2.
function Title({ main, children }: { main: boolean; children?: string }) {
  return main
    ? <h1 className="uk-heading uk-heading--xl" style={{ margin: 0, overflowWrap: 'anywhere', color: 'inherit' }}>{children}</h1>
    : <h2 className="uk-heading uk-heading--xl" style={{ margin: 0, overflowWrap: 'anywhere', color: 'inherit' }}>{children}</h2>;
}

export default function PageBanner(p: Props) {
  const page = p.page && typeof p.page === 'object' ? p.page : null;
  if (!page || (!page.title && !page.content?.length)) return null;
  const own = p.site?.page.kind === 'page' && page.url === p.site.page.path;
  const split = p.layout === 'split';
  const body = p.text !== 'hide' && Array.isArray(page.content) && page.content.length ? page.content : null;
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  const words = (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-5)', justifyItems: split ? 'start' : 'center', textAlign: split ? 'start' : 'center', maxWidth: split ? 600 : 760 }}>
      {p.eyebrow ? (
        <p className="uk-eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 14, margin: 0, color: 'inherit', opacity: 0.92 }}>
          <Rule />{p.eyebrow}{split ? null : <Rule />}
        </p>
      ) : null}
      {page.title ? <Title main={own}>{page.title}</Title> : null}
      {body ? <div className={split ? undefined : 'pb-centred'} style={{ fontSize: 'var(--uk-text-lg)', lineHeight: 1.65, opacity: 0.94 }}><RichText value={body} /></div> : null}
    </div>
  );
  if (split) {
    return (
      <section style={{ padding: 0, overflowWrap: 'anywhere', background: 'var(--uk-color-muted-bg)', color: 'var(--uk-color-heading)', overflow: 'hidden', ...sectionColours(p) }}>
        <Container>
          <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 0.85fr)', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'center', padding: 'var(--uk-space-8) 0' }}>
            {words}
            <div className="uk-media" style={{ position: 'relative', aspectRatio: '4 / 5', width: '100%', maxWidth: 480, justifySelf: 'center', borderRadius: '999px 999px 0 0' }}>
              {image ? <Image image={image} sizes="(max-width: 900px) 100vw, 40vw" priority /> : (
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
  return (
    <section style={{ padding: 'var(--uk-section-sm) 0', overflowWrap: 'anywhere', background: 'var(--uk-color-muted-bg)', color: 'var(--uk-color-heading)', ...sectionColours(p) }}>
      <Container>
        <div style={{
          display: 'grid', justifyItems: 'center', padding: 'clamp(40px, 7vw, 88px) clamp(20px, 5vw, 64px)', border: '1px solid currentColor', outline: '1px solid currentColor', outlineOffset: -9,
          borderColor: 'color-mix(in srgb, currentColor 45%, transparent)', outlineColor: 'color-mix(in srgb, currentColor 30%, transparent)',
        }}>
          {words}
        </div>
      </Container>
    </section>
  );
}
