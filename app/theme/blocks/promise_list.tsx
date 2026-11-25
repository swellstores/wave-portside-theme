import { Icon } from 'ui-kit';

// The merchant's promises under the button (shipping, who signs for it), each with an icon. Only what the merchant
// writes; nothing without any.
export const schema = {
  label: 'Promises',
  icon: 'list',
  fields: [
    {
      id: 'points', type: 'list', label: 'Promises', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'gift', 'clock', 'shield', 'return', 'leaf', 'check'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
      default: [],
    },
  ],
} as const;

const ICONS = ['truck', 'gift', 'clock', 'shield', 'return', 'leaf', 'check'] as const;
type PointIcon = (typeof ICONS)[number];
type Props = { points?: { icon?: string; text?: string }[] };

export default function PromiseList({ points }: Props) {
  const list = (points ?? []).filter((pt) => pt && pt.text);
  if (!list.length) return null;
  return (
    <ul style={{ display: 'grid', gap: 10, margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
      {list.map((pt, i) => (
        <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ flex: 'none', display: 'inline-grid', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><Icon name={(ICONS as readonly string[]).includes(pt.icon ?? '') ? (pt.icon as PointIcon) : 'check'} size={18} /></span>
          {pt.text}
        </li>
      ))}
    </ul>
  );
}
