<div align="center">

# 🎄 Christmas Wish

**A cinematic, interactive 3D Christmas wish experience crafted with pure Three.js, GLSL shaders, and Web Audio.**

[![Three.js](https://img.shields.io/badge/Three.js-r147-000000?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org/)
[![WebGL](https://img.shields.io/badge/WebGL-GLSL_Shaders-990000?style=flat-square&logo=webgl&logoColor=white)](https://www.khronos.org/webgl/)
[![Web Audio API](https://img.shields.io/badge/Audio-Web_Audio_API-1f6feb?style=flat-square)](#audio-engine)
[![Zero Build](https://img.shields.io/badge/Build-Zero_Dependencies-2ea043?style=flat-square)](#quick-start)

*By [SaklinCodes](https://github.com/saklincodes)*

</div>

---

## Overview

**Christmas Wish** is a zero-build, single-page 3D web experience designed to deliver a personalized holiday greeting inside the browser. Every 3D model—the sculpted Nordmann Fir tree, snowy log cabin, wrapped satin-ribbon gifts, Santa Claus, Victorian sleigh, and four articulated galloping reindeer—is built procedurally in code, paired with GPU-driven snowfall, aurora shaders, fireworks, and a synthesized music-box soundtrack.

At the end of the cinematic sequence, recipients unlock two interactive gifts:
1. **First Gift** — A foil-stamped editorial wish card featuring a portrait memory, custom headline, heartfelt message, and sender signature.
2. **Second Gift** — A staggered 3-card Polaroid gallery with short holiday notes.

---

## Key Features

- **Procedural 3D World** — Sculpted scalloped evergreen whorls, glass baubles, golden garlands, a snowy log cabin, and ribbon-wrapped gifts generated purely with Three.js geometry and PBR materials.
- **3D Santa & Reindeer Rig** — Custom articulated Santa Claus, ornate sleigh, and four galloping reindeer rendered entirely in code (`scene-santa.js`).
- **GPU-Driven Visual Effects** — GLSL `ShaderMaterial` pipelines for 3-layer depth-of-field snowfall, ground ice sparkles, floating bokeh orbs, midnight fireworks, drifting clouds, twinkling stars, and aurora borealis (`scene-fx.js`, `scene.js`).
- **Synthesized Audio Engine** — Built-in Web Audio music box (*We Wish You a Merry Christmas* with a gentle *Silent Night* coda), soft winter wind ambience, tree-lighting chimes, sleigh bells, and star flourishes—plus optional custom MP3 override (`audio.js`).
- **Zero-Edit Personalization** — Customize recipient, sender, message, photo, music, theme, snow density, and feature toggles via `config.js` or URL query parameters.
- **Adaptive Performance** — Automatic quality detection (`lite`, `balanced`, `high`, `ultra`) with a runtime FPS guard that scales pixel ratio smoothly on lower-end mobile devices.
- **Responsive Design** — Framed cleanly for 16:9 desktops, ultrawide monitors, tablets, and 9:16 mobile viewports.
- **No Build Step** — Uses classic global scripts with automatic Three.js fallback (`jsDelivr r147` → `cdnjs r128`), running cleanly over HTTP, HTTPS, or local `file://`.

---

## Cinematic Storyboard

The continuous experience unfolds automatically over ~30 seconds before opening the interactive gift flow:

| Time | Scene / Cue | Description |
| :--- | :--- | :--- |
| `0.2s` | **Scene 1 — Growing the Tree** | The sculpted Christmas tree begins to rise in the snowy night. |
| `5.1s` | Tree Lights Awaken | Warm fairy lights illuminate along the tree with a chime. |
| `7.1s` | North Star Ignites | The crowning star glows brightly with a flourish. |
| `8.4s` | **Scene 2 — The Christmas Tree** | Full hero reveal of the illuminated tree and surroundings. |
| `11.1s` | **Scene 3 — Here Comes Santa** | Santa and reindeer fly across the moonlit sky and land near the cabin (`17.4s`). |
| `18.6s` | **Scene 4 — Gifts at the Door** | Gifts are delivered outside the cozy cabin doorstep (`21.15s` chime). |
| `24.4s` | **Scene 5 — A Magical Surprise** | The cabin door opens and midnight fireworks light up the sky (`27.4s`). |
| `30.4s` | **Scene 6 — Interactive Gifts** | The **Open First Gift** prompt appears, leading to the Wish Card and Polaroid Gallery. |

---

## Quick Start

No package manager or bundler is required.

```bash
git clone https://github.com/saklincodes/Christmas-Wish.git
cd Christmas-Wish
```

Open `index.html` directly in any modern browser, **or** serve it locally for the smoothest media loading:

```bash
# Option 1: Python
python -m http.server 8000

# Option 2: Node (serve)
npx serve .
```

Then visit `http://localhost:8000`.

> **Note on Audio:** Modern browsers keep audio muted until the first user interaction. Click or press any key anywhere on the page to unlock the Web Audio soundtrack smoothly.

---

## Personalization

### Option 1: URL Query Parameters (Dynamic)

Override any greeting dynamically without editing source files:

```text
https://your-domain.com/?to=Priya&from=Saklin&msg=May+your+days+be+merry+and+bright!&theme=royal-crimson&snow=heavy
```

| Parameter | Values / Description | Default |
| :--- | :--- | :--- |
| `to` | Recipient name (max 48 chars) | `"My Dear Friend"` |
| `from` | Sender name (max 48 chars) | `"SaklinCodes Gifts"` |
| `headline` | Main wish card headline (max 42 chars) | `"Merry Christmas"` |
| `msg` | Main wish message (max 260 chars) | Default holiday greeting |
| `sub` | Footer sub-note (max 80 chars) | `"Wishing you a sparkling holiday season"` |
| `year` | Year badge text (max 8 chars) | `"2026"` |
| `photo` | Custom portrait URL for the First Gift card (`http(s)://` or relative path) | `"assets/first-gift-anime.jpg"` |
| `caption` | Caption under the First Gift photo (max 50 chars) | `"A Special First Gift For You"` |
| `music` | Custom MP3 URL to replace the built-in music box | `""` (built-in synth) |
| `theme` | `midnight-gold` · `royal-crimson` · `arctic-aurora` | `"midnight-gold"` |
| `snow` | `gentle` · `classic` · `heavy` | `"classic"` |
| `quality` | `auto` · `ultra` · `high` · `balanced` · `lite` | `"auto"` |
| `santa` | Show Santa & sleigh sequence (`0` / `1`) | `1` |
| `cabin` | Show snowy log cabin (`0` / `1`) | `1` |
| `fireworks` | Show midnight fireworks (`0` / `1`) | `1` |
| `aurora` | Show aurora borealis shader (`0` / `1`) | `1` |
| `watermark` | Toggle brand watermark flag (`0` / `1`) | `1` |
| `autoplay` | Config autoplay flag (`0` / `1`) | `0` |

### Option 2: Edit `config.js`

Modify `DEFAULT_CONFIG` in [config.js](config.js) to permanently change defaults—including the Second Gift Polaroid gallery (`secondGiftTitle` and `secondGiftItems`), theme, snow intensity, or audio URL. To swap the artwork, replace the images inside `assets/` or update their paths in `config.js`.

---

## Theme Presets

| Preset Key | Name | Mood & Palette |
| :--- | :--- | :--- |
| `midnight-gold` | **Midnight Gold** | Deep navy night sky, teal/blue aurora, warm amber lights & champagne gold accents |
| `royal-crimson` | **Royal Crimson** | Velvet plum night sky, crimson/gold aurora, festive red & gold baubles |
| `arctic-aurora` | **Arctic Aurora** | Glacial dark teal sky, emerald/cyan aurora, icy silver-blue & soft gold lights |

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `R` | Replay the entire cinematic experience |
| `M` | Mute / unmute audio |
| `C` | Toggle the First Gift wish card |
| `H` | Toggle UI visibility (`ui-hidden` class) |

---

## Project Structure

```text
Christmas-Wish/
├── index.html          # Main entry point, typography imports & gift UI overlays
├── style.css           # Responsive luxury styling & GPU-composited animations
├── config.js           # Default personalization, themes, quality resolver & URL params
├── app.js              # Experience controller, storyboard cues & gift navigation
├── scene.js            # Core Three.js renderer, sky, aurora, camera & timeline loop
├── scene-world.js      # Sculpted 3D Christmas tree, snowy cabin & wrapped gifts
├── scene-santa.js      # Procedural 3D Santa Claus, sleigh & 4 galloping reindeer
├── scene-fx.js         # GLSL snowfall, ice sparkles, bokeh orbs & fireworks
├── audio.js            # Procedural Web Audio music box, ambience & SFX engine
└── assets/
    ├── first-gift-anime.jpg
    ├── anime-gift-3.jpg
    ├── anime-gift-4.jpg
    └── anime-gift-lantern.jpg
```

---

## Audio Engine

When `musicUrl` is left empty, `audio.js` uses the browser's Web Audio API to synthesize:
- Warm music-box / celesta melody loop
- Filtered winter wind ambience
- Magical tree-lighting chimes & star flourish arpeggio
- Sleigh bells & firework sound effects

Provide a direct MP3 URL via `config.js` or `?music=...` to use a custom soundtrack instead.

---

## Browser Support

Works in modern browsers with WebGL enabled: **Chrome**, **Safari**, **Edge**, and **Firefox** (desktop and mobile). If WebGL is unavailable, a graceful fallback message is displayed automatically.

---

## Author

Crafted with care by **[SaklinCodes](https://github.com/saklincodes)**.

If you enjoyed this project, consider giving it a ⭐ on GitHub!
