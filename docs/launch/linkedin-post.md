# LinkedIn post draft: MenuMint (04/50, repository folder 05)

**Attach** `menumint-demo.mp4` with `menumint-video-cover.png` as the video thumbnail. Set the audience to Anyone.

---

🚀 Project 04/50: MenuMint

Every restaurant knows this one: the supplier puts beef up 17%, and the burger is still $10.50 on the menu. Nobody re-costs forty dishes by hand every month, so profit leaks quietly. And when a guest asks "does this have nuts?", the answer is often a guess. MenuMint knows what every dish really costs and earns, and tells you when to act.

What it does
• Enter what you pay for each ingredient once, and every dish shows its exact cost, what you keep and its profit margin
• When a price changes, every dish that uses it is re-costed instantly, and you get an alert naming the dishes that fell below your target
• Each of those dishes gets a suggested fair price, and one click applies it
• Allergens are never typed by hand: they come from the ingredients, through every sauce and base recipe, all the way to the menu
• Publish a QR menu where guests hide anything they can't eat, and nothing changes for them until you review and publish

Key engineering decision
The menu guests see can never be quietly edited. Publishing saves a numbered snapshot, and a PostgreSQL trigger refuses any change to a published version, so a half-finished edit never reaches a table. Money is calculated with exact decimals, and the app refuses to guess between grams and millilitres. In the video, walnuts go into the brownie recipe and the brownie picks up "Tree nuts" by itself, and the change is listed first when the owner reviews before publishing.

Built with Next.js, PostgreSQL and Drizzle, deployed on Vercel with Neon. Covered by unit tests (including property-based tests on the money maths), integration tests on a real Postgres (including concurrent publishing), and end-to-end tests in Chromium, WebKit and Firefox with automated accessibility checks.

Sign up with the example burger restaurant: the beef price rise is already waiting for you.

🔗 Live: https://menumint-danialwajahat.vercel.app
💻 Source code: https://github.com/danial-001/menumint

#BuildInPublic #SoftwareEngineering #NextJS #PostgreSQL #WebDevelopment
