# The Outlier Forums

A single-page React and Vite site. Run `npm ci` and `npm run dev` for local development. Run `npm run build` and `npm run preview` to check the production files. Serve the contents of `dist/` at the root of a static host.

## Before publishing

1. In [src/config.js](src/config.js), fill in the community and fellowship Google Form URLs, partnership enquiry destination, contact email and social profiles. Empty destinations show an availability dialog. The header and hero Join links scroll to the community section until the community URL is set.
2. Add the private Discord invitation to the community Google Form’s confirmation message. Keep it out of the website and its configuration.
3. Set the Open Graph image in [index.html](index.html) to the full public URL of `/outlier-forums.png` once a domain is available. Rebuild after changing configuration.
4. Check each destination on the published site. The fellowship action must remain disabled until all eight criteria are checked. Unchecking any criterion disables it again. No responses are stored by the website.

## Scroll and navigation

The persistent Apply now link leads to the eight-item checklist at `#apply`. Explore the Fellowship links to the programme details at `#fellowship`. Both use native anchors with space for the sticky header.

[story.js](src/story.js) uses GSAP ScrollTrigger to highlight the manifesto and turn the three prints in reading order. CSS keeps the programme heading in view beside the numbered steps. The page uses normal browser scrolling throughout. Pause motion and the system reduced-motion setting show all three prints in a single column and keep every paragraph at full contrast. Short screens also use the stacked layout.

## Design resources

The header and footer share the [stacked pixel O wordmark](brand-concept/stacked-on-dark.svg). The [tab icon](public/mark.svg) matches the kit’s adaptive favicon. The [home-screen icon](public/apple-touch-icon.png) uses the square avatar, and the [link preview](public/outlier-forums.png) pairs the wordmark with the pixel landscape.

The opening uses a procedural pixel landscape in [landscape.js](src/landscape.js) and a [climber sprite](public/climber.svg). The original summit illustration serves as the fallback for browsers without a 2D canvas.

The project ideas in [content.js](src/content.js) are illustrative examples. The [workbench](src/workbench.js) cycles through the robotic arm, air sensor and mini satellite while in view. Pause holds a project for reading. When site motion is off, Next project steps through still illustrations. The desk and prototype stickers come from the Outlier Forums identity kit.

## Pixel interactions

Move the pointer through the sky or the streams between sections. Hold and drag for a stronger swirl. Click or tap anywhere away from the controls to cycle through intersecting orbits, a comet, a constellation and a spiral galaxy. Keyboard users can tab to Play a pixel effect in the landscape and press Enter or Space. Pause motion stops the effects across the page. Reduced motion starts the page paused.

[pixelWorld.js](src/pixelWorld.js) ties the grid to the document and renders the visible rows. [flow.js](src/flow.js) transports heat and motion between neighbouring cells. [effects.js](src/effects.js) defines the cursor and click interactions.

Anybody and Instrument Sans are served locally under the [SIL Open Font License](public/OFL.txt). The project-local Taste skill is recorded in `skills-lock.json`. To install it on another development machine, run `npx skills add https://github.com/leonxlnx/taste-skill --skill design-taste-frontend --agent codex`. The website runs independently of the skill.
# theoutlierforums
