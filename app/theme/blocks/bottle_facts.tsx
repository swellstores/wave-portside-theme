import type { ProductData, SectionContext, Translate } from 'ui-kit';
import { sectionProduct } from 'ui-kit';

// The details table: the product's attributes named here, in this order (empty: every attribute), each with its values.
// Nothing without any.
export const schema = {
  label: 'Details table',
  icon: 'list',
  fields: [
    { id: 'facts', type: 'text', label: 'Attribute names', help: 'Enter them in the order to show them. Leave empty to show every attribute.', default: 'Region, Appellation, Country, Varietal, Grape, Vintage, Age, Cask, ABV, Alcohol, Volume, Bottle size, Closure, Farming, Producer' },
  ],
} as const;

type Props = { t: Translate; section?: SectionContext; facts?: string };
type Attr = ProductData['attributes'][number];
const clean = (a: Attr | undefined) => (a && Array.isArray(a.values) ? a.values.filter((v) => typeof v === 'string' && v.trim() !== '') : []);

export default function BottleFacts({ t, section, facts }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const wanted = String(facts ?? 'Region, Appellation, Country, Varietal, Grape, Vintage, Age, Cask, ABV, Alcohol, Volume, Bottle size, Closure, Farming, Producer').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const attrs = (Array.isArray(item.attributes) ? item.attributes : []).filter((a) => a && clean(a).length);
  const list = wanted.length
    ? wanted.map((n) => attrs.find((a) => String(a.name).trim().toLowerCase() === n || String(a.id).toLowerCase() === n)).filter((a, i, all): a is Attr => !!a && all.indexOf(a) === i)
    : attrs;
  if (!list.length) return null;
  return (
    <div>
      {t('wine.details') ? <h2 className="wn-small">{t('wine.details')}</h2> : null}
      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', margin: 0, borderTop: '1px solid var(--uk-color-line)' }}>
        {list.map((a) => (
          <div key={a.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.3fr)', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--uk-color-line)', marginInlineEnd: 'var(--uk-space-5)' }}>
            <dt style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{a.name}</dt>
            <dd style={{ margin: 0, fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}><bdi>{clean(a).join(', ')}</bdi></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
