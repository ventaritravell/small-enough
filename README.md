# Small enough

An interactive story about plastic, from an ancient sea to a living cell.

**See it live: https://ventaritravell.github.io/small-enough/**

Scroll to travel through time. Along the way you can squeeze oil out of rock, push a growing pile of plastic around, rub a tyre into crumbs, drag a net through the Atlantic and poke a living cell. The last scene shows where the journey was happening all along.

## How it works

Plain HTML, CSS and JavaScript, drawn on a 2D canvas. No libraries and no build step.

| File | What it does |
|---|---|
| `index.html` | The words, and the list of sources |
| `scenes.js` | One effect per scene |
| `shapes.js` | The drawings |
| `kit.js` | Colours and drawing helpers |
| `main.js` | Scrolling, scene changes and touch |
| `facts.js` | The facts behind the buttons |

To run it on your own computer:

```
python -m http.server 8000
```

Then open http://localhost:8000.
