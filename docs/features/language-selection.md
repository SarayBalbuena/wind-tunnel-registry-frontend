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
- [ ] **AC-01: Language options in the menu** `layer: regression`
  - **Given** an authenticated user
  - **When** they open the user menu
  - **Then** they see a group titled "Language" with four radio options: "English", "Español", "Català" and "Français". `derived`: "having a multi language project with a setting in the user panel to change the language"

- [ ] **AC-02: Current language checked** `layer: regression`
  - **Given** the active language is `en`
  - **When** they open the user menu
  - **Then** the "English" option has `aria-checked="true"` and the other three do not. `derived`

- [ ] **AC-03: Switch language** `layer: regression` `critical`
  - **Given** the active language is `en`
  - **When** they select "Français"
  - **Then** the group title becomes "Langue", `document.documentElement.lang` is `fr` and `localStorage['language']` is `fr`. `derived`

- [ ] **AC-04: Initial language** `layer: regression`
  - **Given** `localStorage['language']` is `ca`
  - **When** the application loads
  - **Then** the active language is `ca` and `<html lang>` is `ca`. `derived`

- [ ] **AC-05: Persistence across visits** `layer: ac`
  - **Given** the user chose "Español"
  - **When** they reload the page
  - **Then** the language group title is still "Idioma" and "Español" is still checked. `derived`

- [ ] **AC-11: Texts translated across the application** `layer: ac` `critical`
  - **Given** the active language is `fr` and the session is started
  - **When** they go through the dashboard tabs
  - **Then** the tabs are named "Résumé", "Carnet de vols", "Statistiques" and "Paiements", and the header button says "Nouvelle entrée". `derived`: "multi language project"

- [ ] **AC-12: Dates follow the language** `layer: regression`
  - **Given** the active language is `es` and there is an entry dated `2026-03-01`
  - **When** it is shown in the flight log
  - **Then** the date reads "1 mar 2026" and the month heading reads "marzo de 2026". `derived`

- [ ] **AC-13: Correct plurals** `layer: regression`
  - **Given** the active language is `ca`
  - **When** one month has 1 flight and another has 2
  - **Then** the summaries read "1 vol" and "2 vols". `derived`

- [ ] **AC-14: Translated validation messages** `layer: regression`
  - **Given** the active language is `es` and the entry form is open
  - **When** it is submitted with 0 minutes
  - **Then** the error reads "Los minutos deben ser mayores que 0". `derived`

## Edge Cases and Validations
- [ ] **AC-06: Unsupported stored value** `layer: regression`
  - **Given** `localStorage['language']` is `de`
  - **When** the application loads
  - **Then** the stored value is ignored and the browser language is used if it is `en`, `es`, `ca` or `fr`; otherwise `en`. `derived`

- [ ] **AC-07: No stored preference** `layer: regression`
  - **Given** there is no `localStorage['language']` and `navigator.language` is `es-ES`
  - **When** the application loads
  - **Then** the active language is `es`. `derived`

- [ ] **AC-08: localStorage unavailable** `layer: regression`
  - **Given** access to `localStorage` throws an exception
  - **When** the application loads or the user changes language
  - **Then** no visible error occurs; the language changes during the session but is not remembered on reload. `derived`

- [ ] **AC-09: Complete translations** `layer: regression`
  - **Given** the files `src/locales/en.json`, `es.json`, `ca.json` and `fr.json`
  - **When** the test suite runs
  - **Then** all four have exactly the same key tree. `derived`

- [ ] **AC-10: Backend preference** `layer: manual` `needs-clarification`
  - **Given** the preference is only stored in `localStorage`
  - **When** the user logs in from another browser or device
  - **Then** it is still undefined whether they should get their language back. Pending: profile endpoint in the backend (`TODO(backend)` in `src/i18n/i18n.helpers.ts`).

## Manual checks
- [ ] The user menu with the language group is not cut off and does not overflow at 320 px, 768 px and 1440 px, in light and dark themes.
- [ ] The `ca` and `fr` translations sound natural to a native speaker.
