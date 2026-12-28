# HackerRivals GitHub Pages site

This version is designed so a non programmer can maintain changing website content without editing the HTML, CSS or JavaScript.

## Two configuration files

**`site-config.txt`** is the working configuration and currently contains a complete preview of the site. Current public HackerRivals information is prefilled where available. Clearly marked mock values are used for unfinished items such as cash totals, city states and some destination links.

**`site-config-template.txt`** is the clean starting template. Rename it to `site-config.txt` when you want to remove the mock variable data. The template retains the FAQ, competition rules and Code of Conduct. Both community links use `/whatsapp.html` for verification. The Cloudflare Worker stores the WhatsApp invite as an encrypted secret.

## What `site-config.txt` controls

* external links
* city names, countries, Compete / Host / Celebrate state and host links
* leaderboard team names, members, points and cash totals
* FAQ content
* competition rules
* Code of Conduct content
* past sponsor names and logo paths
* cache version for replaceable images

## Around the world

The homepage reads the app’s public events feed without credentials. The next six events replace the default city cards in order of planned start time. Countdowns update once per second and each card drops out at its scheduled start. The site refreshes the feed every minute and when the page becomes visible again. The original city cards fill unused positions and provide a fallback if the feed fails.

Upcoming Gatherings link to the matching app event. Other events and the default Compete and Celebrate buttons open the event list. Keep venue names, addresses and RSVP links for both Underground and AGI out of public configuration, descriptions and images. The app shows these details only after sign-in.

## Replaceable images

Team logos use permanent filenames in `content/team-logos/`:

* `01-team-logo.png`
* `02-team-logo.png`
* `03-team-logo.png`
* `04-team-logo.png`
* `05-team-logo.png`

Replace the image without changing its filename.

City images use the same approach in `content/city-images/` with `01-city.jpg` through `06-city.jpg`.

Sponsor assets that are stored locally live in `content/sponsor-logos/`. The sponsor list and image paths are controlled by `[SPONSOR]` sections in the text config.

See **`HOW-TO-UPDATE.txt`** for simple step by step instructions.

## GitHub Pages

There is no build process. Commit the site files and enable GitHub Pages for the repository. The browser loads `site-config.txt` at runtime.

Opening `index.html` directly using a `file://` URL may not work because browsers normally block local `fetch()` requests. Use GitHub Pages or any normal local web server for testing.
