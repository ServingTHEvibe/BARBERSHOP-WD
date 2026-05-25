# WDM Barbershop — Design Direction

## Brand
West Des Moines Barbershop — family-owned, opened 2016, 920 Grand Ave, West Des Moines, IA.
Classic barbershop with modern execution. Premium, trustworthy, clean.

## Colors
- Primary Brown: `#6D3320` — buttons, sidebar panel, accents
- Light BG: `#EEEEEE` — main background
- Muted Gray: `#6C747E` — secondary text, borders
- Dark: `#1E1E1E` — strong contrast
- White: `#FFFFFF`

## Typography
- Display/Headers: `Alfa Slab One` (Google Fonts) — bold, classic serif for headings and logo
- Body/UI: `Montserrat` (Google Fonts) — clean, modern sans-serif

## Layout
- Left sidebar panel: 29% width, `#6D3320` brown — logo, nav thumbnail cards, vertical branding
- Right main area: 71% width, `#EEEEEE` — hero content, imagery, text
- Asymmetric, editorial, grid-breaking
- 3D transforms on cards and imagery (CSS perspective, rotateX/Y, translateZ)

## Motion
- On scroll: staggered reveals with opacity + translateY
- Hero: animated entrance with stagger
- 3D card tilt effect on hover (mouse tracking)
- Smooth section transitions
- Parallax depth on background elements

## 3D Elements
- CSS `perspective` + `transform-style: preserve-3d` throughout
- Three.js or CSS 3D for floating barber elements in hero
- Card tilt that follows mouse position
- Layered depth with z-index and scale transforms

## Sections
1. Hero — "We are waiting." with 3D imagery, CTA buttons (SCHEDULE + ABOUT US)
2. Services — pricing cards with 3D hover
3. About — shop story, founded 2016
4. Gallery — real shop photos in 3D grid
5. Hours — weekly schedule with clean layout
6. Contact — address, phone, map link
