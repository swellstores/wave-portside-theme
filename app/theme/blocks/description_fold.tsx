import type { SectionContext, Translate } from 'ui-kit';
import { Icon, RichText, sectionProduct } from 'ui-kit';

// The product's description folded under "About this wine" (Store text), open at first; with collapsible rows next to it,
// one ruled list (the section's ProductInfo rows draw the rule above). Nothing without a description.
export const schema = { label: 'Description (folded)', icon: 'text', fields: [] } as const;

type Props = { t: Translate; section?: SectionContext };

export default function DescriptionFold({ t, section }: Props) {
  const item = sectionProduct(section);
  if (!item?.description.length || !t('wine.about')) return null;
  return (
    <div>
      <details className="uk-disclosure" open>
        <summary>{t('wine.about')}<Icon name="chevron" size={18} /></summary>
        <div style={{ fontSize: 'var(--uk-text-md)' }}><RichText value={item.description} /></div>
      </details>
    </div>
  );
}
