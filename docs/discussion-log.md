# Discussion log

## 2026-12-18 — first discussion (held in the egypt_adventure repo)

- Owner described the idea: boat, sea, unique islands with info, a hut leading to a room of early projects,
  a computer whose screen runs Egypt Adventure in the browser.
- Claude suggested: decide the essential experience first (Schell, Lens of Essential Experience); give visitors a
  quick path past the game. Owner: will be handled later, in this repo.
- Stack agreed: Three.js + TS + Rapier; Bevy stays for the game v2, not the site.
- Game embedding agreed: Emscripten + xterm.js; the computer model is decoration, the screen is the terminal.
  The web build lives on branch `genesis-web` in the game repo and gets copied here later.
- Audience: everyone, mostly game studios, but mainly a personal place for memories.
- Islands: not discussed yet.
- Blender: owner knows a bit, forgot most; wants to learn along the way.
- Mobile: simplified version.
- Domain / deadline: not important yet.
- Decision: portfolio topics are discussed only in this repo from now on.

## 2026-12-22 — boat model, stack details, first water

- Boat: toy-like sloop (short, wide, slightly oversized details) with adventure props: barrels, chest, map, spyglass.
  Source is `models/boat/boat.blend`, the site loads `public/models/boat.glb`.
- Owner asked about Rust + wgpu, ECS and glTF animations; the outcome is in the table in `concept.md`.
- `stepBoat` is a plain function without Three.js, so Rapier can replace it later.
- Water pattern follows https://www.youtube.com/watch?v=OQcUUC0o-qo: two Voronoi "distance to edge" layers that morph
  at 12 fps on purpose. The surface itself is still flat. Corals, waves and physics come later.
- Owner wants to know the code but not write it. The working rules are in `CLAUDE.md`.
- Boat foam follows https://www.youtube.com/watch?v=uOXagWeOAv4: noise sampled along the distance to the hull gives
  broken rings that travel outwards. Owner tuned the numbers in the browser with temporary sliders, removed afterwards.
- Next idea: rocks with the same ripples (distance baked into vertex colours in Blender) and a third, darker toon tone.
