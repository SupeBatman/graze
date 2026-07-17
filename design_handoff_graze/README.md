# Handoff: Graze — Eat-Now Meal Timing App

## Overview
"Graze" is a mobile app that tells users what to eat at any given time of day. It surfaces time-appropriate meal/snack suggestions on a timeline, supports dietary-restriction filtering, and lets users create and share a meal plan with others. Built for people on the go who don't know what to cook.

## About the Design Files
The bundled HTML file (`meal-timing-app.dc.html`) is a **design reference** built as an interactive HTML prototype — it demonstrates layout, states, and behavior, but is not production code. Recreate these screens natively (iOS/Android/React Native — whichever this codebase targets) or in the web framework already used in this repo, following its existing component patterns, navigation stack, and design tokens. If no mobile framework exists yet in this repo, choose the most appropriate one for the target platform (e.g. SwiftUI for iOS-only, React Native/Flutter for cross-platform) and implement fresh.

## Fidelity
**High-fidelity.** Colors, type sizes, spacing, and copy shown are final-intent. Treat exact hex values, pixel sizes, and border radii below as the source of truth. All screens are laid out as an iPhone-sized frame (390×844) with a status bar (54px top padding equivalent) and a home indicator area (bottom safe area ~26–40px padding).

## Screens / Views

### 1. Sign In (`3e`)
- **Purpose:** App entry / auth.
- **Layout:** Full-height column, content vertically centered, 28px horizontal padding.
- **Components:**
  - App wordmark "Graze": 30px/700 weight, `#0d0d0d`, centered, 6px margin-bottom.
  - Subhead "Know what to eat, any time of day.": 14px, `#8e8ea0`, centered, 40px margin-bottom.
  - "Sign in with Apple" button: full-width, black (`#0d0d0d`) background, white text, 14px vertical padding, 12px border-radius, 15px/600 text, centered Apple logo SVG (16×16) + label, 14px margin-bottom.
  - "or continue with email" text link: 13px, `#8e8ea0`, centered.

### 2. Onboarding — Dietary Restrictions (`3a`)
- **Purpose:** Collect dietary restrictions immediately after sign-in so all suggestions are filtered.
- **Layout:** Column; content area scrollable with 90px top padding (clears status bar/back nav), 24px side padding; sticky-style CTA pinned to bottom (14px/24px/40px padding).
- **Components:**
  - Heading "What do you eat?": 24px/700, `#0d0d0d`, 8px margin-bottom.
  - Body copy: 14px, `#8e8ea0`, line-height 1.5, 24px margin-bottom.
  - Dietary chips (wrapping flex row, 8px gap): pill-shaped toggle buttons, 10px/16px padding, 20px border-radius, 14px/600 text.
    - Off state: white background, `#e5e5e5` border, `#0d0d0d` text.
    - On/selected state: `#0d0d0d` background, `#0d0d0d` border, white text.
    - Options: Vegetarian, Vegan, Gluten-free, Dairy-free, Nut-free, Keto, Low-carb.
  - "Continue" button: full-width, black bg, white text, 15px padding, 12px radius, 15px/700 text.

### 3. Home (`3b`)
- **Purpose:** Core "what to eat right now" experience — main tab, timeline browsing.
- **Layout:** Header row → horizontal split body (fixed-width hour rail + content pane) → bottom tab bar.
- **Header:** 54px top / 18px side / 10px bottom padding. "Graze" wordmark 19px/700 left; two icon buttons right (funnel/filter icon, person-plus/share icon), 18×18px, 14px gap, `#0d0d0d` stroke 1.8px.
- **Hour rail:** 132px fixed width, left border `1px solid #ececec`, scrollable, 8px padding. Each row: 10px padding, 10px border-radius, 3px margin-bottom.
  - Unselected: transparent bg, `#0d0d0d` time label (13px/700), `#8e8ea0` period label (11px) below.
  - Selected: `#0d0d0d` bg, white text.
  - Current hour: small "NOW" badge — 9px/700 text, 1px/6px padding, 20px pill radius, inverted colors relative to row selection state.
- **Content pane:** flex:1, scrollable, 18px padding.
  - Eyebrow: period name, 12px/600, uppercase, `#8e8ea0`, 0.5px letter-spacing.
  - Hour label: 20px/700, `#0d0d0d`, 14px margin-bottom.
  - Item rows: 12px vertical padding, `1px solid #ececec` bottom border. Name 15px/600 `#0d0d0d`; description 13px `#8e8ea0`, line-height 1.4.
- **Bottom tab bar:** 3 tabs (Home, Plan, Settings), evenly spaced (`justify-content:space-around`), 10px top / 26px bottom padding, top border `1px solid #ececec`. Icons 21×21px outline SVGs. Active tab: `#0d0d0d` icon + 700-weight 10px label. Inactive: `#b5b5b5` icon + 600-weight 10px label.

### 4. Meal Plan (`3c` / `2a`)
- **Purpose:** View today's planned meals and manage who the plan is shared with.
- **Layout:** Header (title + share icon) → scrollable body → bottom tab bar (on `3c`; `2a` uses a back-chevron header variant instead of tabs, for a pushed detail view).
- **Header:** 54px/18px/10px padding. Title "Meal Plan" 19px/700 `#0d0d0d` (nowrap). Share icon top-right: upload-arrow-into-tray glyph, 19×19px.
- **"Today" section:** eyebrow label 12px/600 uppercase `#8e8ea0`, 16px/8px margin. Rows: flex, 12px gap, 12px vertical padding, `1px solid #ececec` bottom border. Time column fixed 52px width, 12.5px/600 `#8e8ea0`. Name 15px/600 `#0d0d0d`; period 12px `#8e8ea0` below it.
- **"Shared with" section:** eyebrow label, 22px/10px margin. Contact chips: flex row wrap, 8px gap. Each chip: 6px/12px/6px/6px padding, 20px pill radius, 24×24px circular avatar with initials (11px/700), name label 13px/600, checkmark (✓) shown when shared.
  - Unshared: white bg, `#e5e5e5` border, `#0d0d0d` text, `#f0f0f0` avatar bg.
  - Shared: `#0d0d0d` bg, white text, white avatar bg, `#0d0d0d` avatar text.
  - Helper text under chips (2a only): "Tap a name to add or remove them from this plan." 12.5px `#8e8ea0`.
- **Share button:** full-width, black bg, white text, 14px padding, 12px radius, 15px/700. Label toggles to "Link copied ✓" for 1.5s after tap (simulated copy-to-clipboard feedback).

### 5. Settings (`3d`)
- **Purpose:** Manage dietary restrictions and account.
- **Layout:** Header (no back arrow, title only) → scrollable body → bottom tab bar.
- **"Dietary restrictions" section:** same chip component as onboarding, smaller (8px/14px padding, 13px text), 22px bottom margin.
- **"Account" section:** row list, each row 13px vertical padding, `1px solid #ececec` bottom border (last row no border).
  - "Notifications": label 15px `#0d0d0d` left; custom toggle switch right (40×24px track, `#0d0d0d` bg, 20×20px white circular knob, positioned via `top:2px;right:2px` for "on" state).
  - "Invite a friend": label 15px `#0d0d0d` left; chevron `›` right, 15px `#c7c7c7`.
  - "Sign out": 15px, red `#c0392b`, no chevron.

## Interactions & Behavior
- **Timeline selection (Home):** Tapping any hour row in the rail updates the content pane to that hour's period + items. Defaults to auto-selecting the current hour on load (device clock: hours ≥6 map to index `hour-6`; before 6am falls back to the last slot, 11 PM).
- **"NOW" indicator:** The row matching the current hour always shows a "NOW" badge and a solid dot, regardless of selection.
- **Dietary chip toggle:** Tapping a chip toggles it in/out of the active restrictions array (multi-select, no limit). Used identically in onboarding and Settings — should be backed by one shared piece of state.
- **Contact chip toggle (share):** Tapping a contact chip adds/removes them from the plan's shared list (multi-select). Default: "Alex" pre-shared.
- **Share button:** On tap, shows "Link copied ✓" for 1.5 seconds, then reverts to "Share plan" (simulates a copy-link action; wire to a real share sheet / deep link in production).
- **Settings toggle switch:** Visual on/off state for Notifications; tapping should flip the knob position and track opacity/state.
- **Tab bar:** Home / Plan / Settings tabs should perform real navigation between the three top-level screens, preserving each screen's own scroll/selection state.
- **Hover/press state:** All tappable rows/buttons show a subtle press feedback (prototype uses opacity ~0.85); replace with native platform press states (e.g. `TouchableOpacity` opacity, or scale-down on iOS).

## State Management
Suggested state shape:
```
currentDietaryRestrictions: string[]       // e.g. ['Dairy-free', 'Keto']
selectedHourIndex: number                  // 0-17, maps to 6 AM–11 PM
mealPlan: { time, period, name }[]         // today's plan items
sharedWithContacts: string[]               // names/ids currently shared
shareLinkCopied: boolean                   // transient UI feedback, auto-resets
notificationsEnabled: boolean
isSignedIn: boolean
```
- **Data fetching:** In production, the per-hour meal suggestion list should be generated (client or server) by filtering a master meal database against `currentDietaryRestrictions`. The prototype hardcodes 18 hourly slots (6 AM–11 PM) each with 3 static suggestions — replace with real filtered queries.
- **Meal plan & sharing:** `mealPlan` and `sharedWithContacts` should be persisted server-side and support real invite flows (the prototype's contact list is a static mock of 4 names: Alex, Priya, Sam, Jordan).

## Design Tokens

**Colors**
- Black / primary text & fill: `#0d0d0d`
- White: `#ffffff`
- App canvas background (outside device frame only, not part of the UI itself): `#f0eee9`
- Secondary/muted text: `#8e8ea0`
- Borders / dividers: `#ececec`
- Chip/unselected border: `#e5e5e5`
- Inactive tab icon/text: `#b5b5b5`
- Chevron muted: `#c7c7c7`
- Destructive (Sign out): `#c0392b`
- Subtle white-on-black text (hero card body copy): `rgba(255,255,255,.6)` / `.65`

**Typography** (system font stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`)
- Wordmark / large heading: 24–30px / 700
- Screen title: 19–20px / 700
- Item name / primary row text: 15px / 600
- Body / description: 13–14px / 400, line-height 1.4–1.5
- Eyebrow / label (uppercase): 12px / 600, 0.5px letter-spacing
- Small meta (time labels, badges): 9–12.5px / 500–700

**Spacing / Radii**
- Screen side padding: 18–24px
- Card / button radius: 12px
- Pill / chip / badge radius: 20px (fully rounded)
- Row vertical padding: 12–14px
- Section gaps: 16–24px

**Icons:** Outline style, 18–21px, `#0d0d0d` or `#b5b5b5`, `stroke-width:1.8`, round caps/joins. Used: filter/funnel, person-plus (share/invite), upload-to-tray (share plan), house (home tab), document/checklist (plan tab), gear (settings tab), chevron (back / disclosure).

## Logo / App Icon
Final mark: a "G" formed from a partial clock face (clock hands + open ring), white on a black rounded-square (squircle) background — ties the timeline/clock concept directly to the brand mark.

```svg
<svg viewBox="0 0 120 120">
  <rect x="4" y="4" width="112" height="112" rx="26" fill="#0d0d0d"/>
  <path d="M 88 42 A 32 32 0 1 0 91.5 62 L 60 62 L 60 47"
        fill="none" stroke="#fff" stroke-width="8"
        stroke-linecap="round" stroke-linejoin="round"
        transform="translate(2,-2)"/>
</svg>
```
- Background: `#0d0d0d`, corner radius ~22% of frame width (26px at 120px viewBox) for iOS-style squircle.
- Mark: white stroke, 8px weight at 120px viewBox (scale proportionally), round caps/joins.
- Usage: 24×24px inline next to "Graze" wordmark in all screen headers (8px gap, wordmark 19px/700). Standalone at 64×64px above the wordmark on the Sign In screen. Also serves as the app icon / favicon (export flattened at required OS icon sizes: 1024, 180, 120, 32, 16, etc.) — do not add extra padding inside the squircle beyond what's shown; OS icon masks add their own.
- Do not recolor, outline, or add a drop shadow to the mark — flat black bg + white line only.

## Assets
- Apple logo SVG (inline path, used in "Sign in with Apple" button) — replace with Apple's official `SignInWithAppleButton` component per platform HIG requirements; do not ship a custom-drawn Apple mark in production.
- All other icons are simple inline SVGs (outline style) drawn for the prototype — swap for the codebase's existing icon set if one exists.
- Device frame chrome (status bar, home indicator) is prototype-only scaffolding, not part of the design itself.

## Files
- `meal-timing-app.dc.html` — full interactive prototype containing all screens (Sign In, Onboarding, Home, Meal Plan x2 variants, Settings). Screens are organized as labeled sections/options (`3e`, `3a`, `3b`, `3c`, `3d`, `2a`) — open in a browser to click through the live states.
