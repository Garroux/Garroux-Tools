const express = require('express');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const ITEM_DB_FILES = ['item_db_equip.yml', 'item_db_etc.yml', 'item_db_usable.yml'];
const BARTER_DB_PATH = path.join(__dirname, 'barter_db.yml');

const DEFAULT_BARTER_DATA = { Header: { Type: 'BARTER_DB', Version: 2 }, Body: [] };

let cachedItems = null;

// Clean rAthena multiline scripts and duplicate key issues
function sanitizeYamlContent(content) {
  let cleaned = content.replace(/\t/g, '  ');
  const lines = cleaned.split('\n');
  const sanitizedLines = [];
  let inScriptBlock = false;
  let scriptIndent = 0;
  let currentItemKeys = new Set();

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) { sanitizedLines.push(line); continue; }
    const indent = line.search(/\S/);

    if (inScriptBlock) {
      if (indent > scriptIndent) { sanitizedLines.push(line); continue; }
      else { inScriptBlock = false; }
    }

    if (/^\s*(?:[A-Za-z0-9_]+Script|Script):\s*\|/.test(line)) {
      inScriptBlock = true;
      scriptIndent = indent;
    }

    if (/^\s*-\s+/.test(line)) currentItemKeys.clear();

    const keyMatch = line.match(/^(\s*)(?:-\s+)?([A-Za-z0-9_]+):/);
    if (keyMatch) {
      const keyIndent = keyMatch[1].length;
      const keyName = keyMatch[2];
      if (keyIndent <= 6) {
        if (currentItemKeys.has(keyName)) {
          line = `${line.slice(0, keyIndent)}# DUPLICATE_REMOVED: ${line.slice(keyIndent)}`;
        } else {
          currentItemKeys.add(keyName);
        }
      }
    }
    sanitizedLines.push(line);
  }
  return sanitizedLines.join('\n');
}

function loadYamlSafely(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    const rawContent = fs.readFileSync(filePath, 'utf8');
    // Prevent js-yaml crash on empty (0-byte) files
    if (!rawContent.trim()) return null;

    const sanitizedContent = sanitizeYamlContent(rawContent);
    return yaml.load(sanitizedContent, { schema: yaml.FAILSAFE_SCHEMA });
  } catch (err) {
    console.error(`[ERROR] Parsing failed for ${path.basename(filePath)}:`, err.message);
    return null;
  }
}

function cleanBarterData(data) {
  if (!data) return DEFAULT_BARTER_DATA;

  const cleaned = {
    Header: {
      Type: String((data.Header && data.Header.Type) || 'BARTER_DB').trim(),
      Version: parseInt((data.Header && data.Header.Version), 10) || 2
    },
    Body: []
  };

  if (Array.isArray(data.Body)) {
    cleaned.Body = data.Body.map(npc => ({
      Name: String(npc.Name || '').trim(),
      Map: String(npc.Map || '').trim(),
      X: parseInt(npc.X, 10) || 0,
      Y: parseInt(npc.Y, 10) || 0,
      Direction: String(npc.Direction || 'South').trim(),
      Sprite: String(npc.Sprite || '1_etc_01').trim(),
      Items: Array.isArray(npc.Items) ? npc.Items.map((item, itemIdx) => ({
        Index: itemIdx,
        Item: String(item.Item || '').trim(),
        Stock: item.Stock !== undefined ? parseInt(item.Stock, 10) || 0 : undefined,
        Zeny: item.Zeny !== undefined ? parseInt(item.Zeny, 10) || 0 : undefined,
        RequiredItems: Array.isArray(item.RequiredItems) ? item.RequiredItems.map((req, reqIdx) => ({
          Index: reqIdx,
          Item: String(req.Item || '').trim(),
          Amount: parseInt(req.Amount, 10) || 1,
          Refine: req.Refine !== undefined ? parseInt(req.Refine, 10) || 0 : undefined
        })) : []
      })) : []
    }));
  }
  return cleaned;
}

function saveYaml(filePath, data) {
  const sanitizedData = cleanBarterData(data);
  let yamlStr = yaml.dump(sanitizedData, { lineWidth: -1, noQuotes: true, forceQuotes: false });
  yamlStr = yamlStr.replace(/^(\s*)'([A-Za-z0-9_]+)':/gm, '$1$2:');
  yamlStr = yamlStr.replace(/:\s*'([0-9]+)'/g, ': $1');
  fs.writeFileSync(filePath, yamlStr, 'utf8');
}

// Shared Cached Items API
app.get('/api/items', (req, res) => {
  if (cachedItems) return res.json(cachedItems);

  let combinedItems = [];
  ITEM_DB_FILES.forEach(fileName => {
    const filePath = path.join(__dirname, fileName);
    const itemDb = loadYamlSafely(filePath);
    if (itemDb && Array.isArray(itemDb.Body)) {
      const parsedItems = itemDb.Body.map(item => ({
        Id: Number(item.Id),
        AegisName: String(item.AegisName || ''),
        Name: String(item.Name || item.AegisName || '')
      }));
      combinedItems = combinedItems.concat(parsedItems);
    }
  });

  cachedItems = combinedItems;
  res.json(cachedItems);
});

// Barter API Endpoints
app.get('/api/barter', (req, res) => {
  if (!fs.existsSync(BARTER_DB_PATH)) saveYaml(BARTER_DB_PATH, DEFAULT_BARTER_DATA);
  const barterDb = loadYamlSafely(BARTER_DB_PATH);
  res.json(barterDb || DEFAULT_BARTER_DATA);
});

app.post('/api/barter', (req, res) => {
  try {
    saveYaml(BARTER_DB_PATH, req.body);
    res.json({ message: 'Barter DB saved successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});