import type { ReactNode } from 'react';
import type { ImageData, SiteInfo, Translate } from 'ui-kit';
import { AppEmbed, Container, Heading, Icon, Image, safeUrl, sectionColours, telHref } from 'ui-kit';

// The cellar door, tasting room or taproom: a photo beside the address, opening hours, the store's phone and email (from
// its settings), a directions link, what the merchant pours (tastings and tours with their own prices and times), and a
// bookings app's form when one is installed. Swell holds no address or hours for a tasting room, so those are written
// here; the phone and email are never typed here.
export const schema = {
  label: 'Visit us',
  fields: [
    { id: 'image', type: 'image', label: 'Photo' },
    { id: 'shape', type: 'select', label: 'Frame', options: ['arch', 'square'], default: 'arch' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Visit the cellar door' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'address', type: 'textarea', label: 'Address', help: 'Put each line of the address on its own line.' },
    { id: 'hours', type: 'textarea', label: 'Opening hours', help: 'Put each day or time on its own line.' },
    { id: 'map_href', type: 'url', label: 'Directions link', help: 'Use a maps address.' },
    { id: 'contact', type: 'select', label: 'The store\'s phone and email', options: ['show', 'hide'], default: 'show' },
    {
      id: 'offerings', type: 'list', label: 'Tastings and tours', max: 6,
      item: [
        { id: 'name', type: 'text', label: 'Name' },
        { id: 'detail', type: 'text', label: 'Price and time', help: 'For example, $25 · 45 min.' },
        { id: 'text', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
    { id: 'offerings_heading', type: 'text', label: 'Tastings heading', default: 'Tastings' },
    { id: 'booking_app', type: 'text', label: 'Bookings app: app id', help: 'Take it from the app\'s embeds. Leave empty for none.' },
    { id: 'booking_block', type: 'text', label: 'Bookings app: block' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; image?: ImageData | null; shape?: string; eyebrow?: string; heading?: string; text?: string; address?: string; hours?: string; map_href?: string; contact?: string;
  offerings?: { name?: string; detail?: string; text?: string }[]; offerings_heading?: string; booking_app?: string; booking_block?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const lines = (text: string | undefined) => String(text ?? '').split('\n').map((x) => x.trim()).filter(Boolean);

function Row({ icon, label, children }: { icon: 'pin' | 'clock' | 'phone' | 'mail'; label?: string; children?: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '28px minmax(0, 1fr)', gap: 12, alignItems: 'start' }}>
      <span style={{ display: 'inline-grid', marginTop: 2, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><Icon name={icon} size={20} /></span>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
        {label ? <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{label}</span> : null}
        {children}
      </div>
    </div>
  );
}

export default function VisitUs(p: Props) {
  const { t } = p;
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  const address = lines(p.address);
  const hours = lines(p.hours);
  const offerings = (p.offerings ?? []).filter((o) => o && o.name);
  const store = p.site?.store;
  const phone = p.contact !== 'hide' ? store?.support_phone ?? null : null;
  const email = p.contact !== 'hide' ? store?.support_email ?? null : null;
  const call = { href: telHref(phone) };
  const write = { href: email ? safeUrl(`mailto:${email}`) : undefined };
  const map = { href: safeUrl(p.map_href) };
  const booking = p.booking_app && p.booking_block ? { app: p.booking_app.trim(), block: p.booking_block.trim() } : null;
  const heading = p.heading ?? 'Visit the cellar door';
  const offeringsHeading = p.offerings_heading ?? 'Tastings';
  if (!heading && !p.text && !address.length && !hours.length && !offerings.length && !booking && !image) return null;
  const arch = p.shape !== 'square';
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-md) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.1fr)', gap: 'clamp(40px, 7vw, 104px)', alignItems: 'start' }}>
          <div className="uk-media" style={{ position: 'relative', width: '100%', maxWidth: 520, justifySelf: 'center', aspectRatio: '4 / 5', borderRadius: arch ? '999px 999px 0 0' : 0 }}>
            {image ? <Image image={image} sizes="(max-width: 900px) 100vw, 42vw" /> : <svg width="0" height="0" aria-hidden="true" />}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-6)' }}>
            <div>
              {p.eyebrow ? <p className="uk-eyebrow">{p.eyebrow}</p> : null}
              {heading ? <Heading level={2}>{heading}</Heading> : null}
              {p.text ? <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)', lineHeight: 1.6, color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{p.text}</p> : null}
            </div>
            {address.length || hours.length || call.href || write.href ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 'var(--uk-space-5)', paddingTop: 'var(--uk-space-5)', borderTop: '1px solid var(--uk-color-line)' }}>
                {address.length ? (
                  <Row icon="pin" label={t('contact.address')}>
                    <address style={{ fontStyle: 'normal', lineHeight: 1.6 }}>{address.map((l, i) => <span key={i} style={{ display: 'block' }}><bdi>{l}</bdi></span>)}</address>
                    {map.href && t('visit.directions') ? <a className="uk-link" href={map.href} style={{ justifySelf: 'start', marginTop: 6 }}>{t('visit.directions')}</a> : null}
                  </Row>
                ) : null}
                {hours.length ? (
                  <Row icon="clock" label={t('contact.hours')}>
                    <span style={{ display: 'grid', lineHeight: 1.6 }}>{hours.map((l, i) => <span key={i}>{l}</span>)}</span>
                  </Row>
                ) : null}
                {call.href && phone ? <Row icon="phone" label={t('common.phone')}><a href={call.href} style={{ color: 'inherit' }}><bdi>{phone}</bdi></a></Row> : null}
                {write.href && email ? <Row icon="mail" label={t('common.email')}><a href={write.href} style={{ color: 'inherit', overflowWrap: 'anywhere' }}>{email}</a></Row> : null}
              </div>
            ) : null}
            {offerings.length ? (
              <div>
                {offeringsHeading ? <h3 style={{ margin: '0 0 var(--uk-space-3)', fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', color: 'var(--uk-color-heading)' }}>{offeringsHeading}</h3> : null}
                <ul style={{ display: 'grid', margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line-strong)' }}>
                  {offerings.map((o, i) => (
                    <li key={i} style={{ padding: 'var(--uk-space-4) 0', borderBottom: '1px solid var(--uk-color-line)' }}>
                      <p style={{ display: 'flex', alignItems: 'baseline', gap: 12, margin: 0 }}>
                        <span style={{ fontWeight: 600, color: 'var(--uk-color-heading)' }}>{o.name}</span>
                        <span aria-hidden="true" style={{ flex: '1 1 12px', borderBottom: '1px dotted var(--uk-color-outline)', transform: 'translateY(-4px)' }} />
                        {o.detail ? <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-accent-text, var(--uk-color-accent))', flex: '0 1 auto', maxWidth: '60%', textAlign: 'end' }}>{o.detail}</span> : null}
                      </p>
                      {o.text ? <p style={{ margin: '4px 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{o.text}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
        {booking ? (
          <div style={{ marginTop: 'var(--uk-space-8)' }}>
            {t('visit.book') ? <h3 style={{ margin: '0 0 var(--uk-space-4)', fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-md)', color: 'var(--uk-color-heading)' }}>{t('visit.book')}</h3> : null}
            <AppEmbed app={booking.app} block={booking.block} minHeight={360} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}
