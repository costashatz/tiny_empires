# 🏛️ Tiny Empires (*Μικρές Αυτοκρατορίες*)

A lightweight, kid-friendly **3D ancient-civilizations strategy board game** built with **Vanilla JS + Three.js + Vite** — where every single board tile, mountain range, road, embossed nameplate, miniature, and die is modeled at **exact 1:1 millimeter scale** with built-in **FDM 3D-printable `.stl` export** and a printable **7-page illustrated rulebook + 18-card deck**.

![Tiny Empires — 3D Topographic World Board](docs/images/board-overview.png)

### 📖 Official Illustrated Rulebooks & Printable 18-Card Deck (A4 PDF)
- 🇬🇧 **[Tiny Empires — Official Rulebook & Empire Cards (English PDF)](docs/Tiny-Empires-Rulebook-EN.pdf)** *(7 full-bleed A4 pages)*
- 🇬🇷 **[Μικρές Αυτοκρατορίες — Επίσημο Βιβλίο Κανόνων & Κάρτες (Ελληνικά PDF)](docs/Tiny-Empires-Rulebook-GR.pdf)** *(7 σελίδες A4)*

---

## 🖼️ Game & 3D Board Gallery

| Four Ancient Civilizations (`1` / `3` / `5` Armies) | 3D Dice Combat, Stone Roads & Embossed Realms |
| :---: | :---: |
| ![Four Ancient Civilizations](docs/images/civilizations-lineup.png) | ![3D Dice Battle Close-Up](docs/images/battle-closeup.png) |

<p align="center">
  <img src="docs/images/board-assembly.png" alt="6 Interlocking Jigsaw Map Tiles" width="78%" />
  <br />
  <em>6 interlocking 180 × 180 mm dovetail jigsaw tiles forming the 540 × 360 mm topographic world board.</em>
</p>

---

## ✨ Features

### 🎮 Kid-Friendly 3D Strategy Gameplay
- **4 Ancient Civilizations** (2–4 players, mix of Humans and friendly Bots):
  - **Ancient Greeks** — Hoplite (`1`), Trireme (`3`), Parthenon (`5`)
  - **Roman Empire** — Legionary (`1`), War Galley (`3`), Colosseum (`5`)
  - **Aztec Empire** — Eagle Warrior (`1`), Serpent Barge (`3`), Step Pyramid (`5`)
  - **Ancient Egyptians** — Pharaoh Guard (`1`), Solar Barge (`3`), Giza Complex (`5`)
- **Two Victory Modes**: *Quick Conquest* (first to **12 realms**, ~15–20 min) or *World Empire* (all **21 realms**).
- **Exciting 3-vs-2 Dice Combat**: Attacker rolls up to **3 Red dice** and the Defender always rolls **1 fewer White die** (max 2, or 1v1 when attacking with 1); compare the top 2 pairs with ties going to the defender, animated in 3D with a live combat breakdown panel for both human and bot battles.
- **3-Symbol Empire Cards**: Capture a realm to earn a card (*Soldier*, *Warship*, or *Monument*) and trade 3 matching or 1 of each for **`+4` bonus armies**.
- **Unlimited Fortify Moves & Undo**: Freely reposition armies across connected friendly realms during Fortify, and press **`↩ Undo`** (or **`Z` / `Ctrl+Z`**) to undo non-final actions (reinforcements, card trades, fortify moves — attacks remain final).
- **Easy-to-Follow Pacing**: Live top-center **Action Headline Pop-Ups** for every human and bot move, 2-beat telegraphed bot attacks with glowing 3D arcs, and a top-bar **Bot Speed toggle** (`🐢 Slow` / `🚶 Normal` / `⚡ Fast`).
- **Full Bilingual Support (`EN` / `ΕΛ`)**: Switch live between English and Greek across the UI, logs, headlines, rulebook, printable cards, and even the **3D embossed region plaques** on the board.

### 🖨️ Built-In 3D Print & STL Studio
- **Sculpted Topographic World Board (`540 × 360 mm`)**:
  - Split into **6 interlocking `180 × 180 mm` dovetail jigsaw plates** (max ~`188 × 188 mm` with tabs — fits standard `220 × 220 mm`+ FDM beds).
  - Rippled ocean waves, smooth coastlines, carved rivers, 3D pine forests, snow-capped mountain ridges, raised outer frame, embossed compass rose, and dead-flat multi-piece territory plazas.
  - **Physical Tabletop Clarity**: Embossed 3D nameplates on all 21 territories, 6 continent bonus plaques, 2 Bering Strait wrap markers, 20 raised cobblestone land roads, and 13 sea stepping-stone routes with coastal harbor piers.
- **Dual Mesh Quality**: Fast smooth preview (`⚡ Fast Play`) for 60 FPS gameplay, plus `✨ Ultra-Smooth` (`0.78 mm` land / `1.10 mm` ocean) preview and **always-ultra `.stl` export**.
- **Combined or Split Export**: Download single plates for pause-at-height color swaps, or split Ocean + Continent plates for multi-color filament printing.
- **Custom STL Miniature Importer**: Preview and download all 12 built-in support-free miniatures + 20 mm die, or import your own `.stl` files live onto the board.

### 📖 Printable Rulebook & Empire Cards
- Built-in **Official Rulebook** (illustrated with live 3D studio renders of the actual board, pieces, and dice) and **18-Card Printable Deck**, formatted to save cleanly as **7 full-bleed A4 PDF pages** in English or Greek.

---

## 🚀 Getting Started

**Requirements:** Node.js 18+

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build production bundle (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## 🖨️ Physical Board & Miniature Print Summary

| Component | Quantity | Notes |
| --- | --- | --- |
| Interlocking Board Plates (`180 × 180 mm`) | **6** | Combined or Split (Ocean + Continent); `0.25 mm` default jigsaw clearance |
| Soldiers (`1` Army) | **14 per empire** | 56 total for 4 players |
| Warships (`3` Armies) | **6 per empire** | 24 total for 4 players |
| Monuments (`5` Armies) | **6 per empire** | 24 total for 4 players |
| 20 mm Battle Dice | **5** | 3 Crimson (Attack) + 2 Ivory White (Defense) |

**Recommended FDM Slicer Settings & Board Assembly:**
- **Nozzle:** `0.4 mm` | **Layer Height:** `0.20 mm` (board) / `0.16 mm` (miniatures) | **Infill:** `15%` Gyroid | **Supports:** None required
- **Combined Plates (Recommended):** Print each plate as a single fused piece using Pause-at-Height color swaps (`0.0–4.0 mm` Ocean Blue → `4.0–10.5 mm` Continent Land → `10.5 mm+` optional White mountain peaks).
- **Split Plates (Optional Multi-Color):** If you print Ocean and Continent STLs separately for distinct continent colors, **glue each continent permanently into its matching ocean tile** before first play so setup is simply snapping the 6 interlocking jigsaw tiles together.

---

## 📁 Project Structure

```text
├── index.html                  # App shell & HUD layout
├── docs/                       # README figures + official EN & ΕΛ A4 PDF rulebooks
├── public/models/              # Sculpted FDM-ready civilization miniature STLs + ATTRIBUTION.md
└── src/
    ├── main.js                 # App bootstrap, turn flow, bot pacing, live action headlines
    ├── i18n.js                 # Complete EN / ΕΛ localization
    ├── style.css               # UI theme, HUD panels, headline animations, print styles
    ├── data/
    │   └── mapData.js          # Single source of truth: board dimensions, 6 plates, 21 realms, 33 routes, 4 civs
    ├── game/
    │   ├── gameState.js        # Rules engine: reinforcements, 3v2 combat, cards, unlimited fortify, undo stack
    │   └── aiPlayer.js         # Friendly strategic bot AI
    ├── geometry/
    │   ├── boardGeometry.js    # Watertight heightmap terrain, roads, harbors, trees, compass, nameplates
    │   ├── embossedText.js     # Zero-dependency 3D Latin & Greek embossed stroke-font builder
    │   ├── pieceGeometry.js    # Civilization miniature loader, procedural fallbacks, 20 mm die
    │   └── stlExporter.js      # Z-up binary STL exporter & downloadable print guide generator
    ├── scene/
    │   ├── sceneManager.js     # Three.js board renderer, lighting, highlights, 3D arcs, print showcase
    │   ├── diceRoller.js       # Animated 3D tabletop dice roller
    │   ├── rulebookRenderer.js # Offscreen 3D studio renders for the illustrated rulebook
    │   └── soundFx.js          # Zero-asset Web Audio API sound effects
    └── ui/
        ├── hud.js              # Play mode HUD, combat panel, cards tray, move slider, headlines
        ├── printWorkshop.js    # 3D Print & STL Studio sidebar & custom STL importer
        └── rulebook.js         # Bilingual 7-chapter rulebook & 18-card A4 PDF generator
```

---

## 🙏 Attribution

See [public/models/ATTRIBUTION.md](public/models/ATTRIBUTION.md) for details on included miniature assets.

---

## 👤 Author

**Konstantinos Chatzilygeroudis** — [costashatz@upatras.gr](mailto:costashatz@upatras.gr)

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
