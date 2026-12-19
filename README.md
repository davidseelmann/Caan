# The Spiral — Demon Hunters Atlas & Living Lore Book

An interactive, zero-dependency worldbuilding wiki, cartographic atlas, chapter chronicle, and authoring workbench built for GitHub Pages. Preserves **100% of canonical lore** extracted from **`Demon_Hunters_4.docx`** (`Canon` badge, **129** deeply enriched entries) alongside an expansive, non-contradictory **Expanded Codex** (`Expanded` badge, **606** new entries)—forming a **735-entry, 92,191-word living lore book** (`1,111 KB` JSON, **zero orphans**, **zero duplicate paragraphs**) ready for writing new stories and running campaigns.

## Codex Scale & Structure

| Category | Total | Canon | Expanded | Prose Words | Highlights |
| --- | ---: | ---: | ---: | ---: | --- |
| **Locations** | **95** | 16 | 79 | 15,243 | **The Eye** (#1, ~85,000), **Ashenburg** (#2, ~42,000), **Oakhaven** (#3, ~24,000), **Ironhearth** (#4, ~18,500), **Harrowgate**, **Chainmarket of Khor**, all Three Arms & Beyond |
| **Factions & Lineages** | **50** | 10 | 40 | 6,545 | House Solvane, noble houses (Ashgar, Paxis, Westford, Velen, Marlowe, Thorne, Kestrel, Corvin, Bracken, Greymoor, Halden, Verne), Bell Wardens, Quarry Brotherhood, Barge Masters, Ash-Smiths, Whisper Brokers, Crown Archivists, Souled courts |
| **People & Named Demons** | **225** | 33 | 192 | 23,033 | Expanded **House Solvane** royal family tree (~35 interconnected royals), **all 7 Royal Knights**, regional noble families, 8 ancient legends, 32+ named demons & Elder Wood anomaly, 80+ living mortal NPCs |
| **Chronicle Events** | **120** | 20 | 100 | 10,873 | Spanning all 6 eras from *Before Kan and Shah* and *The Age of Crowns* through *Lakeshore & The Council* |
| **Codex Lore Articles** | **70** | 11 | 59 | 15,319 | Complete demon bestiary, kingdom governance, economy & drought, royal doctrine, heraldry, deep shafts, rivers, Longfrost, illusions, herbarium, geology, astronomy, eighth-blade omens, Council Ring protocol, campaign guide, lost expeditions, and unsolved mysteries ledger |
| **Weapons & Relics** | **115** | 14 | 101 | 9,692 | All **7 original Enchanted Weapons** (*Lightning Sword* remains the sole longsword) + **Revenge** (the 8th), regalia, shards, ancient tools, guild gear, espionage tools, manuscripts & keepsakes |
| **Story Chapters & Chronicles** | **60** | 25 | 35 | 11,486 | All **25 canonical chapters** (Arcs I–IV, 24 deepened + exact `council-3` opening fragment) + **35 Expanded Historical Chronicles** (*Tales of the Spiral*) |

## Features

- **Interactive Map of The Spiral (`#/map`)** — A shaded Archimedean mountain spiral with **95 collision-free pins** across **The Eye**, **The Heartland**, **First Arm**, **Second Arm**, **Third Arm**, and **Beyond the Spiral**. Includes pan/zoom, layer toggles, **Measure Distance**, **Coordinate Pin Inspector**, and slide-over **Location Dossiers**.
- **Cross-Linked Encyclopedia (`#/wiki`)** — Filterable by category, **Spiral Turn**, and **Source** (*All Sources*, *Manuscript Canon*, *Expanded Codex*). Features 17 custom SVG heraldic emblems across 7 shield patterns, **interactive multi-generation SVG Genealogy Trees** (with symmetric marriage/descent alignment), **Notable Members** rosters, clickable `[[type:id]]` links, and automatic **Referenced In** backlinks (zero orphaned records across all 735 entries).
- **Historical Timeline (`#/timeline`)** — Six eras from *Before Kan and Shah — The Old Way* and *The Truce* through *The Age of Crowns & The Seven Seals*, *Recent Decades & Scars*, *Ashenburg & Shadowcliff*, and *Lakeshore & The Council* (**120 chronicle events**).
- **Stories & Chronicles (`#/stories`)** — All 25 canonical chapters across Arcs I–IV plus a dedicated **Chronicles · Tales of the Spiral** tab featuring **35 bespoke historical short stories**.
- **Author's Instruments (`#/instruments`)** — **Spiral Travel & Route Calculator**, **World Ledger & Live Integrity Auditor** (tracking both Canon and Expanded counts), and **Lore Entry JSON Builder**.
- **Global Omnisearch (`Ctrl/Cmd+K`)**, **Spoiler Shield**, & **Dual Archival Themes** (*Illuminated Parchment* and *Archivist's Lamp*).

## Validation & Local Preview

```bash
node tools/validate-lore.mjs
python3 -m http.server 8000
```

Hosted directly from branch `main` (`/`) on GitHub Pages with `.nojekyll` enabled: [https://davidseelmann.github.io/Caan/](https://davidseelmann.github.io/Caan/).
