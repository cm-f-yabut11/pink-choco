# Pink Choco website

Plain HTML, CSS and JavaScript. No database, no build step, nothing to install.

```
index.html                      Home
menu.html                       Menu (hang tags, filter + "Add to box")
pop-ups.html                    Pop-ups
gifts-and-custom-orders.html    Gifts, custom orders and the inquiry form
about.html                      About
contact.html                    Contact and FAQ
404.html                        Not-found page
css/styles.css                  All styles (bakery-packaging look: color bands, scalloped edges, sticker buttons)
js/main.js                      Shared behavior
assets/img/                     Photos (WebP) and logo
sitemap.xml, robots.txt         Search engine files
```

Open `index.html` in a browser, or run `npx serve .` in this folder.

## Before launch

- Replace `https://www.pinkchoco.example` with the real domain in every `canonical`, `og:` tag, `sitemap.xml`, `robots.txt` and the JSON-LD block in `index.html`.
- Photos for Chocolate Chip, Tiramisu and Red Velvet are placeholders (assets/img/photo-coming-soon.webp). Replace them with the real photos in scripts or by editing menu.html.
- Swap the photos in `assets/img/` for the original files from the owner. The current ones were cropped from Instagram screenshots and look soft at large sizes.
- Optional: paste a Formspree URL into `FORM_ENDPOINT` at the top of `js/main.js` to receive inquiries by email. Until then, the form builds a message the visitor copies into an Instagram DM.
- Home page "Fill a box" and the menu's "Add to box" share one list (saved in the browser only) that carries into the inquiry form.
- Add `FAQPage` JSON-LD to `contact.html` once the FAQ answers are final.

## SEO already in place

One `h1` per page, a unique title and meta description per page, canonical URLs, Open Graph tags, `Bakery` structured data on the home page, descriptive image file names and alt text, image width and height set (no layout shift), lazy loading below the fold, a skip link, and reduced-motion support.

## Menu filter links

`menu.html#cookies`, `menu.html#bakes` and `menu.html#gifts` open the menu already filtered.
