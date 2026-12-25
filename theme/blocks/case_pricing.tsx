import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { pricesHiddenFor, sectionProduct } from 'ui-kit';

// Case pricing: Swell's guest quantity prices below the bottle price (from 2 bottles, a case of 6 or 12), each with its
// saving; the cart applies them. Nothing for a product without them.
export const schema = { label: 'Case pricing', icon: 'tag', fields: [] } as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext };

export default function CasePricing({ t, site, section }: Props) {
  const item = sectionProduct(section);
  if (!item || !t('wine.case_pricing') || pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page })) return null;
  const tiers = (Array.isArray(item.tiers) ? item.tiers : []).filter((x) => x && typeof x.min === 'number' && x.price && typeof x.price.formatted === 'string' && (!item.price || x.price.amount < item.price.amount));
  if (!tiers.length) return null;
  return (
    <div style={{ padding: 'var(--uk-space-4) var(--uk-space-5)', background: 'var(--uk-color-muted-bg)' }}>
      <h2 className="wn-small">{t('wine.case_pricing')}</h2>
      <ul style={{ display: 'grid', gap: 6, margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)' }}>
        {tiers.map((x, i) => (
          <li key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span>{x.max ? t('wine.tier_range', { min: x.min, max: x.max }) : t('wine.tier_from', { min: x.min })}</span>
            <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              {t('wine.each', { price: x.price.formatted })}
              {item.price && item.price.amount > 0 && t('wine.tier_save') ? <span style={{ marginInlineStart: 8, fontWeight: 400, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{t('wine.tier_save', { percent: Math.round((1 - x.price.amount / item.price.amount) * 100) })}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
