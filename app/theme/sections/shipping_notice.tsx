import type { SiteInfo, Translate } from 'ui-kit';
import { Container, countryNames, Icon, sectionColours } from 'ui-kit';

// A quiet line above the footer: where the store ships, from its own shipping countries in Swell, the merchant's words
// about delivery (limits to some states or regions are the merchant's to state: the theme enforces none), and a closing
// note such as "Please enjoy responsibly". Nothing here claims age checks or legal compliance.
export const schema = {
  label: 'Shipping note',
  fields: [
    { id: 'countries', type: 'select', label: 'Where the store ships', help: 'Taken from its shipping settings.', options: ['show', 'hide'], default: 'show' },
    { id: 'text', type: 'text', label: 'Delivery note', help: 'Write it in your own words. For example, limits by state.' },
    { id: 'note', type: 'text', label: 'Closing note', default: 'Please enjoy responsibly.' },
    { id: 'tone', type: 'select', label: 'Background', options: ['muted', 'page'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; countries?: string; text?: string; note?: string; tone?: string; background_colour?: string; text_colour?: string };

export default function ShippingNotice(p: Props) {
  const { t } = p;
  const codes = p.countries !== 'hide' && Array.isArray(p.site?.store.countries) ? p.site!.store.countries.filter((c) => typeof c === 'string' && c) : [];
  const where = codes.length === 1 ? t('shipping.ships_within', { country: countryNames(p.site?.locale)(codes[0]) }) : codes.length > 1 ? t('shipping.ships_to', { count: codes.length }) : '';
  const note = p.note ?? 'Please enjoy responsibly.';
  if (!where && !p.text && !note) return null;
  return (
    <aside aria-label={t('shipping.label') || undefined} style={{ padding: 'var(--uk-space-5) 0', overflowWrap: 'anywhere', background: p.tone === 'page' ? undefined : 'var(--uk-color-muted-bg)', borderTop: '1px solid var(--uk-color-line)', ...sectionColours(p) }}>
      <Container>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '8px 28px', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', textAlign: 'center' }}>
          {where || p.text ? (
            <p style={{ display: 'inline-flex', alignItems: 'center', gap: 10, margin: 0 }}>
              <span style={{ display: 'inline-grid', flex: 'none', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><Icon name="truck" size={20} /></span>
              <span>{[where, p.text].filter(Boolean).join('. ')}</span>
            </p>
          ) : null}
          {note ? <p style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-heading)' }}>{note}</p> : null}
        </div>
      </Container>
    </aside>
  );
}
