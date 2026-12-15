# AWAKE · Roadmap and ideas

AWAKE is the product. Ripples is its first space; Attention Garden, Mind Museum, Wisdom Sanctuary, Observatory and Inner Atlas come later.

## Now (web app)

- 50 Ripples in five sections, narration in two voices, seasonal colors and art, library, daily rotation, reminder notifications
- Keep, notes, daily memo rotation, calendar reminders, offline install (PWA)

## Next: build it properly (about 4–6 weeks part-time to store-ready)

1. **Restructure:** Vite + TypeScript, modular code, Ripples as content files with automatic line timings, Capacitor shells for iOS and Android.
2. **Native basics:** local notifications at a chosen time, reliable background and lock-screen audio, on-device storage.
3. **Widgets:** iOS WidgetKit (SwiftUI) and Android (Kotlin) widgets showing the daily memo. Tapping opens the Ripple.
4. **Store release:** icons, screenshots, privacy policy, TestFlight and Play testing, review.
5. **Later (about 2 more weeks):** accounts and sync (Supabase), freemium purchases (RevenueCat).

## Sharing (built: card, gift link, ripple moment, sent rings)

Still for later: "It reached them" (needs a server) and gifting a journey.

## Ideas for later: tasteful sharing

Sharing should feel like giving a gift, not promoting the app. The reward is the feeling of thinking of someone.

- **Send this thought.** At the closing thought, "Who might like this?" makes a card with the painting, the thought, the ink circle and an optional short note, sent through the phone's share sheet.
- **"Someone thought of you."** The friend's link opens that one Ripple with no sign-up, install or paywall. The app is mentioned once, quietly, at the end.
- **Your ripple spreads.** Sending shows a ripple moving across the painting. Sent ripples gather privately as rings on water in the collection, with no numbers.
- **"It reached them" (optional, needs a server).** One soft note when the friend opens it, opt-in for both people.
- **Gift a journey** once freemium exists.
- **Avoid:** referral rewards, "invite friends to unlock", share counts, streaks, leaderboards and share pop-ups.

## Other ideas

- **Behind the Thought:** an optional section per Ripple showing the original concept, its source and recommended reading.
- **Listening mode:** soften the painting while narration plays, and bring it back at the closing thought.
- **Your own voice** as a narrator: record it, or clone it locally (F5-TTS or XTTS).
- **Web push notifications** (Cloudflare Worker) if native is delayed.

## Content still needed

- Full-size painting for In the Meantime (rain, hydrangea, cat).
- Summer and winter seasonal scenes for Ripple 01.
- Licensed music and a better voice for release.
