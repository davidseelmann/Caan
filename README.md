# The Spiral — Demon Hunters Atlas & Living Codex

An interactive, zero-dependency worldbuilding wiki, cartographic atlas, chapter chronicle, and authoring workbench built for GitHub Pages. All lore, places, factions, characters, weapons, rules, events, and chapter beats are extracted directly from **`Demon_Hunters_4.docx`** (`100% canon`, zero placeholders).

## Features

- **Interactive Map of The Spiral (`#/map`)** — A shaded Archimedean mountain spiral with **The Eye** at the center, **The Heartland** (Ashenburg), **The First Arm** (Elder Wood, Mount Umbra, Shadowcliff Castle, Lakeshore, Mirror Lake), **The Second Arm** (Wooltown), **The Third Arm** (Lodgetown), and legendary outer lands (**The Dreadthorn**, **The Glass Wastes**, **The Bone Cathedral**, **The Celestial Falls**). Includes pan/zoom, layer toggles, **Measure Distance**, **Coordinate Pin Inspector**, and slide-over **Location Dossiers**.
- **Cross-Linked Encyclopedia (`#/wiki`)** — Filterable directory and article pages for Locations, People & Named Demons, Factions & Lineages, Codex Lore, and Weapons & Relics—complete with inline **SVG heraldry shields**, **Notable Members** rosters, interactive **SVG Genealogy Trees**, infoboxes, clickable `[[type:id]]` links, and automatic **Referenced In** backlinks.
- **Historical Timeline (`#/timeline`)** — Five canonical eras from *Before Kan and Shah — The Old Way* and *The Truce* through *Ashenburg*, *Shadowcliff Castle*, *Lakeshore*, and *The Council*.
- **Chapter Chronicle (`#/stories`)** — All **25 chapters** across **Arc I: Ashenburg (Parts 1–4)**, **Arc II: Shadowcliff Castle (Parts 1–8)**, **Arc III: Lakeshore (Parts 1–10)**, and **Arc IV: The Council (Parts 1–3, noting Part 3 is an opening fragment)** with Arc tabs, chapter pills, Prev/Next navigation, companion sidebar, and **Spoiler Shield** filtering.
- **Author's Instruments (`#/instruments`)** — **Spiral Travel & Route Calculator** (Crow-flies vs. King's Road vs. Mountain Cut vs. Royal Knight Flight), **World Ledger & Live Integrity Auditor**, and **Lore Entry JSON Builder**.
- **Global Omnisearch (`Ctrl/Cmd+K`)** & **Dual Archival Themes** (*Illuminated Parchment* and *Archivist's Lamp*).

## Validation & Local Preview

```bash
node tools/validate-lore.mjs
python3 -m http.server 8000
```

Hosted directly from branch `main` (`/`) on GitHub Pages with `.nojekyll` enabled: [https://davidseelmann.github.io/Caan/](https://davidseelmann.github.io/Caan/).
