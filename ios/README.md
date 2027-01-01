# AWAKE for iPhone and iPad

A native SwiftUI app and a WidgetKit widget. It needs iOS 17 or later and Xcode 16 or later, and has no third-party code.

## Run it

1. Open `ios/AWAKE.xcodeproj`.
2. For a real phone, choose your team under Signing & Capabilities for both targets, AWAKE and AwakeWidgets. The simulator needs no team.
3. Pick a device and press Run.

To add the widget, touch and hold the Home Screen, tap Edit, Add Widget, then AWAKE.

## Where things are

| Folder | What it holds |
| --- | --- |
| `App/` | The app's screens, the narration player, reminders |
| `Widgets/` | The Home Screen and Lock Screen widget |
| `Shared/` | Used by both: Ripples, Garden, colours, fonts |
| `Shared/Core/` | The logic that must match the website. Test it with `swift test` in this folder |
| `Tools/` | `export-content.mjs` |

Paintings and narration are not copied here. The Xcode project bundles them from `../img` and `../audio`.

## After changing a Ripple on the website

Run `node ios/Tools/export-content.mjs`. It rewrites `Shared/Content/ripples.json` from `js/ripples.js`. A new painting folder also has to be added to the Xcode project.

## Good to know

- The Garden is stored on the device, in an App Group shared with the widget (`group.dev.workers.beinghere.awake`). It does not sync with the website's Garden.
- Reminders are local notifications, planned 30 days ahead and renewed each time the app opens.
- Gift links open the website.
