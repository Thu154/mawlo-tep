# Mawlo TEP

CU-TEP grammar practice in English, Thai and Burmese, with two study buddies: Max and Milo.
An independent study tool, not affiliated with Chulalongkorn University.

**Keep this repository private.** `content/questions.json`, `content/reading.json`, `content/listening.json` and `content/choice-notes.json` hold the answer keys.

## Run it on your computer

You need Node.js 22 and Docker Desktop.

1. `npm install`
2. `npx supabase start`
3. Copy `.env.example` to `.env.local`. Run `npx supabase status` and copy in the API URL and the publishable key.
4. `npm run dev`, then open http://localhost:3000

Test emails do not leave your computer. Read them at http://localhost:54324

## The preview on Vercel

`vercel.json` makes Vercel build the preview, which has a pretend login and no database.
To put the real website online later, delete `vercel.json`, choose the Next.js preset in Vercel and add the variables from `.env.example`.

## Checks

| Command | What it checks |
|---|---|
| `npm run typecheck` and `npm run lint` | Code mistakes |
| `npm test` | Translations, dates, forms and database security |
| `npm run build`, then `npm run test:e2e` | The whole account flow in a browser |
| `node content/check-questions.mjs` | The question file |
| `node content/check-lessons.mjs` | The lesson file |
| `node content/mark.mjs <set> <answers>` | Marks a code copied from the preview |
| `node content/check-notes.mjs` | The reasons for every choice |
| `node content/check-sets.mjs` | The reading and listening files |

To build the clickable preview, run `npx vite build --config design/preview/vite.config.mts`.

`npm test` and `npm run test:e2e` need the local database.
