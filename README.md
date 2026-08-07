# Garroux Tools (rAthena)

A lightweight, responsive web-based administration suite for rAthena servers. 
This tool set simplifies the management of complex YAML database files through an interactive web interface, featuring a cached item lookup system and a Barter NPC editor.

---

## 🚀 Features

* **Multi-Database YAML Aggregation:** Merges `item_db_equip.yml`, `item_db_etc.yml`, and `item_db_usable.yml` into a single in-memory lookup cache.
* **Barter NPC Management:**
  * View, create, edit, and delete Barter NPCs and trade requirements.
  * Search items by **ID**, **AegisName**, or **Display Name** with dynamic autocomplete.
  * Live DivinePride item icon previews (`https://www.divine-pride.net/img/items/item/kRO/{Id}`).
  * Formatted Zeny costs with thousands separators (`1,000,000`) and custom Zeny icons (`Item 670`).
  * Item reordering (**Move Up ▲ / Move Down ▼**) for shop items and required trade items.
  * Collapsible trade requirement panels with global **Collapse All / Expand All** controls.
  * Strict rAthena YAML syntax compliance (unquoted numbers for coordinates, stock, amount, refine, and NPC parameters).
* **Interactive Startup Bootstrapper (`start.js`):** Automatically detects missing npm packages or `.yml` files on startup, prompting for auto-installation or local file paths.
* **Single-Page Application (SPA) Shell:** Floating navigation menu allows switching between tools without reloading heavy item databases.

---

## 📦 Tech Stack & Dependencies

| Dependency | Version | Description |
| :--- | :--- | :--- |
| **Node.js** | `>=16.x` | JavaScript runtime environment |
| **Express** | `^5.2.1` | Fast, unopinionated web framework for API routing and static page serving |
| **js-yaml** | `^5.2.3` | Native JavaScript YAML parser for reading and writing rAthena DB files |
| **body-parser** | `^2.3.0` | Middleware for handling incoming HTTP JSON request bodies |
| **Bootstrap** | `5.3.0` | Responsive frontend CSS framework |

---

## 📁 Repository Structure

```text
├── start.js                # Interactive startup script (dependency/file validator)
├── server.js               # Node.js Express server & YAML cleaner API
├── package.json            # NPM project configuration
├── .gitignore              # Ignores node_modules, local item DBs, and generated barter files
├── barter_db.yml           # rAthena Barter database file
├── item_db_equip.yml       # rAthena Equipment database file
├── item_db_etc.yml         # rAthena Etc database file
├── item_db_usable.yml      # rAthena Usable database file
└── public/
    ├── index.html          # Main SPA shell page with floating menu
    └── views/
        ├── barter.html     # Barter NPC Manager view
        ├── npc-script.html # NPC Script Generator placeholder
        └── item-creator.html# Item Creator placeholder
```

---

## 🛠️ Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation & Launch

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/rathena-tools.git](https://github.com/your-username/rathena-tools.git)
   cd rathena-tools
   ```

2. **Start the application:**
   ```bash
   npm start
   ```

3. **Follow the interactive terminal prompts:**
   * **NPM Packages:** If `express`, `js-yaml`, or `body-parser` are missing, `start.js` will offer to install them automatically.
   * **Database Files:** If `item_db_equip.yml`, `item_db_etc.yml`, or `item_db_usable.yml` are missing, enter the file or folder path where they are located on your system. The script will automatically copy them into your project root.

4. **Open the web dashboard:**
   Navigate to `http://localhost:3000` in your browser.
