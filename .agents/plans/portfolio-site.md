# Mattias Wong — single-page portfolio

Status: implemented (2026-12-15).
Last updated: 2026-12-15

## Brief

A lightweight, minimalist neo-swiss single page site showing name, photo, bio, work
and project experience, a short skills summary, GitHub and LinkedIn. Scope stays
small: Next.js App Router, Tailwind v4, shadcn/ui.

## Decisions

| Decision | Choice |
|---|---|
| Theme | Light only. No `next-themes`, no `.dark` block. |
| Palette | White page, ink text, electric cobalt accent. |
| Photo | Full-width band, pre-cropped 3:2, capped at `58svh`. |
| Sections | Hero, About, Education (compact row), Work, Skills, Contact. |
| Experience + Projects | One reverse-chronological "Work" list with a year rail. |
| Education | Single row: 2022–2028 · UBC · BSc Computer Science · GPA 4.10. |
| Contact | GitHub + LinkedIn only. No email, no phone, no résumé download. |
| Display font | JOGRUNGE (JVMIYO) — H1 and section titles. |
| Body font | Geist Sans. Data font: Geist Mono (year rail, photo caption). |
| Components | shadcn `button` only; rules are 1px borders. |
| Client JS | No client state. `Button` pulls Radix Slot, so "no client state", not "zero JS". |

Rationale for the exclusions: shadcn `init` assumes `@tailwindcss/postcss`, but this
repo compiles Tailwind through the Turbopack `*.css` loader rule in `next.config.ts`;
init would also overwrite the palette with its own `:root`/`.dark` block. `Separator`
is a Radix client component, so it is replaced by borders.

## Routes

- `/` — the whole site, statically rendered.
- In-page anchors: `#work`, `#skills`, `#contact`.
- No other routes, no API routes, no CMS, no contact form.

## Architecture

```
src/
├─ app/
│  ├─ layout.tsx        metadata, Geist + JOGRUNGE fonts, body shell, skip link
│  ├─ page.tsx          composes sections from content
│  ├─ icon.svg          MW monogram (replaces Next favicon)
│  ├─ opengraph-image?  static public/og.jpg referenced from metadata
│  ├─ globals.css       oklch tokens, display type scale, grid, one keyframe
│  └─ fonts/
│     ├─ JOGRUNGE.otf             source, never imported
│     ├─ JOGRUNGE.woff2           subset shipped to the browser
│     ├─ License JOGRUNGE Font.txt
│     └─ README.md                how to re-subset
├─ components/
│  ├─ site-header.tsx   nav only: Work / Skills / Contact
│  ├─ hero.tsx          JOGRUNGE name + one-line positioning + location
│  ├─ photo-band.tsx    cropped band + mono caption
│  ├─ about.tsx         paragraph + education row
│  ├─ work.tsx          year rail, 3 roles + 1 project
│  ├─ skills.tsx        4 grouped rows
│  ├─ contact.tsx       closing line + 2 links
│  ├─ section.tsx       12-col grid + title-rail primitive
│  └─ ui/button.tsx     only shadcn primitive
├─ content/site.ts      typed content, single source of truth
└─ lib/utils.ts         cn()
public/
├─ headshot.jpg         3:2 crop of .design-refs/Mattias_Headshot.JPG (~2000px wide)
└─ og.jpg               1200×630 social card
```

## Data flow

`content/site.ts` → `page.tsx` → props to section components. No fetching, no state,
no context. All server components.

```ts
profile: { name; headline; location; summary; github; linkedin }
education: { school; degree; dates; gpa }
work: {
  kind: "work" | "project";
  year: string;          // rail value, authoring-time constant
  role: string;
  org?: string;
  location?: string;
  dates: string;
  bullets: string[];     // ** markers around metrics
  stack?: string[];
}[]
skills: { label: string; items: string[] }[]
```

No `new Date()`/`Date.now()` at render: `cacheComponents: true` makes `/` a static
shell, so a runtime clock is uncached data and fails the build. The footer year is a
constant in `site.ts`.

## Layout

```
MATTIAS WONG (header: nav only, hairline below)   WORK  SKILLS  CONTACT
──────────────────────────────────────────────────────────────────────────
MATTIAS WONG                                  ← JOGRUNGE, cobalt, 8.5vw
Platform engineering · AI × healthcare         ← Geist, muted
Vancouver, BC · UBC Computer Science '28       ← Geist Mono micro
████████ full-bleed landscape band █████████████  ← 3:2 crop, max 58svh
49.28°N 123.12°W                    North Vancouver, BC  ← mono caption
──────────────────────────────────────────────────────────────────────────
About        Hi! My name is Mattias and I am a 4th year student…
             2022—2028 · UBC · BSc Computer Science · GPA 4.10
──────────────────────────────────────────────────────────────────────────
Education    University of British Columbia · BSc Computer Science
             2022 — 2028 · GPA 4.10
──────────────────────────────────────────────────────────────────────────
Work
2026—        Software Engineer Intern      OSI Maritime Systems
             • RAG chatbot for 80 engineers, Controlled Goods code
             • RBAC + admin dashboard, RLS + Windows AD
             • Backend coverage 17% → 99%, new deployment pipeline
2025         DevOps Engineer Intern        Ericsson
             • GitLab Docker scanning, 2,000+ CVEs, 139 libraries upgraded
             • Sanity tests across 1,800+ pods / 200+ Helm releases
2024         Software Engineer Intern      UBC Faculty of Medicine
             • Mr. Kato AI patient-simulation tool
             • Case-specific LLM prompts for preceptor/patient roles
             • React + FastAPI + OpenAI streaming, low-latency audio
2024         Electric Formula Race Car     UBC Formula Electric Design Team
             • LTC6813 drivers: cell voltage/temp, balancing, open-wire
             • Thermistor conversion via interpolation + lookup tables
             • CAN diagnostics broadcast of pack health metrics
──────────────────────────────────────────────────────────────────────────
Skills       Languages / Frameworks / Infrastructure / Data & AI
──────────────────────────────────────────────────────────────────────────
Contact      GitHub ↗   LinkedIn ↗
© 2026 Mattias Wong                              Vancouver, BC
```

Grid: 12 columns, `max-w-[1440px]`, 24px gutters, 1px hairline at col 4 separating
the display title rail from content. The photo band breaks the grid full-bleed.

## Visual system

### Colour (oklch)

| Token | Value | Use |
|---|---|---|
| `background` | `oklch(1 0 0)` | page |
| `foreground` | `oklch(0.145 0 0)` | body text |
| `primary` | `oklch(0.55 0.26 264)` | H1, links, focus ring |
| `muted-foreground` | `oklch(0.55 0.01 260)` | secondary text |
| `border` | `oklch(0.145 0 0 / 12%)` | hairlines, rules |

Cobalt is used at display scale (the H1) and on link underlines; body links are ink
with a cobalt underline offset. Bright cobalt at 15px would fail contrast, which is
why it is not the body link colour.

### Type

| Face | Role | Notes |
|---|---|---|
| JOGRUNGE | H1 + five section titles | 415KB subset, 25 glyphs, ASCII only |
| Geist Sans | body, bullets, nav, buttons | existing `next/font/google` setup |
| Geist Mono | work year rail, photo caption | tabular numbers |

- H1: `clamp(2.5rem, 8.5vw, 9rem)`, `leading-[0.9]`, `tracking-[-0.01em]`.
- Section titles: `clamp(1.75rem, 2.6vw, 2.5rem)`, ink, sentence case. 28px is the
  legibility floor — JOGRUNGE's texture muddies below it.
- Body: 16–18px, measure 45–70ch, `text-wrap: pretty`.
- No all-caps rail labels: the JOGRUNGE title is the rail label.

### Font pipeline

`src/app/fonts/JOGRUNGE.otf` is a 2.9MB single-weight CFF/OTF with 97 ASCII glyphs.
It is subset to exactly the display strings and converted to woff2:

```
python3 - <<'PY'
from fontTools import subset
from fontTools.ttLib import TTFont
text = "MATTIAS WONG About Education Work Skills Contact"
opts = subset.Options()
opts.flavor = "woff2"
opts.layout_features = ["kern"]
opts.name_IDs = ["*"]
opts.notdef_outline = True
f = TTFont("src/app/fonts/JOGRUNGE.otf")
s = subset.Subsetter(options=opts)
s.populate(text=text)
s.subset(f)
f.flavor = "woff2"
f.save("src/app/fonts/JOGRUNGE.woff2")
PY
```

Measured sizes: 194KB for the name alone, 343KB with three titles, **415KB** for the
final 25-glyph set. Any character outside the subset falls back to Geist mid-word,
so `README.md` in that folder must document the command and the glyph string.
`next/font/local` config: `variable: "--font-display"`, `display: "swap"`,
`preload: true`, `adjustFontFallback: "Arial"` (JOGRUNGE is 866/-224, cap 799 per
1000 em — close enough to Arial that the swap will not shift layout).

Display strings must stay ASCII. `—`, `·`, `→`, `’`, `°` belong to Geist body copy.

### Motion

One entrance: H1 rises out of an overflow-hidden mask using `transform` only (no
opacity, so LCP is not delayed), photo band fades once. Nothing else — no scroll
effects, no card hovers. Both disabled under `prefers-reduced-motion`.

### Accessibility

Skip link, descriptive alt text, cobalt focus rings, 1px rules at 12% ink (≥3:1 for
non-text), keyboard tab-through, AA contrast on all body text.

## Images

- `headshot.jpg`: crop 3456×2592 → 3:2 around the subject, ~2000px wide. The original
  has him in the lower third with a blown-out white sky; the band uses the white sky
  to dissolve into the page (no top edge), so no grain overlay is added — the display
  font carries the texture.
- `next.config.ts`: add `images: { qualities: [75, 85], formats: ["image/avif",
  "image/webp"] }`. Default `images.qualities` is `[75]`, so any other quality is
  ignored with a warning.
- `preload` replaces the deprecated `priority` prop in 16.5.2. The band is below the
  fold, so it is lazy with explicit `sizes`, not preloaded.
- `og.jpg`: 1200×630 static card for link previews.

## Metadata

Replace the starter "Create Next App" values: title, description from the bio,
`metadataBase`, Open Graph + Twitter tags, `public/og.jpg`, `app/icon.svg` monogram.

## Content mapping from RESUME.tex

- Bio paragraph is used verbatim. The resume's 2022–2028 dates sit beside "4th year";
  dates and GPA are shown as-is rather than inventing a graduation claim.
- Bullets keep their quantified evidence: 80 engineers, 17% → 99%, 2,000+ CVEs,
  1,800+ pods / 200+ Helm releases, 80 medical students.
- `**` markers around metrics, rendered by a small emphasis helper; no
  `dangerouslySetInnerHTML`.
- Skills compressed to four groups (Languages, Frameworks, Infrastructure, Data & AI),
  not a dump of all 20 resume tools.
- Coursework, volunteer/leadership and the phone number are excluded.
- LinkedIn uses the real slug from `PROMPT.md`
  (`linkedin.com/in/mattias-wong-b28561290`), not the resume's shortened display text.
- Electric Formula Race Car is tagged `Project` and credited to the UBC Formula
  Electric Design Team, so it does not read as employment or solo authorship.

## Implementation steps

1. `next.config.ts`: image qualities + formats. Hand-author `components.json`; add
   only `button` plus `clsx`, `tailwind-merge`, `class-variance-authority`,
   `lucide-react`.
2. Font: subset OTF → `JOGRUNGE.woff2`, add the fonts README, wire `next/font/local`
   in `layout.tsx`.
3. Assets: crop the headshot to 3:2 with `sips`, build `og.jpg`, write `app/icon.svg`.
4. `globals.css`: oklch tokens, display scale, 12-col grid utility, one keyframe,
   focus/selection styles, reduced-motion block; delete the `prefers-color-scheme`
   block and the Arial body font.
5. `content/site.ts`: transcribe resume content into the typed model.
6. Components: `section.tsx` → header → hero → photo band → about/education → work →
   skills → contact.
7. `page.tsx` composition; `layout.tsx` metadata.
8. `DESIGN.md`: record the deviations — light-only, cobalt primary, JOGRUNGE display,
   no next-themes.
9. QA: `npm run lint`, `tsc --noEmit`, `npm run build`, browser pass at 375 / 768 /
   1440, keyboard tab-through, font-swap and LCP check, confirm no unintended client
   components.
10. Deploy to Vercel; no env vars.

## Out of scope

Dark mode, CMS/MDX, contact form, analytics, extra routes, animation library,
email/phone/résumé download, grain overlay, scroll effects.
