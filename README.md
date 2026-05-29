# X Edge Lab

X Edge Lab is a Vite + React workbench for improving X posts around reader psychology.

The app is not a virality predictor. It turns a draft into a reader diagnosis and is most useful
for checking whether the post feels recognizable, specific, discussable, and human:

- recognition: does the reader immediately see their own problem?
- specificity: is there a real artifact, object, observation, example, or mechanism?
- conversation potential: does the post create a genuine opinion gap without bait?
- authenticity: does it sound like a person wrote it, or like a post generator?
- risk drag: links, bait, keyword stacks, and generic phrasing that make the draft feel optimized

Viral posts can still win through author reputation, topic heat, humor, controversy, early social
proof, media quality, or timing. The app cannot observe those signals, so it should be read as a
writing workbench rather than an oracle.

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
