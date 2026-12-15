# Feature: language-selection

**Status**: In progress | **Last updated**: 2026-12-15
**Scope**: route/screen: user menu (header menu icon, all authenticated routes) | markets/variants: languages `en`, `es`, `ca`, `fr` | devices: 320, 768, 1440
**Source**: user request

## User Story
- **As an** authenticated user
- **I want** to change the application language from the user menu
- **So that** I can use the application in my language

## Acceptance Criteria
<!-- layer: ac = checkable in the deployed app/preview · regression = automated test in the repo · manual = judged by a person -->
- [x] **AC-01: Language options in the menu** `layer: regression`
  - **Given** an authenticated user
  - **When** they open the user menu
  - **Then** they see a group titled "Language" with four radio options: "English", "Español", "Català" and "Français". `derived`: "having a multi language project with a setting in the user panel to change the language"
  <!-- verified: src/components/UserMenu/LanguageSelector/LanguageSelector.test.tsx:24 · 2026-12-15 · jsdom × en -->

- [x] **AC-02: Current language checked** `layer: regression`
  - **Given** the active language is `en`
  - **When** they open the user menu
  - **Then** the "English" option has `aria-checked="true"` and the other three do not. `derived`
  <!-- verified: src/components/UserMenu/LanguageSelector/LanguageSelector.test.tsx:24,36 · 2026-12-15 · jsdom × en -->

- [x] **AC-03: Switch language** `layer: regression` `critical`
  - **Given** the active language is `en`
  - **When** they select "Français"
  - **Then** the group title becomes "Langue", `document.documentElement.lang` is `fr` and `localStorage['language']` is `fr`. `derived`
  <!-- verified: src/components/UserMenu/LanguageSelector/LanguageSelector.test.tsx:46 · 2026-12-15 · jsdom × en→fr · beforeFix: not-run -->

- [x] **AC-04: Initial language** `layer: regression`
  - **Given** `localStorage['language']` is `ca`
  - **When** the application loads
  - **Then** the active language is `ca` and `<html lang>` is `ca`. `derived`
  <!-- verified: src/i18n/i18n.coverage.test.ts:24 · 2026-12-15 · jsdom × ca -->

- [x] **AC-05: Persistence across visits** `layer: ac`
  - **Given** the user chose "Español"
  - **When** they reload the page
  - **Then** the language group title is still "Idioma" and "Español" is still checked. `derived`
  <!-- verified: wind-tunnel-registry-frontend.vercel.app (production) · 2026-12-15 · 320/768/1440 × light/dark × es · after iframe reload: localStorage.language=es, <html lang>=es, group title "Idioma", radios English:false Español:true Català:false Français:false; menu inside viewport (320: x 86–306 of 318; 768: 522–742 of 766; 1440: 1194–1414 of 1438); no screenshots (numbers only, the menu shows the user's name) -->

- [ ] **AC-11: Texts translated across the application** `layer: ac` `critical`
  - **Given** the active language is `fr` and the session is started
  - **When** they go through the dashboard tabs
  - **Then** the tabs are named "Résumé", "Carnet de vols", "Statistiques" and "Paiements", and the header button says "Nouvelle entrée". `derived`: "multi language project"
  <!-- last: 👀 critical: on production (320/390/768/1440, fr) the tabs read "Résumé", "Carnet de vols", "Statistiques", "Paiements" (themes: only the stored one, dark, was measured for the tabs). The header button shows the text "Nouvelle entrée" only at 768 and 1440; at 320 and 390 it is icon-only (aria-label "Créer une nouvelle entrée"). Clarify whether the criterion applies to the visible text at mobile widths. beforeFix: not-run -->

- [x] **AC-12: Dates follow the language** `layer: regression`
  - **Given** the active language is `es` and there is an entry dated `2026-03-01`
  - **When** it is shown in the flight log
  - **Then** the date reads "1 mar 2026" and the month heading reads "marzo de 2026". `derived`
  <!-- verified: src/components/Entries/Entries.helpers.i18n.test.ts:15 · 2026-12-15 · jsdom × es (helper level) -->

- [x] **AC-13: Correct plurals** `layer: regression`
  - **Given** the active language is `ca`
  - **When** one month has 1 flight and another has 2
  - **Then** the summaries read "1 vol" and "2 vols". `derived`
  <!-- verified: src/i18n/i18n.coverage.test.ts:79 · 2026-12-15 · jsdom × ca (key entries.flightCount, used by Entries.tsx:120) -->

- [x] **AC-14: Translated validation messages** `layer: regression`
  - **Given** the active language is `es` and the entry form is open
  - **When** it is submitted with 0 minutes
  - **Then** the error reads "Los minutos deben ser mayores que 0". `derived`
  <!-- verified: src/i18n/i18n.coverage.test.ts:88 · 2026-12-15 · jsdom × es (form rule, form not submitted) -->

## Edge Cases and Validations
- [x] **AC-06: Unsupported stored value** `layer: regression`
  - **Given** `localStorage['language']` is `de`
  - **When** the application loads
  - **Then** the stored value is ignored and the browser language is used if it is `en`, `es`, `ca` or `fr`; otherwise `en`. `derived`
  <!-- verified: src/i18n/i18n.coverage.test.ts:35 · 2026-12-15 · jsdom × fr/ca/es/en/de -->

- [x] **AC-07: No stored preference** `layer: regression`
  - **Given** there is no `localStorage['language']` and `navigator.language` is `es-ES`
  - **When** the application loads
  - **Then** the active language is `es`. `derived`
  <!-- verified: src/i18n/i18n.test.ts:31 · 2026-12-15 · jsdom × es-ES (at detectLanguage level) -->

- [x] **AC-08: localStorage unavailable** `layer: regression`
  - **Given** access to `localStorage` throws an exception
  - **When** the application loads or the user changes language
  - **Then** no visible error occurs; the language changes during the session but is not remembered on reload. `derived`
  <!-- verified: src/i18n/i18n.coverage.test.ts:59 · 2026-12-15 · jsdom × es/fr -->

- [x] **AC-09: Complete translations** `layer: regression`
  - **Given** the files `src/locales/en.json`, `es.json`, `ca.json` and `fr.json`
  - **When** the test suite runs
  - **Then** all four have exactly the same key tree. `derived`
  <!-- verified: src/i18n/i18n.test.ts:53 · 2026-12-15 · en/es/ca/fr -->

- [ ] **AC-10: Backend preference** `layer: manual` `needs-clarification`
  - **Given** the preference is only stored in `localStorage`
  - **When** the user logs in from another browser or device
  - **Then** it is still undefined whether they should get their language back. Pending: profile endpoint in the backend (`TODO(backend)` in `src/i18n/i18n.helpers.ts`).

- [x] **AC-15: Long French texts do not overflow the card on mobile** `layer: ac`
  - **Given** the active language is `fr`, the screen width is 390 px and "Vols à confirmer" is shown
  - **When** the action row "Mon nom", "Analyser l'historique" and "Synchroniser maintenant" is viewed
  - **Then** the right edge of "Synchroniser maintenant" stays within the 390 px (before it ended at x=420; in `en` it ends at x=271) and the row wraps without cutting any text. `derived`: found on the preview while checking AC-11 at 390 px
  - **And** at 320 px, in "Paiements", the title "Individuel" fits on one line (height 21 px, not 42 px) and "Voir les impayés" goes below the text, not beside it (before it left the text column 63 px wide; in `en` it was 85 px). `derived`: found on the preview while checking AC-11 at 320 px
  <!-- verified: wind-tunnel-registry-frontend.vercel.app (production) · 2026-12-15 · 390 and 320 × light/dark × fr · 390: "Synchroniser maintenant" right edge x=195 of 388 (row wraps: buttons at top 305 and 341), no button scrollWidth>clientWidth, page scrollWidth=clientWidth=388; 320: payment-card title height 21 px (Individuel/Groupe), text column 178 px wide, "Voir les impayés" top y=744 = text column bottom y=744 (below the text), li scrollWidth=clientWidth=244; en comparison and 480px not measured; beforeFix: not-run (not critical) -->

## Manual checks
- [ ] The user menu with the language group is not cut off and does not overflow at 320 px, 768 px and 1440 px, in light and dark themes.
- [ ] The `ca` and `fr` translations sound natural to a native speaker.
