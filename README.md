# LUMEN

A private, local-first observatory for deep work. A glass timer, a generative sound mixer and a
quiet record of your attention — built as a static React application and deployed to GitHub Pages.

**Live:** https://goodsites64.github.io/lumen-observatory/

## What is real

- **Sessions** run from timestamps, so pausing, navigating or refreshing never loses time. Finished
  sessions are logged automatically.
- **Atmospheres** are four audio layers synthesised at runtime with Web Audio (sub drone, harmonic
  pad, filtered rainfall, delayed shimmer). No audio files, no streaming. The engine stays silent
  until a user gesture enables it.
- **Intentions** can be added, completed and deleted.
- **Insight** is calculated from your own sessions: 14-day chart, streak, peak hour, completion rate.
- **Command palette** (`⌘K` / `Ctrl K`) navigates, starts sessions, toggles sound and exports data.
- **System** changes accent lighting and motion, exports or erases the local dataset.
- **The orb** is a custom Three.js shader that reacts to pointer and audio level.

Everything persists in `localStorage` under `lumen.observatory.v1`. There is no backend, no account
and no paid API.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · custom CSS · Motion (Framer Motion) · Three.js.

## Local development

```bash
npm install
npm run dev
```

```bash
npm run build     # typecheck + production build
npm run preview   # serve the production build
```

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which installs dependencies, builds the
site, copies `index.html` to `404.html` (so refreshing a route such as `/studio` works on GitHub
Pages) and deploys the artifact with the official Pages actions.

One-time setup: in the repository, open **Settings → Pages** and set **Source** to
**GitHub Actions**. The workflow also attempts to enable Pages on its first run.

### Base path

This is a project site served from a subpath. `vite.config.ts` sets:

```ts
base: mode === 'production' ? '/lumen-observatory/' : '/'
```

Change that string if you rename the repository. The router reads `import.meta.env.BASE_URL`, so
routes follow automatically.

## Structure

```
src/
  components/
    layout/      Shell, floating navigation, command palette, page transitions
    three/       LiquidOrb (custom GLSL shader, rings, particles)
    ui/          Icons, slider, switch, toasts, reveal
  pages/         Home, Studio, Insight, System, NotFound
  lib/           Store, audio engine, insight maths, formatting, export
  styles/        Design tokens, liquid glass, animation
```

No data is collected. Export your ledger any time from **System**.
