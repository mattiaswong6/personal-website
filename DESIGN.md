# Design System

This document defines the visual design system for the project. All new components and pages **must** follow these tokens, patterns, and conventions.

You tend to converge toward generic, "on distribution" outputs. In frontend design, this creates what users call the "AI slop" aesthetic. Avoid this: make creative, distinctive frontends that surprise and delight. Focus on:

Typography: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics.

Color & Theme: Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes. Draw from IDE themes and cultural aesthetics for inspiration.

Motion: Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions.

Backgrounds: Create atmosphere and depth rather than defaulting to solid colors. Layer CSS gradients, use geometric patterns, or add contextual effects that match the overall aesthetic.

Avoid generic AI-generated aesthetics:
- Overused font families (Inter, Roboto, Arial, system fonts)
- Clichéd color schemes (particularly purple gradients on white backgrounds)
- Predictable layouts and component patterns
- Cookie-cutter design that lacks context-specific character

Interpret creatively and make unexpected choices that feel genuinely designed for the context. Vary between light and dark themes, different fonts, different aesthetics. You still tend to converge on common choices (Space Grotesk, for example) across generations. Avoid this: it is critical that you think outside the box!

Refer to assets in @design-refs for reference images for the frontend. Prefer a minimalist neo-swiss vibe.

---

## Portfolio site deviations (current implementation)

This repo is a single-page portfolio for Mattias Wong. Where the sections below
describe the starter/platform system (dark mode, `next-themes`, neutral palette,
shadcn defaults), the portfolio implementation deviates as follows and this section
takes precedence:

- **Theme:** Light only. No `.dark` block, no `prefers-color-scheme` block, no
  `next-themes`, no theme toggle. White page, ink text, electric cobalt accent.
- **Palette** (oklch tokens in `src/app/globals.css`):

  | Token | Value | Use |
  |---|---|---|
  | `background` | `oklch(1 0 0)` | page |
  | `foreground` | `oklch(0.145 0 0)` | ink body text |
  | `primary` | `oklch(0.55 0.26 264)` | H1, list markers, link underlines, focus ring |
  | `muted-foreground` | `oklch(0.55 0.01 260)` | secondary text |
  | `border` | `oklch(0.145 0 0 / 12%)` | hairlines and rules |

  `ring` = `primary`; `radius` = `0.375rem`; `chart-*` and `sidebar-*` tokens are
  unused. Cobalt is only used at display scale and for underlines/markers; body links
  stay ink with a cobalt underline because bright cobalt at 15px fails contrast.
- **Typography:**
  - Display (H1 + the five section titles): **JOGRUNGE**, wired with
    `next/font/local` from the pre-subset `src/app/fonts/JOGRUNGE.woff2` (~416 KB,
    25 glyphs) as `--font-display`, `display: "swap"`, `preload: true`,
    `adjustFontFallback: "Arial"`. Uppercase H1 is enforced in CSS. Display strings
    must stay ASCII and inside the subset string documented in
    `src/app/fonts/README.md`; anything else falls back to Geist mid-word.
  - Body / UI: **Geist Sans** (`font-sans`). Data: **Geist Mono** (`font-mono`: work
    year rail, photo caption, project stack line). Section titles are sentence-case ink.
  - `.site-container`, `.section-grid`, `.measure` (65ch), `.display-hero`,
    `.display-section`, `.mask-rise` and the motion utilities live in `globals.css`
    rather than as Tailwind utilities.
- **Motion:** One entrance keyframe (`@keyframes enter`). H1 rises out of an
  overflow-hidden mask using transform only (`animate-rise`, no opacity so the LCP
  text is not delayed); the hero photo fades in once (`animate-fade`). No scroll
  effects, no card hovers, no `tw-animate-css`. Both are disabled under
  `prefers-reduced-motion: reduce` via an unlayered global block.
- **Rules:** 1px borders (`border-border`, `divide-border`), not Radix `Separator`
  (which would be a client component). Each section has a full-width top hairline;
  the title rail is separated from content by a 1px vertical hairline at column 4 on
  `md:` and up.
- **Components:** Only the shadcn `button` primitive is added (`variant="outline"`,
  `size="lg"` asChild links in Contact). It pulls Radix `Slot`, so the page has no
  client state but is not zero JS. No other shadcn components are used; the "Project"
  tag, rules and rows are plain Tailwind (the hero contour texture is also a server
  component, so it adds no client JS).
- **Layout:** 12-column grid (`.section-grid`) at every breakpoint, max width 1440px,
  24px gutters. Title rail spans 3 columns at `md:`, content 9 columns with a 24px
  left pad; on mobile both are full width. No sticky header, no cards.
- **Hero / photo band:** One first-screen `<section id="top">` holds the hero text
  and the full-bleed `<figure>` (the H1 precedes the figure in the DOM). On mobile
  the layout stacks as before: `.site-container` text, then the 3:2 headshot
  (`public/headshot.jpg`, 2000×1333) in a 5:3 bottom-anchored frame
  (`.photo-dissolve` in `globals.css`) that trims the top white sky, with the top
  18% masked to transparent. At `md:` and up the section is exactly
  `calc(100svh - 57px)` tall (56px header + 1px border) and a flex column: the
  figure fills the remainder and the image absolutely covers it (`object-cover
  object-bottom`; the 5:3 ratio is dropped at `md:`). The text becomes a top-left
  overlay wrapper whose scrim is sized to the text block, not the viewport:
  `bg-linear-to-b from-white from-80% to-transparent`, solid white through 80% of
  the wrapper (the H1 and location line) and fading out across the `md:pb-14`
  padding, so the text stays legible at any crop. The mono caption
  (`.site-container`) renders only when `photo.coords` or
  `photo.place` is set and sits below the figure inside the viewport-height block.
  The image is above the fold now: `preload` + `fetchPriority="high"`, explicit
  `sizes="100vw"`, `quality={85}` (AVIF/WebP in `next.config.ts`), not lazy.
- **Hero contour texture:** `src/components/hero-contours.tsx` is a server component
  rendering one inline decorative `<svg>` (`aria-hidden`, `focusable="false"`,
  `pointer-events-none`, `select-none`) of procedural topographic contour lines — no
  client JS, no animation, no extra asset request. Path data lives in
  `src/components/hero-contours-data.ts`, generated deterministically (fixed seed) by
  the dev-only `scripts/generate-hero-contours.mjs`. The `<svg>` sits in the figure's
  `relative` image wrapper (`absolute inset-0 z-[25]`) in the headshot's own
  coordinate space (`viewBox="0 0 2000 1333"`,
  `preserveAspectRatio="xMidYMax slice"`), so it registers exactly to the
  `object-cover object-bottom` geometry at every viewport and crop: lines cross the
  white page/scrim and the photo's blown-out sky, then fade before the real skyline.
  Styling is ink hairlines from existing tokens — minor contours 1px at ~8% ink
  (`text-foreground`), index contours ~1.25px at ~15% ink, one cobalt index contour
  from `--primary` at ~25% — all with `vector-effect: non-scaling-stroke`, plus one
  tiny Geist Mono elevation label on an index contour (suppressed on frames wider
  than 16:10, where the top crop would tuck it under the header). An inline SVG mask in image
  coordinates, Gaussian-feathered above the measured skyline (trees far right, peaks
  center-right, forest/slope left), dissolves the lines before the ridge at every
  crop; on mobile only, `.hero-contours` in `globals.css` adds a top fade-in
  (`@media (width < 48rem)`) so they emerge softly inside the photo frame's dissolved
  top band. Layering this required: the md+ overlay wrapper no longer sets a z-index —
  scrim `md:z-20`, texture `z-[25]` (above photo + scrim), text `md:z-30` (above the
  texture) — so hairlines never cover the H1 or location line.
- **Rendering:** Every page/section component is a server component; no client state
  and no render-time clock (the footer year is a constant in `src/content/site.ts`).

---

## Stack

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS v4 (CSS-first config via `@theme inline` in `globals.css` — no `tailwind.config.ts`)
- **Components:** shadcn/ui (new-york style, neutral base) — portfolio uses `button` only (see deviations above)
- **Icons:** Lucide React
- **Fonts:** Geist (sans) + Geist Mono (mono) via `next/font/google`; portfolio adds JOGRUNGE display via `next/font/local` (see deviations above)
- **Dark mode:** next-themes (class-based, system default) — **not used in the portfolio; light only** (see deviations above)
- **Utilities:** `cn()` from `@/lib/utils` (clsx + tailwind-merge)

---

## Colors

All values use the **oklch** color space. Colors are defined as CSS custom properties in `globals.css` and bridged to Tailwind via `@theme inline`.

### Semantic Tokens

| Token | Light | Dark | Usage |
|---|---|---|---|
| `background` | `oklch(1 0 0)` | `oklch(0.141 0.005 285.823)` | Page background |
| `foreground` | `oklch(0.141 0.005 285.823)` | `oklch(0.985 0 0)` | Primary text |
| `primary` | `oklch(0.21 0.034 270)` | `oklch(0.92 0.02 270)` | Buttons, links, accents |
| `primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.21 0.006 285.885)` | Text on primary |
| `secondary` | `oklch(0.967 0.001 286.375)` | `oklch(0.274 0.006 286.033)` | Secondary buttons, subtle bg |
| `secondary-foreground` | `oklch(0.21 0.006 285.885)` | `oklch(0.985 0 0)` | Text on secondary |
| `muted` | `oklch(0.967 0.001 286.375)` | `oklch(0.274 0.006 286.033)` | Subdued backgrounds |
| `muted-foreground` | `oklch(0.552 0.016 285.938)` | `oklch(0.705 0.015 286.067)` | Subdued text, placeholders |
| `accent` | `oklch(0.96 0.012 270)` | `oklch(0.28 0.018 270)` | Hover backgrounds, highlights |
| `accent-foreground` | `oklch(0.21 0.006 285.885)` | `oklch(0.985 0 0)` | Text on accent |
| `destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` | Error states, delete actions |
| `card` | `oklch(1 0 0)` | `oklch(0.21 0.006 285.885)` | Card backgrounds |
| `card-foreground` | `oklch(0.141 0.005 285.823)` | `oklch(0.985 0 0)` | Card text |
| `popover` | `oklch(1 0 0)` | `oklch(0.21 0.006 285.885)` | Popover/dropdown bg |
| `popover-foreground` | `oklch(0.141 0.005 285.823)` | `oklch(0.985 0 0)` | Popover/dropdown text |
| `border` | `oklch(0.92 0.004 286.32)` | `oklch(1 0 0 / 10%)` | Borders, dividers |
| `input` | `oklch(0.92 0.004 286.32)` | `oklch(1 0 0 / 15%)` | Input borders |
| `ring` | `oklch(0.705 0.06 270)` | `oklch(0.552 0.05 270)` | Focus rings |

### Chart Colors

| Token | Light | Dark |
|---|---|---|
| `chart-1` | `oklch(0.646 0.222 41.116)` | `oklch(0.488 0.243 264.376)` |
| `chart-2` | `oklch(0.6 0.118 184.704)` | `oklch(0.696 0.17 162.48)` |
| `chart-3` | `oklch(0.398 0.07 227.392)` | `oklch(0.769 0.188 70.08)` |
| `chart-4` | `oklch(0.828 0.189 84.429)` | `oklch(0.627 0.265 303.9)` |
| `chart-5` | `oklch(0.769 0.188 70.08)` | `oklch(0.645 0.246 16.439)` |

### Sidebar Colors

| Token | Light | Dark |
|---|---|---|
| `sidebar` | `oklch(0.985 0 0)` | `oklch(0.21 0.006 285.885)` |
| `sidebar-foreground` | `oklch(0.141 0.005 285.823)` | `oklch(0.985 0 0)` |
| `sidebar-primary` | `oklch(0.21 0.006 285.885)` | `oklch(0.488 0.243 264.376)` |
| `sidebar-primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.985 0 0)` |
| `sidebar-accent` | `oklch(0.967 0.001 286.375)` | `oklch(0.274 0.006 286.033)` |
| `sidebar-accent-foreground` | `oklch(0.21 0.006 285.885)` | `oklch(0.985 0 0)` |
| `sidebar-border` | `oklch(0.92 0.004 286.32)` | `oklch(1 0 0 / 10%)` |
| `sidebar-ring` | `oklch(0.705 0.015 286.067)` | `oklch(0.552 0.016 285.938)` |

### Ad-hoc Status Colors

Use these Tailwind utilities for status indicators — they are not part of the token system but are used consistently:

- **Success:** `text-green-600` / `dark:text-green-400`, `bg-green-500`
- **Error:** `text-red-600`, `text-destructive`

---

## Typography

### Font Families

| Token | Font | Usage |
|---|---|---|
| `--font-geist-sans` | Geist | All UI text (applied to body) |
| `--font-geist-mono` | Geist Mono | Code, monospace content |

Body has `font-feature-settings: "rlig" 1, "calt" 1` and `antialiased` enabled.

### Type Scale

| Class | Size | Usage |
|---|---|---|
| `text-xs` | 12px | Timestamps, shortcuts, helper text, code |
| `text-sm` | 14px | Descriptions, labels, body copy, card descriptions |
| `text-base` | 16px | Base text, inputs (mobile) |
| `text-lg` | 18px | Dialog titles, sub-headings |
| `text-xl` | 20px | Section titles, header logo |
| `text-2xl` | 24px | Page titles, card titles |
| `text-3xl` | 30px | Dashboard/profile headings |
| `text-4xl` | 36px | Large display text |
| `text-5xl` | 48px | Hero title |

### Font Weights

| Class | Weight | Usage |
|---|---|---|
| `font-medium` | 500 | Buttons, labels, nav items |
| `font-semibold` | 600 | Card titles, section headings, badges, dialog titles |
| `font-bold` | 700 | Page titles, hero heading |

### Line Heights & Tracking

| Class | Usage |
|---|---|
| `leading-none` | Labels, card titles |
| `leading-5` | Code blocks |
| `leading-6` | List items |
| `leading-7` | Paragraphs (markdown) |
| `tracking-tight` | Hero/display text |
| `tracking-widest` | Keyboard shortcuts |

---

## Spacing

### Container Pattern

```
container mx-auto px-4
```

Responsive overrides where needed:
- Header: `px-3 sm:px-4`
- Footer: `px-4 sm:px-6 lg:px-8`

### Max Widths

| Class | Value | Usage |
|---|---|---|
| `max-w-sm` | 24rem | Auth forms |
| `max-w-md` | 28rem | Login/register cards, error pages |
| `max-w-lg` | 32rem | Dialog content (sm+) |
| `max-w-2xl` | 42rem | Large dialogs |
| `max-w-3xl` | 48rem | Embeds, protected state |
| `max-w-4xl` | 56rem | Main content pages |

### Vertical Spacing (space-y)

| Class | Usage |
|---|---|
| `space-y-1` | Tight lists, inline stacks |
| `space-y-1.5` | Card header |
| `space-y-2` | Form field groups, small stacks |
| `space-y-3` | Footer stacks |
| `space-y-4` | Form sections, dialog content |
| `space-y-6` | Card content sections |
| `space-y-8` | Page-level sections |

### Padding

| Class | Usage |
|---|---|
| `p-1` | Dropdown content, icon buttons |
| `p-2` | Code blocks, muted backgrounds |
| `p-3` | Chat bubbles, inputs |
| `p-4` | Grid items, action buttons, list items |
| `p-6` | Cards, dialog content |

### Page Vertical Padding

| Class | Usage |
|---|---|
| `py-3 sm:py-4` | Header |
| `py-4 sm:py-6` | Footer |
| `py-8` | Standard content pages |
| `py-12` | Home page, dashboard |
| `py-16` | Error/not-found pages |

---

## Border Radius

| Token | Value | Class |
|---|---|---|
| `--radius` | `0.625rem` (10px) | Base |
| `--radius-sm` | `calc(--radius - 4px)` = 6px | `rounded-sm` |
| `--radius-md` | `calc(--radius - 2px)` = 8px | `rounded-md` |
| `--radius-lg` | `var(--radius)` = 10px | `rounded-lg` |
| `--radius-xl` | `calc(--radius + 4px)` = 14px | `rounded-xl` |
| — | 9999px | `rounded-full` |

**Usage:**
- `rounded-md` — Buttons, inputs, textarea, code blocks, dropdowns
- `rounded-lg` — Cards, dialogs, feature cards, chat bubbles
- `rounded-xl` — Hero logo container
- `rounded-full` — Badges, avatars

---

## Shadows

| Class | Usage |
|---|---|
| `shadow-xs` | Inputs, textarea, secondary/outline buttons |
| `shadow-sm` | Card base |
| `shadow-md` | Card hover, dropdown content |
| `shadow-lg` | Dialogs, dropdown sub-content |

No custom shadow definitions — all Tailwind defaults.

---

## Animations

### Custom Keyframes

| Name | Effect | Duration | Easing |
|---|---|---|---|
| `fade-in` | Opacity 0 → 1 | 0.3s | ease-out |
| `fade-up` | Opacity 0 → 1 + translateY(8px → 0) | 0.4s | ease-out |
| `scale-in` | Opacity 0 → 1 + scale(0.97 → 1) | 0.2s | ease-out |

Use via: `animate-fade-in`, `animate-fade-up`, `animate-scale-in`

### tw-animate-css Animations

Used on dialogs and dropdowns:
- `animate-in` / `animate-out`
- `fade-in-0` / `fade-out-0`
- `zoom-in-95` / `zoom-out-95`
- `slide-in-from-{top|bottom|left|right}-2`

### Transition Classes

| Class | Usage |
|---|---|
| `transition-colors` | Links, hover color changes |
| `transition-opacity` | Avatar hover, reveal-on-hover |
| `transition-all duration-200` | Card interactive hover, buttons |
| `transition-[color,box-shadow]` | Input/textarea focus |

### Utility Classes

```css
.card-interactive {
  @apply transition-all duration-200 ease-out;
}
.card-interactive:hover {
  @apply shadow-md -translate-y-0.5;
}
```

```css
.auth-bg {
  background-image: radial-gradient(
    circle at 50% 0%,
    var(--accent) 0%,
    transparent 50%
  );
}
```

---

## Layout

### Root Structure

```
<body class="antialiased min-h-screen flex flex-col">
  <SiteHeader />
  <main id="main-content" class="flex-1">{children}</main>
  <SiteFooter />
  <Toaster />
</body>
```

### Page Layout Patterns

**Auth pages:**
```
flex min-h-[calc(100vh-4rem)] items-center justify-center p-4
  → Card w-full max-w-md
```

**Standard content pages:**
```
container mx-auto px-4 py-8
  → max-w-4xl mx-auto
```

**Error/not-found pages:**
```
container mx-auto px-4 py-16
  → max-w-md mx-auto text-center
```

### Grid Patterns

| Pattern | Usage |
|---|---|
| `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6` | Feature cards (4-col) |
| `grid grid-cols-1 md:grid-cols-2 gap-6` | Dashboard cards |
| `grid grid-cols-1 md:grid-cols-2 gap-4` | Profile info |
| `grid grid-cols-1 md:grid-cols-3 gap-4` | Quick actions |

### Responsive Breakpoints

Standard Tailwind breakpoints:
- `sm:` (640px) — Padding adjustments, text alignment, button sizing
- `md:` (768px) — Grid column changes (→ 2 col), input font size
- `lg:` (1024px) — Grid column changes (→ 4 col), wide padding

---

## Icons

**Library:** Lucide React

### Sizing Convention

| Size | Classes | Usage |
|---|---|---|
| XS | `h-3 w-3` | Inline badge icons |
| SM | `h-3.5 w-3.5` | Copy buttons |
| Default | `h-4 w-4` or `size-4` | Standard UI icons |
| MD | `h-5 w-5` | Header logo icon |
| LG | `h-7 w-7` | Hero logo icon |
| XL | `h-16 w-16` | Error/empty state illustrations |

### Commonly Used Icons

`Bot`, `User`, `Lock`, `Shield`, `Mail`, `Calendar`, `Copy`, `Check`, `Loader2`, `LogOut`, `Sun`, `Moon`, `Github`, `ArrowLeft`, `RefreshCw`, `AlertCircle`, `FileQuestion`, `Database`, `Palette`, `Video`

---

## Components (shadcn/ui)

All components live in `src/components/ui/`. They use `data-slot` attributes, accept `className` for overrides via `cn()`, and follow either `React.forwardRef` or functional component patterns.

### Button

6 variants, 4 sizes (CVA-based):

| Variant | Usage |
|---|---|
| `default` | Primary actions |
| `secondary` | Secondary actions |
| `outline` | Tertiary actions |
| `ghost` | Subtle/icon actions |
| `destructive` | Delete/danger actions |
| `link` | Inline text links |

| Size | Height | Padding |
|---|---|---|
| `sm` | h-8 | px-3 |
| `default` | h-9 | px-4 |
| `lg` | h-10 | px-6 |
| `icon` | size-9 | — |

### Card

6 sub-components: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`

Base: `rounded-lg border bg-card text-card-foreground shadow-sm`

### Input / Textarea

- Height: `h-9` (input), `min-h-16` (textarea)
- Border: `border bg-transparent rounded-md shadow-xs`
- Focus: `focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]`
- Validation: `aria-invalid:border-destructive aria-invalid:ring-destructive/20`
- Responsive font: `text-base md:text-sm`

### Badge

4 variants: `default`, `secondary`, `destructive`, `outline`

Base: `rounded-full border px-2.5 py-0.5 text-xs font-semibold`

### Dialog

Radix-based with overlay (`bg-black/50`), fade + zoom animations, optional close button.

### DropdownMenu

Radix-based. Content: `rounded-md border p-1 shadow-md min-w-[8rem]`. Items support a `destructive` variant.

### Spinner

Sizes: `sm` (h-4 w-4), `md` (h-6 w-6), `lg` (h-8 w-8). Uses `Loader2` with `animate-spin`.

### Toast (Sonner)

Custom icons per state (success, info, warning, error, loading). Themed via CSS variable overrides.

---

## Focus & Interaction States

### Focus Ring (Global)

```css
outline-2 outline-offset-2 outline-ring/70
```

Component-level override:
```
focus-visible:ring-ring/50 focus-visible:ring-[3px]
```

### Disabled

```
disabled:pointer-events-none disabled:opacity-50
```

### Interactive Card Hover

```
transition-all duration-200 ease-out
hover:shadow-md hover:-translate-y-0.5
```

---

## Dark Mode

> **Portfolio note:** not used. The portfolio is light only — no `.dark` block, no
> `next-themes`, no toggle. See "Portfolio site deviations" at the top.

- **Method:** Class-based via `next-themes` with `attribute="class"` and `disableTransitionOnChange`
- **Default:** System preference
- **Toggle:** 3-way dropdown — Light / Dark / System
- All semantic color tokens swap automatically via `.dark` CSS selector
- Use `dark:` prefix for component-specific overrides (e.g., `dark:bg-input/30`)

---

## Branding

### Logo Text

```
bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent
```

### Logo Icon Container

```
w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center
```

Hero variant: `w-12 h-12 rounded-xl`