import type { CSSProperties } from 'react';
import type { ImageData, ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';
import { Container, Heading, Image, Price, quickAddable, sectionColours, Stars } from 'ui-kit';

// Mixed cases and gift sets: Swell bundle products (a case of six, a tasting trio) as wide cards with their bottle count
// (an attribute such as "Bottles") and summary, price and quick add (the theme setting card_quick_add, as on the bottle
// cards); each links to its page, which lists what's inside.
// Beside them an optional panel for mixing your own case. Its words are the merchant's: only promise a saving that a
// promotion in Swell gives (a category discount from 6 bottles, say), since the cart applies Swell's promotions, not
// this text.
export const schema = {
  label: 'Mixed cases',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Mixed cases' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'products', type: 'product_list', label: 'Products', max: 12, default: { from: 'all', sort: 'newest', limit: 12 } },
    { id: 'only_bundles', type: 'select', label: 'Show', options: ['bundles only', 'every product'], default: 'bundles only' },
    { id: 'cards', type: 'select', label: 'Cards (at most)', options: ['3', '2', '4'], default: '3' },
    { id: 'count_attribute', type: 'text', label: 'Bottle count (an attribute name)', default: 'Bottles, Bottle count, Case size' },
    { id: 'mix_heading', type: 'text', label: 'Mix your own: heading (empty: no panel)' },
    { id: 'mix_text', type: 'textarea', label: 'Mix your own: text (only promise what your Swell promotions give)' },
    { id: 'mix_link_label', type: 'text', label: 'Mix your own: link label' },
    { id: 'mix_href', type: 'url', label: 'Mix your own: link', default: '/products' },
    { id: 'tone', type: 'select', label: 'Background', options: ['muted', 'page'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; eyebrow?: string; heading?: string; intro?: string; products?: ProductList | null; only_bundles?: string; cards?: string; count_attribute?: string;
  mix_heading?: string; mix_text?: string; mix_link_label?: string; mix_href?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

const namesOf = (s: string | undefined) => String(s ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
// The first whole number in the named attribute ("6", "6 bottles", "12 x 750 ml" → 6, 6, 12), else null.
function countOf(p: ProductData, names: string | undefined): number | null {
  for (const n of namesOf(names)) {
    const a = (Array.isArray(p.attributes) ? p.attributes : []).find((x) => x && (String(x.name).trim().toLowerCase() === n || String(x.id).toLowerCase() === n));
    const m = a && Array.isArray(a.values) ? /\d+/.exec(a.values.join(' ')) : null;
    if (m && Number(m[0]) > 0 && Number(m[0]) < 1000) return Number(m[0]);
  }
  return null;
}

// Cases stacked as three bottles: the photo's place when a product has none.
function CaseArt() {
  return (
    <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%', color: 'var(--uk-color-text-subtle)' }}>
      <svg viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
        <path d="M14 58h92v48H14z" />
        <path d="M14 58l10-12h72l10 12" />
        <path d="M34 46V22h6v10c0 4 5 6 5 14M80 46V22h6v10c0 4 5 6 5 14M57 46V16h6v12c0 5 5 8 5 18" />
        <path d="M40 76h40v14H40z" opacity=".6" />
      </svg>
    </span>
  );
}

// A reviews app's rating (product.rating): the stars and the count, read out in the Store text's words; nothing without one.
function CardStars({ p, t, style }: { p: ProductData; t: Translate; style?: CSSProperties }) {
  const r = p.rating;
  if (!r || !(r.count > 0)) return null;
  return (
    <p className="uk-card-rating" style={style}>
      <Stars average={r.average} />
      <span aria-hidden="true">{`(${r.count})`}</span>
      <span className="uk-visually-hidden">{t('product.rated', { average: r.average, count: r.count })}</span>
    </p>
  );
}

function CaseCard({ p, t, count, image, quick }: { p: ProductData; t: Translate; count: number | null; image: ImageData | null; quick: boolean }) {
  let buy = null;
  if (quick && quickAddable(p) && t('product.add_to_cart')) {
    const least = p.quantity && p.quantity.min > 1 ? p.quantity.min : 1;
    buy = (
      <form method="post" action="/cart/add" data-site-form="cart-add" style={{ margin: 0 }}>
        <input type="hidden" name="product_id" value={p.id} />
        <input type="hidden" name="quantity" value={String(least)} />
        <button type="submit" className="uk-button uk-button--primary" aria-label={t('wine.add_named', { name: p.name }) || undefined}>{t('product.add_to_cart')}</button>
      </form>
    );
  } else if (quick && p.price && p.available && t('product.choose')) {
    buy = <a className="uk-button uk-button--primary" href={p.url}>{t('product.choose')}<span className="uk-visually-hidden">{`, ${p.name}`}</span></a>;
  }
  return (
    <li style={{ display: 'grid', gridTemplateRows: 'auto 1fr', background: 'var(--uk-color-surface)', border: '1px solid var(--uk-color-line)' }}>
      <a href={p.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ aspectRatio: '4 / 3', borderRadius: 0 }}>
        {image ? <Image image={image} alt="" sizes="(max-width: 900px) calc(100vw - 50px), (max-width: 1200px) calc(55.5vw - 53px), 614px" /> : <CaseArt />}
      </a>
      <div style={{ display: 'grid', gap: 'var(--uk-space-3)', alignContent: 'start', padding: 'var(--uk-space-5)' }}>
        {count && t('cases.bottles') ? <p style={{ margin: 0, fontSize: 11.5, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{t('cases.bottles', { count })}</p> : null}
        <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.2 }}>
          <a href={p.url} style={{ color: 'var(--uk-color-heading)', textDecoration: 'none' }}>{p.name}</a>
        </h3>
        <CardStars p={p} t={t} style={{ margin: 0 }} />
        {p.summary ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{p.summary}</p> : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 'auto', paddingTop: 'var(--uk-space-3)' }}>
          <span style={{ fontSize: 'var(--uk-text-lg)' }}><Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} /></span>
          {buy}
        </div>
        {t('cases.view') ? <a className="uk-link" href={p.url} style={{ justifySelf: 'start' }}>{t('cases.view')}<span className="uk-visually-hidden">{`: ${p.name}`}</span></a> : null}
      </div>
    </li>
  );
}

export default function MixedCases(p: Props) {
  const { t } = p;
  const all = Array.isArray(p.products?.items) ? p.products!.items.filter((x) => x && typeof x.id === 'string') : [];
  const max = Math.max(2, Math.min(4, Number(p.cards) || 3));
  const items = (p.only_bundles === 'every product' ? all : all.filter((x) => x.type === 'bundle')).slice(0, max);
  const mix = p.mix_heading ? { heading: p.mix_heading, text: p.mix_text ?? '', label: p.mix_link_label ?? '', href: p.mix_href ?? '/products' } : null;
  const heading = p.heading ?? 'Mixed cases';
  const quick = p.site?.theme_settings?.card_quick_add !== false;
  if (!items.length && !mix) return null;
  const cols = items.length + (mix ? 1 : 0);
  return (
    <section style={{ padding: 'var(--uk-section-md) 0', background: p.tone === 'page' ? undefined : 'var(--uk-color-muted-bg)', ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || heading || p.intro ? (
          <div style={{ maxWidth: 680, marginBottom: 'var(--uk-space-7)' }}>
            {p.eyebrow ? <p className="uk-eyebrow">{p.eyebrow}</p> : null}
            {heading ? <Heading level={2}>{heading}</Heading> : null}
            {p.intro ? <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{p.intro}</p> : null}
          </div>
        ) : null}
        <ul style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${cols > 3 ? 240 : 280}px), 1fr))`, gap: 'var(--uk-space-5)', margin: 0, padding: 0, listStyle: 'none' }}>
          {items.map((x) => <CaseCard key={x.id} p={x} t={t} count={countOf(x, p.count_attribute ?? 'Bottles, Bottle count, Case size')} image={x.image} quick={quick} />)}
          {mix ? (
            <li style={{ display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 'var(--uk-space-4)', padding: 'clamp(28px, 4vw, 48px)', textAlign: 'center', border: '1px solid var(--uk-color-line-strong)', outline: '1px solid var(--uk-color-line-strong)', outlineOffset: -8 }}>
              <svg viewBox="0 0 120 120" width="72" height="72" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" style={{ color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>
                <path d="M14 58h92v48H14z" />
                <path d="M14 58l10-12h72l10 12" />
                <path d="M44 82h32M60 66v32" />
              </svg>
              <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', color: 'var(--uk-color-heading)' }}>{mix.heading}</h3>
              {mix.text ? <p style={{ margin: 0, maxWidth: '28em', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{mix.text}</p> : null}
              {mix.label ? <a className="uk-button uk-button--secondary" href={mix.href}>{mix.label}</a> : null}
            </li>
          ) : null}
        </ul>
      </Container>
    </section>
  );
}
