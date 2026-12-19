# The Spiral — Demon Hunters Atlas & Living Lore Book

An interactive, zero-dependency worldbuilding wiki, cartographic atlas, chapter chronicle, and authoring workbench built for GitHub Pages. Preserves **100% of canonical lore** extracted from **`Demon_Hunters_4.docx`** (`Canon` badge, **129** deeply enriched entries) alongside an expansive, non-contradictory **Expanded Codex** (`Expanded` badge, **1,031** new entries)—forming a **1,160-entry, 117,130-word living lore book** (`1,505 KB` JSON, **zero orphans**, **zero duplicate paragraphs**) ready for writing new stories and running campaigns.

## Codex Scale & Structure

| Category | Total | Canon | Expanded | Prose Words | Highlights |
| --- | ---: | ---: | ---: | ---: | --- |
| **Locations** | **145** | 16 | 129 | 17,956 | **The Eye** (#1, ~85,000), **Ashenburg** (#2, ~42,000), **Oakhaven** (#3, ~24,000), **Ironhearth** (#4, ~18,500), **Harrowgate**, **Chainmarket of Khor**, all Three Arms & Beyond |
| **Factions & Lineages** | **80** | 10 | 70 | 8,408 | House Solvane, noble houses (Ashgar, Paxis, Westford, Velen, Marlowe, Thorne, Kestrel, Corvin, Bracken, Greymoor, Halden, Verne, Varin, Dorn, Calder, Rowan, Mercer, Brennan, extinct Sylvane), Bell Wardens & Founders, Wax Chandlers, Apothecary Circle, Timber Floaters, Bridge Masons, Mule-Drovers, Road-Wardens, Glass-Blowers, Khor Dhow Factors, Ash Judges, Mist-Weavers, Steppe Falconers & more |
| **People & Named Demons** | **340** | 33 | 307 | 28,435 | Expanded **House Solvane** royal tree + **Varin / Dorn / Calder / Rowan / Mercer / Brennan / Sylvane** lineages, **all 7 Royal Knights**, 26 ancient legends, 52+ named demons & coastal/wind/desert anomalies, 125+ living mortal NPCs |
| **Chronicle Events** | **200** | 20 | 180 | 14,393 | Spanning all 6 eras from *Before Kan and Shah* and *The Age of Crowns* through *Lakeshore & The Council* |
| **Codex Lore Articles** | **110** | 11 | 99 | 20,823 | Demon bestiary, Amber Court desert law, Ash Judges, Mist-Weavers, Hollow Choir acoustics, pyre rites, orchards & cider, wax seals, bell-founding, log-driving, cloth trade, mule-droving, stone arches, spice dhows, glass-blowing, steppe falconry, apothecary cloisters, slate roofing, road-wardens, horse fairs, parley, hidden capital cellars & unsolved mysteries ledger |
| **Weapons & Relics** | **195** | 14 | 181 | 12,241 | All **7 original Enchanted Weapons** (*Lightning Sword* remains the sole longsword) + **Revenge** (the 8th), regalia, shards, ancient tools, foundry gauges, relay gear, smuggler rigs, Amber Court & Ash Judges relics & keepsakes |
| **Story Chapters & Chronicles** | **90** | 25 | 65 | 14,874 | All **25 canonical chapters** (Arcs I–IV, 24 deepened + exact `council-3` opening fragment) + **65 Expanded Historical Chronicles** (*Tales of the Spiral*, `Chronicle I` – `Chronicle LXV`) |

## Features

- **Interactive Map of The Spiral (`#/map`)** — A shaded Archimedean mountain spiral with **145 collision-free pins** across **The Eye**, **The Heartland**, **First Arm**, **Second Arm**, **Third Arm**, and **Beyond the Spiral**. Includes pan/zoom, layer toggles, **Measure Distance**, **Coordinate Pin Inspector**, and slide-over **Location Dossiers**.
- **Cross-Linked Encyclopedia (`#/wiki`)** — Filterable by category, **Spiral Turn**, and **Source** (*All Sources*, *Manuscript Canon*, *Expanded Codex*). Features 17 custom SVG heraldic emblems across 7 shield patterns, **interactive multi-generation SVG Genealogy Trees** (with symmetric marriage/descent alignment), **Notable Members** rosters, clickable `[[type:id]]` links, and automatic **Referenced In** backlinks (zero orphaned records across all 1,160 entries).
- **Historical Timeline (`#/timeline`)** — Six eras from *Before Kan and Shah — The Old Way* and *The Truce* through *The Age of Crowns & The Seven Seals*, *Recent Decades & Scars*, *Ashenburg & Shadowcliff*, and *Lakeshore & The Council* (**200 chronicle events**).
- **Stories & Chronicles (`#/stories`)** — All 25 canonical chapters across Arcs I–IV plus a dedicated **Chronicles · Tales of the Spiral** tab featuring **65 bespoke historical short stories**.
- **Author's Instruments (`#/instruments`)** — **Spiral Travel & Route Calculator**, **World Ledger & Live Integrity Auditor** (tracking both Canon and Expanded counts), and **Lore Entry JSON Builder**.
- **Global Omnisearch (`Ctrl/Cmd+K`)**, **Spoiler Shield**, & **Dual Archival Themes** (*Illuminated Parchment* and *Archivist's Lamp*).

## Validation & Local Preview

```bash
node tools/validate-lore.mjs
python3 -m http.server 8000
```

Hosted directly from branch `main` (`/`) on GitHub Pages with `.nojekyll` enabled: [https://davidseelmann.github.io/Caan/](https://davidseelmann.github.io/Caan/).
