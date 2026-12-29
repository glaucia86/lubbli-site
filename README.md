<p align="center">
  <a href="https://lubbli.com/en/"><img src="public/assets/lubbli.svg" alt="Lubbli" width="245"></a>
</p>

<p align="center">
  <a href="https://github.com/glaucia86/lubbli-site/actions/workflows/pages.yml"><img alt="Build, tests and deployment on main" src="https://img.shields.io/github/actions/workflow/status/glaucia86/lubbli-site/pages.yml?branch=main&amp;label=Build%20%2B%20tests%20%2B%20deploy&amp;logo=githubactions&amp;style=for-the-badge&amp;labelColor=242044&amp;logoColor=white"></a>
  <a href="https://github.com/glaucia86/lubbli-site/deployments/github-pages"><img alt="Latest GitHub Pages deployment" src="https://img.shields.io/github/deployments/glaucia86/lubbli-site/github-pages?label=Pages&amp;logo=githubpages&amp;style=for-the-badge&amp;labelColor=242044&amp;logoColor=white"></a>
  <a href="https://lubbli.com/en/"><img alt="Live site availability" src="https://img.shields.io/website?url=https%3A%2F%2Flubbli.com%2Fen%2F&amp;up_message=online&amp;down_message=offline&amp;label=Site&amp;style=for-the-badge&amp;labelColor=242044"></a>
</p>

<p align="center">
  <a href="next.config.ts"><img alt="Next.js 16.5.3" src="https://img.shields.io/badge/Next.js-16.5.3-592cce?logo=nextdotjs&amp;style=for-the-badge&amp;labelColor=242044&amp;logoColor=white"></a>
  <a href="components/home.tsx"><img alt="React 19.3.1" src="https://img.shields.io/badge/React-19.3.1-592cce?logo=react&amp;style=for-the-badge&amp;labelColor=242044&amp;logoColor=white"></a>
  <a href="tsconfig.json"><img alt="TypeScript 5.9.3 in strict mode" src="https://img.shields.io/badge/TypeScript-5.9.3-592cce?logo=typescript&amp;style=for-the-badge&amp;labelColor=242044&amp;logoColor=white"></a>
  <a href="scene/"><img alt="Three.js 0.188.0" src="https://img.shields.io/badge/Three.js-r188-00766c?logo=threedotjs&amp;style=for-the-badge&amp;labelColor=242044&amp;logoColor=white"></a>
  <a href="tests/"><img alt="Playwright Test 1.66.1" src="https://img.shields.io/badge/Playwright-1.66.1-00766c?style=for-the-badge&amp;labelColor=242044"></a>
</p>

<p align="center">
  <strong><a href="https://lubbli.com/en/">Play in English</a></strong> ·
  <a href="https://lubbli.com/pt-br/">Português do Brasil</a> ·
  <a href="https://lubbli.com/es/">Español</a>
</p>

# English with Lubbli

**Lubbli is a gamified language learning app in development for children ages 3–10.** The first language is English. Children use new words to help a baby dinosaur and watch the story change with each choice.

**From a first word to a conversation.** The [first island](#what-families-can-explore) is planned as 12 adventures in four chapters, with 22 English words and expressions in focus. Each adventure has several lessons. The first 11 adventures each introduce a pair. The twelfth brings familiar colors, positions and movements together at an island party. In [Water or juice?](https://lubbli.com/en/#family), a child can point to a drink, say *Water!*, ask for *Water, please.* or use a longer request. Tap a speech bubble to hear the English, then take turns ordering and serving drinks. The first family pilot is a free, supervised test planned around adventures 01, 02, 03 and 07 with a short visit inspired by 12. It is separate from the website preview and the app’s free plan.

In [The fruit basket](https://lubbli.com/en/families/#family-heading), your child helps the dinosaur pack an apple, then gets a turn to ask for fruit. This is a website preview of adventure 04, one of the [12 planned adventures](https://lubbli.com/en/#lessons).

**In the playable preview of adventure 07, a baby dinosaur needs help crossing a puddle.** Watch Lubbli jump on the bridge. When it’s your turn, tap the arrow to send the dinosaur over the water. On a phone or tablet, take turns choosing a word and acting it out with a favorite toy.

The interactive website preview works with sound off and requires no camera, microphone or account. Family instructions are available in three languages. The words children practice stay in English.

<p align="center">
  <a href="docs/preview-desktop.png"><img src="docs/preview-desktop.png" alt="Lubbli and the baby dinosaur on the desktop homepage" width="74%"></a>
  <a href="docs/preview-mobile.png"><img src="docs/preview-mobile.png" alt="The Lubbli homepage on a narrow phone screen" width="21%"></a>
</p>

## Contents

1. [Try the adventure](#try-the-adventure) and [explore the course with your family](#what-families-can-explore)
2. [On screen and on the table](#on-screen-and-on-the-table)
3. [Architecture](#architecture) and [technology stack](#technology-stack)
4. [Run locally](#run-locally)
5. [Build, test and deploy](#build-test-and-deploy)
6. [Privacy and launch alerts](#privacy-and-launch-alerts)
7. [About the creator](#about-the-creator)

## Try the adventure

1. Open [the homepage](https://lubbli.com/en/), select **Play** and tap the egg three times. Choose a name for the baby dinosaur.
2. Listen to each request. Give him the leaf, the flower and the drink he asks for, by touch or keyboard. Then switch roles and order your own drink. A different answer brings a clue and another try.
3. Choose **Table** at any moment to see the same turn on an illustrated table. On a compatible Android phone, a grown-up can open the camera and place the island on a real one. Then try [**The fruit basket**](https://lubbli.com/en/families/#family-heading) and take turns asking for fruit.

<p align="center">
  <a href="https://lubbli.com/en/play/"><img src="docs/story/screen-1440.png" alt="The robot and the baby dinosaur beside a finished nest, with a glass of water and a glass of juice" width="85%"></a>
</p>

**The first nest.** [/en/play/](https://lubbli.com/en/play/) is a short taste of adventures 01 to 03 in one 3D scene. The egg hatches, the leaf becomes a mattress, the flower brightens the door and the dinosaur drinks what he asked for. A closed basket at the end hints at what comes next. The right answer and its side change on each replay. Nothing is saved, and the page has no prices, forms or tracking. With reduced motion, each moment holds one pose. Without WebGL, pictures of the same scene tell the same story. A phone that can’t keep up gets fewer pixels first, then those pictures, on the same turn.

**More games.** The fruit basket, the puddle, the dance clearing and the hiding place wait below the story. Old links such as `/en/play/#jump` still open them, and `#water` opens the story at the drinks. `#table` opens it on the table.

**The home page speaks to parents** in six sections: the opening, the egg that starts the story, augmented reality, what a child practices, the launch and six questions. The AR section explains what the free plan and Premium are set to include. The course, the plans, the Parent Hub and every question are on the [Families page](https://lubbli.com/en/families/). Old links such as `#journey` and `#lessons` still lead to the right page.

Below [the fruit basket](https://lubbli.com/en/families/#family-heading), examples show how a child might copy a gesture, recognize a word or ask for a fruit at snack time. A single tap doesn’t tell you whether a child recognizes a word or can use it independently.

**The first screen** shows the pair on a table through a phone, labeled as an illustration. Tap the characters to hear *Jump!* and see the dinosaur jump. **See it on my table** leads to the camera options without opening the camera. On a computer without AR, that section offers a QR code for opening the page on a phone. The 3D scene loads once the page is quiet or at the first touch. The app status links to the launch section. With all three signup forms configured, that section asks for an email, suggests the device in use and leaves the optional country to the Families page. Store badges replace the status once a verified listing URL is configured. On phones and tablets, the bottom bar offers shortcuts to Home, Preview, AR, Parents and App. It hides during the activity and AR session.

On tablets, turn the screen sideways to see the story and controls next to the characters. In portrait, the controls sit below the scene. These screenshots show the website in simulated Android tablet and iPad layouts.

<p align="center">
  <a href="docs/tablet-portrait.png"><img src="docs/tablet-portrait.png" alt="Portrait tablet with the adventure button, the AR link and the app status below the characters" width="28%"></a>
  <a href="docs/tablet-landscape.png"><img src="docs/tablet-landscape.png" alt="Landscape tablet with the controls and the animated scene side by side" width="65%"></a>
</p>

The [creator’s story](https://lubbli.com/en/about/) includes a three-page picture book and a look at the engineering behind the preview.

**Listen together.** Music starts only when you turn it on with the music button in any header. *Hello Grove* is the first track. The 1 minute 59 second instrumental loops, softens while Tess or the dinosaur speaks and pauses during the adventure, in AR and in a hidden tab. If a browser blocks autoplay on your next visit, the music waits for a tap, click or key press. When browser storage is available, the site remembers whether you turned on the music or muted the game on this device and keeps the track and playback position for the current tab session.

On the home page, use the arrow keys to explore the language and music menus and Escape to close them.

**Tess’s voice.** The [opening “Hello!”](public/assets/hello.wav) is the reference for Tess’s English cues. In *Water or juice?*, Tess asks “What would you like?” The *Spin!* command comes from the same OpenAI Sound recording as *Hello!*. The site uses edits of the Android recordings for *Jump!* and *Dance!* to match the opening more closely. Listen to all three commands alongside *Hello!* before replacing any of them.

**The eggshell.** The shell sounds in the Magic Nest were generated for this site. The [hatching clip](public/assets/egg-hatch.wav) also contains *Hello!*, so replace both files together.

## What families can explore

The [course map](components/learning-path.tsx) uses one [lesson sequence](components/lessons.ts) for all three languages. Try pointing, a single word or a short exchange. Children can skip reading and speaking. The first island starts at Pre-A1, with A1 and A2 challenges planned in the same scenes. The next part of the story is still being planned. The examples illustrate participation, without assigning levels by age or promising certification.

| Chapter | Adventures | One way to play |
| --- | --- | --- |
| The first nest | 01–03 | In *Water or juice?*, point to a drink and swap roles. |
| The picnic | 04–06 | Pick the apple, then ask for an apple or a banana. |
| Your child takes the lead | 07–09 | Let the child choose *Jump!* or *Dance!* and lead a turn. |
| The garden and the party | 10–12 | Hide a leaf, then bring positions, colors and movement together. |

**The fruit basket · 04.** Open it on the [Families page](https://lubbli.com/en/families/#family-heading). Tap the speech bubble to hear the dinosaur say *Apple, please!* Tap again to replay it, or use the pictures and text to play quietly. Pick the apple. The second round starts with one apple in the basket.

For *Apple or banana?*, your child can point, tap or say *Banana, please!* Either fruit works. A grown-up taps to hand it over and can say *Here you are!*

To play both rounds on the Families page, open [English](https://lubbli.com/en/families/#family-heading), [Português do Brasil](https://lubbli.com/pt-br/familias/#family-heading) or [Español](https://lubbli.com/es/familias/#family-heading). Switching languages keeps the same turn, fruit and basket. Reloading restarts the activity.

**The hiding place · 11.** Choose **Explore “in” and “on”**. Put the leaf inside the box, move it onto the lid and change scenes. The illustrated table simulates AR without opening the camera. The [3D box](scene/hiding-place.ts) loads on demand, with a picture fallback. A grown-up can read the optional sentence clue. There is no new recording for these phrases. Six prompts cover listening, speaking, optional reading, grammar, lesson practice and taking turns. Writing is a possible future activity.

<p align="center">
  <a href="docs/preview-hiding-place.png"><img src="docs/preview-hiding-place.png" alt="Adventure 11 with a leaf inside a box and a family listening prompt in Portuguese" width="95%"></a>
</p>

**Parent Hub.** After the picnic, open the [sample week](components/parent-hub.tsx) for adventure 04. Families can try the picnic again with drawings of an apple and a banana. *Water or juice?* opens the example for adventure 03. Both weeks are fictional. The site creates no child profile, score or progress history.

**Planned Android launch in Brazil.** The [comparison](components/plans.tsx) is in the adult area, separate from the children’s activities. Choose **View Android plans for Brazil** to see the free start and the planned monthly family prices in BRL. The [benefits](components/plan-copy.ts) describe the first three 3D adventures planned for the free plan, with four lessons each, the available 3D course and what Premium adds to the same course through full AR on compatible devices and the Parent Hub. Every plan supports up to three child profiles per family. There is no checkout. See the [local review guide](docs/family-preview.md) for routes, prices and release scenarios.

## On screen and on the table

The public preview is available [on the website](https://lubbli.com/en/#demo). For AR, a grown-up should choose a clear, stable table in good light and keep the camera unobstructed.

| Mode | What to try | Limit |
| --- | --- | --- |
| **Play without camera** | Choose **Screen** or **Table** in the preview. | Works on screen even if AR permission is denied. |
| **WebXR** | On the table, a grown-up opens the camera, grants permission and places the island when the ring appears. Tap the buttons or the cup itself. Leaving the camera keeps the turn, the name and the nest. | Requires a compatible browser and device with immersive AR, hit testing and a DOM overlay in a secure context. |
| **Apple Quick Look** | Open the [animated story](https://lubbli.com/assets/lubbli-story.usdz) on a supported Apple device. The egg hatches, the nest is built and the dinosaur drinks. | The system viewer plays a 23-second sequence with nothing to choose. Return to the browser to play. |

**In the Android app we’re testing** · In adventure 07, *Who’s in charge now?*, a grown-up placed the robot and baby dinosaur together on a real table. Pinching resized the clearing. Dragging with one finger moved both characters and the clearing together at the chosen size. The adult can check the area, confirm placement or undo it. Touch works throughout. With separate adult permission, the Android prototype recognizes *Jump!* and *Dance!* on the device in 3D and AR. *Hello!* is a recorded greeting that can be replayed. The web controls use touch or a keyboard and never request microphone access.

To update the story after changing its [scene](scene/story.ts), run `node scripts/story-assets.mjs` for the pictures and `uv run scripts/export-usdz.py story` for the Apple file, with Node.js 24 and [uv](https://docs.astral.sh/uv/). Both read the same scene in Chromium. The [packaging script](scripts/export-usdz.py) uses Python 3.11+ and OpenUSD 26.11 to check that the egg hatches, the nest stays built, the water goes down and the file stays under 3 MB. Without `story`, it regenerates the earlier [pair](public/assets/lubbli.usdz) that jumps and dances. Neither runs with the website build.

## Architecture

```mermaid
flowchart TD
    Source["App Router, React and translations"] --> Build["Next.js static export"]
    Build --> Pages["GitHub Pages serves out/"]
    Pages --> Browser["Family browser"]
    Browser --> Play["Adventure clock and controls"]
    Play --> Scene["Three.js"]
    Play -->|"WebGL unavailable"| Pictures["Picture mode"]
    Scene -->|"Optional camera permission"| XR["WebXR tabletop"]
    Browser -->|"Optional USDZ"| Apple["Apple Quick Look"]
    Browser --> Course["Four chapters and twelve adventures"]
    Course -->|"Open adventure 11"| Box["Three.js box or picture"]
    Course -->|"Water or juice?"| Teaser["Snack time example"]
    Browser --> Home["Family guide and activities"]
    Teaser --> Hub["Fictional Parent Hub week"]
    Browser -->|"Families"| Picnic["The fruit basket · 04"]
    Picnic --> Hub
    Home --> Hub
    Home -->|"Choose Android in Brazil"| Plans["Plan comparison in BRL"]
    Home -.->|"Adult opens launch alerts"| Form["Lubbli form with direct submission to Brevo"]
    Form --> Confirm["Email confirmation"]
```

The [adventure controller](components/adventure.ts) tracks whose turn it is and how much time has elapsed. The [3D scene](scene/view.ts) reads that clock so the dinosaur can pause halfway through a jump. The preview keeps its [turns](scene/story-steps.ts) apart from its [3D scene](scene/story.ts), so the screen, the illustrated table and the [camera](components/story-camera.ts) share one story. The [first screen](components/hero.tsx) uses the same scene over a [picture of the table](public/assets/table.webp). A [still of the pair](public/assets/table-pair.webp) appears first and stays when WebGL is unavailable. Capture it again after changing the characters or the clearing.

### Technology stack

| Component | Version | Role |
| --- | --- | --- |
| [Next.js](next.config.ts) | 16.5.3 | Exports the [App Router pages](app/) as HTML and static assets. |
| [React](components/home.tsx) | 19.3.1 | Handles language selection, the six sections for parents, sound and the AR preview. |
| [TypeScript](tsconfig.json) | 5.9.3 | Checks props, translations and animation commands in strict mode. |
| [Three.js](scene/) | 0.188.0 | Renders the characters, bridge, clearing and hiding place in WebGL 2. |
| [Playwright Test](playwright.config.ts) | 1.66.1 | Tests the export in Chromium, also checks layouts and the learning and family journeys in Firefox and WebKit, and exercises the scene logic in Node.js. |

See [package.json](package.json) for scripts and [package-lock.json](package-lock.json) for resolved versions. Update the [English](content/en.json), [Brazilian Portuguese](content/pt-BR.json) and [Spanish](content/es.json) copy together. The [activity controls](components/play-copy.ts), [family activity](app/%5Blang%5D/%5Bsection%5D/family-copy.ts) and [launch messages](components/launch-copy.ts) have their own translations.

The [editorial archive](docs/vocabulario-futuro.md) preserves 36 words across six themes, with example sentences and family activities in all three languages. The material is available for future lesson planning and stays outside the site build.

**The dinosaur’s voice.** The dinosaur uses Iris from Grok for the leaf and flower requests, the six drink requests and thank-you lines in the story and the four prompts in *The fruit basket*. The longer drink requests have their own recordings. Each tap plays just the phrase in the bubble. Rebuild after replacing a recording in `public/assets/`. The basket checks the audio manifest for each phrase. A missing or unplayable clip leaves the illustrated prompt available.

| English phrase | Recording |
| --- | --- |
| Apple, please! | `apple-please.wav` |
| Apple or banana? | `which-fruit.wav` |
| Banana, please! | `banana-please.wav` |
| Thank you! | `fruit-thanks.wav` |

Check that the same clip plays in all three interface languages, music softens during speech, and replay leaves the basket and the current turn unchanged.

## Run locally

Use Node.js 24 and npm to match CI. The project declares Node.js 22.14 or newer.

```sh
git clone https://github.com/glaucia86/lubbli-site.git
cd lubbli-site
npm ci
npm run dev
```

Open [localhost:3000/en/](http://localhost:3000/en/). The site runs at the domain root on [lubbli.com](https://lubbli.com/), which opens in Brazilian Portuguese. Use the same language paths locally and on GitHub Pages.

| Language | Local homepage | Published family guide |
| --- | --- | --- |
| English | [Home](http://localhost:3000/en/) | [English for families](https://lubbli.com/en/families/) |
| Português do Brasil | [pt-br](http://localhost:3000/pt-br/) | [Inglês em família](https://lubbli.com/pt-br/familias/) |
| Español | [es](http://localhost:3000/es/) | [Inglés en familia](https://lubbli.com/es/familias/) |

## Build, test and deploy

```sh
npm run typecheck
npm run build
npx playwright install chromium firefox webkit --no-shell
npm test
```

Playwright starts the [preview server](scripts/preview.mjs) on port 4173. Rebuild after editing the site. For a manual check, run `npm run preview`, open [the exported site](http://127.0.0.1:4173/en/). Local tests reuse an existing preview on this port.

**Languages.** The site root opens in Brazilian Portuguese, including the preview that messaging apps show. Families whose browser uses another language see an invitation to switch. Links to `/en/`, `/es/` and `/pt-br/` always open that language, and search engines use English for languages the site doesn’t have.

**Introducing the app.** Edit the two lines of `front.h1` in the language files under `content/`. The family guide, campaign, creator bio, footer and sharing text use the same description. To refresh the link images, run `node scripts/share-cards.mjs` after building at the domain root with Playwright Chromium installed. Check the three JPEGs under `public/assets`, update the version in `shareImage` in `content/index.ts` and rebuild.

**Shared links.** An old `familias.html` link without a language opens in Portuguese. The static export includes compatibility pages for old `.html` links. The browser uses the original language and keeps the section and any extra query parameters. For example, `familias.html?lang=pt-BR#family-heading` opens `pt-br/familias/#family-heading` under the same base path. To test these links, run `npm run build` and `npm run preview`.

| Check | What it covers |
| --- | --- |
| [Automated tests](tests/) | Chromium at 1440 × 900 and 390 × 844. Tests cover keyboard play, pausing, replay, language changes, printing, reduced motion and the picture fallback. |
| [Design and family experience](AGENTS.md) | Review the path from a playable lesson to the Parent Hub, plans and launch information. Compare the same screen at 390 px and 1440 px before and after changes. |
| [Phone and tablet layouts](tests/mobile-layout.spec.ts) | Chromium, Firefox and WebKit check the first-screen actions, shortcuts, curved section edges and the story cover. The suite includes tall 980 px viewports, tablet rotation and a desktop profile without touch. |
| [Curriculum](tests/learning-path.spec.ts) and [family guide](tests/family-guide.spec.ts) | Chromium, Firefox and WebKit cover the island, the 22 targets, optional clues, the FAQ, the [Parent Hub](tests/parent-hub.spec.ts) and [Android plans](tests/plans.spec.ts). |
| [Simulated integrations](tests/placement.spec.ts) | Tests feed poses to the placement code, simulate camera denial and check the USDZ response. [Table tests](tests/table.spec.ts) cover the first screen, a table that can’t be tracked and sharing. [Camera tests](tests/story-camera.spec.ts) use a simulated room in Chromium and never open a camera. [Form tests](tests/family.spec.ts) intercept Brevo requests. |
| [The first nest](tests/story.spec.ts) | Chromium, Firefox and WebKit play from the egg to the basket by keyboard in three languages. Chromium also checks the switch to pictures on a slow phone. |
| [Page weight](tests/weight.spec.ts) | Chromium fails the build if the home page passes 400 KB or the story passes 370 KB before it finishes loading on a phone, or if the layout moves. |
| [Measurement](tests/measurement.spec.ts) | Tests stop every outside request. They check that nothing loads before consent, that pixels stay on the ad page, that no event carries an email and that the games don’t include this code. |
| Physical devices | Check Chrome and Edge on a Samsung Galaxy S24+, Chrome on an Android tablet and Safari on an iPad. Verify rotation, browser controls, focus and returning from another app. Check actual surface tracking, camera shutdown and Quick Look playback on supported hardware. |

The [Pages workflow](.github/workflows/pages.yml) checks pull requests and pushes to `main`. It also supports manual runs. On `ubuntu-latest`, `actions/checkout@v7` and `actions/setup-node@v7` prepare Node.js 24. The workflow runs `npm ci`, type checking, the static build, `npx playwright install --with-deps chromium firefox webkit --no-shell` and `npm test`. Only a successful run on `main` can publish `out/` through `actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5`. A failed check leaves the previous site online.

The first badge shows the full workflow on `main`. The **Pages** badge reports the deployment separately. Open [the workflow runs](https://github.com/glaucia86/lubbli-site/actions/workflows/pages.yml) to inspect individual test results.

## Privacy and launch alerts

Every footer links to the family privacy notice in [English](https://lubbli.com/en/privacy/), [Portuguese](https://lubbli.com/pt-br/privacidade/) and [Spanish](https://lubbli.com/es/privacidad/). It explains camera permissions, GitHub Pages IP logging, adult launch alerts and how to request help. Review [the notice](components/privacy-copy.ts) and the contact channel before opening signups. The Android release needs its own review of runtime permissions, SDKs and data practices.

The preview keeps progress in memory. It never requests a microphone or records or uploads camera images. Families can listen to the words and repeat them together. Touch controls trigger the actions. On-device voice commands are limited to the Android prototype. [Site privacy](https://lubbli.com/en/#site-privacy) explains the optional services.

**Launch alerts are for adults.** With no configuration, signup stays closed. The launch section offers a game to keep and a link to send, and the family guide points back to the playable preview. A complete set of approved form links enables the alert invitation. A verified Google Play listing takes priority in the family guide for the Brazilian Android launch. To enable alerts, follow the [Brevo setup and verification guide in Portuguese](docs/brevo.md).

To review the layout locally, open the [signup preview](http://127.0.0.1:4173/pt-br/familias/?preview=brevo#launch) after starting the preview server. Use sample data. This local mockup has no submit action or connection to Brevo.

- Verify the **Lubbli** sender and configure three localized forms for one list. Use the adult’s email, language and platform, with country optional. Keep children’s information out of the forms.
- Supply three distinct public Brevo Simple HTML form actions at build time through `NEXT_PUBLIC_BREVO_FORM_EN`, `NEXT_PUBLIC_BREVO_FORM_PT_BR` and `NEXT_PUBLIC_BREVO_FORM_ES`. The [URL validator](components/launch-config.ts) checks all three. These values are public. Keep API keys out of the build.
- The [family page](https://lubbli.com/en/families/#launch) loads the form only when an adult opens it. The country list follows the selected email language. Only submission connects to Brevo, which handles confirmation. Verify delivery, duplicate handling, immediate unsubscribe and deletion with test addresses before enabling production forms.
- [Self-service cancellation](cancellation/README.md) uses a separate Vercel function with Brevo and Upstash. The Pages build needs `NEXT_PUBLIC_CANCEL_ENABLED=1` to show the verification form. Only the server handles credentials. A successful cancellation removes membership in the launch list and preserves unrelated subscriptions.
- Delete signup data after the alert or six months after first confirmation, whichever comes first. The static site cannot enforce this policy. Configure and verify it in Brevo.

### Visits and campaigns

**Nothing is measured until you configure it and an adult agrees.** Set these public IDs as repository variables. The [validator](components/measurement.ts) ignores malformed values. Before setting the first one, read the [privacy notice](components/privacy-copy.ts), which switches to the measured version in the same build.

| Variable | Service | Where it can load |
| --- | --- | --- |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 | Home, Families and the ad page |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta | The ad page only |
| `NEXT_PUBLIC_TIKTOK_PIXEL_ID` | TikTok | The ad page only |

- **The games never load these services.** The story at `/en/play/` doesn’t even include their code.
- **The ad page** is `/pt-br/app/`, `/en/app/` or `/es/app/`. Search engines skip it. Add `utm_source`, `utm_medium` and `utm_campaign` to each ad link, for example `https://lubbli.com/pt-br/app/?utm_source=instagram&utm_medium=paid&utm_campaign=launch`. Once the store link is active, Google Play receives these labels with the install.
- **Events:** `play_click`, `ar_click`, `signup_start`, `generate_lead`, `plans_view` and `store_click`. No event includes an email. Meta and TikTok receive only the visit, the signup and the store click.
- **Consent** lasts six months. Accepting on the home page covers Google Analytics. The ad page asks again before loading a pixel. Global Privacy Control counts as a no.
- In Google Analytics, turn off form interactions under enhanced measurement and keep data retention at two months. In Meta, keep automatic events and advanced matching off. In TikTok, do the same.
- To review it locally without an account, open [the ad page](http://127.0.0.1:4173/pt-br/app/?preview=measure) with `?preview=measure` and scroll. The sample IDs work only on this computer.

Set `NEXT_PUBLIC_GOOGLE_PLAY_URL` or `NEXT_PUBLIC_APP_STORE_URL` only after verifying the corresponding public listing. Each platform can become available independently.

[Asset credits](components/credits.tsx) · [Font and Three.js licenses](public/assets/)

## About the creator

<div align="center">
  <a href="https://github.com/glaucia86"><img src="docs/images/glaucia-lemos.png" width="156" height="156" alt="Glaucia Lemos, creator of Lubbli"></a>
  <h3>Glaucia Lemos</h3>
  <p><strong>Senior Software Engineer · Applied AI</strong></p>
  <p>I build agentic applications that connect AI to tools through the Model Context Protocol (MCP). For a year, I led AI transformation at one of Latin America’s largest banks.</p>
  <p>In <a href="https://github.com/glaucia86/sabor-da-maria-hermes-agent">Sabor da Maria</a>, I connected Hermes Agent to Python tools through MCP to help a cook price dishes. In <a href="https://github.com/glaucia86/rag-search-ingestion-langchainjs-gemini">RAG Search Ingestion</a>, I used LangChain.js and pgvector to retrieve PDF passages that Gemini uses to answer questions.</p>
  <p>My open source contributions include <a href="https://github.com/Azure-Samples/serverless-chat-langchainjs/pull/19">document search</a> and <a href="https://github.com/Azure-Samples/microblog-ai-remix/pull/36">automated deployments</a>. I also co-wrote <a href="https://www.packtpub.com/en-us/product/building-agentic-ai-apps-with-nextjs-and-typescript-9781806700936"><em>Building Agentic AI Apps with Next.js and TypeScript</em></a> with Salim Laimeche.</p>
  <p>“I want children to learn their first English words and phrases by playing with their parents. And I want it to be so much fun that they ask to play again!”<br><a href="https://lubbli.com/en/about/">Why I created Lubbli</a></p>
  <p><a href="https://glaucialemos.dev">Website</a> · <a href="https://glaucialemos.hashnode.dev/">Blog</a> · <a href="https://dev.to/glaucia86">DEV Community</a></p>
  <p>
    <a href="https://github.com/glaucia86"><img alt="Glaucia Lemos on GitHub" src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&amp;logo=github&amp;logoColor=white"></a>
    <a href="https://www.linkedin.com/in/glaucialemos/"><img alt="Glaucia Lemos on LinkedIn" src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge"></a>
    <a href="https://www.youtube.com/user/l32759"><img alt="Glaucia Lemos on YouTube" src="https://img.shields.io/badge/YouTube-C92121?style=for-the-badge&amp;logo=youtube&amp;logoColor=white"></a>
    <a href="https://www.instagram.com/glaucia.lemos.dev/"><img alt="Glaucia Lemos on Instagram" src="https://img.shields.io/badge/Instagram-B5275E?style=for-the-badge&amp;logo=instagram&amp;logoColor=white"></a>
    <a href="https://x.com/glaucia_lemos86"><img alt="Glaucia Lemos on X" src="https://img.shields.io/badge/X-17171D?style=for-the-badge&amp;logo=x&amp;logoColor=white"></a>
    <a href="https://www.twitch.tv/glaucia_lemos86"><img alt="Glaucia Lemos on Twitch" src="https://img.shields.io/badge/Twitch-7137C6?style=for-the-badge&amp;logo=twitch&amp;logoColor=white"></a>
  </p>
  <p><a href="#english-with-lubbli">Back to top</a></p>
</div>
