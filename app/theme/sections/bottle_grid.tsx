import { Fragment, useId } from 'react';
import { ActiveFilters, CardRating, Container, FilterForm, Heading, Image, Pagination, Price, quickAddable, safeUrl, SearchBox, sectionColours, SortSelect } from 'ui-kit';
import type { ProductData, ProductFilter, ProductList, SiteInfo, Translate } from 'ui-kit';

// Bottles in a grid. Any list of the store's products shows as tall cards: the photo (the second one on hover), a line of
// the product's own attributes above the name (by default its region and vintage), the name, a line under it (its
// varietal), the price, a score seal (an attribute such as "Score": "94 pts") and the sale and sold-out marks, then quick
// add. How the cards look is the theme's own settings (theme/config/settings_content.json, site.theme_settings): those
// two lines, the score seal, the second photo, the marks and quick add, the same on every list.
// The page's own list (a category's, all products' or a search's: it has sort options) also gets its bar (count,
// sort, a link down to the filters), a row of quick filters (one filter's values as links, by default the varietal), the
// category's filters beside it (the wine facets first, vintages newest first) and its page links; on the search page, the
// search box and the result count above it. Every control is a link or a plain form.
//   Quick add: a product with nothing to choose (ui-kit's quickAddable: no variant or required option, sold once) gets
//   an Add button posting to /cart/add (the platform script opens the cart drawer); any other product that can be bought
//   gets "Choose options", a link to its page.
//   Filters beside: after the list in the page's order (a phone shows the bottles first; the bar's Filter link goes down
//   to them), drawn on the left when there is room, and kept in view while the list scrolls from 900 px wide, under the
//   header when it stays in view (--uk-header-sticky; width switches: theme sections can't have media queries yet).
//   Columns: at most the chosen number, fewer as the space narrows, never fewer than 2 on a phone.
export const schema = {
  label: 'Bottle grid',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/products' },
    { id: 'products', type: 'product_list', label: 'Store products', max: 48, filters: true, default: { from: 'all', sort: 'best_selling', limit: 8 } },
    { id: 'columns', type: 'select', label: 'Columns', help: 'The most columns shown.', options: ['4', '3', '5'], default: '4' },
    { id: 'filters', type: 'select', label: 'Filters', help: 'For the page\'s own list.', options: ['beside', 'above', 'hide'], default: 'beside' },
    { id: 'quick_filter', type: 'text', label: 'Quick filters above the list', help: 'Enter a filter name. The first one found is used. Leave empty for none.', default: 'Varietal, Grape, Style, Region' },
    { id: 'facet_order', type: 'text', label: 'Filters shown first', help: 'Enter filter names in the order to show them.', default: 'Region, Varietal, Grape, Vintage, Style, Country' },
    { id: 'show_sort', type: 'select', label: 'Sort', help: 'For the page\'s own list.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Product count', help: 'For the page\'s own list.', options: ['show', 'hide'], default: 'show' },
    { id: 'search_box', type: 'select', label: 'Search box and heading', help: 'For the search page.', options: ['hide', 'show'], default: 'hide' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// Hover and motion (theme section styles, scoped to this section): on screens with a mouse, quick add shows on the card's
// hover or keyboard focus (always on touch screens and phones); the name underlines on hover; the chip row scrolls without a
// bar; nothing moves for shoppers who ask for reduced motion.
export const styles = `
& .wn-name{text-decoration:underline;text-decoration-color:transparent;text-decoration-thickness:1px;text-underline-offset:5px;transition:text-decoration-color .2s ease}
& .wn-card>a:hover .wn-name,& .wn-card>a:focus-visible .wn-name{text-decoration-color:currentColor}
@media (min-width:900px){& .wn-to-filters{display:none}}
& .wn-chips{scrollbar-width:none;scroll-snap-type:x proximity}
& .wn-chips>li{scroll-snap-align:start}
& .wn-card .uk-card-rating{margin:0}
@media (hover:hover) and (pointer:fine){& .wn-card .wn-buy{opacity:0;transform:translateY(4px);transition:opacity .2s ease,transform .2s ease}& .wn-card:hover .wn-buy,& .wn-card:focus-within .wn-buy{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){& .wn-card .wn-buy{transition:none;transform:none}& .wn-name{transition:none}}
`;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; link_label?: string; link_href?: string; products?: ProductList | null; columns?: string;
  filters?: string; quick_filter?: string; facet_order?: string; show_sort?: string; show_count?: string; search_box?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// "Region, Vintage" → ["region", "vintage"]
const namesOf = (s: string | undefined) => String(s ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
// The values of the product's attribute with that name (or id), any case; [] without one.
function valuesOf(p: ProductData, name: string): string[] {
  const a = (Array.isArray(p.attributes) ? p.attributes : []).find((x) => x && (String(x.name).trim().toLowerCase() === name || String(x.id).toLowerCase() === name));
  return a && Array.isArray(a.values) ? a.values.filter((v) => typeof v === 'string' && v.trim() !== '') : [];
}
// Each named attribute the product has, in order, its values joined: "Willamette Valley · 2021".
const lineOf = (p: ProductData, names: string | undefined) => namesOf(names).map((n) => valuesOf(p, n).join(', ')).filter(Boolean);
// The first named attribute the product has.
const firstOf = (p: ProductData, names: string | undefined) => namesOf(names).map((n) => valuesOf(p, n).join(', ')).find(Boolean) ?? '';

// A filter's values when they are years (vintages), newest first, "NV" (non-vintage) and other words after them.
const YEAR_RE = /^(1[89]|20)\d\d$/;
function ordered(filters: ProductFilter[], order: string[]): ProductFilter[] {
  const rank = (f: ProductFilter) => {
    const i = order.indexOf(String(f.label).toLowerCase());
    return i < 0 ? order.length : i;
  };
  return filters.map((f, i) => ({ f, i })).sort((a, b) => rank(a.f) - rank(b.f) || a.i - b.i).map(({ f }) => {
    const opts = Array.isArray(f.options) ? f.options : [];
    if (f.type !== 'select' || !opts.length || !opts.some((o) => YEAR_RE.test(String(o.label).trim()))) return f;
    const year = (l: string) => (YEAR_RE.test(l.trim()) ? Number(l.trim()) : -1);
    return { ...f, options: [...opts].sort((a, b) => year(String(b.label)) - year(String(a.label))) };
  });
}

// A filter link with the list's anchor (the page it opens shows the list), as { href } for the link.
const atList = (url: string | undefined, anchor: string) => {
  const href = safeUrl(url);
  return { href: href && href.startsWith('/') ? `${href.replace(/#.*$/, '')}#${anchor}` : undefined };
};

// A small bottle drawn in the text color: the photo's place when a product has none.
function BottleArt() {
  return (
    <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%', color: 'var(--uk-color-text-subtle)' }}>
      <svg viewBox="0 0 40 120" width="34" height="102" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M16 4h8v26c0 6 9 10 9 24v58a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V54c0-14 9-18 9-24z" />
        <path d="M16 12h8" />
        <path d="M8 66h24v28H8z" opacity=".6" />
      </svg>
    </span>
  );
}

// A seal on the photo: the score's number large ("94") and its word small ("pts"), or a short word ("Gold").
function Seal({ text }: { text: string }) {
  const m = /^(\d{2,3}(?:[.,]\d)?)\s*(.{0,10})$/.exec(text.trim());
  const short = text.trim().slice(0, 14);
  return (
    <span style={{
      position: 'absolute', top: 10, insetInlineEnd: 10, zIndex: 1, display: 'grid', placeItems: 'center', alignContent: 'center', width: 54, height: 54, padding: 4,
      borderRadius: 999, background: 'var(--uk-color-surface)', color: 'var(--uk-color-accent-text, var(--uk-color-accent))', boxShadow: '0 0 0 1px var(--uk-color-line-strong)',
      outline: '1px solid var(--uk-color-line-strong)', outlineOffset: -5, textAlign: 'center', lineHeight: 1,
    }}>
      {m ? (
        <>
          <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 19 }}>{m[1]}</span>
          {m[2] ? <span style={{ marginTop: 2, fontSize: 9, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>{m[2]}</span> : null}
        </>
      ) : <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', overflowWrap: 'anywhere' }}>{short}</span>}
    </span>
  );
}

function Mark({ children, sale }: { children?: string; sale?: boolean }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '5px 9px', borderRadius: 'var(--uk-radius-sm)', fontSize: 11, fontWeight: 700, letterSpacing: '.1em',
      textTransform: 'uppercase', lineHeight: 1, background: sale ? 'var(--uk-color-sale)' : 'var(--uk-color-surface)', color: sale ? 'var(--uk-color-bg)' : 'var(--uk-color-ink)',
      boxShadow: sale ? undefined : 'inset 0 0 0 1px var(--uk-color-line-strong)',
    }}>
      {children}
    </span>
  );
}

type Look = { line: string; subtitle: string; score: string; quick: boolean; swap: boolean; badges: boolean; level: 2 | 3 };

// The card's name: an h3 under a section heading, else an h2.
function CardTitle({ level, children }: { level: 2 | 3; children?: string }) {
  return level === 3
    ? <h3 className="wn-name" style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'clamp(18px, 1.5vw, 21px)', lineHeight: 1.2, color: 'var(--uk-color-heading)', textWrap: 'balance' }}>{children}</h3>
    : <h2 className="wn-name" style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'clamp(18px, 1.5vw, 21px)', lineHeight: 1.2, color: 'var(--uk-color-heading)', textWrap: 'balance' }}>{children}</h2>;
}

// One card: the photo and words are one link; quick add sits under it (a form can't be inside a link).
// The rating is an inline CardRating, so it follows the card's words (at the start, or centered by the theme's
// --uk-product-text); without one it takes no room.
function Card({ p, t, look, priority }: { p: ProductData; t: Translate; look: Look; priority: boolean }) {
  const second = look.swap && p.image ? (Array.isArray(p.images) ? p.images : []).find((i) => i && i.url && i.url !== p.image!.url) : undefined;
  const sold = !!p.price && !p.available;
  const line = lineOf(p, look.line);
  const subtitle = firstOf(p, look.subtitle);
  const score = look.score ? firstOf(p, look.score) : '';
  const best = Math.max(0, ...(p.purchase?.subscription?.plans ?? []).map((x) => (typeof x.savings === 'number' ? x.savings : 0)));
  const sizes = '(max-width: 560px) calc(50vw - 36px), (max-width: 900px) 33vw, 22vw';
  let buy = null;
  if (look.quick && quickAddable(p) && t('product.add_to_cart')) {
    const least = p.quantity && p.quantity.min > 1 ? p.quantity.min : 1;
    buy = (
      <form method="post" action="/cart/add" data-site-form="cart-add" style={{ margin: 0 }}>
        <input type="hidden" name="product_id" value={p.id} />
        <input type="hidden" name="quantity" value={String(least)} />
        <button type="submit" className="uk-button uk-button--secondary uk-button--full" aria-label={t('wine.add_named', { name: p.name }) || undefined} style={{ minHeight: 40, padding: '6px 10px', whiteSpace: 'normal', lineHeight: 1.2 }}>
          {t('product.add_to_cart')}
        </button>
      </form>
    );
  } else if (look.quick && p.price && p.available && t('product.choose')) {
    buy = (
      <a className="uk-button uk-button--secondary uk-button--full" href={p.url} aria-label={t('wine.choose_named', { name: p.name }) || undefined} style={{ minHeight: 40, padding: '6px 10px', whiteSpace: 'normal', lineHeight: 1.2 }}>
        {t('product.choose')}
      </a>
    );
  }
  return (
    <li className="wn-card" style={{ display: 'grid', gridTemplateRows: 'auto 1fr', gap: 'var(--uk-space-3)', alignContent: 'start' }}>
      <a href={p.url} style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
        <div className="uk-media" style={{ aspectRatio: '2 / 3', background: 'var(--uk-color-tile)' }}>
          {p.image ? <Image image={p.image} alt="" sizes={sizes} priority={priority} /> : <BottleArt />}
          {second ? <span className="uk-card-alt"><Image image={second} alt="" sizes={sizes} /></span> : null}
          {score ? <Seal text={score} /> : null}
          {look.badges && (sold || (p.compare_at && p.available)) ? (
            <span style={{ position: 'absolute', top: 10, insetInlineStart: 10, zIndex: 1, display: 'flex', gap: 6 }}>
              {sold && t('product.sold_out') ? <Mark>{t('product.sold_out')}</Mark> : null}
              {!sold && p.compare_at && t('product.sale') ? <Mark sale>{t('product.sale')}</Mark> : null}
            </span>
          ) : null}
        </div>
        <div style={{ display: 'grid', gap: 4, paddingTop: 'var(--uk-space-4)' }}>
          {line.length ? <p style={{ margin: 0, fontSize: 11.5, fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{line.map((x, i) => <Fragment key={i}>{i ? ' · ' : null}<bdi>{x}</bdi></Fragment>)}</p> : null}
          <CardTitle level={look.level}>{p.name}</CardTitle>
          {subtitle ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', fontStyle: 'italic', color: 'var(--uk-color-text-muted)' }}><bdi>{subtitle}</bdi></p> : null}
          <CardRating inline rating={p.rating} label={(average, count) => t('product.rated', { average, count })} />
          <p style={{ margin: '4px 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-ink)' }}>
            <Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
          </p>
          {best && t('cart.switch_save') ? <p style={{ margin: 0, fontSize: 'var(--uk-text-xs)', fontWeight: 600, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{t('cart.switch_save', { percent: best })}</p> : null}
        </div>
      </a>
      {buy ? <div className="wn-buy" style={{ alignSelf: 'end' }}>{buy}</div> : null}
    </li>
  );
}

export default function BottleGrid(p: Props) {
  const { t } = p;
  const anchor = useId();
  const filtersId = `${anchor}-filters`;
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = Array.isArray(list?.items) ? list.items.filter((x) => x && typeof x.id === 'string') : [];
  const main = !!list && Array.isArray(list.sort_options) && list.sort_options.length > 0;
  const chosen = main && Array.isArray(list.active_filters) ? list.active_filters.length : 0;
  const isSearch = p.site?.page.kind === 'search';
  const searchHead = isSearch && p.search_box === 'show';
  if (!items.length && !main && !searchHead) return null;
  const columns = Math.max(3, Math.min(5, Number(p.columns) || 4));
  const gap = 24;
  const filters = main && Array.isArray(list.filters) ? ordered(list.filters, namesOf(p.facet_order ?? 'Region, Varietal, Grape, Vintage, Style, Country')) : [];
  const shown: ProductList | null = list ? { ...list, filters } : null;
  const side = main && p.filters !== 'hide' && (filters.length > 0 || chosen > 0) ? (p.filters === 'above' ? 'above' : 'beside') : null;
  const quick = main ? namesOf(p.quick_filter ?? 'Varietal, Grape, Style, Region').map((n) => filters.find((f) => f.type === 'select' && String(f.label).toLowerCase() === n)).find((f) => f && f.options.length > 1) : undefined;
  const countText = main && !isSearch && p.show_count !== 'hide' ? t('collection.count', { count: list.total }) : '';
  // the theme's settings as the platform resolves them (every one, defaults filled in); a value of the wrong kind (or
  // site data without theme settings) is the default
  const ts = p.site?.theme_settings ?? {};
  const words = (id: string, fallback: string) => {
    const v = ts[id];
    return typeof v === 'string' ? v : fallback;
  };
  const look: Look = {
    line: words('card_line', 'Region, Vintage, Bottles'), subtitle: words('card_subtitle', 'Varietal, Grape, Style, Age'), score: words('score_seal', 'Score, Awards'),
    quick: ts.card_quick_add !== false, swap: ts.card_photo_hover !== false, badges: ts.card_badges !== false, level: p.heading || searchHead ? 3 : 2,
  };
  const form = side ? (
    <FilterForm list={shown} anchor={anchor} labels={{ apply: t('common.apply'), min: t('filter.min'), max: t('filter.max'), count: t('filter.count_word'), remove: t('filter.remove') }} active={side !== 'above'} />
  ) : null;
  const head = p.eyebrow || p.heading || p.link_label;
  const muted = p.tone === 'muted';
  const space = muted ? 'var(--uk-section-md)' : 'var(--uk-section-sm)';
  const query = list?.query ?? '';
  // a shelf of a few bottles keeps its row on a tablet; the page's own list has the filters beside it
  const least = main ? 190 : 160;
  const grid = items.length ? (
    <ul
      className="uk-grid uk-grid--products"
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(max(min(${least}px, 50% - ${gap / 2}px), (100% - ${(columns - 1) * gap}px) / ${columns}), 1fr))`, columnGap: gap }}
    >
      {items.map((x, i) => <Card key={x.id} p={x} t={t} look={look} priority={main && i < columns} />)}
    </ul>
  ) : main && chosen && t('filter.empty') ? (
    <p style={{ margin: 'var(--uk-space-6) 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('filter.empty')}</p>
  ) : main && !isSearch && t('collection.empty') ? (
    <p style={{ margin: 'var(--uk-space-6) 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('collection.empty')}</p>
  ) : isSearch && query && t('search.empty') ? (
    <p style={{ margin: 'var(--uk-space-6) 0 0', textAlign: 'center', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('search.empty')}</p>
  ) : null;
  const bar = main && (items.length || chosen) ? (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, paddingBottom: 'var(--uk-space-4)', marginBottom: 'var(--uk-space-5)', borderBottom: '1px solid var(--uk-color-line)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px 20px' }}>
        {countText ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{countText}</p> : null}
        {side === 'beside' && t('filter.button') ? <a className="uk-link wn-to-filters" href={`#${filtersId}`}>{chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}</a> : null}
      </div>
      {p.show_sort !== 'hide' ? (
        <SortSelect
          list={list}
          anchor={anchor}
          labels={{
            label: t('sort.label'), apply: t('common.apply'), featured: t('sort.featured'), best_selling: t('sort.best_selling'), newest: t('sort.newest'),
            price_asc: t('sort.price_low'), price_desc: t('sort.price_high'), name: t('sort.name'),
          }}
        />
      ) : null}
    </div>
  ) : null;
  const chips = quick ? (
    <nav aria-label={t('wine.shop_by', { name: quick.label }) || undefined} style={{ margin: '0 0 var(--uk-space-5)' }}>
      <ul className="wn-chips" style={{ display: 'flex', gap: 8, margin: 0, padding: '2px 2px 6px', listStyle: 'none', overflowX: 'auto' }}>
        {quick.options.map((o) => {
          const link = atList(o.url, anchor);
          return (
          <li key={o.value} style={{ flex: 'none' }}>
            <a className={o.selected ? 'uk-chip uk-chip--active' : 'uk-chip'} href={link.href} rel="nofollow" aria-current={o.selected ? 'true' : undefined}>
              {o.label}
              <span style={{ fontSize: 12, opacity: 0.7 }}>{String(o.count)}{t('filter.count_word') ? <span className="uk-visually-hidden">{` ${t('filter.count_word')}`}</span> : null}</span>
            </a>
          </li>
          );
        })}
      </ul>
    </nav>
  ) : null;
  return (
    <section id={main ? anchor : undefined} style={{ overflowWrap: 'anywhere', padding: `${head || searchHead ? space : 'var(--uk-space-6)'} 0 ${space}`, background: muted ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {searchHead ? (
          <div style={{ maxWidth: 720, margin: '0 auto var(--uk-space-7)', textAlign: 'center' }}>
            {t('search.search') ? <Heading level={1} size="lg">{t('search.search')}</Heading> : null}
            <SearchBox query={query} labels={{ field: t('search.field'), button: t('search.search') }} />
            {query ? <p style={{ margin: 'var(--uk-space-4) 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('search.results', { count: list?.total ?? 0, query })}</p> : null}
          </div>
        ) : null}
        {head ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: 24, rowGap: 12, marginBottom: 'var(--uk-space-6)' }}>
            <div>
              {p.eyebrow ? <p className="uk-eyebrow">{p.eyebrow}</p> : null}
              {p.heading ? <Heading level={2}>{p.heading}</Heading> : null}
            </div>
            {p.link_label ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
          </div>
        ) : null}
        {side === 'beside' ? (
          <div style={{ display: 'flex', flexDirection: 'row-reverse', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--uk-space-7)' }}>
            <div style={{ flex: '999 1 560px', minWidth: 0 }}>
              {bar}
              {chips}
              {grid}
            </div>
            <aside id={filtersId} aria-label={t('filter.button') || undefined} style={{ flex: '1 1 230px', maxWidth: '100%', position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + 24px)', maxHeight: 'max(100vh - 48px - var(--uk-header-sticky, 0px), (900px - 100vw) * 1000)', overflowY: 'auto', paddingInlineEnd: 4 }}>
              {t('filter.button') ? <p className="uk-eyebrow" style={{ paddingBottom: 'var(--uk-space-3)', borderBottom: '1px solid var(--uk-color-line)' }}>{t('filter.button')}</p> : null}
              {form}
            </aside>
          </div>
        ) : (
          <>
            {bar}
            {/* closed even while filters are chosen, so a filtered page opens at its bottles; the chosen filters' removal links under it */}
            {side === 'above' ? <details className="uk-disclosure" style={{ marginBottom: 'var(--uk-space-5)' }}><summary>{chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}</summary><div style={{ maxWidth: 640 }}>{form}</div></details> : null}
            {side === 'above' && chosen ? <div style={{ marginBottom: 'var(--uk-space-4)' }}><ActiveFilters list={shown} labels={{ remove: t('filter.remove') }} anchor={anchor} /></div> : null}
            {chips}
            {grid}
          </>
        )}
        {main && list.pages > 1 && (list.prev_url || list.next_url) ? (
          <div style={{ marginTop: 'var(--uk-space-7)' }}>
            <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}
