# Display font — JOGRUNGE

`JOGRUNGE.otf` is the 2.9 MB source (CFF/OTF, single weight). It is **never imported**.
`JOGRUNGE.woff2` is the only file shipped to the browser, wired through
`next/font/local` as `--font-display` in `src/app/layout.tsx`.

`License JOGRUNGE Font.txt` is the upstream licence. Do not delete either file.

## Subset

The woff2 is subset to exactly the strings used at display scale: the name in the
hero and the five section titles. Anything outside this glyph set falls back to
Geist **mid-word**, so display strings must stay within the string below.

Glyph string (25 unique ASCII characters):

```
MATTIAS WONG About Education Work Skills Contact
```

Options: woff2 flavor, `kern` only, all name IDs kept, `.notdef` outline kept.
Result: 26 glyphs (25 + `.notdef`), **≈416 KB**.

### Re-subset command

Run from the repo root. Requires `python3` with `fonttools[woff]`
(`pip install "fonttools[woff]"`). Update `text` if a display string changes.

```sh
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

## Rules

- **Display strings must stay ASCII.** `—`, `·`, `→`, `’`, `°`, `↗` are not in the
  subset — they belong to Geist body copy.
- Keep the mixed case above: `About`, `Education`, `Work`, `Skills`, `Contact` are
  sentence case, and `MATTIAS WONG` supplies the caps.
- Each new display string costs roughly 20–60 KB. Only re-subset when a display
  string actually changes; do not add body copy to the subset.

## Metrics

`unitsPerEm 1000`, `hhea` ascent 866 / descent −224, cap height 799 — close enough to
Arial that `adjustFontFallback: "Arial"` keeps the swap from shifting layout.
