# MenuMint launch pack

For LinkedIn, upload `menumint-demo.mp4`, set `menumint-video-cover.png` as the video thumbnail, and set the audience to **Anyone**. The post copy is in [linkedin-post.md](linkedin-post.md).

| File | Use |
| --- | --- |
| [menumint-demo.mp4](menumint-demo.mp4) | 83-second story video (problem → product), captions and crossfade/slide transitions, 1920 × 1080 at 60 fps |
| [menumint-video-cover.png](menumint-video-cover.png) | 1920 × 1080 video thumbnail built from the real screens |
| [menumint-video-cover@2x.png](menumint-video-cover@2x.png) | 3840 × 2160 export of the same cover |
| [screenshot-signin.png](screenshot-signin.png) | Sign-in screen with the problem story, 1920 × 1080 |
| [screenshot-overview.png](screenshot-overview.png) | Overview: beef price alert and dish cards with suggested prices |
| [screenshot-dish.png](screenshot-dish.png) | Dish editor after using the suggested price |
| [screenshot-guest-phone.png](screenshot-guest-phone.png) | Guest menu at 430 × 932 |
| [linkedin-post.md](linkedin-post.md) | LinkedIn draft |

## What the video shows

No code on screen. Hook: "Beef went up 17%. The menu price didn't." with the burger's margin sliding from 70.4% to 67.5% → the problem in three lines → MenuMint's promise → sign-up with the example burger restaurant → the overview alert and the *Below target* filter → the Classic beef burger fixed with one click on the suggested $11.40 → the brownie inheriting Tree nuts from walnuts in its prep → review and publish → a guest's phone hiding tree nuts → QR code and printable cards → end card. Scenes are joined with ffmpeg `xfade` (fade, slide, fade-through-black).

## Recording

The recording runs against a **local production build**, shows the production address, and creates and deletes its own restaurant through the app.

```powershell
npm run build
$env:APP_URL = 'https://menumint-danialwajahat.vercel.app'; npm run start -- --port 3180
# In another terminal
$env:BASE_URL = 'http://localhost:3180'; node scripts/demo-video.mjs
node scripts/video-cover.mjs
```

Requires ffmpeg on the PATH.
