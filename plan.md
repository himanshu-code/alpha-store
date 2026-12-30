# Interview Prep E-commerce: Initial Plan

> Draft for Himanshu · 30 December 2026

## Goal and assumptions

Build a multilingual, server-rendered store on FreeAPI that refreshes core frontend concepts and can be explained in an interview.

Assumptions to adjust: about 6 weeks part-time, English and Hindi, prices in INR, and deployment on Vercel.

---

## What FreeAPI gives us

Checked against the [source code](https://github.com/hiteshchoudhary/apihub) on 30 December 2026. The live API was not called, so verify response shapes in the [API docs](https://freeapi.app/docs) first. Base URL: `https://api.freeapi.app/api/v1`.

| Area | Paths | Notes |
| --- | --- | --- |
| Auth | `/users/register`, `/users/login`, `/users/refresh-token` | Returns access and refresh tokens |
| Products | `/ecommerce/products`, `/{id}`, `/category/{categoryId}` | Public reads, page and limit |
| Categories | `/ecommerce/categories` | Public reads |
| Cart | `/ecommerce/cart`, `/item/{productId}`, `/clear` | Login needed; `POST` sets the quantity |
| Coupons | `/ecommerce/coupons/c/apply`, `/c/remove`, `/customer/available` | Login needed |
| Addresses | `/ecommerce/addresses` | Login needed |
| Orders and profile | `/ecommerce/orders/...`, `/ecommerce/profile`, `/profile/my-orders` | Razorpay or PayPal flows |

### Gaps to design around

- **No search, filters or sorting on the product list.** For a small catalogue, fetch all pages on the server, cache them, and filter in your own route handler. Say in interviews that a large catalogue needs this in the database or a search service.
- **No product translations or slugs.** Translate the interface only, and use URLs such as `/hi/products/{id}-{name}`.
- **No wishlist or reviews.** Keep a wishlist in the browser and skip reviews.
- **Payments depend on server keys.** Start with a mock payment step, clearly labelled, and try Razorpay test mode later. A mock step will not create a real order.
- **Shared demo data can change or be reset.** If that gets in the way, run the API locally.
- **Rate limits apply per IP, and your server calls share one.** Cache catalogue requests.

---

## Scope

- **Must have:** home, listing with search, filters and sort, product page, cart, login, addresses, checkout, order history, English and Hindi, SEO, CSP.
- **Later:** wishlist, coupons, dark theme, AI shopping assistant.
- **Skip:** admin panel and real payments.

---

## Architecture

The browser talks only to your Next.js app. Your route handlers and server components call FreeAPI. This keeps tokens in your own `httpOnly`, `Secure`, `SameSite=Lax` cookies and keeps `connect-src` tight.

| Concern | Choice |
| --- | --- |
| Framework | Next.js App Router, TypeScript strict mode |
| Styling | Tailwind CSS or CSS Modules |
| Languages | `next-intl`, `/en` and `/hi` routes |
| Client state | Zustand: guest cart, wishlist, UI state |
| Server data | Server components and the Next.js cache |
| Validation | Zod for forms and API responses |
| Tests | Vitest, React Testing Library, Playwright |

```text
app/[locale]/(shop)/        home, products
app/[locale]/(account)/     login, orders
app/[locale]/(checkout)/    cart, checkout
app/api/                    auth, catalog, cart, orders
features/                   cart, search, checkout
lib/api/                    typed FreeAPI client
messages/                   en.json, hi.json
proxy.ts                    locale routing and CSP
```

---

## Rendering and state

| Page | Rendering | Indexed |
| --- | --- | --- |
| Home, product | Cached and revalidated | Yes |
| Listing and search | Server rendered from URL parameters | Main listing only |
| Cart, checkout, account | Dynamic | No |

- Filters, sort and page number live in the URL, not in Zustand.
- Guests keep a cart in Zustand with persistence. On login, merge it into the API cart, then treat the API as the source of truth.
- Load persisted state after mounting to avoid hydration mismatches.

---

## Security and CSP

- Start with `Content-Security-Policy-Report-Only`, fix violations, then enforce.
- Baseline: `default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`.
- Nonces force dynamic rendering. Use them on account and checkout pages, and a separate policy for cached catalogue pages.
- Serve product images through `next/image`, with allowed remote hosts listed.
- Razorpay would need its own script and frame sources on checkout only.
- Check the origin on state-changing requests, and validate every input on your server.

---

## SEO and languages

- Localised titles and descriptions, canonical URLs and `hreflang` alternates.
- Sitemap, robots file and Product JSON-LD.
- Use `Intl` for currency and dates, and check layouts with longer Hindi text.

---

## Milestones

| Week | Build | Done when |
| --- | --- | --- |
| 1 | Setup, API client, locale routing, CSP in report-only mode | Both locales load and real products render |
| 2 | Listing, search, filters, product page | Filtered URLs can be shared and reloaded |
| 3 | Zustand cart, auth, cart merge | Cart survives reload and login |
| 4 | Addresses, checkout, order history | Full flow handles errors and double clicks |
| 5 | SEO, accessibility, enforced CSP | Keyboard-only purchase works; no CSP violations |
| 6 | Tests, performance, deployment, README | Main flow passes in CI and is live |

**Targets on product and listing pages:** LCP under 2.5 s, CLS under 0.1, INP under 200 ms.

---

## Working with AI

- Write debounce, the cart store and focus handling yourself, then ask for a review.
- Let AI draft types, boilerplate, translations and test cases, and check each one.
- After every week, have it interview you on what you built.
- Note each decision and its trade-off in a short log.

---

## First steps

1. Call the product, category, register and login endpoints and save sample responses.
2. Check that product images and prices are usable.
3. Create the Next.js project with locale routing and the typed API client.
