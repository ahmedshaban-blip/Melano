# Phase 08 - Login Page

## Source

- `Design/Login - Melano/code.html`
- `Design/Login - Melano/screen.png`

## Route

`/login`

## Goal

Build the login screen with editorial MILANO branding and a focused authentication form.

## Layout Scope

- Split auth layout with visual/editorial brand panel.
- MILANO logo and luxury headline.
- Login form with email/phone and password.
- Remember me and forgot password affordances if present in reference.
- Submit CTA.
- Link to sign-up.

## Components Needed

- `AuthLayout`
- `LoginForm`
- `TextField`
- `PasswordField`
- `PrimaryButton`

## Data Needed

- Login form state.
- Optional mock auth user for temporary flow.

## Interactions

- Validate required fields.
- Password visibility toggle if included.
- Submit creates mock logged-in state and routes to `/account`.
- Sign-up link routes to `/signup`.

## Acceptance Criteria

- Auth layout preserves the editorial luxury mood from the reference.
- Form has accessible labels and keyboard focus states.
- Validation messages are explicit and visually consistent.
- No real backend assumptions are hardcoded.
