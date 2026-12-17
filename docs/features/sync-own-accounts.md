# Feature: sync-own-accounts

**Status**: In progress | **Last updated**: 2026-12-17
**Scope**: route/screen: sync settings dialog (SyncSettingsDialog) + backend `PUT /sync/settings`, `GET /sync/settings`, history scan | markets/variants: languages `en`, `es`, `ca`, `fr` | devices: 320, 768, 1440
**Source**: user request

## User Story
- **As a** user with two accounts (different emails, same name) who flew in the tunnel
- **I want** to say that the other accounts under my name are also mine
- **So that** a scan imports my flight days without asking me to confirm each one

## Acceptance Criteria
<!-- layer: ac = checkable in the deployed app/preview · regression = automated test in the repo · manual = judged by a person -->
- [ ] **AC-01: Setting in the dialog** `layer: regression`
  - **Given** the sync settings dialog is open and `ownOtherAccounts` is `false`
  - **When** the user looks at the checkboxes
  - **Then** they see an unchecked checkbox labelled "My other accounts with this name are also mine". `derived`: "si entro con dos correos distintos, pero es mi mismo nombre"

- [ ] **AC-02: Save the setting** `layer: regression`
  - **Given** the dialog is open
  - **When** the user ticks that checkbox and presses "Save"
  - **Then** `PUT /sync/settings` is sent with `ownOtherAccounts: true`. `derived`

- [ ] **AC-03: Shared name imported without asking** `layer: regression` `critical`
  - **Given** two accounts have the name "Alex Rivera" selected, and the user of one has `windoorOwnOtherAccounts: true`
  - **When** that user syncs a day whose non-Thursday slot shows "Alex Rivera"
  - **Then** the stored slot has no `reason` (it is not `OTHER_USER`) and its status is not `PENDING`. Each account keeps its own independent entry. `derived`: "se tiene que pintar de forma independiente" (revised 2026-12-17: only for name and surname)

- [ ] **AC-04: Default keeps asking** `layer: regression` `critical`
  - **Given** two accounts have the name "Alex" selected and `ownOtherAccounts` is `false`
  - **When** one of them syncs that day
  - **Then** the slots are stored with `reason: OTHER_USER` and status `PENDING`, and no entry is created. `derived`

- [ ] **AC-05: Setting returned and persisted** `layer: regression`
  - **Given** a user saved `ownOtherAccounts: true`
  - **When** `GET /sync/settings` is called
  - **Then** the response contains `ownOtherAccounts: true`; for users who never set it, `false`. `derived`

## Edge Cases and Validations
- [ ] **AC-06: Other pending reasons still apply** `layer: regression`
  - **Given** `ownOtherAccounts` is `true`
  - **When** a slot is the Thursday shared session (from 20:30), has an unverified name, or has the name more than once
  - **Then** it is still stored as `PENDING` with reason `SHARED`, `UNVERIFIED` or `DUPLICATE_NAME` respectively. `derived`

- [ ] **AC-07: Existing pending slots are resolved by the next scan** `layer: regression`
  - **Given** slots already stored as `PENDING` with reason `OTHER_USER` before the setting was turned on
  - **When** the user turns it on and runs a scan that reads those slots with a name and surname match
  - **Then** each of those slots becomes `IMPORTED`, an entry is created for it and it counts in `imported`, not `skipped`. `derived` (revised 2026-12-17: previously they stayed pending)

- [ ] **AC-09: First name alone still asks** `layer: regression` `critical`
  - **Given** the user has `windoorOwnOtherAccounts: true` and another account has the same name selected
  - **When** a slot matches only the first name (for example "Alex")
  - **Then** the slot is stored with `reason: OTHER_USER` and status `PENDING`, because it may be another person. `derived`: "si hay otra persona con mi mismo nombre es un riesgo por eso está el tema del apellido"

- [ ] **AC-10: The setting only applies to its owner** `layer: regression`
  - **Given** account A has `windoorOwnOtherAccounts: false` and account B has `true`
  - **When** A syncs a slot with a shared name and surname
  - **Then** A's slot is stored with `reason: OTHER_USER`. `derived`

- [ ] **AC-08: Non-boolean value rejected** `layer: regression`
  - **Given** a request to `PUT /sync/settings`
  - **When** `ownOtherAccounts` is not a boolean
  - **Then** the request fails validation with HTTP 400. `derived`

## Manual checks
- [ ] Label and hint of the checkbox read correctly in `en`, `es`, `ca`, `fr` at 320, 768 and 1440 px.
