import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { pricesHiddenFor, ProductQuantity, sectionProduct } from 'ui-kit';

// The quantity box, unless the theme setting Quantity box is off.
export const schema = { label: 'Quantity (with the Quantity box theme setting on)', icon: 'block', fields: [] } as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext };

export default function QuantityBox({ t, site, section }: Props) {
  if (site?.theme_settings?.quantity_box === false) return null;
  return (
    <ProductQuantity
      product={sectionProduct(section)} label={t('common.quantity')}
      pricesHidden={pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page })}
    />
  );
}
