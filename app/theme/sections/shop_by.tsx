import type { CollectionData, SiteInfo } from 'ui-kit';
import { Container, Heading, Image, sectionColours } from 'ui-kit';

// The store's categories as tiles in arched (or square, or round) frames: "Shop by style", "Our regions", "Occasions".
// Each tile is the category's own photo and name from Swell, linking to it; a category without a photo gets the theme's
// art. By default the store's top categories.
export const schema = {
  label: 'Shop by category',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Shop by style' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/categories' },
    { id: 'collections', type: 'collection_list', label: 'Categories', max: 12, default: { from: 'top', limit: 4 } },
    { id: 'shape', type: 'select', label: 'Frame', options: ['arch', 'square', 'circle'], default: 'arch' },
    { id: 'columns', type: 'select', label: 'Columns', help: 'The most columns shown.', options: ['4', '3', '5', '6'], default: '4' },
    { id: 'names', type: 'select', label: 'Names', options: ['below', 'over'], default: 'below' },
    { id: 'align', type: 'select', label: 'Heading alignment', options: ['center', 'left'], default: 'center' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// Hover (theme section styles): the photo eases in a little and the name underlines; still for reduced motion. Fewer
// tiles than columns stand under a centered heading.
export const styles = `
@media (min-width:901px){& .wn-few{grid-template-columns:repeat(var(--wn-count),var(--wn-width))!important;justify-content:center}}
& .wn-tile .uk-media>img{transition:transform .8s cubic-bezier(.2,.7,.2,1)}
& .wn-tile:hover .uk-media>img,& .wn-tile:focus-visible .uk-media>img{transform:scale(1.05)}
& .wn-tile-name{text-decoration:underline;text-decoration-color:transparent;text-decoration-thickness:1px;text-underline-offset:6px;transition:text-decoration-color .2s ease}
& .wn-tile:hover .wn-tile-name,& .wn-tile:focus-visible .wn-tile-name{text-decoration-color:currentColor}
@media (prefers-reduced-motion:reduce){& .wn-tile .uk-media>img{transition:none}& .wn-tile:hover .uk-media>img,& .wn-tile:focus-visible .uk-media>img{transform:none}}
`;

type Props = {
  site?: SiteInfo; eyebrow?: string; heading?: string; link_label?: string; link_href?: string; collections?: CollectionData[] | null; shape?: string; columns?: string;
  names?: string; align?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function ShopBy(p: Props) {
  const list = Array.isArray(p.collections) ? p.collections.filter((c) => c && typeof c.url === 'string' && c.name) : [];
  if (!list.length) return null;
  const columns = Math.max(3, Math.min(6, Number(p.columns) || 4));
  const gap = 24;
  const over = p.names === 'over';
  const centred = p.align !== 'left';
  const frame = p.shape === 'circle'
    ? { aspectRatio: '1 / 1', borderRadius: '999px' }
    : p.shape === 'square' ? { aspectRatio: '4 / 5', borderRadius: '0' } : { aspectRatio: '3 / 4', borderRadius: '999px 999px 0 0' };
  const heading = p.heading ?? 'Shop by style';
  const few = centred && list.length < columns;
  const head = p.eyebrow || heading || p.link_label;
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {head ? (
          <div style={{ display: 'grid', justifyItems: centred ? 'center' : 'start', textAlign: centred ? 'center' : 'start', gap: 8, marginBottom: 'var(--uk-space-7)' }}>
            {p.eyebrow ? <p className="uk-eyebrow" style={{ margin: 0 }}>{p.eyebrow}</p> : null}
            {heading ? <Heading level={2}>{heading}</Heading> : null}
            {p.link_label ? <a className="uk-link" href={p.link_href ?? '/categories'}>{p.link_label}</a> : null}
          </div>
        ) : null}
        <ul className={few ? 'wn-few' : undefined} style={{ '--wn-count': few ? String(list.length) : undefined, '--wn-width': few ? `calc((100% - ${(columns - 1) * gap}px) / ${columns})` : undefined, display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(max(min(150px, 50% - ${gap / 2}px), (100% - ${(columns - 1) * gap}px) / ${columns}), 1fr))`, gap: `var(--uk-space-6) ${gap}px`, margin: 0, padding: 0, listStyle: 'none' }}>
          {list.map((c, i) => (
            <li key={c.slug || i}>
              <a className="wn-tile" href={c.url} style={{ display: 'grid', gap: 'var(--uk-space-4)', justifyItems: 'center', color: 'inherit', textDecoration: 'none', textAlign: 'center' }}>
                <div className="uk-media" style={{ position: 'relative', width: '100%', aspectRatio: frame.aspectRatio, borderRadius: frame.borderRadius }}>
                  {c.image ? <Image image={c.image} alt="" sizes={`(max-width: 560px) calc(50vw - 36px), ${Math.round(100 / columns)}vw`} /> : <svg width="0" height="0" aria-hidden="true" />}
                  {over ? (
                    <span style={{ position: 'absolute', inset: 'auto 0 0 0', padding: '48px 12px 18px', background: c.image ? 'linear-gradient(180deg, transparent, color-mix(in srgb, var(--uk-color-heading) 70%, transparent))' : undefined, color: c.image ? 'var(--uk-color-on-accent)' : 'var(--uk-color-heading)', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-xl)', lineHeight: 1.15 }}>
                      {c.name}
                    </span>
                  ) : null}
                </div>
                {!over ? (
                  <span style={{ display: 'grid', gap: 2 }}>
                    <span className="wn-tile-name" style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-xl)', lineHeight: 1.2, color: 'var(--uk-color-heading)' }}>{c.name}</span>
                  </span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
