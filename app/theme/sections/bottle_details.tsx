import type { ReactElement } from 'react';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';
import { Container, Image, pricesHiddenFor, ProductInfo, sectionColours } from 'ui-kit';

// The product page for a bottle (or a case, a gift set, a club membership): its photos on a tall stage beside its label,
// a column of blocks the merchant orders, hides and adds to (2026-11-25, ui-kit ProductInfo: the price, options (a gift
// message is a text option and gift wrap a toggle, which show with their prices), purchase options (club or subscription
// plans), quantity and buy buttons share one product form wherever they sit; the buy buttons can be hidden, never
// removed). Everything about the product comes from the store: name, photos, price, options, stock, purchase options,
// a bundle's items (a mixed case's bottles), category, rating and attributes. By default the column shows the label
// (bottle_label: the trail, a line of attributes above the name (vintage and region), the name, a line under it
// (varietal), a score seal and the rating), the buying blocks under a rule, Swell's quantity prices for guests as case
// pricing (the cart applies them), the merchant's promises, a bundle's items, the details table, the up-sells and the
// description; a reviews app's widget and folded notes can be added. The score seal's attribute and the quantity box are
// the theme's own settings (site.theme_settings: score_seal, quantity_box). The retired fields are what blocks hold now
// (the label's lines, the details table, description, up-sells, promises, notes and the reviews app); templates that
// still hold them save and render, and they are not shown.
export const schema = {
  label: 'Bottle details',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'facts_line', type: 'text', label: 'Line above the name', retired: true },
    { id: 'subtitle', type: 'text', label: 'Line under the name', retired: true },
    { id: 'facts', type: 'text', label: 'Details table', retired: true },
    { id: 'frame', type: 'select', label: 'Photo frame', options: ['portrait', 'arch', 'square'], default: 'portrait' },
    { id: 'description', type: 'select', label: 'Description', options: ['show', 'fold', 'hide'], retired: true },
    { id: 'pairs', type: 'product_list', label: 'Pairs with', max: 4, retired: true },
    {
      id: 'points', type: 'list', label: 'Promises under the button', max: 4, retired: true,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'gift', 'clock', 'shield', 'return', 'leaf', 'check'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
    },
    {
      id: 'details', type: 'list', label: 'Folded notes on every product', max: 6, retired: true,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
    },
    { id: 'reviews_app', type: 'text', label: 'Reviews app: app id', retired: true },
    { id: 'reviews_block', type: 'text', label: 'Reviews app: block', retired: true },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
  blocks: {
    types: [
      'bottle_label', 'product_price', 'variant_picker', 'purchase_options', 'quantity_box', 'add_to_cart', 'product_stock', 'text', 'case_pricing', 'promise_list',
      'case_contents', 'bottle_facts', 'pairs_with', 'product_description', 'description_fold', 'collapsible_row', 'reviews_embed', 'app_block',
    ],
    max: 30,
    default: [
      { type: 'bottle_label', props: { facts_line: 'Vintage, Region', subtitle: 'Varietal, Grape, Style, Age' } }, { type: 'product_price' }, { type: 'variant_picker' },
      { type: 'purchase_options' }, { type: 'quantity_box' }, { type: 'add_to_cart' }, { type: 'case_pricing' }, { type: 'promise_list', props: { points: [] } }, { type: 'case_contents' },
      { type: 'bottle_facts', props: { facts: 'Region, Appellation, Country, Varietal, Grape, Vintage, Age, Cask, ABV, Alcohol, Volume, Bottle size, Closure, Farming, Producer' } },
      { type: 'pairs_with', props: { products: { from: 'up_sells', limit: 3 } } }, { type: 'product_description' },
    ],
    required: ['add_to_cart'],
    migrate: [
      { block: 'bottle_label', props: { facts_line: 'facts_line', subtitle: 'subtitle' } },
      { block: 'promise_list', props: { points: 'points' } },
      { block: 'bottle_facts', props: { facts: 'facts' } },
      { block: 'pairs_with', props: { products: 'pairs' } },
      { block: 'product_description', when: { description: 'fold' }, swap: 'description_fold' },
      { block: 'product_description', when: { description: 'hide' }, remove: true },
      { add: 'collapsible_row', items: 'details', props: { title: 'title', text: 'body' }, set: { open: 'closed' }, after: 'product_description' },
      { add: 'reviews_embed', props: { app: 'reviews_app', block: 'reviews_block' } },
    ],
  },
} as const;

// The photos stay in view beside the label while it scrolls on wide screens (two columns), under the header when it
// stays in view (--uk-header-sticky); on a phone (one column) they scroll with the page, never over the label. The
// column's small capital headings (wn-small, and the up-sells' heading); a rule over the first buying block (the
// price, options, purchase options, quantity, buy buttons or stock: a block with nothing to show is empty and doesn't
// count); the folded description and the rows after it are one ruled list (ProductInfo rows).
export const styles = `
@media (min-width: 901px) { & .wn-gallery { position: sticky; top: calc(var(--uk-header-sticky, 0px) + 24px); } }
& [data-block-type="bottle_label"] .uk-stars { gap: 2px; color: var(--uk-color-highlight); }
& [data-block-type="bottle_label"] .uk-stars > svg { stroke: none; }
& [data-block-type="bottle_label"] .uk-stars > svg[fill="none"] { display: none; }
& a[data-site-photo][aria-current="true"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 2px var(--uk-color-ink), inset 0 0 0 4px var(--uk-color-bg); }
& .wn-small, & .uk-pairs-heading { margin: 0 0 var(--uk-space-3); font-size: 12px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--uk-color-heading); }
& .uk-product-info > :is([data-block-type=product_price],[data-block-type=variant_picker],[data-block-type=purchase_options],[data-block-type=quantity_box],[data-block-type=add_to_cart],[data-block-type=product_stock]):not(:empty):not(:is([data-block-type=product_price],[data-block-type=variant_picker],[data-block-type=purchase_options],[data-block-type=quantity_box],[data-block-type=add_to_cart],[data-block-type=product_stock]):not(:empty) ~ *) { padding-top: var(--uk-space-5); border-top: 1px solid var(--uk-color-line); }
`;

type Props = {
  blocks?: ReactElement[]; // the label's column of blocks
  t: Translate; site?: SiteInfo; product?: ProductData | null; frame?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// The gallery: the selected variant's photo (else the product's first) on a tall stage, which the platform script swaps
// for a chosen variant's own; then every photo as a thumbnail linking to it (data-site-photo shows it on the stage).
// Beside it the column of blocks (ProductInfo). Nothing but the blocks without a product.
export default function BottleDetails(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  // no product: the merchant's own blocks alone, in the page's column
  if (!item) return <section className="uk-if-blocks uk-section uk-section--sm"><Container><div className="uk-product-info">{p.blocks}</div></Container></section>;
  const own = p.site?.page.kind === 'product' && item.url === p.site.page.path;
  const main = item.selected?.image ?? item.image;
  const photos = Array.isArray(item.images) ? item.images : [];
  const frame = p.frame === 'square' ? { ratio: '1 / 1', radius: undefined } : p.frame === 'arch' ? { ratio: '4 / 5', radius: '999px 999px 0 0' } : { ratio: '4 / 5', radius: undefined };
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
          <ProductInfo
            product={item} primary={own} locale={p.site?.locale} blocks={p.blocks} rows={['description_fold']} style={{ paddingTop: 4 }}
            pricesHidden={pricesHiddenFor(p.site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: p.site?.theme_settings?.apply_page })}
          />
        </div>
      </Container>
    </section>
  );
}
