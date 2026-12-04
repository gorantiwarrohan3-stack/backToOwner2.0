# BackToOwner — Product Requirements Document (React Native / Android)

**Purpose of this document:** Instructions for Cursor AI to build a front-end-only, responsive Android app (React Native) that implements the BackToOwner high-fidelity designs from CS 546 Milestones 2 and 3, including a working Google Maps integration.

**Source designs:** M2 low-fi screens, M2 mood board (colors, type, UI style), M3 hi-fi prototype (`BackToOwner_HiFi_Prototype.html`), M3 heuristic-evaluation feedback and planned changes.

---

## 0. How Cursor should use this document

1. Read the whole PRD before writing code.
2. Build in the phases in Section 14, in order. After each phase the app must run (`npx expo start`) with no red-screen errors before moving on.
3. Where this PRD and a "nice-to-have" idea conflict, follow the PRD. Do not add features that are not listed (see Section 3, Non-goals).
4. Keep all user-visible copy exactly as written in Section 8 where quoted. The copy was tested in user research.
5. Keep every hard-coded value (colors, spacing, fonts, campus coordinates) in one theme file or one data file so it can be changed in one place.
6. Use TypeScript with `strict: true`. No `any` unless commented.

---

## 1. Product summary

BackToOwner is an AI-assisted lost-and-found app for WPI students. Today students post lost items in noisy Discord/group chats and found items pile up at staffed desks. BackToOwner lets a finder post a found item in three quick steps (Photo → Describe → Where). The app suggests removable AI tags from the photo and matches the report against open lost reports. The presumed owner sees an **Explainable Match Card** (a strength label plus clue-by-clue evidence, never a bare percentage), passes an **owner check** question, chats in-app (no phone numbers), and picks the item up at a staffed **Safe Zone** desk using a one-time **pickup code**.

**Users**
- Primary: WPI students (phone-first, often reporting between classes).
- Secondary: staffed-desk staff (Library Service Desk, Campus Center Info Desk, WPI Police HQ). Not a separate app view in this build; they are represented by Safe Zones and pickup codes.

**Design pillars (from the mood board):** Quick between classes · Trustworthy · Campus-familiar · Calm, not alarming · Honest about AI.

**Three usability goals the UI must support**
1. Speed: photo → location → posted in under a minute.
2. Easy to learn: users know what to do on a match alert with no onboarding, and can tell AI-made tags from their own words.
3. Safety and trust: chat stays in-app, handoff happens at a Safe Zone, users can find Safe Zones on the map.

---

## 2. Scope

### In scope
- Android app built with React Native (Expo, TypeScript) that reproduces every screen in Section 7.
- Fully clickable flows for **Task 1 (Report a found item)** and **Task 2 (Respond to a match)**, including all branches.
- **Google Maps** integration (Section 9) on the Map tab, the Where step, and the Pickup Spot step.
- Light and dark theme.
- Responsive layout across phone sizes and tablets (Section 10).
- Mock data and a swappable data layer (Section 11), so a real backend can be added later with no UI rewrites.

### Fidelity rules
- **Depth features** (build with errors, defaults, edge cases): 3-step Snap Report and Explainable Match Card flow.
- **Breadth features** (look real, minimal logic): Home feed, Map, Chats list, Profile, Menu, Report Lost.

---

## 3. Non-goals (do NOT build)

- No real backend, auth, database, push server, or network calls except Google Maps tiles/Places-free map rendering.
- No real AI. Tag suggestions and match results are mocked (Section 11).
- No points, badges, leaderboard, or rewards. These were removed on purpose.
- No raw GPS coordinates shown anywhere in the UI. Always show building name + floor.
- No phone-number sharing or phone-number fields.
- No Bluetooth proximity matching (logged as a future recommendation only).
- No iOS-specific work. Keep code cross-platform where free, but target and test Android only.
- No desk-staff dashboard.

---

## 4. Tech stack (required)

| Concern | Choice |
|---|---|
| Framework | React Native with **Expo** (latest stable SDK), TypeScript |
| Navigation | **Expo Router** (file-based) with a bottom-tab layout plus stack screens |
| State | **Zustand** (small stores: `useReportDraft`, `useItems`, `useMatches`, `useChat`, `useSettings`) |
| Maps | **react-native-maps** with `PROVIDER_GOOGLE` |
| Location | `expo-location` |
| Camera / gallery | `expo-camera` and `expo-image-picker` |
| Icons | `@expo/vector-icons` (Feather or Ionicons, 2 px line style) |
| Fonts | `@expo-google-fonts/inter` (400, 500, 600, 700, 800) and system monospace for pickup codes |
| Bottom sheet | `@gorhom/bottom-sheet` (with `react-native-reanimated` and `react-native-gesture-handler`) |
| Time picker | `@react-native-community/datetimepicker` |
| Safe areas | `react-native-safe-area-context` |
| Local persistence (optional) | `@react-native-async-storage/async-storage` for theme choice only |

Do not add other UI kits (no NativeBase, Paper, etc.). Build components from the design tokens below so the look matches the prototype.

---

## 5. Design system (from M2 mood board and M3 hi-fi)

### 5.1 Colors

Create `src/theme/colors.ts` exporting light and dark palettes.

**Brand/status (same in both themes)**

| Token | Hex | Use |
|---|---|---|
| `crimson` | `#AC2B37` | Brand, header accents, main primary action. Never for "lost", errors, or alarms |
| `crimsonInk` | `#7E1F28` | Pressed state of crimson |
| `found` (teal) | `#146C5E` | Found items, "clue agrees", strength bars, filled pin with ✓ |
| `lost` (amber) | `#F2A93B` | Lost items, "unclear" clues, hollow ring pin |
| `lostText` | `#8A5E10` | Text on amber tints (8:1 contrast) |
| `safeZone` (indigo) | `#3550A0` | Staffed handoff spots, shield icon, Safe Zone buttons |
| `aiViolet` | `#6A4BC4` | Anything AI-generated: dashed ✦ chips and ✦ labels |

**Light theme:** `bg #F7F5F1`, `surface #FFFFFF`, `text #1E2227`, `textMuted #5E6670`, `border #E4E0D8`.
**Dark theme:** `bg #16181C`, `surface #1F2227`, `text #F2F0EC`, `textMuted #9AA1AB`, `border #2C2F35`.

Tints used in the prototype (build as helpers using alpha): found tint `rgba(20,108,94,.14)`, lost tint `rgba(242,169,59,.22)`, safe-zone tint `rgba(53,80,160,.08)`, warning box tint `rgba(242,169,59,.10)`.

**Rule:** status is never conveyed by color alone. Pair color with shape or icon: lost = hollow ring, found = filled pin with ✓, Safe Zone = shield. Do not use red-vs-green anywhere.

### 5.2 Typography (Inter)

| Style | Spec |
|---|---|
| `display` | Inter Bold 24 |
| `title` | Inter Bold 17 (screen titles, -0.01em) |
| `heading` | Inter SemiBold 15 |
| `body` | Inter Regular 13–13.5 |
| `caption` | Inter Regular 11.5–12 (hints, muted) |
| `label` | Inter ExtraBold 10.5, UPPERCASE, letter-spacing ~0.07em (field labels) |
| `code` | Monospace Bold 34, letter-spacing ~0.3em (pickup code) |

Respect system font scaling up to 130%. Layouts must not clip at that scale.

### 5.3 Shape, spacing, elevation
- Cards: radius 14, 1 px border, soft shadow (`elevation: 1`).
- Buttons: radius 12, height at least 48. Full-width primary buttons have 14 px vertical padding.
- Chips/pills: fully rounded (radius 999).
- Screen horizontal padding 16. Vertical gap between blocks 14.
- Minimum touch target **48 × 48 dp** everywhere (use `hitSlop` for small icons).
- Icons: 2 px line icons. Item thumbnails use a neutral gradient placeholder with a category icon (earbuds, bottle, calculator, key, ID card). Emoji may be used only as a fallback.

### 5.4 Shared components (build these first in `src/components/`)

`ScreenContainer` (safe area, background, optional scroll, max content width), `TopBar` (back/close, title, right slot), `StepBar` (3 segments, crimson when done), `Card`, `Button` (variants: `primary` crimson, `outline`, `safezone`, `found`, `lost`), `Chip` (variants: `filter`, `reason`, `ai`), `StatusTag` (FOUND/LOST uppercase pill), `ItemRow`, `StrengthBars`, `ClueRow` (ok / unsure), `WarnBox`, `InfoBox` (`okbox` style), `RadioRow`, `TimeChip`, `Switch`, `LockBar`, `ChatBubble`, `PinMarker` (found/lost/safezone), `EmptyState`, `Toast`.

**AI chips:** white (surface) background, 1.5 px **dashed** violet border, violet text, "✦" prefix. Toggled off = 40% opacity, strikethrough, solid grey border. **The user's own typed words use a solid ink outline box.** This visual difference is a tested usability goal; do not blur it.

---

## 6. Navigation structure

Bottom tab bar (5 items, in this order): **Home · Map · Report · Chats · Profile**.

- The center **Report** tab does not open a plain screen. It opens a choice screen/bottom sheet with two clearly separate, differently styled targets: **Report Found** and **Report Lost** (see Section 7, screen T1-1). This is a planned change from M3 heuristic evaluation (a single "+Report" button was read as lost-only and lacked visual weight).
- Home also shows two prominent action buttons (not a single "+ Report" FAB): see S1.
- Task flows (Snap Report, Match flow) are full-screen stacks that hide the tab bar.
- Android hardware back button: step back one screen; on Home exit the app. On the posted/reunited screens, back goes Home.

Suggested route files (Expo Router):

```
app/
  _layout.tsx                 // fonts, theme provider, stack
  (tabs)/
    _layout.tsx               // tab bar
    index.tsx                 // S1 Home
    map.tsx                   // Map
    report.tsx                // T1-1 choice (also reachable as modal route)
    chats.tsx                 // Chats list
    profile.tsx               // Profile
  report/
    found/photo.tsx           // T1-2
    found/describe.tsx        // T1-3
    found/where.tsx           // T1-4
    found/review.tsx          // T1-5
    found/posted.tsx          // T1-6
    lost/photo.tsx ... lost/review.tsx ... lost/posted.tsx   // reuses the same components
  match/
    alert.tsx                 // T2-1 simulated lock screen
    [id].tsx                  // T2-2 Explainable Match Card
    how-it-works.tsx          // T2-2b
    not-mine.tsx              // T2-2c
    ask-finder.tsx            // T2-4b
    owner-check.tsx           // T2-3
    chat/[id].tsx             // T2-4
    pickup-spot.tsx           // T2-5
    pickup-set.tsx            // T2-6
    reunited.tsx              // T2-7
  item/[id].tsx               // item detail (simple)
  menu.tsx
  demo.tsx                    // demo tools (Section 12)
```

---

## 7. Screen specifications

IDs match the M2/M3 prototype so the team can cross-check. Status bar: use the real Android status bar (do not draw a fake one).

### S1 — Home feed
- Top bar: hamburger (→ Menu), title "BackToOwner", bell icon with crimson dot (→ T2-2 match, the demo match).
- **Possible match banner** (dashed teal border, light teal tint): "**Possible match**" / "Your lost AirPods — 3 clues agree. See why →". Tap → T2-2.
- Search field (display + working client-side filter of mock items by title/location): placeholder `Search "AirPods", "Fuller Labs"…`.
- Filter pills row 1: **All / Lost / Found** (single select, default All).
- Category chips row 2 (horizontal scroll, multi/single select): Electronics, Keys, ID cards, Bottles, + More. Filtering must actually work on mock data.
- Item cards: thumbnail, `FOUND`/`LOST` tag, title, "Building · floor · relative time". Mock items: "White earbud case, Gordon Library · 2nd fl · 3h ago" (Found, taps to T2-2), "Black water bottle, Fuller Labs · 1d ago" (Lost), "TI-84 calculator, Campus Center · 1d ago" (Found). Add 4–6 more mock items for scrolling.
- Two action buttons pinned above the tab bar: **Report Found** (teal, camera icon) and **Report Lost** (amber with dark ink text, magnifier icon). Together they must be visually heavier than any other control on screen. Tap → Task 1 flow (Found) or the Lost flow.
- Empty state when filters return nothing: "No items match. Try another category."
- Pull-to-refresh shows a short spinner (mock).

### T1-1 — What happened? (Report choice)
Close (✕) → Home. Two large choice cards:
1. 🙌-style icon **"I found something"** / "Snap it, we'll find the owner" → T1-2 (Found flow).
2. 🔎-style icon **"I lost something"** / "Describe it, we'll watch for matches" → Lost flow.
Hint under cards: "Both take 3 quick steps."
Style the two cards differently (teal accent border/icon for Found, amber for Lost) so they are not confusable.

### T1-2 — Snap a photo (step 1 of 3)
- Top bar: back, "Found item", "1 of 3". Step bar with 1 segment filled.
- Live camera preview (`expo-camera`) in a square frame with dashed guide inset 15%. Caption chip "Camera viewfinder" can be omitted when the real camera is shown.
- Hint: "Center the item. Dim light is OK — you can fix tags next."
- Shutter (58 dp white circle with 4 px ink border), gallery button (left), flash toggle (right; replaces the invisible placeholder).
- "Skip photo" text link below. Shutter, gallery pick, or skip → T1-3.
- **Edge cases:** camera permission denied → show a card "Camera access is off" with "Allow camera" and "Choose from gallery" buttons; never a dead end. No camera hardware → gallery only.

### T1-3 — Describe it (step 2 of 3)
- Thumbnail of captured photo with "Photo added. **Retake**" (→ T1-2). If skipped: neutral thumbnail and "No photo. **Add one**".
- Card with dashed violet border, header "✦ AI SUGGESTED FROM YOUR PHOTO". Chips (mock): `Earbuds ✓`, `White ✓`, `Charging case ✓` (on) and `Headphones`, `Soap` (off by default). Tap toggles on/off; "✓" shows only when on. Hint: `Tap to keep or drop. AI can be wrong — "Soap" is not this item.` (Keep the wrong "Soap" chip on purpose; it tests whether users catch AI errors.)
- If the photo was skipped: no AI card, show a short hint "Add a photo to get AI tag suggestions" and let the user pick category manually.
- **CATEGORY** field: dropdown/bottom-sheet picker with options (Electronics, Keys, ID cards, Bottles, Clothing, Books, Bags, Other). Pre-filled "Electronics" with a violet "✦ AI" tag when set by AI; tag disappears if user changes it.
- **YOUR WORDS (optional)** multiline input, solid ink outline. Hint: "Your words are shown to owners exactly as typed." Pre-fill is for the demo only: placeholder text `AirPods case, small scratch on lid`; leave the actual field empty by default and allow Next with an empty field.
- Primary button (sticky bottom): **Next: where?** → T1-4.

### T1-4 — Where? (step 3 of 3)
- Real Google map (Section 9.3) about 140 dp tall showing the user and nearby campus buildings.
- Location row, e.g. "📍 Gordon Library (from GPS) ▾": building auto-detected by snapping GPS to the nearest known campus building within 150 m. Tap opens a building picker (list of campus buildings). Never show coordinates.
- **FLOOR / AREA** pills: 1st, 2nd, 3rd, Café (options depend on building; default "1st" unless building data says otherwise). Single select.
- **New (from M3 evaluation): "Describe the place (optional)"** free-text input directly under the floor pills. Placeholder: "e.g., near the big windows on the 2nd floor". Optional, must not block continuing.
- **WHERE IS IT NOW?** three radio rows:
  - "With me"
  - "Handed to **Library Service Desk** 🛡" with sub "Safe Zone — owner picks up there" (shield icon in indigo; desk name depends on the chosen building's nearest Safe Zone)
  - "Left where I found it"
  Default selected: "With me". (The prototype pre-selected the desk for demo; do not pre-select a Safe Zone, a user must opt in.)
- **Edge cases:** location permission denied or GPS unavailable → no "(from GPS)" label, row reads "Choose a building ▾", button disabled until a building is chosen. Show InfoBox: "Turn on location to auto-fill this, or pick a building."
- Primary button: **Review** → T1-5.

### T1-5 — Review & post
- Summary card: thumbnail, "Found · Electronics", "Gordon Library · 2nd fl", the optional place description (if any), "Now at: Library Service Desk 🛡" (only if a Safe Zone was chosen), ✦ chips for kept AI tags (small), the user's own words in quotes with an **Edit** link (→ T1-3).
- Toggle card: "Blur names / ID numbers in photo" (default on).
- **OWNER CHECK (optional)** input with placeholder "What sticker is on the case?" Hint: "Claimers must answer before they can chat with you. Only you see answers. Don't mention this detail in your post."
- Primary button: **Post found item** → T1-6. Show a 600–900 ms loading state on the button.

### T1-6 — Posted + match check
- Centered success icon (teal check), "**Your found item is live**".
- Card: label "CHECKING LOST REPORTS…" then, after about 1.2 s, the text "Compared with 14 open lost reports. **1 possible owner** — we've alerted them. You'll get a chat request after they answer your owner check."
- Hint: "Nothing else to do. The desk keeps the item." (Only when a Safe Zone was chosen; otherwise "We'll tell you when someone claims it.")
- Buttons: **View my post** (outline → Item detail) and **Done** (primary → Home). The new item must appear at the top of the Home feed and as a pin on the Map.

### T2-1 — Match alert (lock screen)
- Full-screen dark gradient simulated lock screen: large clock, date, one notification card: "BackToOwner · now" / "**Possible match for your lost AirPods**" / "3 clues agree, 1 unclear. Tap to see why." / hint "↑ Tap the notification". Tap → T2-2. Entry: Demo tools (Section 12). Optionally also fire a real local notification that opens T2-2.

### T2-2 — Why this match? (Explainable Match Card) — KEY SCREEN
- Top bar: back, "Possible match", "?" icon (→ T2-2b).
- Two-column comparison: **YOUR REPORT** (placeholder thumbnail "—", "White AirPods Pro, cat sticker on case. Gordon Library, ~11am.") and **FOUND REPORT** (photo thumbnail, `"AirPods case, small scratch on lid." Gordon Library 2nd fl.`).
- Strength row: pill "**Strong match**" (teal) plus 4-segment `StrengthBars` (3 on).
- Clue card with rows:
  1. ✓ **Same kind of item.** "Photo shows a white earbud case ✦ AI read photo" (the "✦ AI read photo" part in violet)
  2. ✓ **Same place.** "Found in Gordon Library — where you said you lost it."
  3. ✓ **Right time.** "Found 3h after you lost it."
  4. ? **Can't confirm sticker.** "Not visible in the photo (case is face-down)." (amber dashed "?" mark)
- Warning box (dashed amber): "⚠ AI matches can be wrong. Compare the photo yourself — the finder will ask you a question only the owner can answer."
- Sticky actions: **It's mine — verify** (primary → T2-3); two outline buttons side by side: **Not sure — ask finder** (→ T2-4b) and **Not mine** (→ T2-2c).
- Never display a numeric percentage. Strength labels: Very strong (4 bars), Strong (3), Possible (2).
- Support a second mock match whose strength is "Possible" with only 2 clues and 2 unconfirmed, to prove the card renders other states (also supports the M3 plan to flag low-detail items as lower strength by default).

### T2-2b — How matching works
Three cards: "**We compare 4 clues**" (ordered list: 1. What the item is (AI reads the photo ✦) 2. Your words vs. the finder's words 3. Building and floor 4. Time lost vs. time found); "**Strength**" (Very strong — all 4 agree / Strong — 3 agree, none conflict / Possible — 2 agree, each with bars; hint "We don't alert you below "Possible"."); "**You stay in control**" ("Nothing is handed over automatically. You and the finder confirm in chat, at a staffed Safe Zone."). Bottom outline button: **Back to the match**.

### T2-2c — Not mine
Title "Not yours?". Hint "What's different? (optional — helps future matches)". Multi-select reason chips: Different model, Different color, No sticker, Wrong place, Photo unclear (none selected by default). InfoBox (muted): "We'll keep watching and alert you only for Possible or stronger matches." Primary **Done** → Home (also removes the banner/bell badge for this match). Text link "Actually, take me back" → T2-2.

### T2-3 — Prove it's yours (Owner check)
Hint "The finder asks:", card with bold `"What sticker is on the case?"`, text input (empty by default, placeholder "Your answer"), hint "Your answer goes only to the finder. Wrong answers can still chat — the finder decides." Optional block **EXTRA PROOF (OPTIONAL)** with "＋ Add a photo (e.g., you with the AirPods)" (opens image picker). Primary **Send answer & open chat** → T2-4. Allow sending an empty answer only after a confirm sheet: "Send without an answer?"

### T2-4b — Ask the finder
InfoBox: "🔒 You'll answer the owner check first, then ask anything." Hint "Quick questions:". Selectable chips: "Is there a sticker on the back?", "Pro or regular?", "Can you send another photo?". Multiline "Type a question…". Primary **Continue to owner check** → T2-3 (carry the selected questions into the chat as the first message).

### T2-4 — In-app chat
- Top bar: back, "Finder · WPI verified ✓" (smaller title), "⋯" (→ Menu).
- LockBar (amber tint): "🔒 Chat stays in the app. No phone numbers needed."
- Chat log: centered caption "You answered the owner check ✓"; finder bubble "Yes, that's the sticker! I gave them to the Library Service Desk."; user bubble "Thank you!! When can I get them?"; finder bubble "Desk is open till midnight. Pick any time 🙂". User bubbles crimson, finder bubbles surface with border.
- Safe Zone button (indigo, shield): **Set pickup spot & time** → T2-5.
- Quick replies: "On my way", "Thanks!", "Meet later?" (tapping sends a bubble).
- Message input; sending adds a bubble and a mocked finder auto-reply after ~1.5 s (e.g., "Got it 👍"). Use `KeyboardAvoidingView` so input is never covered.
- Never include a phone number field. If a user types a phone-number-like string, show an inline note: "For your safety, keep contact details in the app."

### T2-5 — Pickup spot
- Google map (Section 9.4) with the three Safe Zone shield pins; selecting a row highlights its pin and centers the map; tapping a pin selects its row.
- Radio rows: **Library Service Desk · item is here** (Open till 12am · 2 min walk) — selected by default; **Campus Center Info Desk** (Open till 10pm · 5 min); **WPI Police HQ** (24/7 · 8 min). Walking times are computed from straight-line distance (about 80 m/min) when location is available, otherwise static mock values.
- **WHEN** time chips: "Now", then the next two upcoming rounded hours (e.g., 4:00pm, 6:00pm computed from the current time), and "Pick…" which opens a native time picker. Default: first rounded-hour chip.
- Disable times after a desk's closing hour (chip greyed with hint "Closed then").
- Primary (indigo): **Confirm pickup** → T2-6.

### T2-6 — Pickup set
- Card: "🛡 **Library Service Desk**", "Today · 4:00pm", teal "Finder notified ✓".
- Dashed code box: label "SHOW THIS CODE AT THE DESK", code `4F7K` in monospace (generate a random 4-character code from an unambiguous set such as `ABCDEFGHJKMNPQRSTUVWXYZ23456789` per pickup, stored in the match).
- Hint: "Desk staff match the code to the item — no names needed."
- Buttons side by side: **Directions** (opens Google Maps walking directions to the Safe Zone via `Linking`, see Section 9.5) and **Change time** (→ T2-5).
- Primary **I got it back** → T2-7.

### T2-7 — Reunited
Party/celebration icon, "**AirPods back with their owner**", hint "Both posts are closed and removed from the map." Feedback card "Did "Why this match?" help you decide?" with single-select chips 👍 Yes / 😐 Somewhat / 👎 No. Optional input "Say thanks to the finder (optional)". Primary **Done** → Home. On Done, mark both mock items closed so they disappear from Home and Map.

### Map tab (full build, see Section 9)
### Chats tab
List of chat threads (mock): avatar placeholder, "Finder · WPI verified ✓", item title, last message, time, unread dot. Tap opens T2-4 for that thread. Empty state: "No chats yet. Chats open after an owner check."

### Profile tab
"WPI-verified account" header (initials avatar, name "WPI Student", email `student@wpi.edu` mock, verified badge). Sections: **My posts** (list of the user's mock and newly created posts), **Notifications** (toggles: "Alert me for Possible or stronger matches" on, "Quiet hours" off), **Appearance** (Light / Dark / System segmented control), **Demo tools** (→ Section 12), About/Help.

### Menu (hamburger)
Simple list: Settings, Help, About BackToOwner, Sign out (shows a toast "Not available in this prototype").

### Report Lost flow
Same screens and components as Found (Photo → Describe → Where you lost it → Review → Posted). Differences: header "Lost item"; copy "Where did you lose it?" and a time field "About when?" (chips: Just now, Today, Yesterday, Pick…) instead of "Where is it now?"; no owner-check authoring (instead, optional "A detail only you'd know (for the finder to verify)"); success screen says "Your lost report is live. We'll alert you for Possible or stronger matches." Adds a LOST card to Home and an amber ring pin to the Map.

### Item detail
Photo/placeholder, status tag, title, building + floor + place description, relative time, AI tags (violet dashed) vs the poster's own words (solid box), "Where is it now" and Safe Zone info if any. Actions: for a Found item that is not the user's, **This might be mine** → T2-2 (demo match) ; for the user's own post, "Edit" (non-functional) and "Close post".

---

## 8. Required exact copy (do not rewrite)

Match card headline strings, clue titles, the AI-can-be-wrong warning, "Both take 3 quick steps.", "Your words are shown to owners exactly as typed.", "Tap to keep or drop. AI can be wrong …", "Claimers must answer before they can chat with you. Only you see answers. Don't mention this detail in your post.", "Chat stays in the app. No phone numbers needed.", "Desk staff match the code to the item — no names needed.", "We don't alert you below "Possible".", "Nothing is handed over automatically. You and the finder confirm in chat, at a staffed Safe Zone." All other quoted strings in Section 7 should also be used verbatim unless a rule in that section says otherwise.

---

## 9. Google Maps requirements (must be implemented)

### 9.1 Setup
- Install `react-native-maps` and use `provider={PROVIDER_GOOGLE}` on every `MapView`.
- Read the API key from an environment variable `GOOGLE_MAPS_API_KEY` in `app.config.ts` and inject it as `android.config.googleMaps.apiKey`. Provide `.env.example` with `GOOGLE_MAPS_API_KEY=your_key_here`. Never commit a real key. Add `.env` to `.gitignore`.
- Required Android permissions via `expo-location` plugin config: foreground location (`ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`). Request permission at the moment the map or Where step needs it, with a short rationale shown first ("We use your location only to fill in the building name.").
- In the README, document: enable **Maps SDK for Android** in Google Cloud Console, create an API key, restrict it to the Android package name + SHA-1, add it to `.env`, then run a development build (`npx expo run:android`) or an EAS preview build. Note that Expo Go can show the map for quick checks but a development build is the supported way to run with the project's own key.
- If the key is missing, the map area must show a friendly fallback card ("Map unavailable. Add a Google Maps API key to see the campus map.") with the building list below it; the rest of the app must keep working.

### 9.2 Campus data (single source of truth)
Create `src/data/campus.ts` with campus buildings and Safe Zones. **Coordinates below are approximate placeholders; verify each by dropping a pin in Google Maps before the final demo.**

```ts
export const WPI_CENTER = { latitude: 42.2746, longitude: -71.8068 };
export const DEFAULT_REGION = { ...WPI_CENTER, latitudeDelta: 0.0065, longitudeDelta: 0.0065 };

export type Building = { id: string; name: string; floors: string[]; latitude: number; longitude: number; safeZoneId?: string };

export const BUILDINGS: Building[] = [
  { id: 'gordon',  name: 'Gordon Library',  floors: ['1st','2nd','3rd','Café'], latitude: 42.2745, longitude: -71.8065, safeZoneId: 'lib-desk' },
  { id: 'campus',  name: 'Campus Center',   floors: ['1st','2nd','3rd'],        latitude: 42.2748, longitude: -71.8083, safeZoneId: 'cc-info' },
  { id: 'fuller',  name: 'Fuller Labs',     floors: ['1st','2nd','3rd'],        latitude: 42.2753, longitude: -71.8064 },
  { id: 'higgins', name: 'Higgins House',   floors: ['1st','2nd'],              latitude: 42.2760, longitude: -71.8090 },
  { id: 'ak',      name: 'Atwater Kent',    floors: ['1st','2nd','3rd'],        latitude: 42.2740, longitude: -71.8070 },
];

export type SafeZone = { id: string; name: string; hours: string; closesAtHour: number | null; latitude: number; longitude: number };
export const SAFE_ZONES: SafeZone[] = [
  { id: 'lib-desk', name: 'Library Service Desk',    hours: 'Open till 12am', closesAtHour: 24,   latitude: 42.2745, longitude: -71.8065 },
  { id: 'cc-info',  name: 'Campus Center Info Desk', hours: 'Open till 10pm', closesAtHour: 22,   latitude: 42.2748, longitude: -71.8083 },
  { id: 'police',   name: 'WPI Police HQ',           hours: '24/7',           closesAtHour: null, latitude: 42.2732, longitude: -71.8087 },
];
```

Coordinates are internal only and never displayed.

### 9.3 Where step (T1-4) mini map
- Small non-scrollable-by-parent map (set `scrollEnabled`/`pitchEnabled` carefully so it does not fight the parent ScrollView; tapping the map may open a full-screen map picker).
- Show the user's blue dot (`showsUserLocation`), building pins for all campus buildings, with the detected building highlighted.
- Tapping a building pin selects it as the location and updates the location row; floor pills reset to that building's `floors`.

### 9.4 Pickup spot (T2-5) map
- Three Safe Zone markers (indigo shield marker) and user location.
- Selecting a radio row animates the map to the zone (`animateToRegion`) and highlights its marker (larger, indigo outline). Tapping a marker selects the matching row.
- `fitToCoordinates` on mount to show user + selected zone.

### 9.5 Directions
"Directions" opens `https://www.google.com/maps/dir/?api=1&destination=<lat>,<lng>&travelmode=walking` with `Linking.openURL`. This leaves coordinates inside the URL only and never shows them in the UI.

### 9.6 Map tab (full screen)
- Full-bleed `MapView` centered on `DEFAULT_REGION`, with `showsUserLocation`, `showsMyLocationButton` positioned so it does not overlap the filter bar or tab bar, and a custom recenter button.
- **Top filter bar** (floating chips over the map): `All · Lost · Found · Safe Zones`, plus a category chip row (Electronics, Keys, ID cards, Bottles). **Goal: filtering to "Found electronics" takes at most 2 taps** (usability evaluation question).
- **Markers** (custom `Marker` views, `tracksViewChanges={false}` once rendered for performance):
  - Found item: filled teal teardrop pin with ✓.
  - Lost item: hollow amber ring pin.
  - Safe Zone: indigo shield pin.
  - Pins must be distinguishable in grayscale (shape differs).
- Items at the same building are clustered into one pin with a count badge (simple grouping by building id; no clustering library required).
- Tapping a pin opens a **bottom sheet** preview (collapsed card: thumbnail, tag, title, "Building · floor · time", button **See details**; for Safe Zones: name, hours, "Directions" button and the count of items waiting there). Tapping the map background closes the sheet.
- Legend (small, collapsible) explaining ring / ✓ / shield.
- Location denied: map still works, centered on campus, with a dismissible InfoBox "Turn on location to see what's near you."
- Dark theme: apply a dark Google map style JSON (`customMapStyle`) when the app theme is dark. Keep the style in `src/theme/mapStyleDark.ts`.
- Loading state: skeleton card until `onMapReady`.

### 9.7 Acceptance for maps
- Map tiles render on a real Android device or emulator with Google Play services.
- Pins appear for every open mock item and the three Safe Zones.
- Filters change visible markers without re-mounting the map.
- Selecting a Safe Zone in T2-5 moves the map and highlights the marker.
- "Directions" opens Google Maps (or the browser) with the right destination.
- Missing/denied key or permission never crashes the app.

---

## 10. Responsiveness requirements

- Use `useWindowDimensions` and a small `useBreakpoint()` hook: `compact` (< 360 dp wide), `regular` (360–599), `wide` (≥ 600, tablets/foldables).
- No fixed pixel heights for screens or scroll areas. Use flex layouts. Sticky bottom button areas use safe-area bottom inset plus 16 dp.
- On `wide`, center content in a column with `maxWidth: 560` (Home feed may use a two-column grid at ≥ 840). The map tab may use a split view (list left, map right) at ≥ 840.
- Handle both portrait and landscape; map and lists must not overflow. Camera screen letterboxes in landscape.
- Support system font scale up to 1.3 without clipped or overlapping text. Allow text to wrap; no single-line truncation of titles inside chips.
- Test viewports (minimum): 360×640, 393×852, 412×915, 600×960 (small tablet), 800×1280 (tablet). The app must be usable on all.
- Keyboard: every screen with inputs uses `KeyboardAvoidingView`/scroll-into-view so inputs and the primary button remain reachable.
- Respect system dark mode by default; allow manual override in Profile > Appearance, persisted with AsyncStorage.
- Edge-to-edge: handle Android gesture navigation and display cutouts with safe-area insets.
- Performance: Home list uses `FlatList`; markers memoized; no layout jank when toggling filters.

---

## 11. Data layer, mocks, and future backend

### 11.1 Types (`src/types.ts`)

```ts
export type ItemStatus = 'lost' | 'found';
export type Category = 'Electronics' | 'Keys' | 'ID cards' | 'Bottles' | 'Clothing' | 'Books' | 'Bags' | 'Other';
export type Strength = 'very_strong' | 'strong' | 'possible';

export interface Item {
  id: string; status: ItemStatus; category: Category; title: string;
  photoUri?: string; aiTags: { label: string; kept: boolean }[]; userWords?: string;
  buildingId: string; floor: string; placeNote?: string;
  custody: 'with_finder' | 'safe_zone' | 'left_in_place'; safeZoneId?: string;
  ownerCheckQuestion?: string; createdAt: number; closed?: boolean; mine?: boolean;
}

export interface Clue { kind: 'item' | 'place' | 'time' | 'detail'; state: 'agree' | 'unclear'; title: string; detail: string; aiRead?: boolean }

export interface Match {
  id: string; lostItemId: string; foundItemId: string; strength: Strength; clues: Clue[];
  status: 'new' | 'verifying' | 'chatting' | 'pickup_set' | 'reunited' | 'dismissed';
  notMineReasons?: string[]; pickup?: { safeZoneId: string; timeISO: string; code: string };
}

export interface ChatMessage { id: string; matchId: string; from: 'me' | 'finder'; text: string; at: number }
```

### 11.2 Repository pattern
All screens read/write through `src/data/repository.ts`, an interface with methods like `listItems(filter)`, `createItem(draft)`, `getMatch(id)`, `submitOwnerCheck(matchId, answer)`, `listMessages(matchId)`, `sendMessage(...)`, `setPickup(...)`, `closeMatch(...)`. Provide `mockRepository.ts` (in-memory Zustand + seed data, small artificial delays 300–900 ms) and leave a clear `// TODO(backend)` marker where an API repository can replace it. Screens must not import the mock data directly.

### 11.3 Mock AI
- `suggestTags(photoUri)` returns the fixed set from T1-3 (including the deliberately wrong "Soap") after a short delay. For any other photo, return generic tags by category.
- `runMatchCheck(newItem)` returns the T1-6 result text values (14 compared, 1 possible owner) and creates the demo match so the bell/banner on Home reflects it.
- Seed one hero match (AirPods, Strong, 3 agree + 1 unclear) and one "Possible" match.

---

## 12. Demo tools (needed to run the evaluation tasks)

Profile > Demo tools screen with:
- **Simulate match alert** (opens T2-1, the lock-screen simulation; optionally also schedules a local notification via `expo-notifications` with the same text).
- **Reset demo data** (restores seed items, matches, chats, drafts).
- **Show/hide AI mistakes** toggle (hides the wrong "Soap" tag; default shows it).
Reset must return the app to Home with the original feed. Task timing is done externally by the facilitator; do not build a timer.

---

## 13. Quality, accessibility, and non-functional requirements

- **Accessibility:** WCAG 2.1 AA contrast (text ≥ 4.5:1) in both themes; every touchable has `accessibilityRole` and `accessibilityLabel`; chips expose selected state via `accessibilityState`; color is never the only signal; screen-reader order follows visual order; reduce motion respected.
- **Performance:** cold start under 3 s on a mid-range device; 60 fps scrolling on Home.
- **Errors:** no unhandled promise rejections; permission denials and missing API key have handled UI states described above.
- **Code quality:** ESLint + Prettier, no unused code, components under ~200 lines, hooks for logic, one component per file, theme tokens only (no inline hex values outside `theme/`).
- **Testing (light):** unit tests for `snapToNearestBuilding`, match-strength labeling, and time-chip generation; one Jest/RNTL render test for the Match Card.
- **Privacy:** photos stay on-device in this build; no analytics; no logging of user text.

---

## 14. Build phases (give these to Cursor one at a time)

**Phase 0 — Foundation.** Create the Expo TypeScript project, install the stack in Section 4, configure Expo Router, fonts, theme (light/dark), `useBreakpoint`, shared components (Section 5.4), repository + mock data, Zustand stores. Deliverable: tab shell with five empty screens and working dark mode.

**Phase 1 — Home and Report entry.** S1 Home (search, filters, items, two action buttons), T1-1 choice. Deliverable: filterable feed and entry to the flow.

**Phase 2 — Snap Report (depth).** T1-2 through T1-6 with camera/gallery, mock AI chips, building snap, optional place description, owner check, edge cases, posted screen, new item appearing on Home. Then Report Lost reusing components.

**Phase 3 — Google Maps.** Section 9: campus data, Map tab with filters, markers, bottom sheet, dark map style, mini map in T1-4, fallback states. Deliverable: working map on an Android device/emulator.

**Phase 4 — Match flow (depth).** T2-1 to T2-7 including How-it-works, Not mine, Ask finder, Owner check, Chat, Pickup spot (with map), Pickup set (with Directions), Reunited, and the "Possible" variant of the Match Card.

**Phase 5 — Breadth screens and demo tools.** Chats list, Profile, Menu, Item detail, Demo tools.

**Phase 6 — Responsive and accessibility pass.** Test the viewports in Section 10, font scale 1.3, landscape, keyboard, TalkBack labels, contrast in both themes.

**Phase 7 — Polish and build.** README (setup, Maps key, run, demo script), `.env.example`, EAS `preview` profile producing an installable APK, final bug sweep against the acceptance checklist.

---

## 15. Acceptance checklist

**Task 1 (Report found item), end to end**
- [ ] From Home, tap **Report Found** → photo (or skip) → AI chips toggle on/off, wrong "Soap" visible → optional words → building auto-detected or picked → floor → optional place description → custody → review → post → posted screen with match check text → Done → new item at top of Home and on Map.
- [ ] Reachable in about 6 taps from Home (not counting typing).
- [ ] Works with camera permission denied and location permission denied.

**Task 2 (Respond to match), end to end**
- [ ] Demo tools → alert → Match Card with strength label, four clues (one "?"), warning, three exits.
- [ ] "?" opens How matching works. "Not mine" shows reasons and returns Home. "Not sure" leads to ask-finder then owner check.
- [ ] Owner check → chat (lock bar visible, quick replies, mock reply) → pickup spot with Safe Zone map → confirm → code screen with Directions → "I got it back" → Reunited feedback → Done closes both items.

**Map**
- [ ] All Section 9.7 criteria pass.

**Global**
- [ ] No coordinates, percentages, or phone numbers appear in the UI.
- [ ] AI chips are always visually distinct from user text.
- [ ] Both themes look correct on every screen.
- [ ] No crash with: no network, no location, no camera, missing Maps key.
- [ ] Layout is usable at all test viewports in Section 10.

---

## 16. Open items (flag to the team, do not block the build)

1. Verify campus coordinates in `campus.ts` against Google Maps.
2. Decision pending from M3 feedback: after owner verification, should the owner (not the finder) propose the Safe Zone and time? The current build keeps the prototype behavior (owner picks in T2-5 after chatting). Keep the pickup logic in one place so this can change.
3. Common-item edge case (plain AirPods with no marks): implemented only as the "Possible" Match Card variant with lower strength and unconfirmed clues. No Bluetooth check.
