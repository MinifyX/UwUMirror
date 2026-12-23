# Design

UwUMirror uses the suite's design package
[`@uwusuite/design`](https://github.com/MinifyX/UwUSuite-Design) (2.9.1): tokens, UwU Sans,
icons, the title bar, cards, dialogs, toasts, the Toaster rules, Nyu and the accent colour. Its
`DESIGN.md` and `docs/` are the rules; this page only lists what is special about UwUMirror.
Moving to a newer version: `docs/migration.md` in the package.

## What only UwUMirror has

- **The stage is always dark.** Whatever the theme, a stream sits on the package's `stage`
  tokens: a light frame around a phone screen glares, and letterboxing a portrait phone on a wide
  window leaves a lot of frame. The picture is never tinted, filtered or rounded. Waiting and
  pause messages on the stage use the stage colours too.
- **A tab per stream** (`TabBar.tsx`), closing a tab ends the mirroring; middle click closes.
  The device icon says iPhone, iPad, Mac, sound only or Android, a mint `StatusDot` says live.
  The tabs keep their own sliding pill (`NavIndicator.tsx`), because the package's follows the
  tab button while the pill here covers the button and its close button.
- **Full screen** hides everything but the picture; a bar slides in from the top edge on hover,
  like mstsc's connection bar.
- **Pairing**: a dialog with three ways (QR code, pairing code, address). The QR code is always
  black on white, whatever the theme, so phones can read it.

## Layout

```
┌──────────────────────────────────────────────────────────┐
│ ▣ UwUMirror                                   ⚙  – □ ×  │  title bar (package)
├──────────────────────────────────────────────────────────┤
│ [⌂ Start] [📱 Lorins iPhone ×] [🤖 Pixel 8 ×]           │  tabs
├──────────────────────────────────────────────────────────┤
│   Nyu + "Ready to mirror"                                │
│  ┌─ iPhone, iPad & Mac ── on ─┐ ┌─ Android ── Pair ──┐   │  start page
│  │ ● Ready as "UwUMirror (…)" │ │ 📶 Pixel 8  Mirror │   │
│  │ 1. 2. 3.                   │ │ How to get ready ▸ │   │
│  └────────────────────────────┘ └────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

## Nyu and the icon

- Nyu is the package's painted Nyu, UwUMirror's prop pose is `spiegel` (`main.tsx`). The poses
  come from the public Nyu repo (all rights reserved, only for official MinifyX apps): release
  builds get them through the package's `nyu-assets` action (`installers.yml`), which fails the
  build when no poses arrive; a local build without them shows no Nyu. A real error (the video can't
  be decoded) shows no Nyu.
- The app icon is the suite's sticker icon (a phone with an arrow to a screen) from the
  package's `brand/app-icons-v2`, copied to `brand/`. `pnpm --filter @uwumirror/desktop icons`
  regenerates the desktop icons with `uwu-icons`. The wordmark in the title bar shows
  `brand/uwumirror-symbol.svg`.

## Tone of voice

Warm and a little playful; German is the source, "du", English follows the system or the
setting. Information first, short, kind, one kaomoji at most. Anything about who may connect is
plain.
