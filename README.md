## 2-minute X launch checklist
1. **Connect real waitlist emails (free):**
   - Create a form at [formspree.io](https://formspree.io) and copy your endpoint URL (e.g. `https://formspree.io/f/xyzwabcd`).
   - Open [`js/config.js`](js/config.js) and paste it into `WAITLIST_ENDPOINT`.
   - Leave `WAITLIST_ENDPOINT` empty if you just want preview mode (saves locally in each browser).
2. **Deploy (free, zero build step):**
   - **Netlify Drop:** drag the `leash-web/` folder onto `app.netlify.com/drop`
   - **Vercel:** import the repo with Framework Preset = *Other*, Output Directory = `.`
   - **GitHub Pages:** push to a repo and enable Pages on the root folder
3. **Final social-card polish:**
   - Once you have your live URL (e.g. `https://leashdog.netlify.app`), paste it into `PUBLIC_SITE_URL` in `js/config.js` so the **"Post on X"** button automatically attaches your quiz link.
   - Replace `assets/og-banner.png` inside `og:image` / `twitter:image` in `index.html` with the full `https://...` URL so X always resolves the preview image.

## What's included
- **6 animated flat-vector dog mascots** (`js/dogArt.js`) — Barnaby, Waffles, Kip, Sunny, Mochi, Sable — with `waiting`, `happy`, and sleepy `zZz` moods.
- **7-question quiz + deterministic scoring engine** (`js/data.js`, `js/quizEngine.js`) with weighted trait distance, Greyhound burst bonus, `74%–98%` match scores, dynamic *"Why you two fit"* copy, and a **+10–20% activity stretch plan**.
- **One re-roll** revealing the runner-up dog, plus **shelter-name quick chips** that live-rename your match across the story card, button, and share card.
- **1200×675 X share card generator** (`js/shareCard.js`) — HTML5 Canvas export to PNG, copyable caption, and X intent link.
- **1200×630 Open Graph / X preview banner** (`assets/og-banner.png`).
- **Interactive preview**: adoption contract (`Make it official.`), home mood screen (lock-screen nudge preview, gentle Miss 1 day / 2+ days), and demo walk with sniff stops & coral progress ring.

## Run locally
Because it uses ES modules (`type="module"`), serve it over HTTP rather than opening `file://`:

```bash
cd leash-web
python3 -m http.server 8000
# open http://localhost:8000
```
