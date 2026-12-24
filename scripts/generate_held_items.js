// Generates src/data/held_items.js from official PokeAPI CSV data
// Contains wild held items (drops) with rarity % and game versions for Pokémon #1-#1025
const https = require('https');
const fs = require('fs');
const path = require('path');

const BASE = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchText(res.headers.location));
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      let data = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines[0].split(',');
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    // Simple CSV parser supporting quoted fields
    const values = [];
    let cur = '';
    let inQuotes = false;
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (ch === '"') {
        if (inQuotes && line[j + 1] === '"') {
          cur += '"';
          j++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        values.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    values.push(cur);
    const obj = {};
    for (let k = 0; k < headers.length; k++) {
      obj[headers[k]] = values[k] ?? '';
    }
    rows.push(obj);
  }
  return rows;
}

const VERSION_SHORT = {
  'ruby': 'Ruby', 'sapphire': 'Sapphire', 'emerald': 'Emerald',
  'firered': 'FireRed', 'leafgreen': 'LeafGreen',
  'diamond': 'Diamond', 'pearl': 'Pearl', 'platinum': 'Platinum',
  'heartgold': 'HeartGold', 'soulsilver': 'SoulSilver',
  'black': 'Black', 'white': 'White', 'black-2': 'Black 2', 'white-2': 'White 2',
  'x': 'X', 'y': 'Y', 'omega-ruby': 'OR', 'alpha-sapphire': 'AS',
  'sun': 'Sun', 'moon': 'Moon', 'ultra-sun': 'US', 'ultra-moon': 'UM',
  'lets-go-pikachu': 'LGP', 'lets-go-eevee': 'LGE',
  'sword': 'Sword', 'shield': 'Shield',
  'brilliant-diamond': 'BD', 'shining-pearl': 'SP',
  'legends-arceus': 'PLA', 'scarlet': 'Scarlet', 'violet': 'Violet'
};

function formatSlug(slug) {
  return slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

async function main() {
  console.log('Baixando CSVs oficiais do PokeAPI...');
  const [pokemonItemsCsv, itemsCsv, itemNamesCsv, versionsCsv] = await Promise.all([
    fetchText(BASE + 'pokemon_items.csv'),
    fetchText(BASE + 'items.csv'),
    fetchText(BASE + 'item_names.csv'),
    fetchText(BASE + 'versions.csv')
  ]);

  const itemSlugById = new Map();
  for (const row of parseCsv(itemsCsv)) {
    itemSlugById.set(row.id, row.identifier);
  }

  const itemNameById = new Map();
  for (const row of parseCsv(itemNamesCsv)) {
    // local_language_id === '9' is English
    if (row.local_language_id === '9') {
      itemNameById.set(row.item_id, row.name);
    }
  }

  const versionById = new Map();
  for (const row of parseCsv(versionsCsv)) {
    const slug = row.identifier;
    versionById.set(row.id, VERSION_SHORT[slug] || formatSlug(slug));
  }

  // Group by pokemon_id (1..1025) -> item_id -> { slug, name, rarities: Map<rarity, Set<version>> }
  const grouped = new Map();
  for (const row of parseCsv(pokemonItemsCsv)) {
    const pkId = parseInt(row.pokemon_id, 10);
    if (Number.isNaN(pkId) || pkId < 1 || pkId > 1025) continue;

    const itemId = row.item_id;
    const slug = itemSlugById.get(itemId);
    if (!slug) continue;

    const name = itemNameById.get(itemId) || formatSlug(slug);
    const versionName = versionById.get(row.version_id) || `v${row.version_id}`;
    const rarity = parseInt(row.rarity, 10) || 0;

    if (!grouped.has(pkId)) grouped.set(pkId, new Map());
    const pkItems = grouped.get(pkId);

    if (!pkItems.has(slug)) {
      pkItems.set(slug, { slug, name, maxRarity: rarity, versions: new Set() });
    }
    const entry = pkItems.get(slug);
    if (rarity > entry.maxRarity) entry.maxRarity = rarity;
    entry.versions.add(versionName);
  }

  const output = {};
  let totalPairs = 0;
  for (const [pkId, itemsMap] of [...grouped.entries()].sort((a, b) => a[0] - b[0])) {
    const list = [...itemsMap.values()]
      .map(it => ({
        slug: it.slug,
        name: it.name,
        rarity: it.maxRarity,
        versions: [...it.versions]
      }))
      .sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name));

    output[pkId] = list;
    totalPairs += list.length;
  }

  const outPath = path.join(__dirname, '..', 'src', 'data', 'held_items.js');
  const content = `// Official Wild Held Items database (PokeAPI) — ${Object.keys(output).length} Pokémon, ${totalPairs} item drops\nconst heldItemsDatabase = ${JSON.stringify(output)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');

  console.log(`Gerado ${outPath}`);
  console.log(`Pokémon com drops: ${Object.keys(output).length} | Total de entradas: ${totalPairs} | Tamanho: ${(content.length / 1024).toFixed(1)} KB`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
