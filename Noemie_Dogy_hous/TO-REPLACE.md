# TO-REPLACE — What's left before launch

The site now uses the real information and photos from **doggiehugshotel.com**:
name, address, phone/WhatsApp, hours, prices, requirements, Noemi's story, the six client reviews, the heart logo, the 11 gallery photos, the reviewer photos and the two PDF forms.

Search the project for `[` to find the remaining items.

---

## 1. Still to fill in

Nothing visible on the site is a placeholder any more.

**Optional, cancellation policy:** the original site doesn't state one, so the FAQ doesn't show it. Once Noemi has a policy, add a `<details>` entry "What is your cancellation policy?" to the FAQ in `pricing.html`.

**Footer legal line:** identical to the current site: "Copyright © [year] Doggie Hugs Hotel – All Rights Reserved. Terms and Conditions" (plain text, no link, no privacy policy). The year updates automatically. If a Terms page is created later, wrap "Terms and Conditions" in a link.

## 2. Services page = original site

`services.html` matches the services section of doggiehugshotel.com:
- 6 arched photo cards: **Over-nite Stays** ($70 first pet / $60 each additional pet, per 24-hour stay), **Dog Day Care** (half day $35 / full day $45), **100% Cage Free**, **Fresh Air & Clean Environment**, **Securely Fenced Outdoor Areas** and **Only For Small Dogs (Under 20 Pounds)**
- the original's 9 features are spread across these cards, with the original descriptions (spelling typos corrected)
- the same 4 requirements (in the "Only For Small Dogs" card)

Grooming, walks and pick-up/drop-off were removed because the original site doesn't offer them.

**Prices:** the overnight rate is **$70** (changed from $65 on the original site). If it changes again, search the project for `$70`.

## 3. Forms

- **Booking form (`contact.html`)** works without a server. After it checks the entries, it opens **WhatsApp** with the request already written (owner, dog, breed, weight, type of stay, dates, special needs) and addressed to Noemi (+1 310 962-5008). The client just presses Send. The number is set in `WHATSAPP_NUMBER` in `js/main.js`. To receive requests by email instead, connect a form service (Formspree, Netlify Forms…) at the same place.
- **Footer:** there is no newsletter form (there was no provider, so it couldn't save anything). The footer shows a "Follow Us" link to Instagram instead.
- **PDF forms:** the links download the two PDFs. On a local computer (`file://`), browsers open them instead, which is normal. Once the site is online, `documents/.htaccess` forces the download on Apache hosting (most hosts).
- There is no public email address on the current site, so contact info shows phone + WhatsApp. To add an email, put it in the footer "Visit" column and in the contact list on `contact.html`.

## 4. Nice to have

- **More real photos**: the current ones are phone photos (square, 1080–1200 px). For a more premium feel, a short professional shoot of the house, garden, terrace and **the little pool** (mentioned in the copy but not shown in any photo yet) would have a big impact.
- **Hero photo** (`index.html`): currently `images/gallery-10.jpg`. A vertical photo works best in the arch.
- **Instagram strip** (above every footer): 6 photos taken from the gallery. These could be swapped for recent posts.
- **Social links**: Instagram, Facebook and WhatsApp in the footer, Yelp below the reviews on the home page. Add TikTok or others if they exist.
- **`og:image`** points to `https://doggiehugshotel.com/images/gallery-10.jpg`. This will work once the site is online at that domain.

---

## Reference: real information used

- **Name:** Doggie Hugs Hotel. Tagline: "Your Pet's Home Away from Home"
- **Address:** 2311 Alsace Avenue, Los Angeles, CA 90016 (Mid City)
- **Phone / WhatsApp:** +1 (310) 962-5008 · wa.link/6jm6ac
- **Hours:** Mon–Sat 7am–7pm · Sun 8am–6pm
- **Prices:** Day care half day $35 (< 5 h, 1 feeding) · Full day $45 (5–10 h, 2–3 feedings) · Overnight $70 / 24 h first pet, $60 each additional pet
- **Requirements:** under 20 lbs · vaccination records · neutered/spayed · house trained
- **Reviews:** the 6 real client reviews, copied **word for word** from the original site, in the same order with the same names and locations: George R., Sam P., Dane F., Blandine V., Ann C., Brooklyn. To add a new review, copy one `<figure class="testimonial">` block in `index.html`.
- **Files:** `images/` (logo, gallery, about, reviewer photos) · `documents/pet-stay-application.pdf` · `documents/pet-care-schedule.pdf`

**To change the max weight**, edit the copy (search "20 lbs") **and** `MAX_WEIGHT_LBS` in `js/main.js`.

## Branding (`css/style.css`)

Colors and fonts are CSS variables at the top of the file (`:root`):
- `--color-rose` (#ec6d8d): the exact pink of the Doggie Hugs logo, for small brand touches (hearts, CTA buttons)
- `--color-accent` (dusty rose): eyebrows, italic words in headings, lines and hover fills
- `--color-cream` / `--color-beige` / `--color-sand`: blush backgrounds, the pink shapes offset behind photos, and hairlines
- `--color-black`: deep plum-espresso for dark sections, buttons and the footer
- `--img-filter`: a light, uniform photo grade. `--radius-img`: the corner rounding of photos

Logo: the pink heart (`images/logo.png`) appears next to the name in the header and as the browser-tab icon. The white version (`images/logo-hero.png`) is in the footer.

## Pop-up windows (modals)

All info buttons, including the top menu (Services, Pricing, About, Contact) and the same links in the footer, open a window in the middle of the screen (page blurred behind) instead of changing page. Each window keeps a discreet link to the full page. Only "Gallery" and the logo change page.
- `data-modal="booking"`: reservation form (all "Book a Stay" / "Make a Reservation" buttons; `data-package` preselects the type of stay). After sending, a cute heart animation confirms, and WhatsApp opens with the request.
- `data-modal="contact"` (contact details + a short message form sent by WhatsApp, with the same confirmation animation), `services` (overview of the two services + the 9 features), `rates`, `hours`, `about`, `overnight`, `daycare`, `updates`, `requirements`: info windows. Their text is in `js/main.js` (the `MODALS` object), using only real information from the site.
- To turn any button into a window, add `data-modal="name"` to it. To open a window from a link, add `?open=name` to the page address (e.g. `index.html?open=booking`).
- On mobile, windows slide up from the bottom and fill almost the whole screen.
- CSS/JS files are versioned (?v=... in each page). Change that number after each update so visitors' browsers load the new version.

## Rates window: 2 missing facts (placeholders)

Shown in the rate detail views (Pricing window → click a rate). Edit them in `js/main.js`, in the `RATES` object:
- `[ADDITIONAL DOG RATE – DAY CARE]` (Half Day and Full Day): the original site only gives the additional-pet rate for overnight stays ($60).
- `[CHECK-IN / CHECK-OUT TIMES]` (24-Hour Stay): the original site only gives opening hours, not check-in/check-out times.
- Inside a window, every new screen (e.g. Rates → a rate → booking form) adds a **← Back** button at the top. It returns to the previous screen step by step, with the same smooth animation, without closing the window. It reads **← All Rates** when the previous screen is the rates list. After a form is sent, the confirmation screen has no Back button (the request is already sent).
