# Polli Game Studio

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

**Make a world. Change the rules.** A browser-based 2D game studio: describe a world, review the AI's proposed game specification, edit scenes and event-condition-action rules visually, play, and export the editable project or a standalone game.

![Actual studio screenshot](screenshot.png)

Built for consideration under [Pollinations quest #20021](https://github.com/pollinations/pollinations/issues/20021). The owner has authorized an open-source release. The live studio is hosted on Vercel at https://polli-game-studio.vercel.app. No quest submission, approval or prize is claimed.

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

## V4: free guest creation (experimental)

Three clearly separated paths:
- **Free community AI:** direct official AI Horde native chat API, public anonymous key, no visitor account, no private key or server-side proxy. Dynamic candidate list of up to five general-purpose models with advertised JSON-schema, reasoning and prompt-limit features. Ranked by reported queue estimate plus output-time estimate; one queued request, not parallel requests. 512-token cap, reasoning disabled, schema requested (not strict provider enforcement), strict local validation. Poll every five seconds, display reported queue position/processing and elapsed time, cancel with DELETE when a request ID is known, 180-second local timeout, no automatic resubmission. Respect Retry-After if readable, short per-tab cooldown plus provider-enforced limits. Cancellation is best effort; if a submission is lost before its ID arrives, the server may still have queued it. A volunteer worker may see the description; do not send private information.
- **Local generation:** deterministic procedural compiler interprets a limited vocabulary and numeric counts. Works without generation requests or credentials after the studio has loaded. Optional explicit fallback after a failed community request, clearly marked not AI. Never falls back to a paid model. No automatic fallback on user cancellation.
- **Advanced Pollinations:** previous BYOP generation/remix and media remain available with user-authorized balance. Free guest mode generates new games only, not arbitrary remix or AI media. The Quest #20021 explicitly asks for Pollinations models and user balance; guest mode is complementary, acceptance not established.

Compact AI plan describes the gameplay family (adventure/platform/survival/race/combat), theme, layout, hero, difficulty, counts, items and seed; compiler constructs entities/rules and validates full GameSpec. Supported combinations are bounded, not arbitrary engine code or a guarantee of solvability. Model names and availability fluctuate. No claim that all models are equally capable.

Research: [AI Horde anonymous access](https://haidra-org.github.io/AI-Horde/decisions/0035-keep-anonymous-access-on-the-chat-front/), [native chat API](https://haidra-org.github.io/AI-Horde/reference/chat_requests/), [wire examples](https://haidra-org.github.io/AI-Horde/reference/chat_wire_examples/), [OpenRouter free router](https://openrouter.ai/openrouter/free), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), [Groq billing](https://console.groq.com/docs/billing-faqs), [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/). Other free-tier providers not enabled: require owner credentials, account-specific quota/billing verification and durable rate limits before public use; no paid resources provisioned. Vercel Hobby is for personal/non-commercial use; no commercial deployment claimed.

Live diagnostic, 2026-12-03, Node 26.13.1 on RENOVADO, synthetic forest kart prompt: OpenAI-compatible Horde front timed out after 95.016 seconds; initial native JSON-object mode completed in 6.467 seconds but was rejected by local validation. Final native schema request completed successfully in 6.734 seconds with koboldcpp/LFM3-1.7B-Q8_0.gguf. Plan Turbo Valley, forest, rectangle, race, 3 laps, 2 rivals, boost, 4 entities including driver. Native OPTIONS returned HTTP 200 and wildcard CORS; live catalog HTTP 200. These are individual samples, not a latency guarantee or comparative model benchmark. Browser regression uses mocked providers. No Pollinations credits spent by assistant.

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
- Real OAuth, inference, audio playback from real API output, actual cost and latency need an explicitly authorized balance and live validation. Public source release is authorized; quest submission still requires separate approval. No claim of competitive exclusivity or award.

## License

MIT.

## V5 — gameplay quality pass

- New generated race plans use 960×600 worlds, three distinct base circuits with seeded checkpoint variation (8 or 9 checkpoints), momentum/optional drift and lightweight pairwise vehicle separation, local rival avoidance, and a cached road layer with start marking. Old GameSpec and classic vehicle behavior remain supported. Optional validated presentation metadata enables seeded theme scenery and bounded grid BFS for pursuit around obstacles. No rigid-body engine or 3D renderer was integrated.
- In the studio: optional follow camera with race minimap, approximate race rank and simulation speed, three-second countdown for newly generated races, victory/defeat overlay with replay, and opt-in synthesized music. The standalone HTML uses the updated engine but does not include the studio-only camera toggle/countdown/music/overlay.
- Free AI schema unchanged; the compiler produces more varied tracks, additional platform/arena geometry and theme presentation. Automated race controller verifies a possible victory before approval; displays an explicit warning if not verified, or if the genre is not covered. Not a universal solver or human playability score.
- Research: [fixed time step](https://www.gafferongames.com/post/fix_your_timestep/), [graph search](https://www.redblobgames.com/pathfinding/a-star/introduction.html), [Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas), [Phaser physics](https://docs.phaser.io/phaser/concepts/physics), [Three.js WebGL renderer](https://threejs.org/docs/pages/WebGLRenderer). Chose incremental Canvas for backward compatibility. No empirical engine comparison, no FPS measurement on mobile, and no WebGL prototype.
- Local validation: 66/66 unit tests, including 36 generated races (3 layouts × 4 seeds × 3 difficulties; 4 rivals, 3 laps) with a winning reference-controller replay. 33 browser checkpoints include countdown, position HUD, camera toggle and scripted victory/replay. AI requests mocked for browser regressions; no real inference rerun or Pollen spent in this V5 pass. Graphics are still procedural 2D; richer art, more mechanics, full genre playtesting, music listening test and physical-device V5 verification remain pending.

## V5.1 — generation relevance and maze games

Android report 2026-12-03: request "faz um jogo com fases estilo pac man" returned a structurally valid Turbo valley race. The previous fixed race example in the system prompt was a potential bias; the exact reason the remote worker selected race is not proven. The application lacked relevance validation.

- Removed the fixed race example, added bounded multilingual intent matching, request-specific genre/count schema, and local post-response relevance checks. New advanced Pollinations games also check known genre/count constraints; remix retains its existing separate behavior. Ambiguous multi-genre requests may be rejected. This is a heuristic, not universal semantic understanding; unsupported features and vague prompts are not comprehensively verified. No new paid retries or key changes.
- Clear pending proposal on a new request, rejection or dialog cancellation; compare active prompt/project snapshots before presenting a free proposal; separate status messages. Rejected responses do not replace the game. Hide advanced JSON by default. For unspecified plural maze phases, chose three as a default; explicit counts remain bounded by existing plan limits.
- Maze GameSpec extension: solid maze walls, seeded layouts, collecting dots, pursuing ghosts, temporary power dots, contact damage with cooldown, automatic next level after all normal dots, victory after final level. New sprite types, remaining-dot HUD, reference grid-search controller uses actual movement/physics. Maze generator is procedural and has bounded variation, not an exact Pac-Man recreation. Some compact plan fields are irrelevant to a genre and ignored by the compiler.
- Evidence: 76/76 unit tests (including 36 original seeded race cases, five three-stage maze cases and a further 36-case maze matrix), 37/37 Edge/Playwright checkpoints. New browser fixtures explicitly reject a race returned for the reported prompt, accept a three-stage maze, discard an in-flight response after prompt change, and clear proposal on Escape. Actual anonymous Horde request with reported prompt returned a maze plan from koboldcpp/Llama-3.2-3B-Instruct-Q4_K_M in 11879 ms, three stages, two ghosts, title Pac Car; compiler ignored unrelated car/items fields; reference controller won in 3428 total simulated frames. Individual live sample, not latency or semantic accuracy benchmark. Browser API tests mocked. No Pollen spent by assistant. Physical Android retest of this correction remains pending.

## V6–V10 2D evolution candidate (2026-12-03)

**Scope:** keep the application exclusively 2D; no 3D engine or dependencies. Baseline V5.1 is commit 5cae1f5378345cfc4d9b31964978b75ed578ba89. This candidate advances each package but does not declare all roadmap items complete.

### Stability and contracts
- Project identity is isolated at new/open/import/restore boundaries. Undo/redo cannot cross documents. IndexedDB saves are transactions with revision checks; the previous saved revision is recoverable as a copy. One debounced browser-local draft recovery slot is separate from the saved project; recovery opens an independent document. The project envelope v2 wraps GameSpec v1 and accepts legacy raw JSON. Explicit save/export remains recommended; browser quota and eviction still apply.
- Modules: intent.js (bounded language interpretation), project.js (project envelope and recovery), runtime.js (shared keymap/countdown/HUD), playcheck.worker.js (bounded simulation off the UI thread). This is incremental modularization, not a complete TypeScript/Vite/Ajv migration. Manual validation remains authoritative. CI triggers on pull requests and main pushes in addition to manual dispatch; expanded local tests use Edge/Chromium. No Firefox/WebKit or real Android run yet.

### Creation and gameplay
- Numeric words in Portuguese/English/Spanish, explicit counts, simple negation, known unsupported requests, up to eight phases, themed maze backgrounds. Local edit proposals support laps and adding heal/shield/boost, preserve unrelated fields; AI proposal review now includes visual preview. Explicitly bounded, not universal language understanding.
- Composed mechanics: racing plus projectile slowdown (action both fires and drifts); maze adventure with key and portal; optional economy with coins and up to five speed upgrades, wallet carried between phases. The request-specific plan and compiler remain declarative, no model-supplied executable code. Existing games remain compatible. Other combinations, richer enemy strategies, fully procedural graph maps and advanced physics remain future work.
- Playchecks now attempt all six generated families using deterministic reference policies; a timeout or failed replay is not a proof of unsolvability. In diagnostics, generated platform/combat samples did not reach victory with their simple controller. Race, maze, adventure/maze and survival examples did. A universal solver, human balance and fun evaluation remain pending.

### Rendering and portability
- Added procedural coin sprite, simple contact shadows and bounded visual particles. Shared player helper reduces divergence between studio and standalone export; exported HTML has countdown, HUD, item choice, camera and keyboard/touch buttons. Standalone still differs in presentation/audio (not the full studio UI). No 3D.
- Isolated rendering experiment: install pinned versions outside the repo: `npm install --prefix <temp-prefix> --ignore-scripts --no-audit --no-fund pixi.js@8.23.0 phaser@3.90.0`; set POLLI_RENDER_BENCH to that prefix and run `node render-benchmark.cjs`. Same 640x400 scene, moving 16x16 sprites, 20 warmup + 90 measured frames per count/renderer, Edge headless on RENOVADO. Median/p95 CPU render submission ms, 64 sprites: Canvas .1/.2, PixiJS .2/.3, Phaser .2/.3; 512: Canvas .5/.6, PixiJS .3/.5, Phaser .2/.4. rAF median ~6.1 ms all cases. One run per case, timer resolution ~.1ms, not GPU completion, full gameplay FPS, physics or mobile comparison. Keep Canvas in production: current scenes small, standalone exports compact; WebGL renderers candidates for future real-game comparisons. Phaser 3.90 selected for established v3 API, not latest Phaser 4.2.1. No runtime dependency added.
- PWA: versioned precache of local static assets, cache-first, offline play after successful initial load, no caching provider requests/credentials or external login. New versions activate after old tabs close. Vercel configuration adds basic enforced CSP, nosniff, frame restrictions, permissions/referrer policy, and stricter CSP in report-only until OAuth is verified. No claim of full security audit or real OAuth compatibility.

### Evidence and limits
Run `npm test`, `npm run test:browser`, `node render-benchmark.cjs`. No Pollen spent in this candidate; provider calls in browser tests intercepted. No real inference or mobile performance measured. No repository publication or quest submission authorized. See SUBMISSION.md for readiness gates.

## Public 2D release — gameplay validation and optimization

This release remains exclusively 2D. Compared to candidate commit 057efa8:
- Platform compiler caps ledge elevation at a height the existing jump physics can reach, with varied seeded layouts. A reference controller approaches from the side, jumps, lands and reaches the exit. Generated platform campaigns optionally recover to at least 3 health between stages (older projects unaffected).
- Generated combat arenas enable bounded aim assist, respect solid cover and use enemy line of sight. The reference controller routes around obstacles, kites and dodges incoming projectiles. Contact with rival cars in armed races no longer removes player health.
- Local quality selection runs in the existing Web Worker, tests the original plan and at most two alternate seeds, preserves title/theme/difficulty and explicit genre/counts, chooses a variant only if a replay wins. The UI identifies a locally adjusted map. If none wins or the worker times out, the original preview retains the explicit unverified status. This is not proof of universal solvability or fun, and makes no extra AI requests.
- Static sprite cache: at most 128 entries, each at most 128 x 128 pixels, with eviction; cached walls, crates, pellets, coins, potions, ghosts and turrets. Animated objects still render dynamically. Wall shading improved. Reference: [MDN Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas).
- Reproducible `node cache-benchmark.cjs`: actual engine render call CPU submission, 640x400 canvas, 30 warmup and 120 measured frames, five interleaved samples per version on Edge headless (same synthetic static scene). 32 elements median 13.2 ms baseline vs 6.4 ms candidate; 128 elements 60.3 vs 34.0 ms. About 51.5% and 43.6% less CPU submission time respectively. Not GPU completion time, real-device FPS, battery measurement or general speed guarantee.
- New tests exercise 72 additional generated configurations: twelve each for 3-stage platforms, 8-stage platforms, two-enemy combat, four-enemy combat, adventure and survival (four seeds, three difficulties). The 4-enemy matrix needed local seed adjustment in six cases; all other matrices won without alternate selection. The tests use deterministic reference policies; no paid inference. Existing race and maze matrices remain.
- Publication security gate: Gitleaks with redacted output, scan tracked history, npm audit, public metadata review. Author uses GitHub noreply metadata. Secret scanning is not a proof that no secret can exist.
- No real new Pollinations inference in this release; existing authenticated flow remains. No quest submission, reward or approval is claimed. Android physical testing, more complex mechanics, human quality evaluation, full browser coverage, strict CSP enforcement for OAuth and complete modularization remain open.
