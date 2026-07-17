# Dinner Countdown

Type or say what you're cooking (e.g. "roast lamb", "apple pie"), or paste a link to a recipe page, pick when you want to eat, and get a full backwards-planned cooking runsheet. Known dishes match instantly against a built-in library; anything else — including recipe links — gets sent to Claude to generate a timeline.

## 1. Get an Anthropic API key

1. Go to https://console.anthropic.com and sign up / log in.
2. Go to **Settings → API Keys → Create Key**.
3. Copy the key (starts with `sk-ant-...`). You'll need billing set up on the account — usage here is tiny; each dish lookup costs a small fraction of a cent since it uses the cheap Haiku model.

**Never paste your key into this README, into any file that gets committed to git, or into chat.** It only ever belongs in `.env.local` (for local dev, already gitignored) or in Vercel's Environment Variables screen (for deployment). If you did paste a real key somewhere it might get committed or shared, treat it as compromised and generate a new one at console.anthropic.com, then delete the old one.

## 2. Run it locally (optional, to try before deploying)

You'll need [Node.js](https://nodejs.org) (18 or later) installed.

```bash
cd dinner-countdown-app
npm install
cp .env.local.example .env.local
# edit .env.local and paste your API key in place of "your-api-key-here"
npm run dev
```

Open http://localhost:3000 — the library matching works immediately; the AI fallback works once your key is in `.env.local`.

## 3. Deploy to Vercel (get a real URL)

1. Push this folder to a GitHub repo:
   ```bash
   cd dinner-countdown-app
   git init
   git add .
   git commit -m "Dinner Countdown"
   ```
   Create a new repo on https://github.com/new, then follow its instructions to push (something like `git remote add origin <repo-url>`, `git push -u origin main`).

2. Go to https://vercel.com, sign in with your GitHub account, click **Add New → Project**, and import the repo you just pushed.

3. Before deploying, open **Environment Variables** and add:
   - Name: `ANTHROPIC_API_KEY`
   - Value: your key from step 1

4. Click **Deploy**. After a minute you'll get a live URL like `dinner-countdown.vercel.app` you can open on any phone.

Any time you push a change to GitHub, Vercel redeploys automatically.

## How the AI fallback works

- Typing/speaking a dish first checks a built-in library (roasts, sides, salads, desserts) with common aliases ("spuds", "roasties", "pav", etc.) — this is instant and free.
- If nothing matches, the dish is sent to `/api/parse-dish`, a server-side function that asks Claude (Haiku model) to generate a short list of steps with timing, and never exposes your API key to the browser.
- Pasting a recipe URL instead sends it to `/api/parse-url`, which fetches the page server-side, pulls out the structured recipe data most sites embed for SEO (or falls back to the visible text if a site doesn't have that), and asks Claude to turn the actual ingredients/instructions/timings into a runsheet — so it reflects the real recipe rather than a generic guess. The dish card gets a "View original recipe" link back to the source.
- If an AI call fails (no key configured, page unreachable, etc.) it falls back to a generic "prep / cook / serve" placeholder you can edit by hand.
- Any dish — matched, AI-generated, or from a link — can be regenerated with the "✨ Ask AI for steps" button on its card.

## Notes

- Meal plan, dishes, and step timings are saved in your browser's local storage, so they persist between visits on the same device/browser.
- Dish descriptions and recipe URLs you enter are sent to Anthropic's API when the AI fallback is used — don't put anything sensitive in there.
- The URL fetcher blocks obviously-unsafe targets (localhost, private/internal IP ranges) as a basic precaution, but treat it as a hobby-project safeguard, not a hardened security boundary.
- Print button gives a clean fridge-ready runsheet.
