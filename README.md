# Dinner Countdown

Type or say what you're cooking (e.g. "roast lamb", "apple pie"), pick when you want to eat, and get a full backwards-planned cooking runsheet. Known dishes match instantly against a built-in library; anything else gets sent to Claude to generate a timeline.

## 1. Get an Anthropic API key

1. Go to https://console.anthropic.com and sign up / log in.
2. Go to **Settings → API Keys → Create Key**.
3. Copy the key (starts with `sk-ant-...`). You'll need billing set up on the account — usage here is tiny; each dish lookup costs a small fraction of a cent since it uses the cheap Haiku model.
   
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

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
- If the AI call fails (no key configured, no internet, etc.) it falls back to a generic "prep / cook / serve" placeholder you can edit by hand.
- Any dish — matched or not — can be regenerated with the "✨ Ask AI for steps" button on its card.

## Notes

- Meal plan, dishes, and step timings are saved in your browser's local storage, so they persist between visits on the same device/browser.
- Dish descriptions you type are sent to Anthropic's API when the AI fallback is used — don't put anything sensitive in there (it's just recipe names, but worth knowing).
- Print button gives a clean fridge-ready runsheet.
