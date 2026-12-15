# Portside

Portside is a free storefront theme for **Wave**, the Swell storefront app with a visual editor and an AI agent. It is built for wineries, distilleries, breweries and bottle shops that sell on taste and place. Its look is warm paper, deep claret and a high-contrast serif, with arched frames, double rules and round seals, like a well-made label.

![Portside on a desktop screen](assets/preview.png)

- Listing copy (the Swell Theme Store page): [`DESCRIPTION.md`](DESCRIPTION.md)
- The installable theme app: [`app/`](app)

## Using it

1. Install Portside from the Swell Theme Store. It is free.
2. Customize it in the Wave editor: click any section or line of text to change it, set fonts, colors, spacing and Portside's own settings in the Theme tab, or ask the AI agent for a change in plain words.
3. Publish when it's ready. Until then every change stays a draft.

Portside reads the store's own Swell data (products and their attributes, quantity prices, bundles, subscription plans, up-sells, categories, content pages, menus, the blog and store details), so set those up in the Swell dashboard first. Cards, tasting notes and filters read product attributes by name (Region, Vintage, Varietal, Score, Body and the like), so add those to your products. Shoppers check out on Swell's hosted checkout.

## What's inside

Portside is the wine and spirits one of Swell's free themes: bottles, tasting notes, clubs, mixed cases and the cellar door. Its own sections:

- `cellar_hero`: the home page opening, three ways: the words beside a photo in an arched frame (a drawing of cellar arches and a bottle until there is a photo), a full-width photo with the words over it, or the words in a framed label with no photo
- `shop_by`: categories as tiles in arched, square or round frames, each with its own photo and name
- `bottle_grid`: products as tall bottle cards: a line of attributes above the name (region, vintage), the varietal in italic, a score seal, the price and quick add; on category and search pages, the count, sort, quick filter chips, filters beside the list (region, varietal and vintage first, newest vintage on top) and pages
- `bottle_details`: the product page: a tall photo beside a column of blocks: the label, price, options, purchase options, quantity and Add to cart, case pricing from Swell's quantity prices, promises, the bottles in a mixed case, a details table, Pairs with (the up-sells) and the description
- `tasting_notes`: a bottle's tasting notes from its attributes: five-step scales (body, sweetness, acidity, tannin or any attribute you name), nose, palate and finish, food pairings with small drawings, and serving facts such as drinking window
- `club_tiers`: club tiers from a club product's subscription plans, or one club product per tier: price, how often, deliveries, benefits and a Join button that adds the club with that plan; a featured tier, How it works steps and a comparison table
- `club_banner`: a band that points to the club page, with an optional photo in an arch
- `mixed_cases`: bundle products as case cards with the bottle count, summary, price and quick add, beside an optional Mix your own case panel in your words
- `maker_story`: the maker's story: a photo in an arched, square or round frame, the text, a pull quote, a signature and up to four facts
- `milestones`: a timeline of years and what happened
- `awards_row`: awards and press as round seals or a list, each with what gave it, the year, the wine and an optional link
- `events_list`: events and tastings from your own list or an Events blog (each post tagged with its date), upcoming first and past ones hidden, with room for a bookings app's form
- `visit_us`: the cellar door: a photo, the address, opening hours, a directions link, the store's phone and email, tastings and tours with their prices, and a bookings app's form
- `page_banner`: a content page's title and text from Swell, in a framed label or beside a photo in an arch
- `shipping_notice`: a line above the footer: the countries the store ships to, your delivery note and a closing note such as "Please enjoy responsibly"

Its own templates are home, product, club product, collection, search, cart, not found and password, plus About, Club, Contact and Events page layouts; its own Header group holds the announcement bar and a centered header, and its own Footer group the shipping note above a dark footer with an email sign-up. Its own blocks fill the product page's column: the label, case pricing, the bundle's bottles, the details table, promises, a folded description, the quantity box and a reviews app's widget. Its theme settings (`theme/config/settings_content.json`) cover: age confirmation (on by default; the minimum age, how long a Yes is remembered and where No goes); the bottle cards' attribute lines, second photo on hover, quick add and sale and sold-out marks; the score seal's attribute; the quantity box; a sticky header; what happens after adding to the cart; Powered by Swell. Its colors, fonts and style choices are in `theme/config/settings.json`.

The age confirmation prompt (`theme/layout.tsx`) is a courtesy prompt, not age verification. Portside adds no JavaScript of its own: quick add, filters and Join are plain links and forms.

## How it's built

Portside is built on Swell's shared theme core, like every Wave theme. The core provides the sections every theme has (header, footer, cart, account, search, blog, policies and the rest) and Store text, and every theme must show a Header and a Footer group on every page; Portside adds its own sections, templates, settings and design over it. `app/` is the assembled theme, built from the core and the files here; change Portside's own files and rebuild it, never edit `app/` by hand.

How a section is written, the repository layout and how a theme is assembled are the same for every theme on the core: see the README of [Tide](https://github.com/swellstores/wave-tide-theme), Swell's first free theme.

## License

Portside is open source under the MIT license (`LICENSE`).
