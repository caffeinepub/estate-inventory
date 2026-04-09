# Design Brief

**Purpose**: Estate inventory app — photo-based archival of family possessions for children to reference and catalog family heirlooms.

**Tone**: Warm, trustworthy, archive-like. Museum catalog meets family photo album. Photography-first, minimal chrome.

**Differentiation**: Warm color narrative (cream + brown + terracotta), serif display typography (Lora), photo-centric card layouts, subtle depth without shadows.

## Color Palette

| Token            | Light              | Dark               | Purpose                             |
| :--------------- | :----------------- | :----------------- | :---------------------------------- |
| primary          | 0.65 0.08 55       | 0.55 0.09 55       | Warm brown for buttons, active UI   |
| secondary        | 0.85 0.02 65       | 0.28 0.02 65       | Taupe supporting tone               |
| accent           | 0.68 0.12 35       | 0.60 0.15 35       | Warm terracotta for highlights      |
| destructive      | 0.55 0.22 25       | 0.65 0.19 22       | Red warning/delete actions          |
| muted            | 0.90 0.01 70       | 0.28 0.02 65       | Secondary background zones          |
| background       | 0.98 0.01 70       | 0.15 0.01 270      | Cream light / deep warm dark        |
| foreground       | 0.20 0.01 55       | 0.92 0.01 75       | Text color hierarchy                |

## Typography

| Layer    | Font                 | Usage                                | Scale      |
| :------- | :------------------- | :----------------------------------- | :--------- |
| Display  | Lora (serif)         | Headers, item titles, page headings  | 28–48px    |
| Body     | Plus Jakarta Sans    | Body text, descriptions, labels      | 14–18px    |
| Mono     | JetBrains Mono       | Metadata, timestamps, technical text | 12–14px    |

## Structural Zones

| Zone              | Background             | Border              | Purpose                                  |
| :---------------- | :--------------------- | :------------------ | :--------------------------------------- |
| Header            | background             | border (bottom)     | App title, navigation, settings          |
| Camera Capture    | card with warm overlay | border              | Hero zone for photo capture UI           |
| Content Grid      | background             | none                | Item cards arranged in grid              |
| Item Card         | card                   | border (1px warm)   | Photo, title, description, quick actions |
| Item Detail       | background             | none                | Full-bleed image, content card below     |
| Footer/Nav        | muted/40 opacity       | border (top)        | Navigation, metadata, pagination         |

## Spacing & Rhythm

- Gap: 16px (grid), 12px (inline elements)
- Padding: card 20px, section 32px, header 16px
- Density: Relaxed, breathing room around images
- Border radius: 10px (cards), 6px (buttons), 0px (images)

## Component Patterns

- Buttons: Primary (warm brown bg, cream text), Secondary (border only, brown text), Destructive (red, white text)
- Cards: Warm white bg, 1px border, subtle hover lift (no shadow), fade-in on load
- Input: Muted bg, warm border on focus, clear label above
- Camera: Full viewport overlay with capture + cancel buttons at bottom

## Motion & Interaction

- Transition default: 300ms cubic-bezier(0.4, 0, 0.2, 1) for all interactive elements
- Cards: Fade in + 2px lift on hover
- Camera capture: Slide up from bottom, capture flash, slide down to grid

## Constraints

- No dark grays — use warm neutrals and cream tones
- No default shadows — use subtle 1px borders or bg colors for depth
- No rainbow palettes — warm brown/terracotta/taupe only
- Images always unclipped (no rounded corners on photos)
- Typography hierarchy through size + serif for display only

## Signature Detail

Warm terracotta accent used sparingly for "Add Item" button and active filters, creating a warm accent to guide user attention without overwhelming the archive aesthetic.
