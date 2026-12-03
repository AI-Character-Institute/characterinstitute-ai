# ValueArena

ValueArena is the AI Character Institute's public results site for EigenBench:
leaderboards, model comparisons, the transcripts and judgments behind every
score, and the evaluation runner. It is published at
[valuearena.characterinstitute.ai](https://valuearena.characterinstitute.ai).

This folder is its own Next.js app, separate from the Institute site at the
repository root. It has its own dependencies (Bun), and its own Vercel project
with Root Directory set to `valuearena`.

## Stack

- Next.js 16 (app router) with `output: 'export'`
- TypeScript, strict mode
- Tailwind v3, bridged to the site's `--bg/--text/...` CSS variables
- Bun
- Results are read in the browser from the open Hugging Face dataset
  (`src/lib/hf.ts`), with byte-range reads for transcripts

## Develop

```bash
bun install
bun run dev                  # http://localhost:3000
bun run typecheck
bun run test
bun run build --webpack      # writes ./out/
```

## Deploy

Vercel builds this folder from `main` (see `vercel.json`) and skips the build
when nothing under `valuearena/` changed. Set these in the Vercel project:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_EVALUATION_API_URL` | Evaluation backend |
| `NEXT_PUBLIC_SUPABASE_URL` | Sign-in for the evaluation runner |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sign-in for the evaluation runner |
| `NEXT_PUBLIC_SITE_URL` | Optional. Defaults to `https://valuearena.characterinstitute.ai` |

The evaluation backend lives in the original
[ValueArena repository](https://github.com/ValueArena/ValueArena.github.io/tree/main/backend).
Its `ALLOWED_ORIGINS` and Supabase's redirect URLs must include this site's
address.

## Headline results

The site-wide results are the panel named by `HEADLINE_GROUP` in
`src/lib/arena-data.ts`. The `/results/` explorer is built from
`public/panel/panel.json`; rebuild it with `node scripts/build-panel-data.mjs`.
