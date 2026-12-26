# KSSM Hormone Lab (Harmonizer)
Static study app. No build step.

## Deploy on GitHub Pages
1. Create a repository and upload `index.html`, `styles.css`, `app.js`, `worker.js` and `README.md` to its root.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. Open `https://USERNAME.github.io/REPOSITORY/`.

## Live AI (optional)
1. Create a Cloudflare Worker and paste in `worker.js`.
2. Add the secret `ANTHROPIC_API_KEY` and the variable `ALLOW_ORIGIN` (`https://USERNAME.github.io`, no path).
3. Deploy, then paste the Worker URL into `AI_URL` at the top of `app.js`.

Never put an API key in this repository. The origin check does not stop scripted abuse, so add rate limiting and a spending limit.

## Limits
Accounts and progress are stored only in the visitor's browser. The PIN is a demo lock, not security, and the Teacher role grants no extra access.

## Class results (teacher dashboard)
1. In Cloudflare, create a KV namespace and bind it to the Worker with the variable name `RESULTS`.
2. Add a secret `TEACHER_CODE` (long and hard to guess) to the Worker, then deploy the new `worker.js`.
3. Put the Worker URL in `AI_URL` at the top of `app.js` and upload it again.
4. Students sign up with the Student role and take the quiz. Teachers sign up with the Teacher role, open the dashboard and enter the code.

New results can take a minute or so to appear. Names are typed by students and are not verified, so ask for class nicknames, not full names. Anyone determined could send fake scores, so do not use this for graded assessment.
