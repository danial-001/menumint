# LinkedIn post draft: MenuMint (04/50, repository folder 05)

**Attach** `menumint-demo.mp4` with `menumint-video-cover.png` as the video thumbnail. Set the audience to Anyone.

---

🚀 Project 04/50: MenuMint

A small café changes a recipe (walnuts go into the banana bread) and the printed menu still says nothing about nuts. Most owners also don't know what a latte really costs them. MenuMint fixes both: exact recipe costs, and a QR menu whose allergen labels come straight from the recipes.

What it does
• Enter what you pay for ingredients once. Every dish shows its exact cost and margin, and a price rise updates every recipe that uses it
• A split recipe editor: cost, margin, allergens and the guest's view update as you type
• Shared preps (pesto, syrups, bakes) carry their cost and allergens into every dish that uses them
• Review what changed, then publish. Guests scan a QR code and can hide every dish they need to avoid

Key engineering decision
Allergens are never typed on a dish. They're stored on ingredients, and a recursive SQL query derives each dish's labels through its preps. Publishing creates a numbered snapshot, and a Postgres trigger refuses any change to a published version, so a half-finished edit can never reach a guest and history can't be rewritten. Money uses exact decimals, and the app refuses to guess between millilitres and grams.

Design
I studied how the leaders in this space present themselves (meez, Apicbase) and how modern product sites show the product instead of describing it (Linear, Resend). The result is a warm dark "roast" look with motion that explains cause and effect: in the hero, milk gets more expensive, the latte is re-costed, the margin ring moves, and version 2 goes live on a guest's phone. Every colour comes from one token file, a test checks the contrast, and all motion turns off for people who prefer reduced motion.

Built with Next.js 16, PostgreSQL on Neon and Drizzle. Covered by 22 unit tests (including property-based tests on the money maths), 8 tests against a real Postgres (immutable versions, recursion, concurrent publishing) and end-to-end journeys in Chromium, WebKit and Firefox, with automated accessibility checks.

🔗 Live: https://menumint-danialwajahat.vercel.app
💻 Source code: https://github.com/danial-001/menumint

#BuildInPublic #SoftwareEngineering #NextJS #PostgreSQL #WebDevelopment
