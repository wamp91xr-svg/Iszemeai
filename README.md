# Iszeme AI: standalone app

Files: `index.html` (the app), `worker.js` (secret-key server function), `manifest.json` + `sw.js` + `icons/` (make it installable).

## Step 1: Get an API key
Create an account at console.anthropic.com, add billing, and create an API key. Keep it private.

## Step 2: Deploy the server function (Cloudflare, free tier)
1. Sign up at cloudflare.com, then go to Workers & Pages, then Create, then "Hello World" worker.
2. Open the worker, press Edit code, delete everything, paste the contents of `worker.js`, and Deploy.
3. Settings, then Variables and Secrets: add a **secret** named `ANTHROPIC_API_KEY` with your key.
4. Add a text variable `ALLOWED_ORIGIN` with your site address (for example `https://yourname.github.io`). Use `*` only while testing.
5. Copy the worker address (it looks like `https://iszeme-ai.yourname.workers.dev`).

## Step 3: Connect the app
Open `index.html`, find `API_URL` near the top of the script, and replace the placeholder with your worker address.

## Step 4: Put it online (GitHub Pages)
1. Create a GitHub repo (for example `iszeme-ai`) and upload all files and the `icons` folder.
2. Settings, then Pages, then deploy from branch `main`, folder `/ (root)`.
3. Open `https://yourname.github.io/iszeme-ai/`. On a phone, use Install or "Add to Home Screen".

## Step 5: Google Play (optional)
Go to pwabuilder.com, enter your GitHub Pages address, choose Android, and download the package. Upload it in Play Console.

## Good to know
- The API key lives only in Cloudflare, never in the app.
- Each message costs a small amount on your Anthropic account. Set a monthly spend limit in the console.
- Chat history is saved only on the user's own device.
