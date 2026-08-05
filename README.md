# SoulfullBites — Mobile App

A React Native / Expo app for SoulfullBites, calling the **same backend** as
[`soulfullbites`](../soulfullbites) (the Next.js web app) — no separate API,
no duplicated business logic. This app is a new frontend over
`app/api/**/route.js` in that repo.

The visual design comes from a Claude Design handoff (see `design-import/`),
adapted to the real brand system (`soulfullbites/style.css` — Outfit +
Cormorant Garamond, the actual cream/cocoa/gold palette) and rebuilt against
the **real** product catalog, auth, checkout and FAQ endpoints rather than the
design tool's placeholder data.

## Prerequisites

- Node 18+, Xcode (iOS simulator) and/or Android Studio (Android emulator) —
  or just a phone with the **Expo Go** app for the fastest start.
- The `soulfullbites` repo checked out as a sibling directory (`../soulfullbites`
  relative to this one) with its own `.env.local` configured — see that repo's
  `CLAUDE.md` / `.env.example`.

## Run both apps side by side

**Terminal 1 — backend (soulfullbites):**
```bash
cd ../soulfullbites
npm install   # first time only
npm run dev   # http://localhost:3000
```

**Terminal 2 — this app:**
```bash
cd soulful-bites-mobile-app
npm install   # first time only
cp .env.example .env.local   # then edit if needed
npm start
```
Then press `i` for iOS simulator, `a` for Android emulator, `w` for web, or
scan the QR code with Expo Go on a physical phone.

No port conflicts: the backend owns `3000`, Expo's dev server (Metro) owns
`8081`. They're independent processes — restarting one never touches the
other.

### Testing on a real device

`http://localhost:3000` only resolves on the same machine. If you're running
the app on a physical phone via Expo Go (not a simulator), edit `.env.local`:
```
EXPO_PUBLIC_API_URL=http://<your-computer's-LAN-IP>:3000
```
Find your LAN IP with `ipconfig getifaddr en0` (Mac Wi-Fi) — your phone and
computer must be on the same network.

### Test login

The backend's local seed includes a demo customer account you can use to
exercise the login → my-orders → review flow: `customer@soulfullbites.dev` /
`User@Demo2026` (see `soulfullbites/.env.local` comments — don't reuse this
password anywhere real).

## What's real vs. adapted from the design

The design handoff (`design-import/Soulfull Bites App.dc.html`) specs 16
screens against a 5-product fictional catalog (gift boxes, truffles, phone+OTP
auth, a 5-step order timeline, insider drops, a gift builder). This app
implements the **real** equivalent instead of the fictional one:

| Design spec | This app |
|---|---|
| 5 invented products (dark/milk/white bars + trio + truffles) | Real catalog from `GET /api/products` — whatever's actually in the DB |
| Phone + OTP sign-in | Email + password (matches `lib/user-auth.js` — no OTP provider exists server-side) |
| 5-step order timeline (confirmed → in batch → tempered → dispatched → delivered) | The real `orders.status` value as-is (`new` / `processing` / `shipped` / `delivered`) |
| Insider drops, gift builder | **Not implemented** — no backend support (no drops table, no gift SKUs). Cut rather than faked with local-only state. |
| Reviews | Implemented for real — `GET/POST /api/reviews`, gated server-side on the order being `delivered` and the name matching, exactly like the web flow |

`ios-frame.jsx` and `support.js` from the design bundle were **not** reused as
code — they're a browser-only decorative iOS mockup frame for previewing
screens inside Claude Design's canvas, not a real navigation shell (see
`design-import/README.md`). Navigation here is real `@react-navigation`
(bottom tabs + native stack); the visual language (cream/cocoa palette,
serif display type, pill buttons, uppercase tracked labels) is what carried
over.

## Backend changes this app required

Two things about the existing backend didn't work for a non-browser client,
so `soulfullbites` got small, additive changes (nothing existing broke — the
web app's cookie-based session flow is untouched):

1. **Auth.** `POST/PUT /api/user-auth` only ever set an httpOnly cookie, which
   a bare `fetch()` from React Native can't capture or resend. It now *also*
   returns `{ accessToken, accessTokenExpiresIn, refreshToken }` in the JSON
   body (a browser client just ignores the extra fields). The access token is
   short-lived (20 min) and sent as `Authorization: Bearer <token>`; the
   refresh token is a 30-day opaque token, hashed at rest in a new
   `refresh_tokens` table, and **rotates on every use** — reusing an
   already-rotated token is rejected, so a stolen-then-reused token is
   detectable. New endpoint: `POST /api/user-auth/refresh`. Storage lives in
   `src/lib/tokenStore.ts` here (iOS Keychain / Android Keystore via
   `expo-secure-store` — never `AsyncStorage`).

2. **Checkout bot-protection.** The web checkout requires a Cloudflare
   Turnstile token (a browser widget with no mobile equivalent). This app
   sends a shared secret instead (`X-Mobile-App-Secret`, matched against
   `MOBILE_APP_SECRET` server-side) to skip that check. **This is a
   pragmatic tradeoff for this project's scale, not production-grade bot
   defense** — a secret embedded in an app binary can be extracted. Revisit
   before this ships to real app stores at meaningful volume.

3. **CORS.** Added (`soulfullbites/lib/cors.js`) to the routes this app calls.
   Native iOS/Android `fetch` isn't actually subject to browser CORS at all —
   this mainly matters for `expo start --web`.

All three were verified end-to-end against the real database during
development: live login, bearer-token session check, refresh-token rotation
(and correct rejection of a reused/rotated-out token), "my orders", and the
real product catalog with real images all round-tripped correctly.

## Payments

Checkout uses `react-native-razorpay` (the native SDK, matching the web
flow's Razorpay Checkout.js) — same `create-order` → open checkout →
`verify-payment` contract as the web app, so the backend's Razorpay logic
needed zero changes.

**This needs a custom dev client, not plain Expo Go** — `react-native-razorpay`
is a native module:
```bash
npx expo prebuild
npx expo run:ios      # or: npx expo run:android
```
`npm start` / Expo Go will run everything *except* tapping "Pay" (Razorpay's
native module isn't present in Expo Go). The installed version (3.0.0) ships
a `codegenConfig`, which suggests New Architecture support despite Expo's
install-time compatibility warning — but this needs a real device/simulator
test to confirm; if it breaks, the fallback is a WebView loading Razorpay's
hosted Checkout.js (same approach as the web app, no native module needed).

## Known limitations (v1)

- **Cart doesn't persist** — it's in-memory React state, resets on app
  restart. Fine for a first pass; add `AsyncStorage` persistence to
  `src/lib/CartContext.tsx` if that turns out to matter.
- **No push notifications** — nothing server-side sends them today.
- Insider drops / gift builder from the design are not implemented (see table
  above).
