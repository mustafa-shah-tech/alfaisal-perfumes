# Brand asset inventory

All paths below are relative to [public/brand](../../public/brand). The SVG masters render from vector geometry and outlined letters. Logo PNGs carry transparency, including the primary monogram. Icons or share cards that need a defined background carry their own dark tile.

| Directory | Filename stem | SVG | PNG | Use |
| --- | --- | --- | --- | --- |
| logos | `monogram` | Yes | 918 × 1024 | Primary metallic gold, transparent background |
| logos | `monogram-gold` | Yes | 918 × 1024 | Flat gold, one color |
| logos | `monogram-black` | Yes | 918 × 1024 | Black on light, one color |
| logos | `monogram-white` | Yes | 918 × 1024 | White on dark, one color |
| logos | `monogram-dark-surface` | Yes | 918 × 1024 | Champagne for dark surfaces |
| logos | `monogram-light-surface` | Yes | 918 × 1024 | Deep gold for light surfaces |
| logos | `monogram-small` | Yes | 459 × 512 | Thickened lettering and open crown |
| logos | `horizontal` | Yes | 1700 × 460 | AF with full name on light |
| logos | `stacked` | Yes | 1020 × 870 | AF over full name on dark |
| logos | `wordmark` | Yes | 1160 × 324 | Outlined company name |
| icons | `square` | Yes | 512 × 512 | Square brand tile, transparent corners |
| icons | `favicon` | Yes | 16 × 16 and 32 × 32 using size suffixes | High-contrast browser icon |
| icons | `app` | Yes | Apple touch 180 × 180, app 192 × 192 and 512 × 512 | Solid-background app icon source |
| icons | `icon-maskable` | Yes | 512 × 512 | Solid-background maskable icon with circular safe area |
| patterns | `ribbon`, `divider` | Yes | — | Texture and ornamental divider |
| social | `profile` | Yes | 1024 × 1024 | Avatar with centered mark and circular-crop clearance |
| social | `open-graph` | Yes | 1200 × 630 | Open Graph and Twitter/X preview |

[favicon.ico](../../public/favicon.ico) contains 16, 32 and 48 px frames. Root metadata references the ICO, SVG and Apple touch icon. The Next.js manifest references the regular and maskable app icons. The legacy `src/app/favicon.ico` was replaced by the explicit metadata assets.

## Export and preview

Run `node scripts/export-brand.mjs` from the repository root after installing the locked dependencies. The script uses the local `sharp` renderer installed with Next.js, writes the SVG sources and rasterizes the distribution files. SVG is preferred for responsive interfaces and print handoff. Use the supplied PNG when an upload form requires raster artwork.

The [visual preview](preview.html) is a local file under `docs`. Open it in a browser from the checked-out repository. The reviewer screenshots are stored in [review](review/).
