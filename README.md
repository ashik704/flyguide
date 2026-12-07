# Fly Guide Travel and Tours website

Static website built with [Astro](https://astro.build). The build output in `dist/` is plain HTML, CSS, JS and images, so it can be hosted anywhere.

## Requirements

- **Node.js 22.23.4 or newer** (Astro 7 refuses older versions). Install the current LTS from https://nodejs.org.

```bash
npm install
npm run dev       # local development at http://localhost:4321
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Before going live

1. **Domain.** The site is set up for `https://www.flyguide.in` (`SITE_URL` in `astro.config.mjs`, or the `SITE_URL` environment variable on the host). It is used for canonical URLs, the sitemap, `robots.txt`, `llms.txt`, Open Graph tags, structured data and the page links inside itinerary WhatsApp messages. If the domain changes, change it there and rebuild. Point both `flyguide.in` and `www.flyguide.in` at the host, with `flyguide.in` redirecting to `www`.
2. **Add social links.** Fill in `social` in `src/config/site.ts` (Instagram, WhatsApp channel, Facebook, YouTube). Empty links stay hidden. Filled links appear in the footer and contact page, and in the structured data (`sameAs`).
3. **Add the videos.** See "Photos and videos" below.
4. **Submit the sitemap.** Add the site to Google Search Console and Bing Webmaster Tools and submit `https://<domain>/sitemap-index.xml`.
5. **Google Business Profile.** Use the same name, address and phone numbers as the website (see `src/config/site.ts`), and link to the website.

## Where to edit content

| What | File |
| --- | --- |
| Phone numbers, email, address, WhatsApp number, founders, social links | `src/config/site.ts` |
| Destinations (text, best time, FAQs, photo) | `src/data/destinations.ts` |
| Itineraries (route, day plan, notes, photo) | `src/data/itineraries.ts` |
| Colours (the whole theme) | the top of `src/styles/global.css` |
| Services and the booking steps | `src/data/services.ts` |
| Home page FAQs | `src/data/faqs.ts` |
| Gallery captions | `src/data/gallery.ts` |
| Page layouts | `src/pages/*.astro` |

Founders' personal phone numbers and emails are stored in `src/config/site.ts` but hidden. Set `showPersonalContacts: true` to show them on the About page.

## Itineraries

The itineraries page (`/itineraries/`) and one page per itinerary are built from `src/data/itineraries.ts`. Prices are left out on purpose; visitors send the itinerary to WhatsApp and get a quote.

- **Add an itinerary:** copy an entry and change it. Give each place an id and its coordinates (in Google Maps, right-click a place to copy them), then list the place ids each day visits, in order. The route map, the route line on the card, the day highlighting and the WhatsApp message are all built from that.
- **Map labels:** `label` sets which side of the dot a place name sits (`n`, `s`, `e`, `w`, `ne`, ...). Names near the edge flip inwards on phones automatically; `labelSm` overrides the phone side if two names overlap. Places marked `minor` get a smaller label, hidden on phones.
- **Maps** are drawn at build time from Natural Earth coastline data (the `world-atlas` package): no map service, no API key, nothing loaded at runtime.
- **Overview map:** the itineraries page has a map with two tabs, Across India and Abroad (`src/components/ItineraryNetwork.astro`). `hub` and `hubLabel` in the data set where each trip sits on it.
- **The Enquire button** opens WhatsApp with the itinerary name, duration, route, the day titles and the page link, plus blank lines for dates and travellers.
- **Photos** are in `src/assets/itineraries/`. Replace a file with your own photo (same name) to use it instead, and update `credit` in the data file (for your own photos, the credit can simply say so).

### Photo credits

The itinerary photos are from Wikimedia Commons, used under their licences. Their credits are listed on the **Credits page** (`/credits/`, `src/pages/credits.astro`), which is linked by the small "Credits" link at the bottom of the footer. The pages themselves show no credit lines, to keep them clean. The Credits page builds its list from the data file, so it stays up to date. Keep the footer link: the licences need the credit to be findable.

| Itinerary | Photo | Author | Licence |
| --- | --- | --- | --- |
| Kashmir | Dal Lake, Srinagar | Dashrathgoyal85 | CC BY-SA 4.0 |
| Explore Kerala | Munnar tea garden | Joydeep Chakraborty | CC BY-SA 4.0 |
| Dubai | The Dubai Fountain and Burj Khalifa | Christian Raggini | CC0 |
| Europe | Ponte di Rialto, Venice | kallerna | CC BY-SA 4.0 |
| Goa | Lower Aguada Fort from Sinquerim | iMahesh | CC BY-SA 4.0 |
| Varanasi, Prayagraj and Ayodhya | Munshi Ghat, Varanasi | Marcin Białek | CC BY-SA 3.0 |
| Hyderabad | Charminar | Joydeep | CC BY-SA 3.0 |
| Bangalore | Vidhana Soudha | DeepanjanGhosh | CC BY-SA 4.0 |
| Thailand | Wat Arun, Bangkok | Diego Delso | CC BY-SA 3.0 |
| Malaysia | Petronas Towers | Marcin Konsek | CC BY-SA 4.0 |
| Vietnam | Golden Bridge, Ba Na Hills | DvTor8303 | CC0 |
| Lakshadweep | Agatti island | Asssagar | CC BY-SA 4.0 |
| Kochi day trip | Chinese fishing nets | Ingo Mehling | CC BY-SA 4.0 |

### Moving banner videos

On laptops and desktops (wider than 960px), every itinerary banner except Lakshadweep plays a short silent clip of the place behind the title. The text side is tinted dark so it stays readable, and the photo card fades away while the clip plays.

- **Files:** `public/videos/itineraries/<slug>.mp4`. Each is 8 to 12 seconds, 1600px wide (Varanasi 1280px), H.264 with no sound, and 0.8 to 2.6 MB. A plan can reuse another file with `file`. The last second fades into the first, so the loop has no visible jump.
- **Turning one on:** add `video: { author, source }` to the itinerary in `src/data/itineraries.ts` and put the file in that folder with the slug as its name. The banner and the Credits page pick it up. Remove the line to go back to the photo.
- **When it loads** (`src/scripts/trip-video.ts`): only after the visitor first moves the mouse, scrolls or presses a key, so it never slows the first paint or the speed scores. It plays only while the banner is on screen and the tab is visible.
- **No video** on phones and small tablets, with reduce motion, or with data saver: they keep the photo and download nothing.
- **Source:** clips are from Pixabay or Pexels, both free for business use with no credit required. They are still listed on the Credits page. When choosing a clip, use daytime shots only for the Eiffel Tower (its night lighting is protected), and avoid close-up faces, flags and big brand logos.

| Itinerary | Clip | Creator |
| --- | --- | --- |
| Kashmir | Dal Lake | Manmohan_Singh |
| Explore Kerala | Kerala hills (not Munnar itself) | anijom |
| Dubai | Burj Khalifa skyline, time-lapse | conghuynh8 |
| Europe | Eiffel Tower and the Seine, daytime | Yago_Trillo |
| Varanasi, Prayagraj and Ayodhya | Varanasi ghats from the Ganga | not shown on Pixabay |
| Thailand (both plans) | Bangkok temple roofs and skyline | Seaderen |
| Malaysia | Petronas Towers, aerial | fifthplanett |
| Vietnam | Golden Bridge, Ba Na Hills | TuânPhạm |
| Goa | Beach from a drone (Pexels) | kartik naik |
| Hyderabad | Charminar, aerial (Pexels) | Santhosh Peddi |
| Bangalore | City from a drone | ANBALAGAN |
| Munnar group trip | Munnar tea gardens in mist, aerial (Pexels) | RAHULKUMAR R |
| Kochi day trip | Fishing nets on the Kochi waterfront (Pexels) | The-Anh Pham |

Lakshadweep has no clip: Pixabay, Pexels, Mixkit, Coverr and Wikimedia Commons had no footage that is really Lakshadweep (only Maldives and other islands), so both plans keep the photo. A video from Fly Guide's own trips would fill the gap.

## Itineraries page: "Where our trips go" (3D tour)

Below the banner on /itineraries/, laptops and desktops (wider than 960px) get a held section: scrolling moves a camera from trip to trip across white 3D models on round plinths, joined by an orange dotted route. The left side shows the trip's name, length, summary and a link to its day plan. A "Skip to all trips" link and a "Scroll down" cue are on screen.

- **Files:** `src/components/TripTour.astro` (the order of trips and which model each one shows), `src/scripts/trip-tour.ts` (scroll and start-up) and `src/scripts/tour-scene.ts` (the 3D scene).
- **Models:**
  - Real models: Burj Khalifa and Petronas Towers (NanoRay, CC BY 4.0), Big Ben (Microsoft, CC BY 4.0) and the Eiffel Tower (CC0). Originals are in `models-source/` (see `SOURCES.txt`); the site uses `src/assets/models/landmarks.glb` (about 200 KB).
  - Real mountains: Kashmir (Gulmarg) and Munnar, from free terrain height data, in `src/assets/tour/*.bin`.
  - The others (Kochi net, Lakshadweep island, Goa lighthouse, Vidhana Soudha, Charminar, Varanasi temple, Wat Arun, Golden Bridge) are built from simple shapes in `tour-scene.ts`.
  - All credits are on the Credits page.
- **Loading:** three.js and the models load only after the visitor first scrolls or moves the mouse. A still picture (`src/assets/tour/tour-overview.jpg`, the opening view) shows until then. If the scene changes, recapture it.
- **Phones, small tablets and reduced motion:** a short band with the heading and the still picture, with no 3D download. Without WebGL the section is left out.
- **Speed:** matte materials, shadows redrawn only when moving to the next pair of stops, a picture drawn only while the camera moves, and a lower resolution on slow computers.

## Home page: the plane journey (hero and "How booking works")

On laptops and desktops (wider than 960px) the hero and the "How booking works" section share one 3D scene, held at the top of the screen behind both:

1. **Hero:** the Fly Guide 787 cruises over a cloud sea at blue dusk, with the headline, buttons and departure board on the left. The camera leans a little with the mouse, and a "Scroll down for more" cue sits at the bottom of the first screen.
2. **Scrolling down:** the hero text scrolls away while the plane stays on screen.
3. **"How booking works":** the section is held on screen, and each scroll plays the next step. The plane keeps flying in the distance above the boarding pass.
   - Step 1: the pass fills in (route, dates, travellers).
   - Step 2: "Flights", "Hotel" and "Day plan" appear.
   - Step 3: it is stamped CONFIRMED and the stub tears off.
   - Step 4: the pass makes way, the camera swoops in beside the plane, and it climbs off into the morning sun.
   - A "Scroll down to continue" cue with "Step 1 of 4" stays at the bottom until the end.
4. **Scrolling back up** plays everything in reverse.

Where things are:

- **Markup and styles:** the hero and the `.journey` wrapper in `src/pages/index.astro`; the booking section in `src/components/BoardingFlight.astro`. The step titles and texts come from `bookingSteps` in `src/data/services.ts`. The pass shows an example trip (Kochi to Kuala Lumpur, "2 adults, 2 children"); change it in the component.
- **The 3D scene:** `src/scripts/flight-scene.ts`, started by `src/scripts/journey.ts`, which feeds it one progress value. The hero takes the first 20% (`JOURNEY.hero`), and the booking steps take the rest.
  - The plane and camera paths are the `PLANE_POS`, `PLANE_ROT`, `CAM` and `AIM` keyframes.
  - The blue sky colours, from night to morning, are in `LOOKS`.
  - It draws only while on screen, at a modest resolution that drops further on slow computers, and at half the frame rate while nothing is moving.
- **The booking steps:** `src/scripts/boarding-flight.ts`, using [GSAP](https://gsap.com) ScrollTrigger, which is free for commercial sites. `STEP_AT` sets where each step starts.
- **Loading:** three.js, the plane model and GSAP load only after the visitor first moves the mouse, scrolls, touches or presses a key, so they don't slow down the first load. Until then, and for data saver or devices without WebGL, the hero shows a still picture of the same scene: `src/assets/brand/hero-plane.jpg`. If you change the scene's look, recapture that picture from the page (16:9, with the text hidden).
- **Phones and small tablets** (960px or less): no 3D and no held scroll. The hero shows the picture of the plane between the text and the departure board. "How booking works" is a light section where the pass fills in once when it comes into view. The 961px breakpoint is set in `index.astro`, `BoardingFlight.astro`, `journey.ts` and `boarding-flight.ts`; change them together.
- **Reduced motion:** the still picture, and the finished pass with all four steps.
- **Plane model:** `src/assets/models/flyguide-787.glb` (about 320 KB). It is the FlightGear Boeing 787-9 model from Flightradar24's collection, licensed under the GPL-2.0. It was converted to glTF 2.0, repainted in Fly Guide colours (the manufacturer and airline markings were removed) and compressed. Its credit is on the Credits page (`/credits/`), which links to `public/licenses/plane-model.txt` with the attribution, the list of changes and the licence text. **Keep both, and the footer link.** If you swap the model, update them to match the new one.
- **Earlier versions:**
  - `Desktop/flyguide-backup-2026-11-28` has the globe hero and the first scroll story.
  - `Desktop/flyguide-backup-2026-11-28-b` has the plane in the hero only, with a light booking section.
  - The old globe (`src/components/Globe.astro`, `src/scripts/globe-scene.ts`) is still in the project, unused.

## Home page welcome (the founders, then breaking glass)

When someone first opens the home page, Ajmal and Siyad greet them with their photos and positions. After about two seconds the picture cracks like a mirror and the pieces fall away, showing the home page that loaded underneath.

- **Files:** `src/components/WelcomeIntro.astro` (what it shows), `src/scripts/welcome-intro.ts` (the breaking glass), `src/data/team.ts` (photos). The positions come from `founders` in `src/config/site.ts`. The About page uses the same photos.
- **Photos:** `src/assets/team/ajmal.png` and `siyad.png`, with the background removed and the eyes at the same place in a 640x800 frame, so both look alike on the blue. Replace them with the same framing.
- **When it shows:** once per visit, on the home page only, and not when a link jumps to a section (`/#plan`). An inline script in the home page `<head>` decides before the first paint, so nothing flashes.
- **Getting past it:** a click breaks the glass where you click; a key, the wheel or a swipe breaks it at once; Skip is in the corner. The page under it doesn't scroll, and its 3D plane and videos wait until it is gone.
- **Reduce motion:** a short fade instead of the glass. If the script fails to load, the welcome hides itself after 6 seconds.
- **Speed:** the page loads underneath at the same time. The photos are 10 to 23 KB each and the script is 6 KB. The glass is one canvas: the welcome is copied onto it once and cut into pieces.

## Destinations: the world skyline and banner landmarks

- **On `/destinations/`:** a soft blue "world skyline" runs along the bottom of the screen, behind the content, and slides sideways as you scroll, like a trip around the world.
  - It is in the same order as the page: International (Maldives, Petronas Towers, Burj Khalifa, Wat Arun, the Pyramids and Sphinx, Eiffel Tower, Colosseum), then India (Taj Mahal, Hawa Mahal, Fort Aguada in Goa), then Kerala (Munnar tea hills, Wayanad, a Kumarakom houseboat).
  - Mountains move behind it, more slowly, with the Himalayas in the India part.
  - Files: `src/components/WorldSkyline.astro` and `src/scripts/world-skyline.ts`. The order and sizes are the `placed` list at the top of the component.
- **On each destination page:** its landmark stands faintly in the banner, between the text and the photo (on phones, behind the title). For example, Petronas Towers on Malaysia and the Pyramids on Egypt.
  - The mapping is `destinationLandmark` in `src/data/landmarks.ts`. `PageHero` takes a `landmark` prop.
- **The drawings** are in `src/data/landmarks.ts`. They were drawn for this site in code, with no outside artwork, so there are no licence conditions. They are built into the page, so nothing extra loads.
- **Speed:** only `transform` moves, in the same frame as the smooth scroll. With reduce motion the skyline stands still.

## Smooth scrolling and scroll animations

- **Lenis** (`src/scripts/smooth-scroll.ts`) smooths mouse-wheel and trackpad scrolling on every page.
- **Every scroll-linked animation listens through `onScroll()`** in that file. With Lenis on, each one runs in Lenis's own animation frame, right after the page moves, so it never lags a frame behind. This covers the background planes, the 3D plane journey, the booking steps (GSAP ScrollTrigger), the hero depth effect, the panorama and the destinations skyline.
- **Less extra smoothing:** because Lenis already smooths the scroll, these animations add only a little of their own (`smoothScrollOn()`).
- **New scroll animations should use `onScroll()`** rather than the browser's scroll event.
- **Touch screens and reduce motion:** Lenis stays off on touch screens and for visitors who prefer reduced motion. `onScroll()` then falls back to the normal scroll event.

## "From the sea to the snow" panorama

The home page has an illustrated sunset panorama (`src/components/SeaToSnow.astro`, motion in `src/scripts/sea-to-snow.ts`): island, backwaters, tea hills and snow peaks.

- Scrolling pans it from the sea to the mountains, the sun sets and a plane flies across; the mouse moves the layers in depth. On phones the scene stays pinned while it pans.
- The place markers link to itineraries; change them in the `spots` list at the top of the component.
- Motion runs only while the section is on screen. With reduced motion it is a still panorama that can be swiped sideways.

## Colours

The theme is blue and purple (from the blue Fly Guide logo) with the brand orange: light areas are a moving blue-to-lavender sky, dark areas run from deep blue to violet (`--grad-night`), and cards stay white. All colours are tokens at the top of `src/styles/global.css`; change them there to retheme every page. The "From the sea to the snow" panorama and the departure board in the home hero have their own colours in their components. The 3D hero scene has its own sky colours (`LOOKS` in `src/scripts/flight-scene.ts`), and the plane's paint is baked into the model.

**The moving background.** Behind every page is a fixed sky (markup in `src/layouts/Base.astro`, styles under "Living sky" in `global.css`):
- A blue gradient with four soft blue and violet glows, clouds drifting across, and three faint dotted flight routes. Each route has a small plane with a contrail that flies along it as you scroll: down moves it forward, up moves it back (`src/scripts/sky-planes.ts`).
- The glows are still on purpose: big moving layers made the browser redraw the whole screen on every frame, which made scrolling lag. Only the clouds and the little planes move, using transform only.
- While a full-screen section covers the sky (the home page hero), it is hidden and paused (`src/scripts/sky-cover.ts`). Mark such a section with `data-sky-cover`.
- Tinted bands (`.section--cloud`, `--grad-cloud`) are see-through white so the sky shows through them. Don't give a light section a solid background, or it will hide the sky.
- Dark areas get their own slow-moving blue and violet light: put `<span class="aurora" aria-hidden="true"></span>` as the first child of a dark section.
- The notches on the itinerary tickets and the enquiry form are real cut-outs, so they always match whatever is behind them.
- With "reduce motion" switched on it is a still sky.

**Keeping it smooth.** Animations that change `transform` or `opacity` of an HTML element are cheap. Animating SVG shapes (stroke dashes, opacity inside an SVG), box shadows or large areas makes the browser redraw on every frame, so the panorama's water lines and sparkles, the sun's glow pulse and the itineraries map pulse were changed or stopped for this reason. Keep new looping animations small, or use transform and opacity.

## Photos and videos

- **Photos:** put `.jpg`, `.png` or `.webp` files in `src/assets/gallery/`. They are resized and converted to AVIF/WebP at build time.
- **Videos:** put `.mp4` (H.264) or `.webm` files in `src/assets/videos/`. Keep each under about 20 MB. Phone videos should be compressed first, for example with HandBrake's "Fast 720p30" preset.
- Captions come from `src/data/gallery.ts`, keyed by file name. These names already have captions: `kumarakom-houseboat.mp4`, `goa-scuba.mp4`, `maldives-trip.mp4`. Any other file gets a caption made from its file name, e.g. `munnar-tea-gardens.jpg` → "Munnar tea gardens".
- Set `destination` on an entry to also show it on that destination's page.

Rebuild after adding files.

## Deploying

Upload or deploy the `dist/` folder. Caching and security headers are included for:

- **Netlify / Cloudflare Pages:** `public/_headers` (build command `npm run build`, output `dist`).
- **Vercel:** `vercel.json`.
- **Apache / cPanel / Hostinger:** `public/.htaccess` (upload the contents of `dist/`, including the hidden `.htaccess`, to `public_html`). It also redirects to HTTPS, so turn on SSL first.

Files in `/_astro/` have content hashes in their names, so they are cached for a year. HTML is revalidated on every visit, so updates show immediately.

## What is built in

- **SEO:** unique titles and descriptions, canonical URLs, Open Graph and Twitter cards, a sitemap, `robots.txt`, breadcrumbs, and `hreflang` for en-IN.
- **Structured data (JSON-LD):** TravelAgency with address, founders and contact points, WebSite, BreadcrumbList, FAQPage, Service, TouristDestination, ImageGallery, AboutPage and ContactPage.
- **AEO / GEO** (answer engines and AI assistants): question-style FAQs on the home page and every destination page, an "at a glance" facts block on the About page, `/llms.txt` with a plain summary of the business, and `robots.txt` that explicitly allows search and AI crawlers.
- **Performance:**
  - Static HTML, with about 5 KB of JavaScript on page load.
  - Images in responsive sizes, AVIF/WebP, lazy-loaded.
  - Self-hosted, preloaded fonts.
  - The 3D plane journey (three.js, the plane model and GSAP) loads only after the visitor first moves, scrolls or touches, and only on screens wider than 960px. A still picture of the same scene shows until then.
  - Sections below the fold use `content-visibility`.
  - The Google Map loads only when clicked.
  - Links are prefetched on hover.
- **3D entrances:** home page sections, and the cards on the listing pages, swing into place once as they scroll into view (`src/scripts/scroll3d.ts`, loaded on every page; mark an element with `data-s3d="rise"`, `swing-left`, `swing-right`, `flip` or `spin`). The animation runs on the GPU, so it stays smooth and does not flicker. Put `data-s3d` on a wrapper, not on a `data-tilt` card, because both move the element.
- **Cards that respond:** elements with `data-tilt` (`src/scripts/card-motion.ts`) light up with the class `.is-hot` under the mouse, with keyboard focus, and on phones while they cross the middle of the screen. `data-tilt` tilts strongly toward the mouse (destination cards), `data-tilt="soft"` tilts gently (itinerary tickets, text cards) and `data-tilt="flat"` only lights up (list rows). Each component's CSS says what `.is-hot` does (photo zoom, badge and icon pop, route dashes running). Add `<span class="card-light" aria-hidden="true"></span>` as a card's last child for the moving light and sheen (`global.css`). An itinerary card's small map redraws its route when the card is hovered.
- **Smooth scrolling:** mouse-wheel and trackpad scrolling is eased with [Lenis](https://github.com/darkroomengineering/lenis) (`src/scripts/smooth-scroll.ts`, loaded on every page). Touch screens keep native scrolling; it is off for reduced motion and inside the gallery lightbox.
- **Accessibility:** keyboard support, visible focus, reduced-motion support, alt text on all images, and form errors that are announced to screen readers.
- **Enquiries:** the trip form builds a WhatsApp message with the trip details, or an email as a fallback. No server is needed.

## Maintenance scripts

- `npm run globe:points`: regenerates `src/data/land-points.json` (the dots on the old globe, which is no longer on the home page).
- `npm run icons`: regenerates the favicons and app icons from `public/favicon.svg`.
- `src/assets/brand/hero-plane.jpg` is a still picture of the 3D hero scene. Recapture it if the scene's look changes.

## Trip form ("Get a fare or a holiday plan")

`src/components/TripEnquiry.astro`, on the home page and other pages. Visitors fill in their trip and press **Send on WhatsApp** (or **Send by email**): WhatsApp opens with the details typed out to Fly Guide's number.

- **Flight ticket:** One way / Round trip, and From / To with suggestions from every airport with passenger flights. That is about 4,000 airports in `public/data/airports.json`, from [OurAirports](https://ourairports.com/data/) (public domain), searched by `src/scripts/airport-picker.ts`. Local names work (Kozhikode, Cochin, Trivandrum, Bombay…), and Kerala, Gulf and other common airports come first.
- **Holiday package:** To suggests the holiday destinations instead; the return date is optional.
- **Calendar:** flatpickr (MIT), loaded after the page is ready (`src/scripts/trip-calendar.ts`). Past dates cannot be picked; on a round trip the return calendar opens next and the days between are shaded.
- **WhatsApp number** of the visitor: optional.
- **Email alert:** each enquiry is also emailed to Fly Guide by `functions/api/lead.ts` (a free Cloudflare Pages Function), in case the visitor never presses Send in WhatsApp. It needs a free [Resend](https://resend.com) account with flyguide.in verified, and the Cloudflare secret **`RESEND_API_KEY`** (Pages project > Settings > Variables and secrets). Optional: `LEAD_TO` (default flyguidetours@gmail.com) and `LEAD_FROM`. Without the key nothing is sent and the form works as before. For local testing with `wrangler pages dev dist`, put secrets in `.dev.vars` (never committed).

## Places with several plans (Thailand, Lakshadweep, Kerala)

A place can have more than one itinerary plan. Give each plan `group: '<place>'`, a `planName` (how it differs) and optionally a `cardVideo`, and add the place to `itineraryGroups` in `src/data/itineraries.ts`.

- **Itineraries page and maps:** the place shows once, with a "2 plans" badge, and opens `/itineraries/<place>/` (`src/components/ItineraryGroupPage.astro`), which lists its plans. Each plan keeps its own day-by-day page (`src/components/ItineraryDetail.astro`), with the place in its breadcrumb.
- **Videos:** the place page has the place's clip behind its title (laptops and desktops), and each plan card can have a short clip from `public/videos/cards/` that plays while the card is on screen (`src/scripts/card-video.ts`). Phones, reduced motion and data saver get photos. Card clips are about 640px wide and 200–350 KB; credits are in `cardVideoCredits` and appear on the Credits page.
- **Current plans:** Thailand (Thailand Delight by private car; group tour by van with the Alcazar show), Lakshadweep (fixed departure with Thinnakara; Island Escape with snorkelling and kayaking), Kerala (Explore Kerala; Munnar group trip from Mannarkad). All from Fly Guide's own quotes; no prices are shown.
- **Lakshadweep has no video:** no free clip of Lakshadweep itself was found, so it keeps photos rather than footage of another island.
