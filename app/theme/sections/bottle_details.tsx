import type { ReactElement } from 'react';
import type { ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';
import { AppEmbed, Breadcrumbs, Container, Icon, Image, ProductForm, RichText, sectionColours, SellList } from 'ui-kit';

// The product page for a bottle (or a case, a gift set, a club membership): its photos on a tall stage beside its label.
// Everything about the product comes from the store: name, photos, price, options (a gift message is a text option and gift
// wrap a toggle, which the form shows with their prices), stock, purchase options (club or subscription plans), a
// bundle's items (a mixed case's bottles), category, rating and attributes. The label reads the product's own attributes
// by name: a line above the name (vintage and region), a line under it (varietal), a score seal and the details table.
// Swell's quantity prices for guests (prices from 2 bottles, a case of 6 or 12) show as case pricing under the form; the
// cart applies them. A reviews app's block (an installed app's embed) can sit under the details. The score seal's
// attribute and the quantity box are the theme's own settings (site.theme_settings: score_seal, quantity_box).
// The fields are the merchant's own promises and notes; fixed words come from Store text.
export const schema = {
  label: 'Bottle details',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'facts_line', type: 'text', label: 'Line above the name (attribute names, in order)', default: 'Vintage, Region' },
    { id: 'subtitle', type: 'text', label: 'Line under the name (an attribute name; the first one found)', default: 'Varietal, Grape, Style, Age' },
    { id: 'facts', type: 'text', label: 'Details table (attribute names, in order; empty: every attribute)', default: 'Region, Appellation, Country, Varietal, Grape, Vintage, Age, Cask, ABV, Alcohol, Volume, Bottle size, Closure, Farming, Producer' },
    { id: 'frame', type: 'select', label: 'Photo frame', options: ['portrait', 'arch', 'square'], default: 'portrait' },
    { id: 'description', type: 'select', label: 'Description', options: ['show', 'fold', 'hide'], default: 'show' },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the product\'s up-sells)', max: 4, default: { from: 'up_sells', limit: 3 } },
    {
      id: 'points', type: 'list', label: 'Promises under the button', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'gift', 'clock', 'shield', 'return', 'leaf', 'check'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
      default: [],
    },
    {
      id: 'details', type: 'list', label: 'Folded notes on every product (put the product\'s own facts in its attributes)', max: 6,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
    { id: 'reviews_app', type: 'text', label: 'Reviews app: app id (from its embeds; empty: none)' },
    { id: 'reviews_block', type: 'text', label: 'Reviews app: block' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
  blocks: { types: ['text'], max: 4 },
} as const;

// The photos stay in view beside the label while it scrolls on wide screens (two columns), under the header when it
// stays in view (--uk-header-sticky); on a phone (one column) they scroll with the page, never over the label.
export const styles = `
@media (min-width: 901px) { & .wn-gallery { position: sticky; top: calc(var(--uk-header-sticky, 0px) + 24px); } }
`;

type Props = {
  blocks?: ReactElement[]; // core text blocks, under the buy box
  t: Translate; site?: SiteInfo; product?: ProductData | null; pairs?: ProductList | null;
  facts_line?: string; subtitle?: string; facts?: string; frame?: string; description?: string;
  points?: { icon?: string; text?: string }[]; details?: { title?: string; body?: string }[]; reviews_app?: string; reviews_block?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const namesOf = (s: string | undefined) => String(s ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
type Attr = ProductData['attributes'][number];
const clean = (a: Attr | undefined) => (a && Array.isArray(a.values) ? a.values.filter((v) => typeof v === 'string' && v.trim() !== '') : []);
const find = (p: ProductData, name: string) => (Array.isArray(p.attributes) ? p.attributes : []).find((x) => x && (String(x.name).trim().toLowerCase() === name || String(x.id).toLowerCase() === name));
const lineOf = (p: ProductData, names: string | undefined) => namesOf(names).map((n) => clean(find(p, n)).join(', ')).filter(Boolean);
const firstOf = (p: ProductData, names: string | undefined) => lineOf(p, names)[0] ?? '';
const ICONS = ['truck', 'gift', 'clock', 'shield', 'return', 'leaf', 'check'] as const;
type PointIcon = (typeof ICONS)[number];


// A short rule each side of a small capital line, as on a label.
function LabelLine({ children }: { children?: string }) {
  if (!children) return null;
  const rule = <span aria-hidden="true" style={{ flex: '0 0 24px', height: 1, background: 'currentColor', opacity: 0.45 }} />;
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '0 0 var(--uk-space-3)', fontSize: 12, fontWeight: 600, letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>
      {rule}{children}{rule}
    </p>
  );
}

// The name: the page's h1 on the product's own page, else an h2; large, but sized to the screen so long names stay calm.
function ProductTitle({ main, children }: { main: boolean; children?: string }) {
  return main
    ? <h1 className="uk-heading" style={{ margin: '0 0 .3em', fontSize: 'clamp(38px, 4.4vw, 60px)', lineHeight: 1.04 }}>{children}</h1>
    : <h2 className="uk-heading" style={{ margin: '0 0 .3em', fontSize: 'clamp(34px, 3.8vw, 52px)', lineHeight: 1.04 }}>{children}</h2>;
}

function SmallHeading({ children }: { children?: string }) {
  return <h2 style={{ margin: '0 0 var(--uk-space-3)', fontSize: 12, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-heading)' }}>{children}</h2>;
}

// The gallery: the selected variant's photo (else the product's first) on a tall stage, which the platform script swaps
// for a chosen variant's own; then every photo as a thumbnail linking to it (data-site-photo shows it on the stage). The
// label: the trail, the attribute line, the name (the page's h1 on its own page), the varietal, the score seal and the
// rating, ui-kit's add-to-cart form, a bundle's items, the details table, the merchant's promises, the up-sells, the
// description and the merchant's folded notes. Nothing without a product.
export default function BottleDetails(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return <>{p.blocks}</>; // no product: the merchant's text blocks alone
  const own = p.site?.page.kind === 'product' && item.url === p.site.page.path;
  const main = item.selected?.image ?? item.image;
  const photos = Array.isArray(item.images) ? item.images : [];
  const frame = p.frame === 'square' ? { ratio: '1 / 1', radius: undefined } : p.frame === 'arch' ? { ratio: '4 / 5', radius: '999px 999px 0 0' } : { ratio: '4 / 5', radius: undefined };
  const line = lineOf(item, p.facts_line ?? 'Vintage, Region').join(' · ');
  const subtitle = firstOf(item, p.subtitle ?? 'Varietal, Grape, Style, Age');
  // the theme's settings (every one, defaults filled in); a value of the wrong kind, or none, is the default
  const ts = p.site?.theme_settings ?? {};
  const score = firstOf(item, typeof ts.score_seal === 'string' ? ts.score_seal : 'Score, Awards');
  const wanted = namesOf(p.facts ?? 'Region, Appellation, Country, Varietal, Grape, Vintage, Age, Cask, ABV, Alcohol, Volume, Bottle size, Closure, Farming, Producer');
  const attrs = (Array.isArray(item.attributes) ? item.attributes : []).filter((a) => a && clean(a).length);
  const facts = wanted.length
    ? wanted.map((n) => attrs.find((a) => String(a.name).trim().toLowerCase() === n || String(a.id).toLowerCase() === n)).filter((a, i, all): a is Attr => !!a && all.indexOf(a) === i)
    : attrs;
  const points = (p.points ?? []).filter((pt) => pt && pt.text);
  const details = (p.details ?? []).filter((d) => d && (d.title || d.body));
  const rating = item.rating && item.rating.count > 0 && t('product.rating') ? item.rating : null;
  const describe = p.description ?? 'show';
  // case pricing: Swell's guest quantity prices below the bottle price (the cart applies them)
  const tiers = (Array.isArray(item.tiers) ? item.tiers : []).filter((x) => x && typeof x.min === 'number' && x.price && typeof x.price.formatted === 'string' && (!item.price || x.price.amount < item.price.amount));
  const reviews = p.reviews_app && p.reviews_block ? { app: p.reviews_app.trim(), block: p.reviews_block.trim() } : null;
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: ts.quantity_box === false ? '' : t('common.quantity'), purchase: t('product.purchase_options'), one_time: t('product.one_time'),
    subscribe: t('product.subscribe'), trial: t('product.trial'), save: (percent: number) => t('product.save', { percent }),
    delivered: (every: string) => t('product.delivered', { every }), billed: (every: string) => t('product.billed', { every }),
    payments: (count: number) => t('product.payments', { count }), trial_then: (days: string, price: string) => t('product.trial_then', { days, price }),
    promise: t('product.promise'),
  };
  return (
    <section style={{ padding: 'var(--uk-space-6) 0 var(--uk-section-sm)', ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)', gap: 'clamp(32px, 6vw, 88px)', alignItems: 'start' }}>
          <div className="wn-gallery" style={{ display: 'grid', gap: 12 }}>
            <div className="uk-media" style={{ aspectRatio: frame.ratio, borderRadius: frame.radius, background: 'var(--uk-color-tile)' }}>
              {main ? (
                <Image image={main} sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(54.4vw - 52px), 602px" priority variantImage />
              ) : (
                <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', color: 'var(--uk-color-text-subtle)' }}>
                  <svg viewBox="0 0 40 120" width="56" height="168" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
                    <path d="M16 4h8v26c0 6 9 10 9 24v58a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V54c0-14 9-18 9-24z" />
                    <path d="M16 12h8" />
                    <path d="M8 66h24v28H8z" opacity=".6" />
                  </svg>
                </span>
              )}
            </div>
            {photos.length > 1 ? (
              <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))', gap: 10, margin: 0, padding: 0, listStyle: 'none' }}>
                {photos.map((ph, i) => (
                  <li key={i}>
                    <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined} className="uk-media" style={{ aspectRatio: '4 / 5', background: 'var(--uk-color-tile)' }}>
                      <Image image={ph} alt={ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${item.name} ${i + 1}`} sizes="96px" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div style={{ display: 'grid', gap: 'var(--uk-space-5)', paddingTop: 4 }}>
            <div>
              <div style={{ marginBottom: 'var(--uk-space-4)' }}>
                <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, item.category, { name: item.name, url: item.url }]} label={t('navigation.breadcrumb')} />
              </div>
              <LabelLine>{line}</LabelLine>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--uk-space-4)' }}>
                <div style={{ minWidth: 0 }}>
                  <ProductTitle main={own}>{item.name}</ProductTitle>
                  {subtitle ? <p style={{ margin: '-4px 0 0', fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-text-xl)', color: 'var(--uk-color-text-muted)' }}>{subtitle}</p> : null}
                </div>
                {score ? (
                  <span style={{
                    flex: 'none', display: 'grid', placeItems: 'center', width: 72, height: 72, padding: 6, borderRadius: 999, textAlign: 'center', lineHeight: 1.05,
                    boxShadow: '0 0 0 1px var(--uk-color-line-strong)', outline: '1px solid var(--uk-color-line-strong)', outlineOffset: -6,
                    fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--uk-color-accent-text, var(--uk-color-accent))', overflowWrap: 'anywhere',
                  }}>
                    {score.slice(0, 18)}
                  </span>
                ) : null}
              </div>
              {rating ? (
                <p style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 'var(--uk-space-3) 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                  <span aria-hidden="true" style={{ display: 'inline-flex', gap: 2, color: 'var(--uk-color-highlight)' }}>
                    {Array.from({ length: Math.round(Math.min(5, Math.max(0, rating.average))) }, (_, i) => <Icon key={i} name="star" size={16} />)}
                  </span>
                  {t('product.rating', { average: String(Math.round(rating.average * 10) / 10), count: String(rating.count) })}
                </p>
              ) : null}
            </div>
            <div style={{ paddingTop: 'var(--uk-space-5)', borderTop: '1px solid var(--uk-color-line)' }}>
              <ProductForm product={item} labels={labels} primary={own} locale={p.site?.locale} />
              {p.blocks}
            </div>
            {tiers.length && t('wine.case_pricing') ? (
              <div style={{ padding: 'var(--uk-space-4) var(--uk-space-5)', background: 'var(--uk-color-muted-bg)' }}>
                <SmallHeading>{t('wine.case_pricing')}</SmallHeading>
                <ul style={{ display: 'grid', gap: 6, margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)' }}>
                  {tiers.map((x, i) => (
                    <li key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                      <span>{x.max ? t('wine.tier_range', { min: x.min, max: x.max }) : t('wine.tier_from', { min: x.min })}</span>
                      <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                        {t('wine.each', { price: x.price.formatted })}
                        {item.price && item.price.amount > 0 && t('wine.tier_save') ? <span style={{ marginLeft: 8, fontWeight: 400, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{t('wine.tier_save', { percent: Math.round((1 - x.price.amount / item.price.amount) * 100) })}</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {points.length ? (
              <ul style={{ display: 'grid', gap: 10, margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                {points.map((pt, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ flex: 'none', display: 'inline-grid', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><Icon name={(ICONS as readonly string[]).includes(pt.icon ?? '') ? (pt.icon as PointIcon) : 'check'} size={18} /></span>
                    {pt.text}
                  </li>
                ))}
              </ul>
            ) : null}
            {item.bundle.length && t('product.bundle') ? (
              <div style={{ padding: 'var(--uk-space-5)', border: '1px solid var(--uk-color-line-strong)', outline: '1px solid var(--uk-color-line)', outlineOffset: -6 }}>
                <SmallHeading>{t('product.bundle')}</SmallHeading>
                <ul style={{ display: 'grid', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
                  {item.bundle.map((b, i) => (
                    <li key={i} style={{ display: 'grid', gridTemplateColumns: '44px minmax(0, 1fr)', alignItems: 'baseline', gap: 8, paddingBottom: 8, borderBottom: i < item.bundle.length - 1 ? '1px solid var(--uk-color-line)' : undefined }}>
                      <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-xl)', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{`${b.quantity}×`}</span>
                      <span style={{ fontSize: 'var(--uk-text-md)' }}>{b.url ? <a href={b.url} style={{ color: 'inherit', textUnderlineOffset: 3 }}>{b.name}</a> : b.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {facts.length ? (
              <div>
                {t('wine.details') ? <SmallHeading>{t('wine.details')}</SmallHeading> : null}
                <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', margin: 0, borderTop: '1px solid var(--uk-color-line)' }}>
                  {facts.map((a) => (
                    <div key={a.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.3fr)', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--uk-color-line)', marginRight: 'var(--uk-space-5)' }}>
                      <dt style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{a.name}</dt>
                      <dd style={{ margin: 0, fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{clean(a).join(', ')}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
            {p.pairs?.items?.length ? (
              <div>
                {t('product.pairs_with') ? <SmallHeading>{t('product.pairs_with')}</SmallHeading> : null}
                <SellList list={p.pairs} labels={{ add: t('product.quick_add'), choose: t('product.choose'), was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out') }} />
              </div>
            ) : null}
            {describe === 'show' && item.description.length ? (
              <div style={{ fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}><RichText value={item.description} /></div>
            ) : null}
            {reviews ? <AppEmbed app={reviews.app} block={reviews.block} props={{ product_id: item.id }} minHeight={160} /> : null}
            {(describe === 'fold' && item.description.length && t('wine.about')) || details.length ? (
              <div style={{ borderTop: '1px solid var(--uk-color-line)' }}>
                {describe === 'fold' && item.description.length && t('wine.about') ? (
                  <details className="uk-disclosure" open>
                    <summary>{t('wine.about')}<Icon name="chevron" size={18} /></summary>
                    <div style={{ fontSize: 'var(--uk-text-md)' }}><RichText value={item.description} /></div>
                  </details>
                ) : null}
                {details.map((d, i) => (
                  <details key={i} className="uk-disclosure">
                    <summary>{d.title}<Icon name="chevron" size={18} /></summary>
                    <p style={{ whiteSpace: 'pre-line' }}>{d.body}</p>
                  </details>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
