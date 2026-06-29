# Opening Animation

An open-source canvas motion system for designing custom app opening animations.

中文说明见 `README.zh-CN.md`.

It turns a product name, brand phrase, or logo-like text into a short motion:
particles flow through a path, gather into the final wordmark, and settle into a
presentation-ready opening frame.

The first signature example is **Flow in Life**, designed and directed by
Huzhuoyi.

## Why This Exists

Most app splash screens are static. This project gives makers a simple way to
create a branded opening moment that feels alive, while staying easy to copy,
modify, and publish.

Use it for:

- app opening screens
- product launch videos
- website hero motion
- pitch deck / PPT dynamic covers
- brand motion prototypes

## Live Files

Open these files directly in a browser, or serve the folder with a static server:

- `index.html` - project landing demo
- `examples/flow-in-life/index.html` - signature Flow in Life example
- `examples/custom-app/index.html` - starter template for your own app
- `examples/ppt-cover/index.html` - longer dynamic cover version

## Quick Start

```bash
git clone git@github.com:joeyhu1108-maker/Opening-animation.git
cd Opening-animation
python3 -m http.server 8080
```

Then open:

```txt
http://127.0.0.1:8080
```

No build step is required.

## Make It Yours

Edit the config passed to `OpeningAnimation.createOpeningAnimation(...)`:

```html
<script src="./src/opening-animation.js"></script>
<script>
  OpeningAnimation.createOpeningAnimation({
    canvas: document.getElementById("opening"),
    text: "Your App",
    eyebrow: "YOUR APP",
    tagline: "A short opening motion for your product.",
    duration: 5200,
    colors: {
      background: "#050507",
      primary: [238, 244, 255],
      accentA: [124, 92, 255],
      accentB: [73, 232, 180],
      textA: "#f4f6ff",
      textB: "#dfd6ff",
      textC: "#bcffdf"
    }
  });
</script>
```

You can start from `examples/custom-app/index.html`.

## Design Method

To create your own opening animation:

1. Pick a brand word or product name.
2. Choose a motion verb: flow, grow, gather, unfold, ignite, orbit, bloom.
3. Choose one dark or light base color.
4. Choose two accent light colors.
5. Decide the ending: text, logo-like text, icon, or symbol.
6. Keep app openings short: 2.4-3.2 seconds.
7. Use longer timing for websites and presentation covers: 5-6.5 seconds.

See `docs/make-your-own.md` for a fuller guide.

## API

```js
const animation = OpeningAnimation.createOpeningAnimation({
  canvas,
  text,
  eyebrow,
  tagline,
  meta,
  duration,
  maxParticles,
  densityGap,
  colors,
  showCoverText
});

animation.replay();
animation.stop();
animation.destroy();
animation.renderAt(3550);
```

For screenshots or previews, use query frames:

```txt
index.html?frame=flow
index.html?frame=gather
index.html?frame=final
```

## License

Code is released under the MIT License.

Project names and visual identity are not a trademark license. See
`TRADEMARKS.md`.

## Author

Designed and directed by Huzhuoyi, 2026.
