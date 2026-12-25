import type { PostList, SiteInfo, Translate } from 'ui-kit';
import { AppEmbed, Container, Heading, Image, safeUrl, sectionColours } from 'ui-kit';

// Events and tastings as content: the merchant's own list (a date, time, place, a few words and a link), and/or the posts
// of a blog (an "Events" blog in Swell: each post is an event, tagged with its date, e.g. 2026-12-05). Upcoming events
// come first, by date; past ones are hidden unless the merchant keeps them. A bookings app's form (an installed app's
// embed, such as a tastings and tours app) can sit under the list: it books, the theme only shows it.
export const schema = {
  label: 'Events and tastings',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Events & tastings' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    {
      id: 'items', type: 'list', label: 'Events', max: 12,
      item: [
        { id: 'date', type: 'text', label: 'Date', help: 'Write it as YYYY-MM-DD.' },
        { id: 'time', type: 'text', label: 'Time', help: 'For example, 6–9 pm.' },
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'place', type: 'text', label: 'Place' },
        { id: 'text', type: 'textarea', label: 'Text' },
        { id: 'link_label', type: 'text', label: 'Link label', help: 'For example, Book a seat.' },
        { id: 'href', type: 'url', label: 'Link' },
      ],
      default: [],
    },
    { id: 'posts', type: 'blog_posts', label: 'Or: posts from a blog', help: 'Tag each post with its date. For example, 2026-12-05.', max: 12 },
    { id: 'past', type: 'select', label: 'Past events', options: ['hide', 'show'], default: 'hide' },
    { id: 'empty', type: 'select', label: 'With nothing coming up', options: ['say so', 'hide the section'], default: 'say so' },
    { id: 'booking_app', type: 'text', label: 'Bookings app: app id', help: 'Take it from the app\'s embeds. Leave empty for none.' },
    { id: 'booking_block', type: 'text', label: 'Bookings app: block' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Item = { date?: string; time?: string; title?: string; place?: string; text?: string; link_label?: string; href?: string };
type Props = {
  t: Translate; site?: SiteInfo; eyebrow?: string; heading?: string; intro?: string; items?: Item[]; posts?: PostList | null; past?: string; empty?: string;
  booking_app?: string; booking_block?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

type Event = { key: string; at: number | null; iso: string; time: string; title: string; place: string; text: string; label: string; link: { href: string | undefined }; image: { url: string; alt: string } | null };

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
// A YYYY-MM-DD day as the end of that day (UTC), else null.
function dayOf(v: string | undefined): number | null {
  const m = DATE_RE.exec(String(v ?? '').trim());
  if (!m) return null;
  const at = Date.UTC(+m[1], +m[2] - 1, +m[3], 23, 59, 59);
  return Number.isNaN(at) ? null : at;
}
function parts(at: number, locale: string) {
  const d = new Date(at);
  const make = (tag: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(tag, { ...o, timeZone: 'UTC' }).format(d);
  const say = (o: Intl.DateTimeFormatOptions) => {
    try {
      return make(locale || 'en-US', o);
    } catch {
      return make('en-US', o);
    }
  };
  return { day: say({ day: 'numeric' }), month: say({ month: 'short' }), weekday: say({ weekday: 'short' }), full: say({ dateStyle: 'full' }) };
}

export default function EventsList(p: Props) {
  const { t } = p;
  const locale = p.site?.locale ?? '';
  const now = Date.now();
  const own: Event[] = (p.items ?? []).filter((x) => x && x.title).map((x, i) => ({
    key: `i${i}`, at: dayOf(x.date), iso: String(x.date ?? '').trim(), time: x.time ?? '', title: x.title ?? '', place: x.place ?? '', text: x.text ?? '',
    label: x.link_label ?? '', link: { href: safeUrl(x.href) }, image: null,
  }));
  const posts: Event[] = (Array.isArray(p.posts?.items) ? p.posts!.items : []).filter((x) => x && x.title).map((x) => {
    const tag = (Array.isArray(x.tags) ? x.tags : []).find((g) => DATE_RE.test(String(g).trim())) ?? '';
    return {
      key: `p${x.id}`, at: dayOf(tag), iso: tag, time: '', title: x.title, place: '', text: x.summary ?? '', label: t('events.more'), link: { href: safeUrl(x.url) },
      image: x.image ? { url: x.image.url, alt: '' } : null,
    };
  });
  const events = [...own, ...posts]
    .filter((e) => p.past === 'show' || e.at === null || e.at >= now)
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (a.e.at ?? Infinity) - (b.e.at ?? Infinity) || a.i - b.i)
    .map(({ e }) => e);
  const booking = p.booking_app && p.booking_block ? { app: p.booking_app.trim(), block: p.booking_block.trim() } : null;
  if (!events.length && !booking && p.empty === 'hide the section') return null;
  const heading = p.heading ?? 'Events & tastings';
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-md) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 'var(--uk-space-6)' }}>
          <div style={{ maxWidth: 680 }}>
            {p.eyebrow ? <p className="uk-eyebrow">{p.eyebrow}</p> : null}
            {heading ? <Heading level={2}>{heading}</Heading> : null}
            {p.intro ? <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{p.intro}</p> : null}
          </div>
        </div>
        {events.length ? (
          <ul style={{ display: 'grid', margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line-strong)' }}>
            {events.map((e) => {
              const d = e.at !== null ? parts(e.at, locale) : null;
              return (
                <li key={e.key} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: 'clamp(16px, 3vw, 40px)', alignItems: 'start', padding: 'var(--uk-space-5) 0', borderBottom: '1px solid var(--uk-color-line)' }}>
                  {d ? (
                    <time dateTime={e.iso} style={{ display: 'grid', justifyItems: 'center', alignContent: 'center', width: 76, minHeight: 84, padding: '8px 4px', border: '1px solid var(--uk-color-line-strong)', outline: '1px solid var(--uk-color-line)', outlineOffset: -5, textAlign: 'center', lineHeight: 1 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{d.weekday}</span>
                      <span style={{ margin: '6px 0 4px', fontFamily: 'var(--uk-font-heading)', fontSize: 32, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{d.day}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--uk-color-heading)' }}>{d.month}</span>
                      <span className="uk-visually-hidden">{d.full}</span>
                    </time>
                  ) : e.image ? (
                    <span className="uk-media" style={{ width: 76, aspectRatio: '1 / 1' }}><Image src={e.image.url} alt="" width={152} height={152} sizes="76px" /></span>
                  ) : <span aria-hidden="true" style={{ width: 76 }} />}
                  <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
                    <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.2, color: 'var(--uk-color-heading)' }}>{e.title}</h3>
                    {e.time || e.place ? <p style={{ margin: 0, fontSize: 12.5, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{[e.time, e.place].filter(Boolean).join(' · ')}</p> : null}
                    {e.text ? <p style={{ margin: 0, maxWidth: '62ch', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{e.text}</p> : null}
                    {e.label && e.link.href ? <p style={{ margin: '4px 0 0' }}><a className="uk-link" href={e.link.href}>{e.label}<span className="uk-visually-hidden">{`: ${e.title}`}</span></a></p> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : t('events.empty') ? (
          <p style={{ margin: 0, padding: 'var(--uk-space-5) 0', borderTop: '1px solid var(--uk-color-line-strong)', borderBottom: '1px solid var(--uk-color-line)', color: 'var(--uk-color-text-muted)' }}>{t('events.empty')}</p>
        ) : null}
        {booking ? (
          <div style={{ marginTop: 'var(--uk-space-7)' }}>
            {t('visit.book') ? <h3 style={{ margin: '0 0 var(--uk-space-4)', fontFamily: 'var(--uk-font-heading)', fontWeight: 'var(--uk-font-heading-weight, 400)', fontSize: 'var(--uk-heading-sm)', color: 'var(--uk-color-heading)' }}>{t('visit.book')}</h3> : null}
            <AppEmbed app={booking.app} block={booking.block} minHeight={320} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}
