# UNA — Figma-faithful interactive site

This version keeps the supplied Figma / `web design` artwork as the final visual layer. All nine 1920×1080 frames are copied without redrawing, retouching, or replacing their copy.

## Run locally

From this folder:

```powershell
python -m http.server 8080
```

Open `http://localhost:8080`. A local server is recommended because browsers can restrict media playback from `file://` URLs.

## Source assets

| Website file | Original supplied asset |
| --- | --- |
| `assets/screens/home.jpg` | `web design/Home page.jpg` |
| `assets/screens/home-hq.jpg` | High-resolution UNA model composite for the latest desktop revision |
| `assets/screens/intro.jpg` | `web design/Intro page.jpg` |
| `assets/screens/mv.jpg` | `web design/MV page.jpg` |
| `assets/screens/news.jpg` | `web design/News page.jpg` |
| `assets/screens/community.png` | `web design/Community page.png` |
| `assets/screens/shop.jpg` | `web design/Shop page.jpg` |
| `assets/screens/settings.png` | `web design/Setting page.png` |
| `assets/screens/chat.png` | `web design/Chat room.png` |
| `assets/screens/signin.png` | `web design/Sign up page.png` |
| `assets/audio/bgm-una.mp3` | `bgm/bgm1.mp3` |
| `assets/una-no-limit.mp4` | `MV.mp4` |
| `assets/una/una-wave-sheet.webp` | Homepage Wave animation sheet |
| `assets/una/una-shy-sheet.webp` | Homepage Shy animation sheet |
| `assets/una/UNA-fisheye-phone-loop.webp` | Phone-loop handoff |
| `assets/models/*.glb` | Original Blender/GLB handoff files |

The nine screen images were checked against their source files by SHA-256 and are byte-identical.

## Preserved interactions

- Browser-style stacked page tabs with independent close controls
- Home BGM toggle using the supplied `bgm1.mp3`
- Click UNA to play the supplied Wave and Shy animation frames without changing the default screenshot
- Original `MV.mp4` playback; BGM pauses while the MV is playing
- Custom MV player progress with click-to-seek and draggable scrubbing
- Timed danmaku with on/off controls and locally persisted viewer comments
- Introduction, News, Community, Shop, Setting, Chat, Sign In / Sign Up, and Profile routes
- Reservation, post, comment/like/bookmark, purchase-demo, settings, and account state
- Persistent tabs, login, music, profile, and content state through `localStorage`
- Desktop 16:9 fidelity with a compact mobile navigation fallback

All visible page copy, art, product prices, dates, usernames, and design details come from the supplied flat screens.

## 2026-12-06 completion pass

- Desktop keeps the supplied 1920×1080 Figma frames and adds state-aware interaction layers.
- Mobile is now a real responsive layout instead of a scaled 16:9 thumbnail. Home, Introduction, News, Community, Shop, Setting, Chat Room, MV, Sign In and Profile remain accessible from the bottom navigation or menu.
- News history now updates a proper detail overlay; community comments and image previews are functional.
- Sign In / Sign Up requires a requested six-digit demo code. `SEND CODE` displays and fills `120125` for local prototype testing.
- Profile is now its own tabbed page with reservation, demo orders, bookmarks, posts and account-scoped UNA memory.
- Chat history and UNA memory are separated by account. The local fallback reply is intentionally labelled as a prototype reply when no AI endpoint is configured.
- Purchases and reservations remain clearly marked as local demo flows; no real charge, backend reservation or live messaging request is made.
- Mobile navigation, dialogs, focus styles, reduced-motion handling and 390 px page layouts were browser-tested without horizontal overflow.

## Latest desktop refinement

- Desktop Home now uses `assets/screens/home-hq.jpg`, built from the supplied high-resolution UNA model image so the previous low-resolution centre character is no longer visible.
- Desktop hotspot hover states no longer draw the temporary white rectangular outline.
- News history details use large feature images. Practice and Christmas use `assets/news-history-practice.png` and `assets/news-history-christmas.png`; the right-hand History thumbnails remain unchanged.
- Mobile styling and mobile content were intentionally left unchanged in this pass.

## Figma-native top tabs

- Desktop top tabs now remain part of the supplied Figma page artwork. The site no longer redraws their labels, shapes, or close controls.
- Transparent interaction regions are aligned over the artwork for switching and closing pages.
- The top 90 pixels of all eight Figma desktop screens were pixel-compared after rendering, with zero channel difference from the supplied source images.
