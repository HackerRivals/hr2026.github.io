# HackerRivals GitHub Pages site

This version is designed so a non programmer can maintain changing website content without editing the HTML, CSS or JavaScript.

## Two configuration files

**`site-config.txt`** is the working configuration. It contains the site copy, default city cards and destination links. The app supplies published standings and upcoming events.

**`site-config-template.txt`** is the clean starting template. Rename it to `site-config.txt` when you want to remove the mock variable data. The template retains the FAQ, competition rules and Code of Conduct.

Both WhatsApp links open `/whatsapp.html`. **Continue with HackerRivals** opens `https://app.hackerrivals.com/#whatsapp` for sign-in and the same self-declared 18+ check used for chat and RivalCoins. Only that window on the app origin can start the Turnstile spam check. It sends a site key without account details or a birth date. The Cloudflare Worker receives the group name and spam-check token and keeps the invite in an encrypted secret. This controls access through the website. Invitations shared outside HackerRivals bypass this step.

## What `site-config.txt` controls

* external links
* city names, countries, Compete / Host / Celebrate state and host links
* FAQ content
* competition rules
* Code of Conduct content
* past sponsor names and logo paths
* cache version for replaceable images

## Around the world

The homepage reads the app’s public events feed without credentials. The next six events replace the default city cards in order of planned start time. Countdowns update once per second and each card drops out at its scheduled start. The site refreshes the feed every minute and when the page becomes visible again. The original city cards fill unused positions and provide a fallback if the feed fails.

Upcoming Gatherings link to the matching app event. Other events and the default Compete and Celebrate buttons open the event list. Keep venue names, addresses and RSVP links for both Underground and AGI out of public configuration, descriptions and images. The app shows these details only after sign-in.

## Leaderboard and profiles

The homepage shows the top five teams. **View complete leaderboard** includes every registered team, even at zero points. Earlier team registrations win ties. Search by team or member and select a name or logo to open a profile card.

**Spectators / Community** links to the spectator leaderboard above the WhatsApp invitation. It loads when opened and follows the app’s ranking by win points, then current RivalCoin balance, then earliest signup. Balances include coins reserved for unsettled bets. The app supplies each person’s total points and win counts by format. An Online win earns 1 point, a Gatherings AGI win earns 5 and an Arena win earns 10. Practice results stay out of the standings. Both full leaderboards show 10 rows per page with Next and Previous buttons.

The app, results emails, competition rules, FAQ and footer link to [RivalCoin terms and conditions](https://hackerrivals.com/#rivalcoin-terms). Keep the dialog ID stable when updating the text in `index.html`. The gold coin artwork in `assets/images/rivalcoin.webp` is shared with the app. Only team prize amounts use dollars.

Card requests use the public API without credentials. Players manage optional details in **Profile → Public player card** in the app. Historical entries without linked accounts use the published names and team totals. Their logos live in `content/team-logos/` under the original numbered filenames.

The app repository maintains the shared card renderer. With both repositories side by side, run `node scripts/sync-leaderboard.mjs` from the app repository to refresh the local copies. Deploy the app before publishing the Pages site.

## Replaceable images

City images use fixed filenames in `content/city-images/` with `01-city.jpg` through `06-city.jpg`.

Sponsor assets that are stored locally live in `content/sponsor-logos/`. The sponsor list and image paths are controlled by `[SPONSOR]` sections in the text config.

The homepage uses smaller WebP previews for the six default city photos and the 5,000 Days logo at `asset_version=4`. If a preview fails, the browser uses the original. When replacing an image in place, increment `asset_version` in `site-config.txt` so the new originals load directly. The original files stay in `content/`.

The homepage and WhatsApp page use `brand-512.webp` and `favicon-64.png` in `assets/images/`. When the brand changes, update these copies along with the original artwork. The card renderer still uses the original PNG.

See **`HOW-TO-UPDATE.txt`** for simple step by step instructions.

## GitHub Pages

There is no build process. Commit the site files and enable GitHub Pages for the repository. The browser loads `site-config.txt` at runtime.

Opening `index.html` directly using a `file://` URL may not work because browsers normally block local `fetch()` requests. Use GitHub Pages or any normal local web server for testing.
