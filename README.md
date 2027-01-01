# AWAKE

The art of being alive. The first space, Ripples, offers short narrated reflections over living watercolor art. Listen or read, keep the closing thought, write a note, and carry a rotating daily memo.

This is a static web app with no build step and no server code. It installs to a phone's home screen as a PWA and works offline after the first visit.

## What's inside

```
index.html              The whole app: screens, styles, logic and Ripple scripts
sw.js                   Service worker: caches the app shell, and art/audio on first use
manifest.webmanifest    Install name, icons and colors
icons/                  App icons (192, 512, maskable, Apple touch)
img/                    Paintings used by the app (seasonal scenes, lantern layers, Ripple art)
audio/                  Narration (r1–r7 in two voices) and background music loops
fonts/                  Self-hosted fonts (no Google Fonts requests)
content/ripples.json    All Ripple scripts and memos, including drafts 08–12
art-library/            Source paintings for future Ripples (not used by the app)
_headers                Cache headers for Cloudflare Pages
vercel.json             Cache headers for Vercel
.github/workflows/      Optional GitHub Pages deploy
```

## Run it locally

Any static server works. The service worker needs `http://localhost` or HTTPS, so it won't run if you open the file directly.

```bash
npx serve .            # or: python3 -m http.server 8080
```

Then open the address it prints.

## Put it on GitHub

```bash
git init
git add .
git commit -m "AWAKE Ripples v1"
git branch -M main
git remote add origin git@github.com:YOUR-ACCOUNT/awake.git
git push -u origin main
```

## Deploy (pick one, all free)

**Cloudflare Pages (recommended).** Dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo. Framework preset: None. Build command: leave empty. Output directory: `/`. Every push to `main` redeploys. `_headers` sets the caching rules.

**Vercel.** New Project → import the repo → Framework: Other, no build command, output directory `.`. `vercel.json` sets the caching rules.

**GitHub Pages.** Repo → Settings → Pages → Source: GitHub Actions. The included workflow publishes on every push to `main` and leaves out `art-library/`.

## Install on your phone

- **iPhone (Safari):** open the site → Share → Add to Home Screen.
- **Android (Chrome):** open the site → menu → Install app (or Add to Home screen).

It opens full screen with its own icon. After the first visit it works offline. Each Ripple's narration and painting are saved the first time you open it.

## Updating

1. Change the files.
2. In `sw.js`, bump `VERSION` (for example `awake-v2`). This makes phones fetch the new files instead of the cached ones.
3. Push. The host redeploys automatically.

## Reminders

Every Ripple has a **Remind me** button, and kept thoughts in Collection have **Remind**. Pick a time and Every day, Weekdays or Once, then:

- **Add to calendar** downloads an `.ics` event with an alert. On iPhone, tap it to add it to Calendar. On Android, open it with your calendar app.
- **Google Calendar** opens a prefilled Google Calendar event.

The event's link opens that Ripple directly (`…/#r1` to `#r7`). On Android, long-pressing the app icon shows shortcuts to the first four Ripples.

A true home-screen widget needs a native build (see Going native later).

## Sending a Ripple

On the closing screen, **Pass it on** (beside the next-Ripple card) makes a card (painting, thought, optional note and name) and opens the phone's share sheet with the card and a gift link (`?g=r9&n=…&f=…`). The link opens a "… thought of you" screen with the note, then that Ripple, with no sign-up. Sent Ripples are remembered privately on the device as rings in Collection.

## Where data is stored

Kept thoughts, notes, daily memo choices and settings are saved on the device in `localStorage`. Nothing is sent anywhere. Clearing the browser's site data, or deleting the installed app, erases them. Syncing across devices would need a backend (for example Supabase) and accounts. That's a planned next step.

## Adding a Ripple

1. Add the script to the `RIP` list near the top of the main script in `index.html`, and to `content/ripples.json`. Use `|` inside a line where a phrase break should go.
2. Add narration files `audio/rN-bella.mp3` and `audio/rN-fable.mp3`, and their line start and end times to `TIM`.
3. Add the painting to `img/rip/rN.jpg` (plus a 480×320 `rN-t.jpg` thumbnail), and an entry in `ART`. `tx` is the horizontal part of the painting (0–1) where text sits; `pt` and `pb` set the vertical position.

## Asset notes

- **Narration:** generated with Kokoro TTS (open-weight model, Apache-2.0), voices `af_bella` and `bm_fable`, then softened with EQ and light reverb. These are AI voices. Consider saying so in the app or store listing.
- **Music:** original loops composed and rendered for this project. You can replace them with licensed tracks using the same file names.
- **Fonts:** Literata, Lora, Newsreader, EB Garamond, Figtree and Marcellus, all under the SIL Open Font License. Keep the OFL notice if you redistribute the font files.
- **Paintings:** supplied by the project owner.
- **Scripts:** original reflections inspired by Alan Watts and others. They are not quotations.

## Going native later

The same code can be wrapped as iOS and Android apps with Capacitor, which adds real home-screen widgets, notifications and store distribution, once the web version feels right on real devices.

## Android app (native/)

The Android app is the same web app wrapped with Capacitor, plus native audio: narration and music
play through Android's media player (`PlaybackService` + `AwakeAudioPlugin`), so they keep going with
the screen locked and show controls on the lock screen. `js/native.js` connects the app to it and does
nothing on the website.

- **Build:** every push to `main` that touches the app builds a debug APK on GitHub
  (Actions → "Android app" → latest run → Artifacts → `awake-debug-apk`).
- **Install:** unzip the artifact on an Android phone and open `app-debug.apk` (allow installs from
  your browser or Files app when asked), or drag it onto an emulator in Android Studio.
- **Build locally:** `cd native && npm ci && npm run sync`, then open `native/android` in Android Studio.
- Edit the web app at the repo root as usual; `npm run sync` copies it into the Android project.
- Not in the app yet: reminders (web push only), sharing via the Android share sheet.
