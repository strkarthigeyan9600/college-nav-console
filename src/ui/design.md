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
    weights: [600, 700]
  body:
    fontFamily: Plus Jakarta Sans
    weights: [400, 500, 600, 700]
    minBodySize: 20px
    minEventTitleSize: 24px
---

# RMK Campus Kiosk – Showcase and Events Layout

## Colour and readability
- RMK's linked theme stylesheet uses **`#009E7D`** for primary links and selected brand accents. Its white contrast is **3.39:1**, so it is not used for small text.
- The adjusted primary **`#00765D`** has **5.60:1** contrast on `#FFFFFF`; derived heading green **`#004939`** has **10.44:1**. Both meet WCAG AA for normal text.
- White text on primary green buttons measures **5.60:1**. SOS red `#B71C1C` has **6.57:1** against white.
- Photo copy uses a flat `rgba(0, 38, 29, 0.82)` scrim. White text over the brightest possible photo pixel has **9.27:1** contrast. Text outside photos remains dark green on white.
- The heading/body pairing is Space Grotesk and Plus Jakarta Sans. Kiosk body text is at least 18px in the compact events card and 20px elsewhere.

## Landscape (1280×800 and 1024×768)
```
+------------------------------------------------------------------------+
| +----------------------+  +------------------------------------------+ |
| | Find a place         |  | CAMPUS SHOWCASE (about 65%)              | |
| | Find faculty         |  | Photo, headline, short text, controls    | |
| | Bus routes           |  +------------------------------------------+ |
| | Hostels              |  | CAMPUS EVENTS (about 35%)                | |
| | Admissions           |  | Happening now / Coming up next           | |
| | Events               |  | Event title, date/time, venue, dots      | |
| | Campus info          |  +------------------------------------------+ |
| | Help desk            |                                                  |
| | Assistant photo, text|                                      [SOS]       |
| +----------------------+                                                  |
+------------------------------------------------------------------------+
```

## Portrait (800×1280)
```
+-----------------------------------------------+
| CAMPUS SHOWCASE (photo, headline, controls)    |
+-----------------------------------------------+
| CAMPUS EVENTS (title, date/time, venue, dots)  |
+-----------------------------------------------+
| Find a place             | Find faculty       |
| Bus routes               | Hostels            |
| Admissions               | Events             |
| Campus info              | Help desk          |
| Assistant photo and question input            |
+-----------------------------------------------+
|                                         [SOS] |
+-----------------------------------------------+
```

## Layout and interaction rules
- Landscape keeps the existing left access rail and assistant panel; the right side is a showcase/event stack with 65/35 proportions. Portrait places that stack above the access rail.
- Showcase slides are configured in `src/config/showcaseSlides.ts`; image paths are local files in `public/assets/showcase/`. All 38 homepage banner images are imported as `slide-01.jpg` through `slide-38.jpg`; headlines and subtexts remain TODO because the banner markup did not contain slide text.
- Showcase auto-advances every 6 seconds with a 400ms crossfade, flat dark scrim, dots and 56px Previous/Next controls. Touch, pointer, or keyboard interaction pauses it until 15 seconds of inactivity. Reduced motion disables transitions.
- Showcase attribution appears as “Photos: R.M.K. Engineering College”; source URLs are retained in the slide config as credit metadata only, and images load from local paths.
- Events are sourced from `CAMPUS_EVENTS`: running events take priority; otherwise show the next three, one at a time, advancing every 5 seconds with dot controls. If no events are upcoming, a button opens the assistant with the `events` question.
- Event selection opens the existing event details and venue directions. The event card has a fixed layout and SOS remains fixed to the viewport bottom-right.
- Showcase images: copied from rmkec.ac.in on 12 December 2026 with the college's permission. Replace when the college sends new banners.
