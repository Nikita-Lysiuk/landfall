# Concept

Status: first playable step. The boat sails with WASD over an animated cartoon sea.

## The idea

A portfolio site you **play**, inspired by Bruno Simon's portfolio (https://bruno-simon.com), where you drive a car
through a 3D world.

- The visitor sails a **boat on the sea** between **islands**.
- **Every island is unique** and designed separately. Each carries its own information.
- One island has a **hut** you can enter. Entering leads to a **separate page / room** full of early projects.
- In the room stands a **desk with a computer**. The computer is decoration; its **screen hosts a terminal
  (xterm.js)** where the visitor can play **Egypt Adventure** — the owner's first big game, a C++ console roguelike
  written at university, compiled to WebAssembly.
- Later, a second screen can run Egypt Adventure v2 (planned rewrite, possibly Rust/Bevy → wasm), showing progress
  from the first rough version to the finished game.

## Why

- A place for everyone, mostly game studios — but first of all **for the owner**: somewhere to come back to,
  a home for memories of early projects.

## Agreed so far

| Topic | Decision |
|-------|----------|
| World stack | Vite + React Three Fiber + TypeScript. Rapier for physics later. |
| Shaders | TSL with `WebGPURenderer`; it falls back to WebGL2 on its own. |
| Architecture | Folders by domain, composition, no ECS: there is one boat and a few islands. |
| Rust | Not for the site. Rapier already is Rust compiled to wasm; own Rust goes to Egypt Adventure v2. |
| Animation | Boat parts move in code, because they depend on speed and steering. glTF clips for characters and one-off events. |
| Art direction | Stylized: flat vertex colours, no image textures, violet shadows, Caribbean turquoise water. |
| Not Bevy for the site | wasm bundle is several MB even optimized; slow first load hurts a portfolio. |
| Boat physics | No real water simulation: simple buoyancy + shader waves are enough. |
| Mobile | Simplified version. |
| Egypt Adventure in the hut | Built in the game repo on branch `genesis-web` (Emscripten + xterm.js), then copied here. |

## Open (to be discussed in this repo)

- Fast path for visitors who don't want to play ("skip" to contacts/projects).
- The list of islands and what each one shows.
- Domain, hosting, deadline (not important yet).

## Related

- Game repo: `~/dev/egypt_adventure` (task EA-1 there tracks the web build of the game).
