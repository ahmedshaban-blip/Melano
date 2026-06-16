# Phase 09 - Sign-Up Page

## Source

- `Design/Sign Up - MILANO/code.html`
- `Design/Sign Up - MILANO/screen.png`

## Route

`/signup`

## Goal

Build the registration screen for new MILANO customers using the shared auth visual language.

## Layout Scope

- Split auth layout.
- MILANO logo and editorial headline.
- Sign-up form with name, email/phone, password, confirm password.
- Marketing consent or terms checkbox if included.
- Submit CTA.
- Link back to login.

## Components Needed

- `AuthLayout`
- `SignUpForm`
- `TextField`
- `PasswordField`
- `CheckboxField`
- `PrimaryButton`

## Data Needed

- Registration form state.
- Optional mock user creation result.

## Interactions

- Validate required fields.
- Confirm password must match password.
- Terms checkbox gates submission if used.
- Successful submit routes to `/account` or `/login` based on final product decision.

## Acceptance Criteria

- Uses same auth structure as login without duplicating layout code.
- Validation is clear and RTL-compatible.
- Mobile version keeps form readable and avoids cropped visual panels.
- Login link is visible and functional.
