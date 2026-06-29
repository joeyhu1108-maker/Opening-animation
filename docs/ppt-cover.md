# Dynamic PPT Cover

Use `examples/ppt-cover/index.html` when you want a longer 16:9 opening cover
for a pitch deck, demo day, product launch, or recorded video.

Recommended settings:

```js
OpeningAnimation.createOpeningAnimation({
  text: "Flow in Life",
  duration: 6400,
  showCoverText: true
});
```

For PowerPoint or Keynote, the most reliable workflow is:

1. Open the HTML in Chrome.
2. Record the animation as MP4.
3. Insert the MP4 as the first slide background.
4. Set playback to automatic.

Good cover timing:

```txt
0.0-2.7s   flow path
2.7-4.8s   particle gathering
4.8-6.4s   readable final frame
```

If you only need a still cover, use:

```txt
examples/ppt-cover/index.html?frame=final
```
