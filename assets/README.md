# Assets Folder — Mahmoud & Rawnaa Wedding Invitation

Place your media files here and update the `<source>` tags in `index.html`.

---

## 📁 /assets/videos/

| File | Used In | Notes |
|------|---------|-------|
| `intro.mp4` | Intro screen (full-screen, plays on click) | Cinematic opening video. Plays with sound. When it ends, the page transitions to the main site. |
| `hero-bg.mp4` | Hero section background | Ambient looping video. Plays muted, edge-to-edge behind the couple names. |
| `couple-frame.mp4` | (Optional) Any supplemental clip | Can be added in additional sections. |

**Recommended specs:**
- Format: MP4 (H.264) for widest browser support
- Resolution: 1920×1080 minimum
- Intro video: 15–60 seconds
- Hero bg video: 30–120 seconds, seamless loop

---

## 📁 /assets/images/

| File | Used For |
|------|----------|
| `og-cover.jpg` | Social share preview image (1200×630 recommended) |
| `favicon.ico` | Browser tab icon |
| Any couple photos | Can be added to the gallery or story section |

---

## 📁 /assets/music/

| File | Used In | Notes |
|------|---------|-------|
| `wedding-music.mp3` | Background music | Plays automatically after user enters the page. User can toggle on/off via the floating button (bottom-left). |

**Recommended:** Soft orchestral, classical oud, or ambient romantic music.
MP3 format, 128kbps or higher.

---

## How to connect files

In `index.html`, find the comment blocks like:

```html
<!-- Place your intro video here:
<source src="assets/videos/intro.mp4" type="video/mp4" />
-->
```

Remove the comment marks `<!-- -->` and save. The file will be loaded automatically.
