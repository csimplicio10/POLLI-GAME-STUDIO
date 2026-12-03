# Polli Game Studio

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

**Make a world. Change the rules.** A browser-based 2D game studio: describe a world, review the AI's proposed game specification, edit scenes and event-condition-action rules visually, play, and export the editable project or a standalone game.

![Actual studio screenshot](screenshot.png)

Built for consideration under [Pollinations quest #20021](https://github.com/pollinations/pollinations/issues/20021). The source repository is private during development. A test version is hosted on Vercel at https://polli-game-studio.vercel.app. No quest submission, approval or prize is claimed.

## Run locally

Requires Node.js 22+.

```sh
npm ci
npm start
```

Open http://127.0.0.1:8080. The three included demos (Neon vault, Sky courier and Orbit runner) are hand-authored. No sign-in, API requests or credits are required for local editing and playing.

## What is implemented

- Versioned GameSpec v1: scenes, bounded objects, top-down and platform movement, patrols, solid collisions, contacts, timed events, key events, flags and rule actions (score, health, removal, velocity, win/lose, next scene).
- Drag objects on the canvas; inspector; visual rule editor; scene creation; JSON import/export; undo/redo and local save.
- Deterministic fixed-step simulation; three scripted smoke-check scenarios. These do not prove arbitrary levels are solvable.
- Pollinations Connect for visitor-approved balance, text creation/remix with validated proposals and explicit acceptance, optional generated JPEG scenery and MP3 objective narration. No automatic paid retries.
- Project JSON and self-contained offline HTML (including attached media), compact URL fragment sharing for smaller projects. Larger projects can use files.
- V2 studio: five tabs, Portuguese/English/Spanish interface with persisted language, collapsible color-coded rules, responsive layout, virtual joystick and fullscreen with fallback.
- Built-in procedural sprites with editable appearance, animated character and item rendering, scenery accents and optional synthesized event sounds; no external art or music is required.

## Security and billing

The runtime interprets bounded validated data. Model responses are never evaluated as JavaScript. URLs, SVG, HTML and unknown fields in executable game specifications are rejected. Media is restricted to bounded JPEG/MP3 data URLs. The user-authorized token is handled by the official Connect component, not included in games, exported files, local project storage, prompts or logs. Generation is blocked when disconnected. The public model catalog is checked before a request. Non-paid-only availability is not unlimited free generation. The final charge can exceed a key's estimated budget. No owner key or backend is used.

See [Pollinations Pay](https://github.com/pollinations/pollinations/blob/main/BRING_YOUR_OWN_POLLEN.md).

## Tests

```sh
npm test
npm run test:browser
```

Browser checks use installed Microsoft Edge on Windows; for CI, set CI=1 after installing Playwright Chromium (`npx playwright install chromium`). The browser test intercepts API requests: text and media fixtures are simulated, not real model outputs; the MP3 fixture tests attachment only, not audio playback. Desktop and mobile screenshots are generated from the actual application (`screenshot.png` and `screenshot-mobile.png`). The mobile test intercepts the external Connect widget script.

## Limitations and next steps

- JavaScript Canvas engine, not a full general-purpose game engine. Only supported primitives are available. Rules can create different worlds and gameplay but arbitrary game genres are not guaranteed.
- Text remix asks the model to preserve unrelated fields; the full proposed JSON is reviewed, not automatically merged as a semantic patch. No guarantee that all unrelated fields remain identical.
- Built-in procedural sprite animation and event sound effects, plus optional generated background and narration; no generated sprite sheets or soundtrack. Large media may exceed portable project limits.
- Scripted tests are not a complete solver, physics engine or human usability study. Mobile layout tested across all five tabs at 390×844, including emulated touch and fullscreen. Physical-device V2 testing and broader browser testing remain pending.
- Real OAuth, inference, audio playback from real API output, actual cost and latency need an explicitly authorized balance and live validation. Public source publication and quest submission require approval. No claim of competitive exclusivity or award.

## License

MIT.
