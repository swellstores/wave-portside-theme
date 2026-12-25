import { Fragment } from 'react';
import type { ReactNode } from 'react';
import type { ProductData, SectionContext, SiteInfo, Translate } from 'ui-kit';
import { Breadcrumbs, sectionProduct, Stars } from 'ui-kit';

// The bottle's label: the trail, a small capital line of its attributes (vintage and region), its name (the page's h1 on
// its own page, else an h2), a line under it (varietal), a score seal (the theme setting score_seal names the attribute)
// and its rating from a reviews app. The lines read the product's own attributes by name. Nothing outside a product
// section.
export const schema = {
  label: 'Label',
  icon: 'text',
  fields: [
    { id: 'facts_line', type: 'text', label: 'Line above the name', help: 'Enter attribute names in the order to show them.', default: 'Vintage, Region' },
    { id: 'subtitle', type: 'text', label: 'Line under the name', help: 'Enter an attribute name. The first one found is used.', default: 'Varietal, Grape, Style, Age' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext; facts_line?: string; subtitle?: string };

const namesOf = (s: string | undefined) => String(s ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
type Attr = ProductData['attributes'][number];
const clean = (a: Attr | undefined) => (a && Array.isArray(a.values) ? a.values.filter((v) => typeof v === 'string' && v.trim() !== '') : []);
const find = (p: ProductData, name: string) => (Array.isArray(p.attributes) ? p.attributes : []).find((x) => x && (String(x.name).trim().toLowerCase() === name || String(x.id).toLowerCase() === name));
const lineOf = (p: ProductData, names: string | undefined) => namesOf(names).map((n) => clean(find(p, n)).join(', ')).filter(Boolean);
const firstOf = (p: ProductData, names: string | undefined) => lineOf(p, names)[0] ?? '';

// A short rule each side of a small capital line, as on a label.
function LabelLine({ children }: { children: ReactNode }) {
  const rule = <span aria-hidden="true" style={{ flex: '0 0 24px', height: 1, background: 'currentColor', opacity: 0.45 }} />;
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '0 0 var(--uk-space-3)', fontSize: 12, fontWeight: 600, letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>
      {rule}<span>{children}</span>{rule}
    </p>
  );
}

// The name: the page's h1 on the product's own page, else an h2; large, but sized to the screen so long names stay calm.
function Title({ main, children }: { main: boolean; children?: string }) {
  return main
    ? <h1 className="uk-heading" style={{ margin: '0 0 .3em', fontSize: 'clamp(38px, 4.4vw, 60px)', lineHeight: 1.04 }}>{children}</h1>
    : <h2 className="uk-heading" style={{ margin: '0 0 .3em', fontSize: 'clamp(34px, 3.8vw, 52px)', lineHeight: 1.04 }}>{children}</h2>;
}

export default function BottleLabel({ t, site, section, facts_line, subtitle }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const line = lineOf(item, facts_line ?? 'Vintage, Region');
  const under = firstOf(item, subtitle ?? 'Varietal, Grape, Style, Age');
  const ts = site?.theme_settings ?? {};
  const score = firstOf(item, typeof ts.score_seal === 'string' ? ts.score_seal : 'Score, Awards');
  const rating = item.rating && item.rating.count > 0 && t('product.rating') ? item.rating : null;
  return (
    <div>
      <div style={{ marginBottom: 'var(--uk-space-4)' }}>
        <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, item.category, { name: item.name, url: item.url }]} label={t('navigation.breadcrumb')} />
      </div>
      {line.length ? <LabelLine>{line.map((x, i) => <Fragment key={i}>{i ? ' · ' : null}<bdi>{x}</bdi></Fragment>)}</LabelLine> : null}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--uk-space-4)' }}>
        <div style={{ minWidth: 0 }}>
          <Title main={own}>{item.name}</Title>
          {under ? <p style={{ margin: '-4px 0 0', fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-text-xl)', color: 'var(--uk-color-text-muted)' }}><bdi>{under}</bdi></p> : null}
        </div>
        {score ? (
          <span style={{
            flex: 'none', display: 'grid', placeItems: 'center', width: 72, height: 72, padding: 6, borderRadius: 999, textAlign: 'center', lineHeight: 1.05,
            boxShadow: '0 0 0 1px var(--uk-color-line-strong)', outline: '1px solid var(--uk-color-line-strong)', outlineOffset: -6,
            fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--uk-color-accent-text, var(--uk-color-accent))', overflowWrap: 'anywhere',
          }}>
            <bdi>{score.slice(0, 18)}</bdi>
          </span>
        ) : null}
      </div>
      {rating ? (
        <p style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 'var(--uk-space-3) 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
          <Stars average={rating.average} size={16} />
          {t('product.rating', { average: String(Math.round(rating.average * 10) / 10), count: String(rating.count) })}
        </p>
      ) : null}
    </div>
  );
}
