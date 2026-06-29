# Make Your Own Opening Animation

This project is meant to be copied, renamed, recolored, and adapted.

The goal is not to reuse the Flow in Life identity. The goal is to make your
own app feel like it has a distinct opening moment.

## 1. Start With The Brand Word

Use a short name first.

Good:

```txt
Moka
Luma
Flow in Life
QuietOS
Garden Notes
```

Harder:

```txt
A Very Long Product Name That Wraps Across The Screen
```

If the name is long, use a shorter opening phrase.

## 2. Pick A Motion Verb

Choose the behavior before you choose the visual style.

```txt
flow     - calm, organic, life, creativity
grow     - learning, progress, wellness
gather   - community, knowledge, intelligence
ignite   - launch, energy, action
orbit    - systems, tools, productivity
unfold   - story, writing, discovery
```

The default preset is `flow-to-text`: particles move through a continuous path
and then gather into the final wordmark.

## 3. Pick Two Accent Lights

Use one primary light and two accent colors.

Example:

```js
colors: {
  background: "#050507",
  primary: [238, 244, 255],
  accentA: [124, 92, 255],
  accentB: [73, 232, 180]
}
```

Keep the accents subtle. The animation should feel branded, not noisy.

## 4. Tune Duration

Use different timing for different surfaces:

```txt
Native app splash:     2400-3200ms
Web hero animation:    4200-5600ms
Pitch / PPT cover:     5600-6800ms
```

If it is an app opening screen, avoid making people wait.

If it is a presentation cover, let it breathe.

## 5. Edit The Starter Example

Open:

```txt
examples/custom-app/index.html
```

Change:

```js
text: "Your App",
eyebrow: "YOUR APP",
tagline: "A short opening motion for your product.",
duration: 5200,
colors: {
  background: "#050507",
  primary: [238, 244, 255],
  accentA: [124, 92, 255],
  accentB: [73, 232, 180]
}
```

## 6. Export A Still Frame

Use query frames:

```txt
?frame=flow
?frame=gather
?frame=final
```

Examples:

```txt
examples/custom-app/index.html?frame=final
examples/flow-in-life/index.html?frame=flow
```

## 7. Make It Yours

Before publishing your own version, change at least:

- product name
- accent colors
- tagline
- final composition scale
- duration

Do not ship another project's brand identity as your own.

## Suggested Credit

```txt
Built with Opening Animation by Huzhuoyi.
```
