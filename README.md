# The Spiral — Demon Hunters Atlas & Living Lore Book

An interactive, zero-dependency worldbuilding wiki, cartographic atlas, chapter chronicle, and authoring workbench built for GitHub Pages. Preserves **100% of canonical lore** extracted from **`Demon_Hunters_4.docx`** (`Canon` badge, **129** deeply enriched entries) alongside an expansive, non-contradictory **Expanded Codex** (`Expanded` badge, **368** new entries)—forming a **497-entry, ~51,800-word living lore book** ready for writing new stories and running campaigns.

## Codex Scale & Structure

| Category | Total | Canon | Expanded | Highlights |
| --- | ---: | ---: | ---: | --- |
| **Locations** | **71** | 16 | 55 | **The Eye** (#1, ~85,000), **Ashenburg** (#2, ~42,000), **Oakhaven** (#3, ~24,000), **Ironhearth** (#4, ~18,500), **Harrowgate**, **Chainmarket of Khor**, all Three Arms & Beyond |
| **Factions & Lineages** | **34** | 10 | 24 | House Solvane, regional houses, Royal Guard, Sun-Dial, Ashen Watch, Lantern Guild, Ironwright Conclave, Gilded Ledger, Night-Lanterns, Red-Road Outlaws, Tourney Brotherhood, Vault-Seekers, Souled courts |
| **People & Named Demons** | **155** | 33 | 122 | **6-generation House Solvane royal family tree** (23 interconnected royals), **all 7 Royal Knights**, regional noble families, 24 named demons & Elder Wood anomaly, 50+ vivid mortal NPCs |
| **Chronicle Events** | **75** | 20 | 55 | Spanning 6 eras from *Before Kan and Shah* and *The Age of Crowns* through *Lakeshore & The Council* |
| **Codex Lore Articles** | **46** | 11 | 35 | Complete demon bestiary, kingdom governance, economy & drought, taverns, tourneys, court intrigue, crime/prisons, dreams, alchemy, burial pyres, espionage, 15 campaign hooks, and unsolved mysteries ledger |
| **Weapons & Relics** | **73** | 14 | 59 | All **7 original Enchanted Weapons** (*Lightning Sword* remains the sole longsword) + **Revenge** (the 8th), regalia & accessories, Shards, demonic trophies, manuscripts & keepsakes |
| **Story Chapters & Chronicles** | **43** | 25 | 18 | All **25 canonical chapters** (Arcs I–IV, including `council-3`'s exact opening fragment) + **18 Expanded Historical Chronicles** (*Tales of the Spiral*) |

## Features

- **Interactive Map of The Spiral (`#/map`)** — A shaded Archimedean mountain spiral with **71 collision-free pins** across **The Eye**, **The Heartland**, **First Arm**, **Second Arm**, **Third Arm**, and **Beyond the Spiral**. Includes pan/zoom, layer toggles, **Measure Distance**, **Coordinate Pin Inspector**, and slide-over **Location Dossiers**.
- **Cross-Linked Encyclopedia (`#/wiki`)** — Filterable by category, **Spiral Turn**, and **Source** (*All Sources*, *Manuscript Canon*, *Expanded Codex*). Features 17 custom SVG heraldic emblems across 7 shield patterns, **interactive multi-generation SVG Genealogy Trees** (with symmetric marriage/descent alignment), **Notable Members** rosters, clickable `[[type:id]]` links, and automatic **Referenced In** backlinks (zero orphaned records across the entire codex).
- **Historical Timeline (`#/timeline`)** — Six eras from *Before Kan and Shah — The Old Way* and *The Truce* through *The Age of Crowns & The Seven Seals*, *Recent Decades & Scars*, *Ashenburg & Shadowcliff*, and *Lakeshore & The Council*.
- **Stories & Chronicles (`#/stories`)** — All 25 canonical chapters across Arcs I–IV plus a dedicated **Chronicles · Tales of the Spiral** tab featuring 18 atmospheric historical short stories.
- **Author's Instruments (`#/instruments`)** — **Spiral Travel & Route Calculator**, **World Ledger & Live Integrity Auditor** (tracking both Canon and Expanded counts), and **Lore Entry JSON Builder**.
- **Global Omnisearch (`Ctrl/Cmd+K`)**, **Spoiler Shield**, & **Dual Archival Themes** (*Illuminated Parchment* and *Archivist's Lamp*).

## Validation & Local Preview

```bash
node tools/validate-lore.mjs
python3 -m http.server 8000
```

Hosted directly from branch `main` (`/`) on GitHub Pages with `.nojekyll` enabled: [https://davidseelmann.github.io/Caan/](https://davidseelmann.github.io/Caan/).
