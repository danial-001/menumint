# Photo credits

All photos are from Unsplash and used under the [Unsplash License](https://unsplash.com/license) (free for commercial use, no attribution required). They are credited here anyway. Files are centre-cropped to 4:3 and saved as 1200 × 900 WebP in `public/photos/dishes`.

| File | Unsplash photo |
|---|---|
| `classic-beef-burger.webp` | https://unsplash.com/photos/9Bqiusimq6M |
| `double-smash-burger.webp` | https://unsplash.com/photos/pu6b4yIlQF4 |
| `bacon-cheeseburger.webp` | https://unsplash.com/photos/IjvC-RA5Nvo |
| `crispy-chicken-burger.webp` | https://unsplash.com/photos/RjmgHpZPY9w |
| `plant-based-burger.webp` | https://unsplash.com/photos/Hf5N0v05ff0 |
| `kids-cheeseburger-fries.webp` | https://unsplash.com/photos/wlehgn1YeZ8 |
| `skin-on-fries.webp` | https://unsplash.com/photos/ZsB2MbzSHjI |
| `onion-rings.webp` | https://unsplash.com/photos/4FO9vox0T7M |
| `vanilla-milkshake.webp` | https://unsplash.com/photos/V9SxgOF-G9Y |
| `fresh-lemonade.webp` | https://unsplash.com/photos/lo_udD1o_lk |
| `chocolate-brownie.webp` | https://unsplash.com/photos/WPRuXYLNY68 |
| `bacon-burger-dark.webp` | https://unsplash.com/photos/xUtkfr-qBFU (video cover) |

How they are used (v3): `src/lib/dish-photos.ts` is a small stock-photo library. A dish whose name matches a common dish (burger, fries, milkshake, lemonade, brownie…) gets a photo on its studio card, in the dish editor and on the guest menu. Every other dish gets a tinted tile with an icon, so a menu never shows a photo of food the kitchen doesn't make. Owner photo upload is a later feature.
