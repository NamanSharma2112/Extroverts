# Remotion video template

Recreation of a reference video template in [Remotion](https://remotion.dev) —
React components rendered out to video, one frame at a time.

> **Status: scaffold.** `src/template.tsx` is currently a placeholder that
> smoke-tests the render pipeline. It gets replaced by the reference-accurate
> build once the reference video has been analysed.

## Quick start

```bash
npm install
npm run studio     # opens Remotion Studio at http://localhost:3000
```

Studio gives you a live preview with a timeline scrubber. Edits to the `.tsx`
files hot-reload, so you can scrub to any frame and tune motion values against
the reference.

## Rendering

```bash
npm run render                  # full video -> out/video.mp4
npm run still                   # single frame -> out/frame.png
npx remotion render Template out/clip.mp4 --frames=0-59   # a range of frames
```

## How Remotion works, briefly

- A **composition** (`src/Root.tsx`) declares the canvas: width, height, fps and
  duration in frames. Duration is frames, not seconds — 45s at 30fps is 1350.
- The **component** (`src/template.tsx`) renders one frame. It asks "what frame
  am I on?" via `useCurrentFrame()` and returns the markup for that instant.
- Animation is therefore just a function of frame number. Two main tools:
  - `interpolate(frame, [inputRange], [outputRange])` — linear/eased mapping,
    good for fades, travel and timed reveals.
  - `spring({frame, fps, config})` — physically-based motion, good for entrances
    with natural overshoot and settle.
- `<Sequence from={n}>` time-shifts children so they start at frame `n`, which
  keeps multi-scene timing readable.

## Container notes

Two environment-specific details are already handled in `remotion.config.ts`:

- **Browser.** Remotion drives Chrome over the old headless protocol, which the
  full Chromium binary no longer supports. The config points it at Playwright's
  bundled `chrome-headless-shell` when that path exists, so no browser download
  is needed. On a normal machine with Chrome installed the check is skipped and
  Remotion finds Chrome itself.
- **Fonts.** Only generic fallback families (DejaVu, Liberation, FreeSans) are
  installed here, so anything relying on a system UI font will render in a
  fallback. Real typography should come from `@remotion/google-fonts` or font
  files committed alongside the template.
