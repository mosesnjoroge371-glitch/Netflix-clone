Project: Netflix.com (mock)

What I changed and added

- Made HTML/CSS fixes (hero class, alt attributes, closing tags).
- Added responsive sidebar + bottom navigation for mobile.
- Implemented infinite horizontal loading per `.movie-row` and vertical infinite row appends using `IntersectionObserver`.
- Created client-side auth demo (signup/login/forgot/reset/profile) using `localStorage` and SubtleCrypto SHA-256 (demo only).
- Renamed image files in `images/` to web-friendly filenames (replaced spaces/special characters with hyphens) and updated all references.
- Added `script.js` (infinite loading, icon navigation, auth logic).
- Added `signup.html`, `login.html`, `forgot.html`, `profile.html` placeholder pages and updated `index.html`.
- Updated `style.css` with responsive rules and auth form styles.

How to test locally

1. Open the project folder `c:\Users\HomePC\Desktop\Netflix.com` in your file explorer.
2. Open `index.html` in your browser (double-click or use "Open With").
3. Quick checks:
   - Click the sidebar icons or bottom nav (on mobile width) — they should open the placeholder pages (e.g., `search.html`).
   - Scroll horizontally in any `.movie-row` to the right — more posters will append automatically.
   - Scroll down the page — new `More to watch` rows will be appended as you reach the bottom.
   - Create an account at `signup.html`, then visit `profile.html` to confirm you're signed in.
   - Use `forgot.html` to request a demo reset code (the page shows the code), then reset the password.

Files renamed in `images/`

- `big bang.jpg` -> `big-bang.jpg`
- `download (1).jpg` -> `download-1.jpg`
- `download (2).jpg` -> `download-2.jpg`
- `Flash Season 1 at Bethbuckley.jpg` -> `flash-season-1.jpg`
- `images (1).jpg` -> `images-1.jpg`
- `MONEY HEIST MOVIE POSTER DESIGN #moneyheist #moviepost.jpg` -> `money-heist-poster.jpg`
- `MV5BMDYw...@._V1_.jpg` -> `mv5.jpg`
- `Poster of Demon slayer Infinity Castle.jpg` -> `demon-slayer-infinity-castle.jpg`
- `last air bender.jpg` -> `last-air-bender.jpg`
- `the good doctor.jpg` -> `the-good-doctor.jpg`
- `sex education.jpg` -> `sex-education.jpg`

Security & production notes

- This repository uses client-side-only authentication (localStorage + client-side hashing). This is strictly for prototype/demo purposes only — do NOT use it in production.
- For production you need a server-side user store, proper password hashing (bcrypt/argon2), HTTPS, secure cookies or tokens, and a verified email service for password resets.

Next steps I can take for you

- Replace demo reset-code display with email delivery (requires backend/email service).
- Swap the `imagePool` for data from a JSON file or a small local API to avoid repeating posters.
- Add keyboard accessibility and visible labels for sidebar navigation.
- Implement a small Node/Express backend for secure auth and a simple API for movie data.

If you'd like, I can now run an automated check for any remaining 404s or wire up a minimal Node server for local testing. Tell me which next step you want me to do.
