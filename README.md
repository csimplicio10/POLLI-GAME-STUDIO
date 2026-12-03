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

Open http://127.0.0.1:8080. The five included demos (Neon vault, Sky courier, Orbit runner, Turbo Circuit and Guardian Arena) are hand-authored. No sign-in, API requests or credits are required for local editing and playing.

## What is implemented

- Versioned GameSpec v1: scenes, bounded objects, top-down and platform movement, patrols, solid collisions, contacts, timed events, key events, flags and rule actions (score, health, removal, velocity, win/lose, next scene).
- Drag objects on the canvas; inspector; visual rule editor; scene creation; JSON import/export; undo/redo and local save.
- Deterministic fixed-step simulation; three scripted smoke-check scenarios. These do not prove arbitrary levels are solvable.
- Pollinations Connect for visitor-approved balance, text creation/remix with validated proposals and explicit acceptance, optional generated JPEG scenery and MP3 objective narration. No automatic paid retries.
- Project JSON and self-contained offline HTML (including attached media), compact URL fragment sharing for smaller projects. Larger projects can use files.
- V2 studio: five tabs, Portuguese/English/Spanish interface with persisted language, collapsible color-coded rules, responsive layout, virtual joystick and fullscreen with fallback.
- Built-in procedural sprites with editable appearance, animated character and item rendering, scenery accents and optional synthesized event sounds; no external art or music is required.
- V3: top-down vehicles with acceleration and off-track slowdown, ordered checkpoints and laps, waypoint rivals, chasers and ranged enemies, aimed projectiles, enemy health and clear events, healing/shield/boost inventory, editable mechanic settings and seven local mechanics recipes with proposal review.
- IndexedDB multi-project library; save updates the selected project, Save as new creates another, old localStorage save remains recoverable. No automatic deletion or cloud sync.
- Localized, bounded API diagnostics for HTTP errors, text errors and error messages embedded in successful chat responses; no retries, no increase of key budget. Invalid proposals preserve the current project.
- Cached procedural backgrounds, indexed contact rules, preclassified event rules, bounded projectiles, and stopping animation updates after terminal states.

## Security and billing

The runtime interprets bounded validated data. Model responses are never evaluated as JavaScript. URLs, SVG, HTML and unknown fields in executable game specifications are rejected. Media is restricted to bounded JPEG/MP3 data URLs. The user-authorized token is handled by the official Connect component, not included in games, exported files, local project storage, prompts or logs. Generation is blocked when disconnected. The public model catalog is checked before a request. Non-paid-only availability is not unlimited free generation. The final charge can exceed a key's estimated budget. No owner key or backend is used.

See [Pollinations Pay](https://github.com/pollinations/pollinations/blob/main/BRING_YOUR_OWN_POLLEN.md).

## Tests

```sh
npm test
npm run test:browser
```

Browser checks use installed Microsoft Edge on Windows; for CI, set CI=1 after installing Playwright Chromium (`npx playwright install chromium`). The browser test intercepts API requests: text and media fixtures are simulated, not real model outputs; the MP3 fixture tests attachment only, not audio playback. Desktop and mobile screenshots are generated from the actual application (`screenshot.png` and `screenshot-mobile.png`). The mobile test intercepts the external Connect widget script.

## Research and performance

Reviewed [Phaser physics](https://docs.phaser.io/phaser/concepts/physics), [Matter physics](https://docs.phaser.io/phaser/concepts/physics/matter), [Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas), [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API), and [Pollinations API errors](https://gen.pollinations.ai/docs). Kept the existing Canvas engine to preserve portable offline games; adopted IndexedDB and cached background rendering. No Phaser/Matter integration or head-to-head benchmark claimed.

Run `node benchmark.cjs` in a Git checkout containing V2 commit f8097a9. Local Node v26.13.1 / Windows RENOVADO, three warmups and seven interleaved measured runs per scenario. Median simulation CPU time, not FPS: five entities/no rules, 6000 frames V2 0.9744 ms vs V3 2.7901 ms; 141 entities/70 contact rules, 600 frames V2 44.6456 ms vs V3 40.2399 ms. Dense case improved about 9.9%, simple case regressed; no general performance improvement claimed. No GPU or mobile frame-time benchmark.

Final local validation: 47/47 Node tests, 25/25 browser checkpoints (Edge, emulated touch and mocked API). Full directional race and combat winning replays in unit tests; offline test uses legacy demo. No real paid requests made by the assistant.

## Limitations and next steps

- JavaScript Canvas engine, not a full general-purpose game engine. Only supported primitives are available. Rules can create different worlds and gameplay but arbitrary game genres are not guaranteed.
- Text remix asks the model to preserve unrelated fields; the full proposed JSON is reviewed, not automatically merged as a semantic patch. No guarantee that all unrelated fields remain identical.
- Built-in procedural sprite animation and event sound effects, plus optional generated background and narration; no generated sprite sheets or soundtrack. Large media may exceed portable project limits.
- Scripted tests are not a complete solver, physics engine or human usability study. Mobile layout tested across all five tabs at 390×844, including emulated touch and fullscreen. User screenshots confirmed V2 rendering on Android; V3 physical-device gameplay and broader browser testing remain pending.
- Race is 2D directional arcade steering, not a 3D kart simulator. Rivals follow waypoints; enemy chasers/shooters use direct pursuit, not obstacle-aware pathfinding. Combat and item mechanics are bounded presets, not arbitrary RPG systems. The mechanics assistant uses deterministic recipes and validated proposals, not a separate model. Local storage depends on browser quota/eviction; export backups. Legacy restore is available but explicit migration with a real previous save was not independently tested.
- Real OAuth, inference, audio playback from real API output, actual cost and latency need an explicitly authorized balance and live validation. Public source publication and quest submission require approval. No claim of competitive exclusivity or award.

## License

MIT.
