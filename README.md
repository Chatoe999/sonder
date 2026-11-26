# Sonder

A landing page for a fictional notes app, built as an editorial counterpoint to a
dark SaaS landing page. Plain HTML, CSS and vanilla JavaScript — no framework, no build
step, no runtime dependencies.

The design borrows from print: a warm paper palette, a variable serif at display sizes,
hairline rules, numbered chapters, annotations in the margin, and one oversized note
spread rendered in the middle of the page.

![Sonder preview](assets/og.png)

## Highlights

**An editorial layout, not a stack of cards.** The page is built on a 12-column rhythm
with asymmetric sections, hanging labels and a strict type scale. Motion is quiet:
things fade in, nothing bounces.

**A note that behaves like paper.** The field-notes spread is set in Fraunces at reading
size, with tag chips, page numbers and margin annotations — then rotated half a degree
and straightened on hover.

**Scroll-aware chapters.** A sticky index tracks which chapter you are reading, updates
the large number and keeps the matching link marked with `aria-current`.

**Interactive writing modes.** The Focus-mode mock is a real control: switching between
Comfort and Focus hides the sidebar and enlarges the text, using `aria-pressed` for state.

**Accessibility built in.** Skip link, semantic landmarks, a focus trap in the mobile
menu, visible focus rings, `aria-live` form feedback and a `prefers-reduced-motion` path
that disables the typewriter and every transition.

**Self-hosted and light.** Four woff2 files, five small CSS files, two tiny scripts, no
third-party requests. The OG image is generated with Pillow by `tools/make-og.py`.

## Stack

| Layer      | Choice                                                       |
| ---------- | ------------------------------------------------------------ |
| Markup     | Semantic HTML5                                               |
| Styling    | Modern CSS — custom properties, grid, `clamp()`, `color-mix()` |
| Behaviour  | Vanilla ES2020, classic scripts (`defer`)                    |
| Type       | Fraunces (display), Inter (text), JetBrains Mono (labels)     |
| Graphics   | Inline SVG, CSS, Pillow for the OG image                      |
| Deployment | GitHub Pages via GitHub Actions                              |

## Structure

```
Sonder/
├── index.html
├── css/
│   ├── fonts.css         self-hosted @font-face declarations
│   ├── tokens.css        palette, type scale, layout tokens
│   ├── base.css          reset, typography, reveal primitives
│   ├── components.css    header, menu, buttons, phone mock, press strip
│   └── sections.css      hero, manifesto, chapters, spread, reviews, plan, CTA, footer
├── js/
│   ├── main.js           header, menu, reveals, chapters, quiet mode, newsletter
│   └── app-mock.js       hero typewriter
├── assets/
│   ├── fonts/            latin-subset woff2 files
│   ├── favicon.svg
│   └── og.png            social preview (generated)
├── tools/
│   └── make-og.py        reproducible OG image generator
└── .github/workflows/deploy.yml
```

## Run locally

No install step. Any static server works:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` from the filesystem works too — the scripts are classic scripts,
not ES modules.

## Deploy

The included workflow publishes the repository root to GitHub Pages on every push to
`main`. In the repository settings, set **Pages → Build and deployment → Source** to
**GitHub Actions**.

Prefer the simple route? Set the source to **Deploy from a branch** and pick `main` / `/`.

After the first deploy, point `og:image` at the absolute URL of `assets/og.png` — most
social crawlers ignore relative paths.

## Things worth poking at

- Scroll through *How it works* — the sticky index follows the active chapter.
- Toggle **Comfort / Focus** in Chapter 03.
- Try the newsletter form with an invalid address; feedback is announced, not just shown.
- Open the mobile menu: focus is trapped, `inert` is lifted only while open, Esc closes it.
- Turn on `prefers-reduced-motion` and reload; the typewriter stays at its first phrase.

## Credits

Copy, product and reviews are fictional. Fraunces, Inter and JetBrains Mono are
self-hosted under the SIL Open Font License. The OG image is generated with Pillow.

Licensed under the MIT License — see [LICENSE](LICENSE).
