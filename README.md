# <img src="public/assets/lubbli.svg" alt="Lubbli" width="171" />

The site uses **React + TypeScript** with the **Next.js App Router**. Families can hear English words, make the 3D character jump, spin or dance, and print a game to play together.

[Open the site in English](https://glaucia86.github.io/lubbli-site/) · [Português do Brasil](https://glaucia86.github.io/lubbli-site/pt-br.html) · [Español](https://glaucia86.github.io/lubbli-site/es.html)

[![Lubbli waving beside a baby triceratops on the English homepage](public/assets/lumi-en.jpg)](https://glaucia86.github.io/lubbli-site/)

## How the site works

| Technology | What it does | Where to look |
| --- | --- | --- |
| React 19 | Renders the interface and manages language selection, sound and the interactive demo. | [Home component](components/home.tsx) · [Word game](components/demo.tsx) |
| TypeScript 5.9 | Checks component props, translations and animation commands in strict mode. | [Compiler settings](tsconfig.json) · [Language types](content/index.ts) |
| Next.js 16 | Provides the App Router and generates the static pages for GitHub Pages. | [Routes](app/) · [Export settings](next.config.ts) |
| Three.js | Renders and animates the robot and dinosaur in the browser. | [Opening scene](scene/opening.ts) · [3D viewer](scene/view.ts) |
| WebAR | Places the character on a table using WebXR or opens the animated USDZ model in Apple Quick Look. | [AR controls](components/web-ar.tsx) · [Surface detection](scene/ar.ts) |

The Portuguese, Spanish and family pages keep their `.html` URLs because `next build` exports the React pages to `out/`. Edit the `.tsx` components and `.ts` modules in the source tree. React handles interactions in the browser after the page loads.

See [package.json](package.json) for dependencies and scripts, and [package-lock.json](package-lock.json) for the exact installed versions.

## Run locally

Use Node.js 24 and npm to match the deployment workflow.

```sh
git clone https://github.com/glaucia86/lubbli-site.git
cd lubbli-site
npm ci
npm run dev
```

Open [the local homepage](http://localhost:3000/lubbli-site/). The default base path is `/lubbli-site`.

| Page | Development | Published site |
| --- | --- | --- |
| English | [Home](http://localhost:3000/lubbli-site/) | [Home](https://glaucia86.github.io/lubbli-site/) |
| Português | [pt-br](http://localhost:3000/lubbli-site/pt-br) | [pt-br.html](https://glaucia86.github.io/lubbli-site/pt-br.html) |
| Español | [es](http://localhost:3000/lubbli-site/es) | [es.html](https://glaucia86.github.io/lubbli-site/es.html) |
| Family activity in Portuguese | [familias?lang=pt-BR](http://localhost:3000/lubbli-site/familias?lang=pt-BR) | [familias.html?lang=pt-BR](https://glaucia86.github.io/lubbli-site/familias.html?lang=pt-BR) |

## Build and test

```sh
npm run typecheck
npm run build
npx playwright install chromium --no-shell
npm test
```

The [Playwright tests](tests/) start a preview server on port 4173 and use the latest build in `out/`. Rebuild after changing the application. Stop any separate preview before running the tests.

The suite checks navigation in all three languages, keyboard controls, the printable activity, reduced motion, the illustrated fallback, camera denial, the Quick Look link and simulated surface detection. Chromium runs at desktop and mobile viewport sizes.

For a manual check, run `npm run preview` after the build and open [the exported site](http://127.0.0.1:4173/lubbli-site/).

## Try augmented reality on a device

Open [Augmented reality](https://glaucia86.github.io/lubbli-site/#webar) on a compatible phone or tablet. Have a grown-up choose a clear, stable table.

- **WebXR** — Select **Open AR camera**, allow access and point slowly at the table. When the ring appears, place the character. Try the English commands, reposition the character and exit AR. Check that the camera indicator turns off.
- **Apple Quick Look** — Select **Open in Apple Quick Look** and place the waving model in the system viewer. Return to the site for the interactive word game.
- **Without a camera** — Select **Play without camera**. The regular demo works even if you decline AR access. If WebGL is unavailable, an illustration accompanies the recorded words.

Only the optional AR experience uses the camera. The site does not record or upload camera images or request microphone access. Real surface tracking and Quick Look playback need verification on physical devices.

## Update content and deploy

- Edit the [English](content/en.json), [Brazilian Portuguese](content/pt-BR.json) and [Spanish](content/es.json) translations together.
- Use [`branded()`](components/brand.tsx) for visible text containing the product name. It inserts the shared [star logo](public/assets/lubbli.svg) with accessible alternative text.
- [Local assets](public/assets/) include images, recordings, font licenses and the Apple model. The site footer lists attribution details.
- After changing the character, optionally regenerate the USDZ with `uv run scripts/export-usdz.py`. This uses Node.js 24 and the installed npm dependencies and runs OpenUSD validation separately from the site build.

On each push to `main`, the [GitHub Actions workflow](.github/workflows/pages.yml) runs `npm ci` and `npm run build`, then publishes the contents of `out/` to GitHub Pages.
