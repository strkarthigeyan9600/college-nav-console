---
name: RMK Campus Kiosk – White & RMK Green Design System
sourceWebsite: https://www.rmkec.ac.in
sourceStylesheet: https://www.rmkec.ac.in/2023/wp-content/cache/autoptimize/css/autoptimize_single_81e4b7955cde19d34bd44b72f6db9d75.css
colors:
  canvas-white: '#FFFFFF'
  rmk-green-sampled: '#009E7D'
  rmk-green-primary: '#00765D'
  rmk-green-heading: '#004939'
  rmk-green-tint: '#F2F8F6'
  sos-red: '#B71C1C'
contrastRatiosOnWhite:
  '#009E7D sampled website green': '3.39:1 (large text only; not used for body text)'
  '#00765D primary green': '5.60:1 (WCAG AA for normal text and white button labels)'
  '#004939 heading green': '10.44:1 (WCAG AAA)'
  '#B71C1C SOS red': '6.57:1 (WCAG AA)'
typography:
  heading:
    fontFamily: Space Grotesk
    showcaseSize: 40px
    weight: 600
  body:
    fontFamily: Plus Jakarta Sans
    weights: [400, 500, 600, 700]
    minimumSize: 14px
    showcaseSubtext: 18px
    eventTitle: 18px
    eventDetails: 14px
    accessLabel: 18px
    welcome: 22px
    headerTitle: 22px
    headerMetadata: 16px
    assistantTitle: 18px
    assistantInput: 18px
    photoCredit: 14px
geometry:
  headerHeight: 88px above 1100px; 141px home / 147px modules at 1100px and below
  cornerRadius: 12px
  accessButtonHeight: 88px
  touchTargetMinimum: 56px
---

# RMK Campus Kiosk – Signage Layout

## Colour and readability
- RMK's linked theme stylesheet uses **`#009E7D`** for primary links and selected brand accents. Its white contrast is **3.39:1**, so it is reserved for large text and decorative accents.
- The adjusted primary **`#00765D`** has **5.60:1** contrast on `#FFFFFF`; heading green **`#004939`** has **10.44:1**. White text on primary-green buttons measures **5.60:1**.
- Assistant input placeholder text uses the primary green at full opacity for **5.60:1** contrast on white.
- SOS red `#B71C1C` has **6.57:1** against white. It remains the only non-green accent.
- Showcase and event-strip copy use flat `rgba(0, 38, 29, 0.82)` scrims. White text over the brightest possible photo pixel has at least **9.27:1** contrast.
- The type pairing is Space Grotesk for headings and Plus Jakarta Sans for body text. The showcase headline is 40px semibold, subtext 18px; event titles are 18px and date/time/venue are 14px. The smallest home-screen text is the 14px photo credit. Cards and touch surfaces use a 12px radius with no shadows.

## Landscape (1280×800 and 1024×768)
```
+------------------------------------------------------------------------+
| RMK crest + college name                         clock/date  language  SOS |
+-----------------------------+------------------------------------------+
| Welcome. Tap here.          | Full-height Campus Showcase              |
| [Place]       [Faculty]     | photo, headline, description             |
| [Bus]         [Hostels]     |                                   [credit]|
| [Admissions]  [Events]      |       Prev      small dots      Next      |
| [Campus Info] [Help Desk]   | +--------------------------------------+ |
| Assistant, input + mic      | | date  event title  time  venue       | |
|                             | +--------------------------------------+ |
+-----------------------------+------------------------------------------+
+------------------------------------------------------------------------+
```
- The right column fills the available height below the 88px header, with a 12px screen-edge margin. Emergency SOS sits in the shared header.
- At 1100px and below, the shared header wraps to two rows so the 22px college title, 16px clock/date and labelled language/contrast controls remain visible beside SOS.
- The event strip overlays the lower edge of the showcase photo with a flat scrim; it displays one event at a time and opens event details when tapped.
- The left column has a one-line welcome, two columns of icon-first access buttons, and the assistant panel.

## Portrait (800×1280)
```
+-----------------------------------------------+
| RMK crest + college name                         |
|                         clock/date lang contrast SOS |
+-----------------------------------------------+
| Full-width Campus Showcase                    |
| photo, headline, description                  |
|          Prev   small dots   Next             |
| +-------------------------------------------+ |
| | date  event title  time  venue             | |
| +-------------------------------------------+ |
| Welcome. Tap here.                           |
| [Place]       [Faculty]                      |
| [Bus]         [Hostels]                       |
| [Admissions]  [Events]                        |
| [Campus Info] [Help Desk]                     |
| Assistant, input + mic                       |
|                                               |
+-----------------------------------------------+
```

## Interaction and content
- Showcase slides are configured in `src/config/showcaseSlides.ts`; all 38 image files are local under `public/assets/showcase/`. Their headlines and descriptions are plain summaries of the photos. Source URLs remain attribution metadata and are not loaded by the app.
- The slide controls use 56px hit targets and 8px indicators. Previous/Next labels are 16px; seven indicators are shown at a time, centered in a clipped row so there is no horizontal scrollbar.
- After 60 seconds without touch or keyboard input, the showcase enters full-screen attract mode with “Tap anywhere to start” and a pulsing outline around the service list. Any touch or key returns to the regular home view.
- The assistant slideshow pauses while its input is focused or when the app marks it idle. Voice input uses the existing `VoiceContext`; unsupported speech input displays an in-app error.
- Events rotate every five seconds. The mock event dates are calculated at runtime for two, seven, and fourteen days after today; replace these examples with dates confirmed by the college before deployment.
- Emergency SOS is a red, white-text 56px-minimum button beside language and contrast controls in the shared header on every screen. Showcase controls remain inside the photo, above the 72px event strip.
- Scrollbars are hidden on kiosk screens while scrollable content remains keyboard/touch accessible.
- Showcase images: copied from rmkec.ac.in on 12 December 2026 with the college's permission. Replace when the college sends new banners.
