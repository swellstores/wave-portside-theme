import type { SectionContext } from 'ui-kit';
import { AppEmbed, sectionProduct } from 'ui-kit';

// A reviews app's widget for the product (an installed app's embed, named by its app id and block). Empty: nothing.
export const schema = {
  label: 'Reviews app',
  icon: 'star',
  fields: [
    { id: 'app', type: 'text', label: 'App id', help: 'Take it from the app\'s embeds.' },
    { id: 'block', type: 'text', label: 'Block' },
  ],
} as const;

type Props = { section?: SectionContext; app?: string; block?: string };

export default function ReviewsEmbed({ section, app, block }: Props) {
  const item = sectionProduct(section);
  if (!item || !app?.trim() || !block?.trim()) return null;
  return <AppEmbed app={app.trim()} block={block.trim()} props={{ product_id: item.id }} minHeight={160} />;
}
