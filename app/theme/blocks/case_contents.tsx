import type { SectionContext, Translate } from 'ui-kit';
import { sectionProduct } from 'ui-kit';

// A bundle's items (a mixed case's bottles) in a framed box: how many of each, linked when sold on their own. Nothing
// for a product that isn't a bundle.
export const schema = { label: 'Bundle items', icon: 'package', fields: [] } as const;

type Props = { t: Translate; section?: SectionContext };

export default function CaseContents({ t, section }: Props) {
  const item = sectionProduct(section);
  if (!item?.bundle.length || !t('product.bundle')) return null;
  return (
    <div style={{ padding: 'var(--uk-space-5)', border: '1px solid var(--uk-color-line-strong)', outline: '1px solid var(--uk-color-line)', outlineOffset: -6 }}>
      <h2 className="wn-small">{t('product.bundle')}</h2>
      <ul style={{ display: 'grid', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
        {item.bundle.map((b, i) => (
          <li key={i} style={{ display: 'grid', gridTemplateColumns: '44px minmax(0, 1fr)', alignItems: 'baseline', gap: 8, paddingBottom: 8, borderBottom: i < item.bundle.length - 1 ? '1px solid var(--uk-color-line)' : undefined }}>
            <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-xl)', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{`${b.quantity}×`}</span>
            <span style={{ fontSize: 'var(--uk-text-md)' }}>{b.url ? <a href={b.url} style={{ color: 'inherit', textUnderlineOffset: 3 }}>{b.name}</a> : b.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
