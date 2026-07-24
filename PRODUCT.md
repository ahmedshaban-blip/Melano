# Product

## Register

product

## Users

Melano serves two primary user groups. The first is customers browsing and buying luxury cosmetics through the storefront, often on mobile, looking for a refined shopping experience that feels premium, calm, and trustworthy. The second is store managers and internal operators using the admin interface to manage products, inventory, clients, and orders with speed and clarity.

## Product Purpose

Melano exists to present beauty products through a polished luxury retail experience while keeping shopping and store operations straightforward. On the storefront, success means customers can discover, compare, and purchase products with confidence. On the admin side, success means operators can manage the catalog and customer activity efficiently without visual noise or workflow friction.

## Product Availability Requests

When a signed-in customer searches for a product that has no matching catalog results, Melano offers an optional **“Notify me when available”** request. The customer provides a valid Egyptian phone number and explicitly consents to contact about that search.

- The request stores the search term, a normalized term for matching, the requesting account, the submitted phone number, and the consent timestamp.
- A customer can have one open request for the same normalized search and phone number. Open requests are `new` and `contacted`; a new request is possible after `available` or `closed`.
- Administrators manage requests from the **Customer Search** area: they can copy the phone number, open WhatsApp, call the number, add internal notes, associate an available product, and update the request lifecycle.
- Lifecycle: `new` → `contacted` → `available` or `closed`. A request can also be closed directly from `new`; closed requests record either customer cancellation or another reason.
- The initial release uses manual outreach only. WhatsApp availability is never assumed, so the admin UI always provides both WhatsApp and phone-call actions.
- Closed requests are retained for 90 days, then removed automatically. Available requests remain for demand reporting.

## Brand Personality

Melano should feel luxurious, soft, and professional. The tone is confident and elegant, never loud. The interface should communicate quality through restraint, careful typography, warm neutrals, and selective gold emphasis rather than flashy visuals or aggressive animation.

## Anti-references

This should not look like a cheap online store with harsh colors, crowded layouts, or distracting effects. It should also avoid noisy motion, exaggerated gold treatments, and generic dashboard styling that feels cold, templated, or disconnected from the storefront identity.

## Design Principles

1. Luxury through restraint: premium feel comes from spacing, typography, and material contrast, not excess decoration.
2. Clarity before flourish: every enhancement must preserve readability, hierarchy, and speed of use.
3. Shared brand, tuned surfaces: storefront can feel more expressive, while admin stays quieter and more utilitarian.
4. Motion with purpose: movement should support emphasis and polish, never distract from shopping or management tasks.
5. Trust through consistency: the same core visual language should connect customer-facing and admin surfaces.

## Accessibility & Inclusion

Text must remain highly legible with strong contrast and clear hierarchy. Motion should respect reduced-motion preferences and avoid effects that can distract or fatigue users. Decorative treatments must never reduce readability, especially for Arabic content, headings, and key UI labels.
