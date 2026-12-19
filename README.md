# The Spiral — Demon Hunters Atlas & Living Lore Book

An interactive, zero-dependency worldbuilding wiki, cartographic atlas, chapter chronicle, and authoring workbench built for GitHub Pages. Preserves **100% of canonical lore** extracted from **`Demon_Hunters_4.docx`** (`Canon` badge, **129** deeply enriched entries) alongside an expansive, non-contradictory **Expanded Codex** (`Expanded` badge, **816** new entries)—forming a **945-entry, 107,112-word living lore book** (`1,324 KB` JSON, **zero orphans**, **zero duplicate paragraphs**) ready for writing new stories and running campaigns.

## Codex Scale & Structure

| Category | Total | Canon | Expanded | Prose Words | Highlights |
| --- | ---: | ---: | ---: | ---: | --- |
| **Locations** | **120** | 16 | 104 | 17,062 | **The Eye** (#1, ~85,000), **Ashenburg** (#2, ~42,000), **Oakhaven** (#3, ~24,000), **Ironhearth** (#4, ~18,500), **Harrowgate**, **Chainmarket of Khor**, all Three Arms & Beyond |
| **Factions & Lineages** | **65** | 10 | 55 | 7,687 | House Solvane, noble houses (Ashgar, Paxis, Westford, Velen, Marlowe, Thorne, Kestrel, Corvin, Bracken, Greymoor, Halden, Verne, Varin, Dorn, Calder, extinct Sylvane), Bell Wardens, Quarry Brotherhood, Barge Masters, Ash Monks, Millers' Syndicate, Cinder Riders, Lantern Smiths, Stone Surveyors, Salt Smugglers, Khor Corsairs, Silent Bailiffs, Amber Court, Hollow Choir |
| **People & Named Demons** | **280** | 33 | 247 | 26,643 | Expanded **House Solvane** royal tree + **Varin / Dorn / Calder / Sylvane** lineages, **all 7 Royal Knights**, 16 ancient legends, 42+ named demons & wind/desert anomalies, 100+ living mortal NPCs |
| **Chronicle Events** | **160** | 20 | 140 | 12,792 | Spanning all 6 eras from *Before Kan and Shah* and *The Age of Crowns* through *Lakeshore & The Council* |
| **Codex Lore Articles** | **90** | 11 | 79 | 18,392 | Demon bestiary, Amber Court desert law, Hollow Choir acoustics, pyre rites, Cinder-Rider relays, reef smuggling, mill law, extinct House Sylvane, counterfeit seals, winter larders, roof runners, bridge tolls, mountain rescue, orphan wards, poisons, salvage law, campaign guide & unsolved mysteries ledger |
| **Weapons & Relics** | **155** | 14 | 141 | 11,140 | All **7 original Enchanted Weapons** (*Lightning Sword* remains the sole longsword) + **Revenge** (the 8th), regalia, shards, ancient tools, guild gauges, relay gear, smuggler rigs, Amber Court seals & keepsakes |
| **Story Chapters & Chronicles** | **75** | 25 | 50 | 13,396 | All **25 canonical chapters** (Arcs I–IV, 24 deepened + exact `council-3` opening fragment) + **50 Expanded Historical Chronicles** (*Tales of the Spiral*, `Chronicle I` – `Chronicle L`) |

## Features

- **Interactive Map of The Spiral (`#/map`)** — A shaded Archimedean mountain spiral with **120 collision-free pins** across **The Eye**, **The Heartland**, **First Arm**, **Second Arm**, **Third Arm**, and **Beyond the Spiral**. Includes pan/zoom, layer toggles, **Measure Distance**, **Coordinate Pin Inspector**, and slide-over **Location Dossiers**.
- **Cross-Linked Encyclopedia (`#/wiki`)** — Filterable by category, **Spiral Turn**, and **Source** (*All Sources*, *Manuscript Canon*, *Expanded Codex*). Features 17 custom SVG heraldic emblems across 7 shield patterns, **interactive multi-generation SVG Genealogy Trees** (with symmetric marriage/descent alignment), **Notable Members** rosters, clickable `[[type:id]]` links, and automatic **Referenced In** backlinks (zero orphaned records across all 945 entries).
- **Historical Timeline (`#/timeline`)** — Six eras from *Before Kan and Shah — The Old Way* and *The Truce* through *The Age of Crowns & The Seven Seals*, *Recent Decades & Scars*, *Ashenburg & Shadowcliff*, and *Lakeshore & The Council* (**160 chronicle events**).
- **Stories & Chronicles (`#/stories`)** — All 25 canonical chapters across Arcs I–IV plus a dedicated **Chronicles · Tales of the Spiral** tab featuring **50 bespoke historical short stories**.
- **Author's Instruments (`#/instruments`)** — **Spiral Travel & Route Calculator**, **World Ledger & Live Integrity Auditor** (tracking both Canon and Expanded counts), and **Lore Entry JSON Builder**.
- **Global Omnisearch (`Ctrl/Cmd+K`)**, **Spoiler Shield**, & **Dual Archival Themes** (*Illuminated Parchment* and *Archivist's Lamp*).

## Validation & Local Preview

```bash
node tools/validate-lore.mjs
python3 -m http.server 8000
```

Hosted directly from branch `main` (`/`) on GitHub Pages with `.nojekyll` enabled: [https://davidseelmann.github.io/Caan/](https://davidseelmann.github.io/Caan/).
