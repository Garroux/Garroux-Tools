# Garroux Tools (rAthena)

A lightweight, responsive web-based administration suite for rAthena servers. 
This tool set simplifies the management of complex YAML database files through an interactive web interface, featuring a cached item lookup system and a Barter NPC editor[cite: 1, 2].

---

## 🚀 Features

* **Multi-Database YAML Aggregation:** Merges `item_db_equip.yml`, `item_db_etc.yml`, and `item_db_usable.yml` into a single in-memory lookup cache.
* **Barter NPC Management:**
  * View, create, edit, and delete Barter NPCs and trade requirements[cite: 1].
  * Search items by **ID**, **AegisName**, or **Display Name** with dynamic autocomplete[cite: 1, 2].
  * Live DivinePride item icon previews (`https://www.divine-pride.net/img/items/item/kRO/{Id}`).
  * Formatted Zeny costs with thousands separators (`1,000,000`) and custom Zeny icons (`Item 670`).
  * Item reordering (**Move Up ▲ / Move Down ▼**) for shop items and required trade items.
  * Collapsible trade requirement panels with global **Collapse All / Expand All** controls.
  * Strict rAthena YAML syntax compliance (unquoted numbers for coordinates, stock, amount, refine, and NPC parameters)[cite: 1].
* **Interactive Startup Bootstrapper (`start.js`):** Automatically detects missing npm packages or `.yml` files on startup, prompting for auto-installation or local file paths[cite: 2].
* **Single-Page Application (SPA) Shell:** Floating navigation menu allows switching between tools without reloading heavy item databases.

---

## 📦 Tech Stack & Dependencies

| Dependency | Version | Description |
| :--- | :--- | :--- |
| **Node.js** | `>=16.x` | JavaScript runtime environment |
| **Express** | `^5.2.1` | Fast, unopinionated web framework for API routing and static page serving |
| **js-yaml** | `^5.2.3` | Native JavaScript YAML parser for reading and writing rAthena DB files[cite: 1, 2] |
| **body-parser** | `^2.3.0` | Middleware for handling incoming HTTP JSON request bodies |
| **Bootstrap** | `5.3.0` | Responsive frontend CSS framework |

---

## 📁 Repository Structure

```text
├── start.js                # Interactive startup script (dependency/file validator)
├── server.js               # Node.js Express server & YAML cleaner API
├── package.json            # NPM project configuration
├── .gitignore              # Ignores node_modules, local item DBs, and generated barter files
├── barter_db.yml           # rAthena Barter database file[cite: 1]
├── item_db_equip.yml       # rAthena Equipment database file[cite: 2]
├── item_db_etc.yml         # rAthena Etc database file[cite: 2]
├── item_db_usable.yml      # rAthena Usable database file[cite: 2]
└── public/
    ├── index.html          # Main SPA shell page with floating menu
    └── views/
        ├── barter.html     # Barter NPC Manager view
        ├── npc-script.html # NPC Script Generator placeholder
        └── item-creator.html# Item Creator placeholder
