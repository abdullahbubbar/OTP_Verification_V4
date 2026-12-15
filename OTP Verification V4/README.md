# OTP Verification V4

Animated 4‑digit OTP screen with a glowing phone mockup. Pure HTML, CSS and JavaScript — no build step, no dependencies.

## Run

Open `index.html` in any browser (or `npx serve .`).

## Features

- Phone mockup with a rotating `conic-gradient` glow border (CSS `@property --angle`)
- Lock icon that pulses while verifying and **unlocks** on success; stars on the phone fill as you type
- 4 digit boxes: auto‑advance, backspace/arrow navigation, paste support, numeric keypad, `autocomplete="one-time-code"`
- Auto‑verify once all digits are entered, with scan‑line + spinner states
- States: idle → verifying → success (green) / error (red, shake, auto‑reset)
- 30 s resend countdown with toast
- Accessible (labels, live region, focus rings, reduced‑motion support), responsive down to small phones

## Demo

The demo code is **6565** (click it under the form to auto‑fill).
Replace the check in `script.js` (`value() === CODE`) with a real API call for production.
