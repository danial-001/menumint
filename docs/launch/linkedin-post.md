# LinkedIn post draft: MenuMint (04/50, repository folder 05)

**Attach** `menumint-demo.mp4` with `menumint-video-cover.png` as the video thumbnail. Set the audience to Anyone.

---

🚀 Project 04/50: MenuMint

The problem
Beef goes up 17%. The burger is still $10.50 on the menu. Nobody re-costs forty dishes by hand every month, so profit leaks quietly. And when a guest asks "does this have nuts?", the answer is often a guess.

The fix
MenuMint knows what every dish costs and earns. Enter what you pay for ingredients once, and:
• When a supplier price changes, every dish that uses it is re-costed instantly
• You get an alert naming the dishes that fell below your profit target, each with a suggested fair price. One click applies it
• Allergens are never typed by hand. They come from the ingredients, through every sauce and base recipe, all the way to the guest's phone
• Publish a QR menu. Guests filter out what they can't eat, and nothing changes for them until you review and publish

Try it with the example burger restaurant: the beef price rise is already waiting for you.

Under the hood
Next.js 16 and PostgreSQL. The database itself guarantees that a published menu can never be quietly edited, money is calculated with exact decimals, and the app refuses to guess between grams and millilitres. Unit, database and end-to-end tests run in three browsers, with automated accessibility checks.

🔗 Live: https://menumint-danialwajahat.vercel.app
💻 Source code: https://github.com/danial-001/menumint

#BuildInPublic #SoftwareEngineering #NextJS #ProductDesign #Restaurants
