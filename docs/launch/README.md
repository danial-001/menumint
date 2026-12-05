# MenuMint launch pack

For LinkedIn, upload `menumint-demo.mp4`, set `menumint-video-cover.png` as the video thumbnail, and set the audience to **Anyone**. The post copy is in [linkedin-post.md](linkedin-post.md).

| File | Use |
| --- | --- |
| [menumint-demo.mp4](menumint-demo.mp4) | 83-second walkthrough with on-screen captions, 1920 × 1080 at 60 fps |
| [menumint-video-cover.png](menumint-video-cover.png) | 1920 × 1080 video thumbnail built from the real screens |
| [menumint-video-cover@2x.png](menumint-video-cover@2x.png) | 3840 × 2160 export of the same cover |
| [screenshot-overview.png](screenshot-overview.png) | Overview at 1920 × 1080 |
| [screenshot-recipe-editor.png](screenshot-recipe-editor.png) | Split recipe editor at 1920 × 1080 |
| [screenshot-guest-phone.png](screenshot-guest-phone.png) | Guest menu at 430 × 932 with tree nuts hidden |
| [linkedin-post.md](linkedin-post.md) | LinkedIn draft |

## What the video shows

Sign-up with the Corner Bean example → overview (unpublished changes, thin margins, milk price rise) → a milk price change that updates 6 recipes → the banana bread loaf prep with walnuts → the banana bread dish updating live → review with the allergen change first and a required confirmation → publish version 2 → a guest's phone hiding every dish with tree nuts → QR page and printable table cards → the Postgres trigger that refuses to change a published version.

## Recording

The recording runs against a **local production build**, shows the production address, and creates and deletes its own café through the app.

```powershell
npm run build
$env:APP_URL = 'https://menumint-danialwajahat.vercel.app'; npm run start -- --port 3180
# In another terminal
$env:BASE_URL = 'http://localhost:3180'; node scripts/demo-video.mjs
node scripts/video-cover.mjs
```

Requires ffmpeg on the PATH.
