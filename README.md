# X Edge Lab

X Edge Lab is a Vite + React workbench for understanding post ranking mechanics inspired by
the public [`xai-org/x-algorithm`](https://github.com/xai-org/x-algorithm) repository.

The app is a transparent draft-readiness simulator, not a virality predictor. It turns a draft into
a readable ranking pass and is most useful for comparing variants, spotting distribution risk, and
understanding why a rewrite may have a limited ceiling without real proof:

- candidate source mix: in-network Thunder vs Phoenix-style discovery
- hydration checks: text, context, media, and audience terms
- pre-scoring filters: link placement, generic phrasing, completeness, repetition
- multi-action scores: likes, replies, reposts, bookmarks, clicks, dwell, follows
- post-format fit: insight, contrarian, story, tactical lesson, specific question, or punchy one-liner
- final Draft Edge: objective weights, risk drag, format fit, diversity, timing, and account/media context

Viral posts can score low when their winning signal is outside the text: author reputation, topic
heat, humor, controversy, early social proof, media quality, or timing. The app cannot observe those
signals, so it should be read as a draft-quality workbench rather than an oracle.

## Run

```bash
npm run dev
```

If another app is already bound to `127.0.0.1:5173`, Vite can still expose this app on the network
address it prints, for example `http://192.168.0.217:5173/`.

## Build

```bash
npm run build
```

<!-- live-demo:start -->
## Live Demo

- Production URL: https://x-edge-lab.vercel.app
- Source: https://github.com/ozansozuozgit/x-edge-lab

<!-- live-demo:end -->
