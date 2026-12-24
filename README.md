# Lubbli

[English](https://glaucia86.github.io/lubbli-site/) · [Português](https://glaucia86.github.io/lubbli-site/pt-br.html) · [Español](https://glaucia86.github.io/lubbli-site/es.html)

The public site runs on Next.js App Router, TypeScript and Three.js. It includes the interactive greeting, the word game, a printable family activity and an optional augmented reality preview. Each language has a static HTML entry point.

## Run locally

Use Node.js 24 and npm. Start with `npm ci`, then run `npm run dev` and open [localhost](http://localhost:3000/lubbli-site/). Development routes omit the .html suffix.

For a production preview run `npm run build`, then `npm run preview`. Open [the exported site](http://127.0.0.1:4173/lubbli-site/). The GitHub Actions workflow deploys the contents of `out/` on pushes to main. The default base path is `/lubbli-site`.

## Check the site

```sh
npm run typecheck
npm run build
npx playwright install chromium --no-shell
npm test
```

The tests start the preview server on port 4173. Stop any separate preview before running them. The suite checks the languages, keyboard navigation, printable activity, reduced motion, 3D fallback, camera denial, Quick Look link and simulated surface detection.

## Try AR on a device

1. Open the published HTTPS page. Select **Augmented reality** under the 3D demo button.
2. With a grown-up, use a clear, stable table. In a browser supporting immersive WebXR, choose **Open AR camera**, allow access, then slowly point at the table. Place Lubbli when the ring appears. Try the English commands, move Lubbli and exit AR. Check that the camera indicator turns off.
3. On a compatible Apple device, select **Open in Apple Quick Look**. Place the waving model using the system viewer, then return to the site. The word controls are in the regular 3D demo.
4. Deny access or try a browser without AR. The 3D game should still work. With WebGL disabled, the illustration and recorded words remain available.

Only the optional AR flow uses the camera. The site does not record or upload camera images or request microphone access. Real tracking and Apple Quick Look require testing on compatible hardware.

## Project files

- `app/` contains the static routes and styles. `components/` holds interactive controls.
- `content/` has the three translations. Use `branded()` for visible strings containing the word Lubbli. The shared vector logo is in `public/assets/lubbli.svg`.
- `scene/` contains the articulated characters, animations and WebXR placement logic.
- `public/assets/` holds locally served images, original recordings, license files and the Apple model. The credits in the footer identify the sources.
- To regenerate the optional USDZ after changing the character, run `uv run scripts/export-usdz.py` with Node 24 and the npm dependencies installed. The export includes OpenUSD validation. It is independent from the site build.
