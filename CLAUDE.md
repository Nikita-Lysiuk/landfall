# Landfall

A portfolio you play: sail a boat between islands, each island shows something.
Vite, React Three Fiber, TypeScript, TSL shaders on `WebGPURenderer`.

Read `docs/concept.md` first: it holds the idea and the settled decisions. New
decisions go there, dated notes go to `docs/discussion-log.md`. Docs, code and
commits are in English.

## Commands

`bun dev`, `bun typecheck`, `bun run build`. Package manager is Bun, not pnpm or npm.

## How we work together

You write the code. I want to know the codebase without typing it. The risk is
that I stop understanding it, so write code I can follow.

- Before non-trivial code, show the shape first: which files, which types,
  which functions, one screen at most. Wait for my OK. Trivial and already
  decided work: just do it.
- **Stop and ask** when a change adds a new system or dependency, or changes
  a type other folders depend on.
- Don't write more than 200-300 lines of code in one response. If a request
  needs more, propose how to split it.
- Small steps. I should be able to see each one in the browser.
- Short answers. I ask when I need more.
- Prefer the common Three.js or R3F way over a clever one. If you deviate, say
  why in one sentence.
- Claims about Three.js behavior need evidence: a path in
  `node_modules/three/src` or a docs link. TSL changes between releases.
- Show evidence, not assurances: the command you ran and what it returned.
- If you corrected the same thing twice, stop and say the approach is wrong.
- Don't mention yourself in commits or pull requests: no `Co-Authored-By`, no
  session links, no "Generated with" lines.

## Architecture

The simplest thing that works. No speculative abstractions, no interface
without a second implementation.

- **Folders by domain, not by layer**: `src/boat/`, `src/ocean/`,
  `src/camera/`. Each future island gets its own folder in `src/islands/`.
- **Composition**: `app/App.tsx` is thin glue between the domains. No ECS.
- **Dependencies go one way.** `app` knows every domain. `boat` may use
  `input` and `shared`, and knows nothing about `ocean` or `camera`. What
  follows the boat gets it as a `target` prop.
- **Logic without Three.js**: movement is a plain function over plain data
  (`boat/stepBoat.ts`), so physics can replace it without touching the rest.
- A type used by one file stays in that file.
- Small files, one job each.

## React Three Fiber

- React builds the scene. Anything that changes every frame lives in a ref and
  is updated in `useFrame`. Never call `setState` there.
- Don't allocate vectors or materials inside `useFrame`.
- Scale movement by `delta`, so it doesn't depend on the frame rate.

## Shaders

- TSL only. GLSL strings don't work with `WebGPURenderer`.
- One material per file, with tuning numbers as named constants at the top.
- Lit objects use `shared/toonMaterial.ts`. It expects exactly one white light
  of intensity 1.
- Check both WebGPU and the WebGL2 fallback after a shader change.
- Water covers the whole screen, so noise per pixel is expensive. Draw patterns
  into a small tile, like `ocean/foamTile.ts` does 12 times per second. Measure at retina resolution with
  the frame limit off; a capped 60 fps hides problems.

## Models

- Sources live in `models/<name>/<name>.blend`, exports in `public/models/`.
- Colours are vertex colours, no image textures. Bow or front points to +Z.
- Moving parts are separate named objects with the pivot in the right place.
  Code finds them by name, so renaming one in Blender breaks the site.
- `boat.blend` contains its build scripts as text blocks. `boat_parts` rebuilds
  the boat and overwrites manual edits; `boat_export` writes the `.glb`.

## Comments and tests

- Comments are the exception. One line above a declaration, never inside a
  function body, never restating the code.
- Checking in the browser is the default. Add a unit test only for logic with
  rules or numbers that broke once or will be rewritten often.
