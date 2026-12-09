# Al-Faisal Perfumes brand guidelines

Open the [local brand preview](preview.html) to see the actual artwork, typography and interface examples. The [asset inventory](ASSET-INVENTORY.md) identifies the production files and their intended backgrounds.

## Identity and voice

Al-Faisal is a private-label perfume manufacturing partner. The identity pairs the crowned AF from the supplied artwork with warm ivory, deep charcoal and gold. Use a precise, understated tone. Explain the process, packaging options and quotation next steps in plain language. Keep business claims tied to approved site content.

## Mark and lockups

The crown apex, crossed serif letters and two sweeping ribbons follow the source artwork. The outlines smooth the original curves, align the crown to the letterforms and preserve the open areas between the strokes. The border and ornament from the full source artwork stay outside the monogram. The independent wordmark uses drawn serif capitals and widely spaced “PERFUMES” below. Both are fully outlined.

- Start with the metallic monogram on a flat charcoal or dark photograph with a quiet area behind the mark. Use champagne gold on dark interfaces and deep gold on ivory, sand or white.
- For single-ink applications use solid gold, black or reversed white. Use the black master for engraving, stamping and one-color proofs. Request a material proof before manufacturing.
- Use the horizontal lockup on light documents and the stacked lockup on dark panels. Use the wordmark where the monogram already appears nearby.
- Reserve the simplified mark and favicon tile for compact placements. The square brand icon and circular-crop-safe social profile carry only the AF.
- Leave clear space on every side equal to half the height of the crown and its base, about 14% of the detailed monogram's height. Measure from the outermost visible artwork. The app and social canvases have their own built-in padding.

| Artwork | Minimum screen size | Starting print minimum |
| --- | --- | --- |
| Full AF monogram | 36 px high for routine UI, 48 px high for the metallic treatment | 12 mm high |
| Simplified AF | 16 px high in a favicon tile, 24 px high as a standalone mark | 8 mm high |
| Horizontal lockup | 145 px wide | 42 mm wide |
| Stacked lockup | 145 px wide | 38 mm wide |
| Wordmark | 145 px wide | 38 mm wide |

Keep the approved proportions and orientation. Stretching, squashing, changing spacing inside a lockup, adding outlines or shadows, and positioning the original gold over bright reflections are incorrect uses. Carry the original image only as a design reference. Use the supplied exports for new layouts.

## Color and type

See [design tokens](DESIGN-TOKENS.md) for RGB, CMYK references and contrast pairs. Warm ivory and paper handle reading surfaces. Charcoal defines immersive bands and the Atelier sidebar. Use deep gold for text on light backgrounds, light gold for highlights on dark backgrounds, and black ink on gold actions. Restrict metallic gradients to artwork, subtle rules or a single decorative surface.

Cormorant Garamond sets headlines and display text. Inter sets navigation, buttons, forms, captions and body copy. Use sentence case for long text and reserve tracked uppercase for short labels. Both installed font packages include the SIL Open Font License 1.1.

## Image and graphic direction

- Photograph bottles, atomizers, boxes and materials with a directional soft key light and controlled reflections. Use believable studio colors, intentional negative space and genuine product or process imagery.
- Keep the supplied Cloudinary hero photograph as the homepage default and use the existing Atelier publishing workflow for changes. Place copy on the darker side at desktop sizes and protect a centered text area at narrow sizes. Keep the crop adaptable, since alternate photos may have different focal points.
- Use the ribbon lines as low-contrast texture in a corner or at the edge of a quiet panel. The tapered dividers are decorative and hidden from assistive technology. Leave breathing room around text and controls.
- Use Lucide-style outline icons with rounded ends and consistent stroke weight. Give icon-only controls an accessible name. Keep status text visible alongside any color or icon.

## Website components

The navigation, drawer, footer and Atelier use the same monogram geometry with surface-specific color. Quote actions use a consistent gold fill and contrast-aware text. The public service and catalog pages share proportional page titles and a restrained separator. Cards use a subtle border and elevation on focus or hover. Interactive states should preserve focus visibility and a readable label. Use persisted brand settings for administrator-supplied text, image and theme values.

Forms should use persistent labels, descriptive validation and readable placeholders. Use a visible outline for keyboard focus. Aim for 44 px touch controls, keep the existing drawer focus trap and verify at narrow viewports and with reduced motion. Use brief color transitions, subtle card elevation and a static identity when motion is reduced.

## Rollout and rollback

The asset and CSS rollout uses the current application and data model. Existing Firestore theme values override the new defaults, so a site with a saved palette can differ from the preview. Existing uploaded logos take precedence in public navigation and the footer. A text setting remains editable and displays with the built-in monogram. The existing saved Home Content hero takes precedence over the supplied fallback.

Review the preview alongside the currently saved Atelier theme and logo before rollout. If the release is rolled back, revert the integration and its assets together so their URLs resolve, including the previous favicon convention. Social platforms may continue to cache an earlier share image until refreshed. Printed colors should be approved from the vendor's actual proof.
