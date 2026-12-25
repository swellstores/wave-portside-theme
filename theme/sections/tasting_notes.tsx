import type { ReactNode } from 'react';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';
import { Container, Heading, sectionColours } from 'ui-kit';

// A bottle's tasting notes, read from the product's own attributes in Swell (nothing typed here describes a product):
//   - profile scales: each names an attribute (Body, Sweetness, Acidity, Tannin; a distillery might name Peat or Smoke). A
//     value from 1 to 5 ("4", "4/5", "8/10") or a word on the usual scale ("Light", "Medium", "Full", "Dry", "Off-dry",
//     "High") marks its place on five steps; any other value shows as it is, without a mark. The value is always the
//     words people read; the marks are drawing.
//   - notes: attributes such as Nose, Palate and Finish, each under its own name;
//   - food pairing: an attribute's values (Lamb, Hard cheese, Mushrooms), each with a small drawing by its kind;
//   - serving: attributes such as Serving temperature, Decant or Drinking window.
// Nothing shows for a product without any of them.
export const schema = {
  label: 'Tasting notes',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the heading from Store text.' },
    {
      id: 'scales', type: 'list', label: 'Profile scales', max: 6,
      item: [
        { id: 'attribute', type: 'text', label: 'Attribute name', help: 'You can enter several, separated by commas.' },
        { id: 'low', type: 'text', label: 'Word at the low end' },
        { id: 'high', type: 'text', label: 'Word at the high end' },
      ],
      default: [
        { attribute: 'Body', low: 'Light', high: 'Full' },
        { attribute: 'Sweetness', low: 'Dry', high: 'Sweet' },
        { attribute: 'Acidity', low: 'Soft', high: 'Crisp' },
        { attribute: 'Tannin, Tannins', low: 'Silky', high: 'Firm' },
      ],
    },
    { id: 'notes', type: 'text', label: 'Notes', help: 'Enter attribute names in the order to show them.', default: 'Nose, Aroma, Palate, Finish, Tasting notes' },
    { id: 'pairing', type: 'text', label: 'Food pairing', help: 'Enter an attribute name. The first one found is used.', default: 'Food pairing, Pairing, Pairs with' },
    { id: 'serving', type: 'text', label: 'Serving facts', help: 'Enter attribute names in the order to show them.', default: 'Serving temperature, Serve at, Decant, Glass, Drinking window, Drink by, Cellar until' },
    { id: 'tone', type: 'select', label: 'Background', options: ['muted', 'page', 'surface'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// Motion (theme section styles): each scale's marks fill from the start as it comes into view, where the browser supports
// scroll-driven animation and the shopper hasn't asked for reduced motion. The words are the value either way.
export const styles = `
@supports (animation-timeline:view()){@media (prefers-reduced-motion:no-preference){& .wn-meter>span{transform-origin:calc(50% - 50% * var(--uk-dir, 1)) center;animation:fill linear both;animation-timeline:view();animation-range:entry 0% cover 35%}}}
@keyframes fill{from{transform:scaleX(0)}}
`;

type Scale = { attribute?: string; low?: string; high?: string };
// The schema's defaults, for a template that leaves a field out (the renderer passes stored props as they are).
const SCALES: Scale[] = [
  { attribute: 'Body', low: 'Light', high: 'Full' },
  { attribute: 'Sweetness', low: 'Dry', high: 'Sweet' },
  { attribute: 'Acidity', low: 'Soft', high: 'Crisp' },
  { attribute: 'Tannin, Tannins', low: 'Silky', high: 'Firm' },
];
const NOTES = 'Nose, Aroma, Palate, Finish, Tasting notes';
const PAIRING = 'Food pairing, Pairing, Pairs with';
const SERVING = 'Serving temperature, Serve at, Decant, Glass, Drinking window, Drink by, Cellar until';
type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null; heading?: string; scales?: Scale[]; notes?: string; pairing?: string; serving?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const namesOf = (s: string | undefined) => String(s ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
type Attr = ProductData['attributes'][number];
const clean = (a: Attr | undefined) => (a && Array.isArray(a.values) ? a.values.filter((v) => typeof v === 'string' && v.trim() !== '') : []);
const find = (p: ProductData, name: string) => (Array.isArray(p.attributes) ? p.attributes : []).find((x) => x && (String(x.name).trim().toLowerCase() === name || String(x.id).toLowerCase() === name));
const firstAttr = (p: ProductData, names: string | undefined) => namesOf(names).map((n) => find(p, n)).find((a) => clean(a).length);

// Where a value sits on five steps, or null when it can't be told: a number out of 5 (or 10, or "n/m"), else a word.
const STEPS: [number, string[]][] = [
  [1, ['very light', 'very low', 'bone dry', 'very dry', 'very soft', 'delicate', 'none']],
  [2, ['light', 'low', 'dry', 'soft', 'mild', 'subtle', 'smooth', 'silky', 'lean', 'light-medium', 'medium-light', 'medium-low', 'medium-minus', 'off-dry', 'low-medium']],
  [3, ['medium', 'moderate', 'balanced', 'medium-dry', 'medium-bodied', 'semi-sweet', 'medium dry']],
  [4, ['medium-full', 'medium-high', 'medium-plus', 'medium-sweet', 'medium sweet', 'firm', 'crisp', 'lively', 'high-medium', 'structured']],
  [5, ['full', 'full-bodied', 'high', 'very high', 'sweet', 'rich', 'bold', 'intense', 'powerful', 'luscious', 'grippy']],
];
function stepOf(value: string): number | null {
  const v = value.trim().toLowerCase();
  const m = /^(\d+(?:[.,]\d+)?)\s*(?:(?:\/|of|out of)\s*(\d+))?$/.exec(v);
  if (m) {
    const n = Number(m[1].replace(',', '.'));
    const max = m[2] ? Number(m[2]) : n <= 5 ? 5 : 10;
    if (!Number.isFinite(n) || max <= 0 || n < 0 || n > max) return null;
    return Math.min(5, Math.max(1, Math.round((n / max) * 5)));
  }
  const word = v.replace(/\s+bodied$/, '-bodied').replace(/\s*\+$/, '-plus').replace(/\s*-\s*/g, '-');
  for (const [step, words] of STEPS) if (words.includes(word) || words.includes(v)) return step;
  return null;
}

// Small drawings for food, by kind, in the text color; a plate for anything else.
const FOODS: [RegExp, string][] = [
  [/beef|steak|lamb|venison|game|brisket|burger|ribs|red meat|veal|boar/i, 'meat'],
  [/chicken|poultry|turkey|duck|quail|pheasant|goose/i, 'bird'],
  [/fish|seafood|shellfish|oyster|salmon|tuna|crab|lobster|prawn|shrimp|scallop|sushi|mussel|cod/i, 'fish'],
  [/cheese|brie|cheddar|gouda|parmesan|comt|manchego|roquefort|goat/i, 'cheese'],
  [/pork|ham|charcuterie|salumi|sausage|bacon|prosciutto/i, 'pork'],
  [/pasta|pizza|risotto|bread|grain|noodle/i, 'grain'],
  [/vegetable|veg|mushroom|salad|herb|asparagus|tomato|truffle/i, 'leaf'],
  [/spic|curry|chili|chilli|thai|indian|szechuan|bbq|barbecue/i, 'spice'],
  [/dessert|chocolate|cake|tart|fruit|pastry|cream|caramel|pie/i, 'sweet'],
];
const DRAWN: Record<string, ReactNode> = {
  meat: <><path d="M6.5 14.5c-2-3 0-8.5 5.5-9.5 5-1 8 2.5 7.5 6.5-.5 4.5-5 7.5-9 6.5" /><path d="M10.5 18c-1.5 1.5-4 1.5-5 .5s-1-3.5.5-5" /><circle cx="13.5" cy="10.5" r="2" /></>,
  bird: <><path d="M4 13c2 4 7 6 11 5s6-4.5 5-8" /><path d="M20 10c-1-3-4-5-7-4.5S8 8 7.5 10.5" /><path d="M7.5 10.5 4 13" /><path d="M15 18l1.5 3M12 18.5l.5 2.5" /></>,
  fish: <><path d="M3.5 12c3-4.5 8.5-6 13-3l4-3v12l-4-3c-4.5 3-10 1.5-13-3z" /><circle cx="8" cy="11" r=".8" /></>,
  cheese: <><path d="M3.5 15.5 13 6l7.5 4.5v6.5h-17z" /><path d="M3.5 15.5h17" /><circle cx="9" cy="13" r="1" /><circle cx="15.5" cy="12.5" r="1.3" /></>,
  pork: <><ellipse cx="12" cy="13" rx="7.5" ry="5.5" /><ellipse cx="12" cy="14" rx="2.6" ry="1.8" /><path d="M7 8.5 6 5.5l3 1.5M17 8.5l1-3-3 1.5" /></>,
  grain: <><path d="M12 21V9" /><path d="M12 9c-2.5-1-3.5-3-3-5.5 2.5.5 3.5 2.5 3 5.5zM12 13c-2.5-1-4.5-.5-6 1.5 2.5 1 4.5.5 6-1.5zM12 13c2.5-1 4.5-.5 6 1.5-2.5 1-4.5.5-6-1.5zM12 17c-2.5-1-4.5-.5-6 1.5 2.5 1 4.5.5 6-1.5zM12 17c2.5-1 4.5-.5 6 1.5-2.5 1-4.5.5-6-1.5z" /></>,
  leaf: <><path d="M5 19C5 10.5 10 5 20 5c0 10-5.5 15-13.5 15" /><path d="M5 19l7.5-7.5" /></>,
  spice: <><path d="M14 6c3 0 6 3 6 7 0 5-6 7-10 7s-6-2-6-4c0-3 4-3 6-6s1-4 4-4z" /><path d="M14 6c0-2 1-3 2.5-3.5" /></>,
  sweet: <><path d="M4 19h16" /><path d="M5.5 19 7 11h10l1.5 8" /><path d="M7 11c0-3 2-5 5-5s5 2 5 5" /><path d="M12 6V4" /></>,
  plate: <><circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="4" /><path d="M2.5 5v5M4 5v5M2.5 10h1.5M3.2 10v9M21 5c-1.5 1-2 3-2 5h2v9" /></>,
};
function FoodMark({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {DRAWN[kind] ?? DRAWN.plate}
    </svg>
  );
}


// The profile scales (only those the product has), then the notes, the pairing and the serving facts. Two columns on
// wide screens (profile beside the notes), one on a phone.
export default function TastingNotes(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return null;
  const scales = (p.scales ?? SCALES).flatMap((s) => {
    const a = s && firstAttr(item, s.attribute);
    if (!a) return [];
    const value = clean(a).join(', ');
    return [{ name: a.name, value, step: clean(a).length === 1 ? stepOf(value) : null, low: s.low ?? '', high: s.high ?? '' }];
  });
  const notes = namesOf(p.notes ?? NOTES).map((n) => find(item, n)).filter((a, i, all): a is Attr => !!a && clean(a).length > 0 && all.indexOf(a) === i);
  const pairing = firstAttr(item, p.pairing ?? PAIRING);
  const foods = pairing ? clean(pairing).flatMap((v) => v.split(/\s*[;,]\s*/)).filter(Boolean).slice(0, 10) : [];
  const serving = namesOf(p.serving ?? SERVING).map((n) => find(item, n)).filter((a, i, all): a is Attr => !!a && clean(a).length > 0 && all.indexOf(a) === i);
  if (!scales.length && !notes.length && !foods.length && !serving.length) return null;
  const title = p.heading || t('tasting.title');
  const tone = p.tone ?? 'muted';
  const background = tone === 'muted' ? 'var(--uk-color-muted-bg)' : tone === 'surface' ? 'var(--uk-color-surface)' : undefined;
  const left = scales.length ? (
    <div>
      {t('tasting.profile') ? <h3 style={{ margin: '0 0 var(--uk-space-4)', fontSize: 11.5, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{t('tasting.profile')}</h3> : null}
      <ul style={{ display: 'grid', gap: 'var(--uk-space-5)', margin: 0, padding: 0, listStyle: 'none' }}>
        {scales.map((s, i) => (
          <li key={i}>
            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, margin: '0 0 8px' }}>
              <span style={{ fontWeight: 600, color: 'var(--uk-color-heading)' }}>{s.name}</span>
              <span style={{ fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-accent-text, var(--uk-color-accent))', textAlign: 'end' }}><bdi>{s.value}</bdi></span>
            </p>
            {s.step ? (
              <>
                <span className="wn-meter" aria-hidden="true" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} style={{ height: 6, borderRadius: 1, background: n <= s.step! ? 'var(--uk-color-accent)' : 'var(--uk-color-line-strong)', opacity: n <= s.step! ? 1 : 0.55 }} />
                  ))}
                </span>
                {s.low || s.high ? (
                  <span aria-hidden="true" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>
                    <span>{s.low}</span><span>{s.high}</span>
                  </span>
                ) : null}
              </>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  ) : null;
  const right = notes.length || foods.length || serving.length ? (
    <div style={{ display: 'grid', gap: 'var(--uk-space-6)', alignContent: 'start' }}>
      {notes.length ? (
        <dl style={{ display: 'grid', gap: 'var(--uk-space-4)', margin: 0 }}>
          {notes.map((a) => (
            <div key={a.id}>
              <dt style={{ margin: 0, fontSize: 11.5, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{a.name}</dt>
              <dd style={{ margin: '6px 0 0', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-xl)', lineHeight: 1.4, color: 'var(--uk-color-heading)' }}><bdi>{clean(a).join(', ')}</bdi></dd>
            </div>
          ))}
        </dl>
      ) : null}
      {foods.length ? (
        <div>
          <h3 style={{ margin: '0 0 var(--uk-space-3)', fontSize: 11.5, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{pairing?.name || t('tasting.pairing')}</h3>
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: 0, padding: 0, listStyle: 'none' }}>
            {foods.map((f, i) => (
              <li key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, paddingBlock: 8, paddingInline: '10px 14px', borderRadius: 'var(--uk-radius-pill)', border: '1px solid var(--uk-color-line-strong)', background: 'var(--uk-color-bg)', fontSize: 'var(--uk-text-sm)' }}>
                <span style={{ display: 'inline-grid', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><FoodMark kind={FOODS.find(([re]) => re.test(f))?.[1] ?? 'plate'} /></span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {serving.length ? (
        <div>
          {t('tasting.serving') ? <h3 style={{ margin: '0 0 var(--uk-space-3)', fontSize: 11.5, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{t('tasting.serving')}</h3> : null}
          <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 'var(--uk-space-4)', margin: 0 }}>
            {serving.map((a) => (
              <div key={a.id} style={{ paddingInlineStart: 12, borderInlineStart: '2px solid var(--uk-color-line-strong)' }}>
                <dt style={{ fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>{a.name}</dt>
                <dd style={{ margin: '2px 0 0', fontWeight: 600, color: 'var(--uk-color-heading)' }}><bdi>{clean(a).join(', ')}</bdi></dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </div>
  ) : null;
  return (
    <section style={{ padding: 'var(--uk-section-sm) 0', background, ...sectionColours(p) }}>
      <Container>
        {title ? <Heading level={2} size="lg">{title}</Heading> : null}
        <div className={left && right ? 'uk-split' : undefined} style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.25fr)', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'start', marginTop: 'var(--uk-space-6)' }}>
          {left}
          {right}
        </div>
      </Container>
    </section>
  );
}
