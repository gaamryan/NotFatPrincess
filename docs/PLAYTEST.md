# Private development playtest
From a clean checkout of the `meadow-river-vertical-slice` branch:
```sh
npm install
npm run dev
```
Open http://localhost:5173/review.html. The menu links to Meadow River, Harvest Keep, the slash lab and the royal model review. Controls are displayed on each playtest page. If Vite chooses another port, use the URL printed in the terminal.

Meadow is the playable AI match. Harvest is a one-player art/traversal rehearsal with destructible local barriers, cake wagon and Pumpkinstein; no multiplayer scoring or network play. Neither is a final production build.

Build: `npm run build`. Test all simulation checks: `node --experimental-strip-types --test tests/meadow.test.mjs tests/harvest.test.mjs`.

A standalone prebuilt playtest export can serve the generated pages/assets locally. It requires Node.js; no dependency install is required for the prebuilt export. It is not a public deployment.
