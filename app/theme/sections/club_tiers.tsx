import type { ImageData, Money, ProductData, ProductList, SiteInfo, SubscriptionPlan, Translate } from 'ui-kit';
import { Container, Heading, Icon, Image, sectionColours } from 'ui-kit';

// Clubs as Swell subscriptions. The tiers come from the store, either way a merchant set them up:
//   - one club product whose subscription plans are the tiers ("Classic", "Collector", "Reserve"): each plan's name,
//     price, billing, deliveries, length and description (its parts, split at a line break, "·", "•" or ";", become
//     the tier's benefits);
//   - or one club product per tier: each product's name, photo, first plan and summary.
// The club product is the one picked here, else found in a product list (by default the store's products): the products
// sold only by subscription are the clubs. One found: its plans are the tiers; several: each is a tier.
// Each tier has a Join button: a plain form adding the club product with that plan (purchase_option) to the cart, as the
// product page's form would; a club product with choices to make (a variant such as "Reds only") links to its page
// instead. The merchant adds benefits per tier, a featured tier, the "how it works" steps and a comparison table here.
// Prices, billing and plan details are only ever Swell's. Without a club, the section is its heading, intro, steps and a
// link (the home page's teaser for the club page).
export const schema = {
  label: 'Club tiers',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Join the club' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'club', type: 'product', label: 'Club product', help: 'Its subscription plans are the tiers.' },
    { id: 'tiers', type: 'product_list', label: 'Or: find clubs in a list', help: 'Lists products sold only by subscription.', max: 24, default: { from: 'all', sort: 'newest', limit: 24 } },
    { id: 'featured', type: 'select', label: 'Featured tier', options: ['2', '1', '3', '4', 'none'], default: '2' },
    { id: 'featured_label', type: 'text', label: 'Featured tier\'s label', help: 'For example, Our pick. Leave empty for none.' },
    {
      id: 'benefits', type: 'list', label: 'Benefits', help: 'Enter a tier\'s name as it is in Swell, or leave empty for every tier.', max: 16,
      item: [
        { id: 'tier', type: 'text', label: 'Tier' },
        { id: 'text', type: 'text', label: 'Benefit' },
      ],
      default: [],
    },
    {
      id: 'steps', type: 'list', label: 'How it works', max: 4,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'text', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
    {
      id: 'compare', type: 'list', label: 'Comparison rows', help: 'Each cell can be yes, no or a few words. Columns follow the tier order.', max: 10,
      item: [
        { id: 'benefit', type: 'text', label: 'Benefit' },
        { id: 'first', type: 'text', label: 'First tier' },
        { id: 'second', type: 'text', label: 'Second tier' },
        { id: 'third', type: 'text', label: 'Third tier' },
        { id: 'fourth', type: 'text', label: 'Fourth tier' },
      ],
      default: [],
    },
    { id: 'link_label', type: 'text', label: 'Link label', help: 'Shown when there is no club.', default: 'Explore the club' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/pages/club' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted', 'surface'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// Hover (theme section styles): a tier lifts a little; still for reduced motion.
export const styles = `
@media (prefers-reduced-motion:no-preference){& .wn-tier{transition:transform .3s ease,box-shadow .3s ease}& .wn-tier:hover,& .wn-tier:focus-within{transform:translateY(-4px);box-shadow:0 18px 40px color-mix(in srgb,var(--uk-color-ink) 12%,transparent)}}
`;

type Row = { benefit?: string; first?: string; second?: string; third?: string; fourth?: string };
type Props = {
  t: Translate; site?: SiteInfo; eyebrow?: string; heading?: string; intro?: string; club?: ProductData | null; tiers?: ProductList | null; featured?: string; featured_label?: string;
  benefits?: { tier?: string; text?: string }[]; steps?: { title?: string; text?: string }[]; compare?: Row[]; link_label?: string; link_href?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

type Tier = {
  key: string; name: string; price: Money | null; every: string; notes: string[]; lines: string[]; image: ImageData | null; savings: number;
  product: ProductData; plan: SubscriptionPlan | null;
};

// How often, in the page's language: "month" for one, "3 months" for more (Intl's unit names).
function everyText(n: number, interval: string, locale?: string): string {
  const unit = interval === 'daily' ? 'day' : interval === 'weekly' ? 'week' : interval === 'yearly' ? 'year' : 'month';
  const make = (tag: string) => new Intl.NumberFormat(tag, { style: 'unit', unit, unitDisplay: 'long' });
  let f: Intl.NumberFormat;
  try {
    f = make(locale || 'en-US');
  } catch {
    f = make('en-US');
  }
  if (n !== 1) return f.format(n);
  return f.formatToParts(1).filter((x) => x.type === 'unit').map((x) => x.value).join('').trim() || f.format(1);
}

// A product a shopper can join in one click: for sale, with no choice to make (a variant or a required option).
const joinable = (p: ProductData) => p.available === true && !(Array.isArray(p.options) ? p.options : []).some((o) => o && (o.variant || o.required));
const linesOf = (text: string | undefined) => String(text ?? '').split(/\n|•|·|;/).map((x) => x.replace(/^[\s\-–*]+/, '').trim()).filter(Boolean);
const plansOf = (p: ProductData) => (p.purchase?.subscription && Array.isArray(p.purchase.subscription.plans) ? p.purchase.subscription.plans.filter((x) => x && x.id) : []);

// A cell of the comparison table: a tick, a dash or its words.
function Cell({ value, t }: { value: string; t: Translate }) {
  const v = value.trim();
  if (/^(yes|y|x|✓|✔|true|included)$/i.test(v)) {
    return <span style={{ display: 'inline-grid', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><Icon name="check" size={20} />{t('club.included') ? <span className="uk-visually-hidden">{t('club.included')}</span> : null}</span>;
  }
  if (!v || /^(no|n|-|–|—|false)$/i.test(v)) {
    return <span style={{ color: 'var(--uk-color-text-subtle)' }}><span aria-hidden="true">—</span>{t('club.not_included') ? <span className="uk-visually-hidden">{t('club.not_included')}</span> : null}</span>;
  }
  return <span>{v}</span>;
}

// One tier: name, price and billing, Swell's plan details, the benefits, then Join. The featured tier is drawn on the
// theme's deep accent band.
function TierCard({ tier, t, featured, label }: { tier: Tier; t: Translate; featured: boolean; label: string }) {
  const p = tier.product;
  const action = joinable(p) && t('club.join') ? (
    <form method="post" action="/cart/add" data-site-form="cart-add" style={{ margin: 0 }}>
      <input type="hidden" name="product_id" value={p.id} />
      {tier.plan ? <input type="hidden" name="purchase_option[type]" value="subscription" /> : null}
      {tier.plan ? <input type="hidden" name="purchase_option[plan_id]" value={tier.plan.id} /> : null}
      <button type="submit" className={featured ? 'uk-button uk-button--inverse uk-button--full' : 'uk-button uk-button--primary uk-button--full'} aria-label={t('club.join_named', { name: tier.name }) || undefined}>
        {t('club.join')}
      </button>
    </form>
  ) : p.available && t('product.choose') ? (
    <a className={featured ? 'uk-button uk-button--inverse uk-button--full' : 'uk-button uk-button--primary uk-button--full'} href={p.url}>{t('product.choose')}<span className="uk-visually-hidden">{`, ${tier.name}`}</span></a>
  ) : t('club.unavailable') ? (
    <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', textAlign: 'center', opacity: 0.8 }}>{t('club.unavailable')}</p>
  ) : null;
  return (
    <li className="wn-tier" style={{
      position: 'relative', display: 'grid', gridTemplateRows: 'auto auto 1fr auto', gap: 'var(--uk-space-5)', padding: 'clamp(24px, 3vw, 36px)',
      background: featured ? 'var(--uk-color-accent-strong)' : 'var(--uk-color-surface)', color: featured ? 'var(--uk-color-on-accent)' : 'var(--uk-color-ink)',
      border: featured ? '1px solid var(--uk-color-accent-strong)' : '1px solid var(--uk-color-line-strong)', outline: '1px solid', outlineOffset: -8,
      outlineColor: featured ? 'color-mix(in srgb, var(--uk-color-on-accent) 28%, transparent)' : 'var(--uk-color-line)',
    }}>
      {featured && label ? (
        <span style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)', padding: '6px 14px', background: 'var(--uk-color-highlight)', color: 'var(--uk-color-bg)', fontSize: 11, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{label}</span>
      ) : null}
      <div style={{ display: 'grid', gap: 'var(--uk-space-3)', justifyItems: 'center', textAlign: 'center' }}>
        {tier.image ? (
          <div className="uk-media" style={{ width: 96, aspectRatio: '1 / 1', borderRadius: '999px' }}><Image image={tier.image} alt="" width={192} height={192} sizes="96px" /></div>
        ) : null}
        <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.15, color: 'inherit' }}>{tier.name}</h3>
        {tier.price ? (
          <p style={{ margin: 0, display: 'grid', gap: 2 }}>
            <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(34px, 4vw, 44px)', lineHeight: 1 }}>{tier.price.formatted}</span>
            {tier.every ? <span style={{ fontSize: 'var(--uk-text-sm)', opacity: 0.85 }}>{tier.every}</span> : null}
          </p>
        ) : null}
        {tier.savings && t('product.save') ? <span className={featured ? 'uk-badge' : 'uk-badge uk-badge--accent'}>{t('product.save', { percent: tier.savings })}</span> : null}
      </div>
      {tier.notes.length ? (
        <p style={{ margin: 0, paddingBottom: 'var(--uk-space-4)', borderBottom: '1px solid', borderColor: featured ? 'color-mix(in srgb, var(--uk-color-on-accent) 25%, transparent)' : 'var(--uk-color-line)', fontSize: 'var(--uk-text-sm)', textAlign: 'center', opacity: 0.9 }}>{tier.notes.join(' · ')}</p>
      ) : <span />}
      {tier.lines.length ? (
        <ul style={{ display: 'grid', gap: 10, margin: 0, padding: 0, listStyle: 'none', alignContent: 'start', fontSize: 'var(--uk-text-sm)' }}>
          {tier.lines.map((l, i) => (
            <li key={i} style={{ display: 'grid', gridTemplateColumns: '20px minmax(0, 1fr)', gap: 10, alignItems: 'start' }}>
              <span style={{ display: 'inline-grid', marginTop: 1, color: featured ? 'var(--uk-color-on-accent-muted)' : 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><Icon name="check" size={18} /></span>
              <span>{l}</span>
            </li>
          ))}
        </ul>
      ) : <span />}
      {action}
    </li>
  );
}

export default function ClubTiers(p: Props) {
  const { t } = p;
  const locale = p.site?.locale;
  const club = p.club && typeof p.club === 'object' && typeof p.club.id === 'string' ? p.club : null;
  const every = (n: number, interval: string) => t('club.every', { period: everyText(n, interval, locale) });
  const extra = (name: string) => (p.benefits ?? []).filter((b) => b && b.text && (!b.tier || b.tier.trim().toLowerCase() === name.trim().toLowerCase())).map((b) => b.text as string);
  const planTier = (product: ProductData, plan: SubscriptionPlan, name: string, image: ImageData | null, lines: string[]): Tier => ({
    key: `${product.id}-${plan.id}`, name, price: plan.price ?? null, every: every(plan.interval_count, plan.interval), image, product, plan,
    notes: [plan.delivery ? t('product.delivered', { every: everyText(plan.delivery.interval_count, plan.delivery.interval, locale) }) : '', typeof plan.limit === 'number' ? t('product.payments', { count: plan.limit }) : ''].filter(Boolean),
    lines: [...lines, ...extra(name)], savings: typeof plan.savings === 'number' ? plan.savings : 0,
  });
  // the clubs in the list: products sold only by subscription (a bottle that can also be bought once isn't a club)
  const clubs = (Array.isArray(p.tiers?.items) ? p.tiers!.items : []).filter((x) => x && typeof x.id === 'string' && plansOf(x).length > 0 && x.purchase?.standard !== true);
  // a picked club with plans wins; the editor's sample for an unpicked field (no plans) doesn't hide the clubs found
  const picked = club && plansOf(club).length && !(club.sample && clubs.length) ? club : null;
  const one = picked ?? (clubs.length === 1 ? clubs[0] : null);
  let tiers: Tier[] = [];
  if (one) {
    tiers = plansOf(one).slice(0, 4).map((plan) => planTier(one, plan, plan.name || one.name, null, linesOf(plan.description)));
  } else {
    tiers = clubs.slice(0, 4).map((product) => {
      const plan = plansOf(product)[0];
      const lines = product.summary ? [product.summary] : [];
      return plan
        ? planTier(product, plan, product.name, product.image, lines)
        : { key: product.id, name: product.name, price: product.price, every: '', notes: [], lines: [...lines, ...extra(product.name)], image: product.image, savings: 0, product, plan: null };
    });
  }
  // on the club product's own page (an alternate product template), its name is the page's heading and its summary the intro
  const own = !!club && p.site?.page.kind === 'product' && club.url === p.site.page.path;
  // the template's heading (empty: none, or the club product's name on its own page); left out: the default
  const heading = p.heading !== undefined ? p.heading || (own ? club!.name : '') : own ? club!.name : 'Join the club';
  const intro = p.intro || (own ? club!.summary : '');
  const steps = (p.steps ?? []).filter((s) => s && (s.title || s.text));
  const linkLabel = p.link_label ?? 'Explore the club';
  const rows = (p.compare ?? []).filter((r) => r && r.benefit);
  if (!tiers.length && !heading && !intro && !steps.length) return null;
  const featured = p.featured === 'none' ? 0 : Number(p.featured ?? '2') || 0;
  const tone = p.tone ?? 'page';
  const background = tone === 'muted' ? 'var(--uk-color-muted-bg)' : tone === 'surface' ? 'var(--uk-color-surface)' : undefined;
  const cells = (r: Row) => [r.first, r.second, r.third, r.fourth].slice(0, Math.max(1, tiers.length || 4));
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-md) 0', background, ...sectionColours(p) }}>
      <Container>
        <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--uk-space-3)', maxWidth: 720, margin: '0 auto var(--uk-space-7)', textAlign: 'center' }}>
          {p.eyebrow ? <p className="uk-eyebrow" style={{ margin: 0 }}>{p.eyebrow}</p> : null}
          {heading ? <Heading level={own && !p.heading ? 1 : 2}>{heading}</Heading> : null}
          {intro ? <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)', lineHeight: 1.55, color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{intro}</p> : null}
        </div>
        {steps.length ? (
          <ol aria-label={t('club.steps') || undefined} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 'var(--uk-space-6)', margin: '0 0 var(--uk-space-8)', padding: 0, listStyle: 'none', counterReset: 'step' }}>
            {steps.map((s, i) => (
              <li key={i} style={{ display: 'grid', justifyItems: 'center', alignContent: 'start', gap: 'var(--uk-space-3)', textAlign: 'center' }}>
                <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: 56, height: 56, borderRadius: 999, boxShadow: '0 0 0 1px var(--uk-color-line-strong)', outline: '1px solid var(--uk-color-line-strong)', outlineOffset: -6, fontFamily: 'var(--uk-font-heading)', fontSize: 24, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{String(i + 1)}</span>
                {s.title ? <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-text-xl)', color: 'var(--uk-color-heading)' }}>{s.title}</h3> : null}
                {s.text ? <p style={{ margin: 0, maxWidth: '26em', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{s.text}</p> : null}
              </li>
            ))}
          </ol>
        ) : null}
        {tiers.length ? (
          <ul style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 250px), ${tiers.length === 1 ? '420px' : '1fr'}))`, justifyContent: 'center', gap: 'var(--uk-space-5)', margin: 0, padding: '14px 0 0', listStyle: 'none' }}>
            {tiers.map((tier, i) => <TierCard key={tier.key} tier={tier} t={t} featured={tiers.length > 1 && featured === i + 1} label={p.featured_label ?? ''} />)}
          </ul>
        ) : linkLabel ? (
          <div style={{ textAlign: 'center' }}><a className="uk-button uk-button--primary" href={p.link_href ?? '/pages/club'}>{linkLabel}</a></div>
        ) : null}
        {tiers.length && rows.length ? (
          <div style={{ marginTop: 'var(--uk-space-8)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--uk-text-sm)' }}>
              {t('club.compare') ? <caption style={{ marginBottom: 'var(--uk-space-4)', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', color: 'var(--uk-color-heading)', textAlign: 'start' }}>{t('club.compare')}</caption> : null}
              <thead>
                <tr>
                  <th scope="col" style={{ paddingBlock: 12, paddingInline: '0 12px', textAlign: 'start', fontSize: 11.5, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)', borderBottom: '1px solid var(--uk-color-line-strong)' }}>{t('club.benefit')}</th>
                  {tiers.map((tier) => <th key={tier.key} scope="col" style={{ padding: 12, textAlign: 'center', fontFamily: 'var(--uk-font-heading)', fontWeight: 400, fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-heading)', borderBottom: '1px solid var(--uk-color-line-strong)' }}>{tier.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <th scope="row" style={{ paddingBlock: 12, paddingInline: '0 12px', textAlign: 'start', fontWeight: 600, color: 'var(--uk-color-heading)', borderBottom: '1px solid var(--uk-color-line)' }}>{r.benefit}</th>
                    {cells(r).map((c, j) => <td key={j} style={{ padding: 12, textAlign: 'center', borderBottom: '1px solid var(--uk-color-line)' }}><Cell value={c ?? ''} t={t} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
