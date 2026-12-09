# Design tokens

The CSS source is [brand.css](../../src/styles/brand.css), and [globals.css](../../src/styles/globals.css) exposes the Tailwind aliases. [ThemeContext](../../src/contexts/ThemeContext.tsx) applies the eight editable Firestore colors and derives action ink, an action hover and the two accent text roles. Browser defaults match the TypeScript theme before settings load.

## Palette

CMYK values are approximate process-print starting points in C, M, Y, K order. Match against a coated or uncoated proof using the printer's ICC profile. The metallic look requires actual foil or metallic ink when specified for production.

| Color | HEX | sRGB | CMYK % | Role |
| --- | --- | --- | --- | --- |
| Brand gold | `#CBA044` | 203, 160, 68 | 0, 21, 67, 20 | Action, solid logo, decor |
| Light gold | `#F0D794` | 240, 215, 148 | 0, 10, 38, 6 | Metallic highlight |
| Dark gold | `#A47427` | 164, 116, 39 | 0, 29, 76, 36 | Metallic shadow |
| Champagne | `#E0BF70` | 224, 191, 112 | 0, 15, 50, 12 | Gold for dark surfaces |
| Deep gold ink | `#78531F` | 120, 83, 31 | 0, 31, 74, 53 | Accent text on light backgrounds |
| Luxury black | `#14110F` | 20, 17, 15 | 0, 15, 25, 92 | Dark background, action ink |
| Deep charcoal | `#2A2520` | 42, 37, 32 | 0, 12, 24, 84 | Raised dark surface |
| Warm ivory | `#FAF7F2` | 250, 247, 242 | 0, 1, 3, 2 | Background, reversed text |
| Sand | `#EFE8DC` | 239, 232, 220 | 0, 3, 8, 6 | Muted surface |
| Paper | `#FFFFFF` | 255, 255, 255 | 0, 0, 0, 0 | Cards and forms |
| Body ink | `#1A1A1A` | 26, 26, 26 | 0, 0, 0, 90 | Primary text |
| Warm neutral | `#6B6459` | 107, 100, 89 | 0, 7, 17, 58 | Secondary text |
| Reversed muted | `#D1C9BE` | 209, 201, 190 | 0, 4, 9, 18 | Secondary text on dark |
| Reversed subtle | `#ACA296` | 172, 162, 150 | 0, 6, 13, 33 | Utility text on dark |
| Decorative border | `#E3DACB` | 227, 218, 203 | 0, 4, 11, 11 | Cards and separators |
| Control boundary | `#867664` | 134, 118, 100 | 0, 12, 25, 47 | Form input boundary |
| Dark border | `#453D34` | 69, 61, 52 | 0, 12, 25, 73 | Dark dividers |

| Status | Foreground / background | Foreground RGB | Foreground CMYK % |
| --- | --- | --- | --- |
| Success | `#245A42` / `#E7F2EA` | 36, 90, 66 | 60, 0, 27, 65 |
| Warning | `#735018` / `#FCF0D6` | 115, 80, 24 | 0, 30, 79, 55 |
| Error | `#842D34` / `#FBEAEC` | 132, 45, 52 | 0, 66, 61, 48 |
| Information | `#2C4E6B` / `#EAF1F8` | 44, 78, 107 | 59, 27, 0, 58 |

The metallic gradient runs from light gold through brand gold at 38% and champagne at 68% to dark gold. The alternate foil accent uses deep gold, brand gold at 52%, and light gold. Both are decorative. Use the solid swatches for text and controls.

## Type scale

| Role | Family / weight | Size | Line height / tracking |
| --- | --- | --- | --- |
| Hero | Cormorant Garamond 400 | 42–84 px | 1.04 / slight tightening |
| Page title | Cormorant Garamond 600 | 40–72 px | 1.04 / slight tightening |
| Section title | Cormorant Garamond 500–600 | 32–52 px | 1.1 / normal |
| Card title | Cormorant Garamond 500–600 | 20–28 px | 1.15 / normal |
| Body | Inter 400–500 | 14–18 px | 1.55–1.7 / normal |
| Navigation | Inter 500–600 | 12–14 px | 1.4 / .025em |
| Button | Inter 600 | 12–14 px | 1.4 / .04–.08em |
| Label and caption | Inter 400–600 | 11–13 px | 1.4–1.5 / up to .12em for uppercase |

Font license sources are the `LICENSE` files in the locked `@fontsource/cormorant-garamond` and `@fontsource/inter` packages. Web fallback stacks are Georgia and system sans.

## Component roles

- Use a 4 px base spacing step. Common increments are 8, 12, 16, 24, 32, 48, 64 and 96 px. Gutters scale from 16 to 32 px and section padding from 48 to 96 px.
- Control, card and panel radii are 8, 16 and 24 px. Pill silhouettes are suitable for short tags and existing compact actions.
- Card elevation uses a 1 px offset and 2 px blur. The raised state uses a 12 px offset and 32 px blur at 12% ink opacity.
- The button hover mixes 15% light or dark into the editable accent in the direction that increases text contrast. Focus uses a 2 px contrasting outline with a 2 px offset. Use the control boundary token when the shape of a field communicates interaction.
- Transition color or elevation over 150–180 ms. Use about 300 ms for a drawer. Reduced motion removes nonessential movement, smooth scrolling and continuous skeleton animation.
- Default small-text pairs target at least 4.5:1. Key control outlines target at least 3:1 against adjacent colors. Run contrast again after editing the Atelier palette, particularly for user-specified body text and background combinations.
