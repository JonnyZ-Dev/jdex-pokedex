const https = require('https');
const fs = require('fs');
const path = require('path');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

const moveTranslationsPt = {
  "Tackle": "Investida", "Hydro Pump": "Jato d'Água", "Water Gun": "Revólver d'Água", "Withdraw": "Retirada",
  "Rapid Spin": "Giro Rápido", "Bite": "Mordida", "Water Pulse": "Pulso d'Água", "Protect": "Proteção",
  "Rain Dance": "Dança da Chuva", "Aqua Tail": "Cauda d'Água", "Shell Smash": "Quebra de Carapaça",
  "Iron Defense": "Defesa de Ferro", "Hydro Cannon": "Canhão Hidráulico", "Skull Bash": "Cabeçada Devastadora",
  "Surf": "Surfar", "Ice Beam": "Raio de Gelo", "Blizzard": "Nevasca", "Waterfall": "Cascata",
  "Scald": "Escaldar", "Flash Cannon": "Canhão de Luz", "Aura Sphere": "Esfera de Aura",
  "Dragon Pulse": "Pulso do Dragão", "Focus Blast": "Explosão Focalizada", "Toxic": "Tóxico",
  "Earthquake": "Terremoto", "Body Slam": "Pancada Corporal", "Double-Edge": "Fio Duplo",
  "Flamethrower": "Lança-Chamas", "Fire Blast": "Explosão de Fogo", "Solar Beam": "Raio Solar",
  "Thunderbolt": "Raio do Trovão", "Thunder": "Trovão", "Psychic": "Psíquico", "Shadow Ball": "Bola Sombria",
  "Sludge Bomb": "Bomba de Lodo", "Giga Drain": "Giga Dreno", "Leaf Storm": "Tempestade de Folhas",
  "Energy Ball": "Esfera de Energia", "Dark Pulse": "Pulso Sombrio", "Moonblast": "Explosão Lunar",
  "Dazzling Gleam": "Brilho Mágico", "Stone Edge": "Gume de Pedra", "Rock Slide": "Deslize de Pedras",
  "Close Combat": "Corpo a Corpo", "Brick Break": "Quebra Telhas", "Drain Punch": "Soco Dreno",
  "Knock Off": "Derrubar Item", "Sucker Punch": "Golpe Baixo", "Outrage": "Ultraje Furioso",
  "Dragon Claw": "Garra de Dragão", "Dragon Dance": "Dança do Dragão", "Swords Dance": "Dança das Espadas",
  "Nasty Plot": "Plano Malicioso", "Calm Mind": "Mente Serena", "Substitute": "Substituto",
  "Rest": "Descanso", "Sleep Talk": "Sonilóquio", "Will-O-Wisp": "Fogo-Fátuo", "Thunder Wave": "Onda do Trovão",
  "Toxic Spikes": "Espinhos Tóxicos", "Stealth Rock": "Pedras Furtivas", "Spikes": "Espinhos Pontiagudos",
  "Volt Switch": "Troca de Voltagem", "U-turn": "Meia-Volta", "Flip Turn": "Giro Retrátil",
  "Roost": "Pouso Convalescente", "Recover": "Recuperação", "Soft-Boiled": "Ovo Cozido",
  "Synthesis": "Síntese", "Wish": "Desejo de Cura", "Heal Bell": "Sino de Cura",
  "Aromatherapy": "Aromaterapia", "Defog": "Desembaçar", "Whirlwind": "Redemoinho",
  "Roar": "Rugido", "Taunt": "Provocação", "Encore": "Bis", "Haze": "Névoa Dissipadora"
};

async function buildFullDatabase() {
  console.log("1/3 - Baixando Pokédex Showdown...");
  const rawPokedex = await fetchUrl('https://raw.githubusercontent.com/smogon/pokemon-showdown/master/data/pokedex.ts');
  let cleanPokedex = rawPokedex.replace(/export\s+const\s+Pokedex\s*:\s*[^{]+=\s*/g, 'var BattlePokedex = ');
  cleanPokedex = cleanPokedex.replace(/as\s+[a-zA-Z<>]+/g, '');
  const pokedexBox = {};
  eval(`(function(){ ${cleanPokedex}; pokedexBox.pokedex = BattlePokedex; })()`);
  const showdownPokedex = pokedexBox.pokedex;

  console.log("2/3 - Baixando Learnsets completos de todos os Pokémon...");
  const rawLearnsets = await fetchUrl('https://raw.githubusercontent.com/smogon/pokemon-showdown/master/data/learnsets.ts');
  const eqLearnIdx = rawLearnsets.indexOf('= {');
  let cleanLearnsets = 'var BattleLearnsets = ' + rawLearnsets.substring(eqLearnIdx + 2);
  cleanLearnsets = cleanLearnsets.replace(/as\s+[a-zA-Z<>]+/g, '');
  const learnsetsBox = {};
  eval(`(function(){ ${cleanLearnsets}; learnsetsBox.learnsets = BattleLearnsets; })()`);
  const showdownLearnsets = learnsetsBox.learnsets;

  console.log("3/3 - Baixando Moves oficiais com dados de Poder e Tipo...");
  const rawMoves = await fetchUrl('https://raw.githubusercontent.com/smogon/pokemon-showdown/master/data/moves.ts');
  const showdownMoves = {};
  const moveBlocks = rawMoves.split(/\n\t([a-z0-9]+):\s*\{/g);
  for (let i = 1; i < moveBlocks.length; i += 2) {
    const key = moveBlocks[i];
    const block = moveBlocks[i + 1];
    const nameMatch = block.match(/name:\s*"([^"]+)"/);
    const typeMatch = block.match(/type:\s*"([^"]+)"/);
    const powerMatch = block.match(/basePower:\s*(\d+)/);
    if (nameMatch) {
      showdownMoves[key] = {
        name: nameMatch[1],
        type: typeMatch ? typeMatch[1].toLowerCase() : 'normal',
        basePower: powerMatch ? parseInt(powerMatch[1], 10) : 0
      };
    }
  }
  console.log(`Carregados ${Object.keys(showdownMoves).length} golpes oficiais com tipo e poder!`);

  console.log("Processando 1025 Pokémon com learnsets completos...");

  const allList = [];
  const processedSpecies = new Set();

  for (const [key, p] of Object.entries(showdownPokedex)) {
    if (typeof p.num === 'number' && p.num >= 1 && p.num <= 1025) {
      if (processedSpecies.has(p.num)) continue;
      processedSpecies.add(p.num);

      const num = p.num;
      const formattedTypes = p.types.map(t => t.toLowerCase());
      const stats = p.baseStats;

      // Extract learnset
      const pkLearnData = showdownLearnsets[key] || showdownLearnsets[p.name.toLowerCase().replace(/[^a-z0-9]/g, '')];
      const lvlMovesMap = new Map();
      const tmMovesList = [];

      if (pkLearnData && pkLearnData.learnset) {
        for (const [mKey, methods] of Object.entries(pkLearnData.learnset)) {
          const mInfo = showdownMoves[mKey];
          if (!mInfo) continue;

          const moveName = mInfo.name;
          const moveNamePt = moveTranslationsPt[moveName] || moveName;
          const moveType = (mInfo.type || "normal").toLowerCase();
          const movePower = mInfo.basePower || 0;

          let minLvl = null;
          let isTm = false;

          for (const meth of methods) {
            // Check for level up (e.g. 9L12, 8L16)
            const lvlMatch = meth.match(/^[1-9]L(\d+)$/);
            if (lvlMatch) {
              const lvl = parseInt(lvlMatch[1], 10);
              if (minLvl === null || lvl < minLvl) minLvl = lvl;
            }
            // Check for Machine (e.g. 9M, 8M, 7M)
            if (meth.includes('M')) {
              isTm = true;
            }
          }

          if (minLvl !== null) {
            lvlMovesMap.set(moveName, {
              lvl: minLvl,
              name: moveName,
              namePt: moveNamePt,
              type: moveType,
              power: movePower
            });
          }

          if (isTm) {
            tmMovesList.push({
              name: moveName,
              namePt: moveNamePt,
              type: moveType,
              power: movePower
            });
          }
        }
      }

      // Convert level moves map to sorted array
      const sortedLvlMoves = Array.from(lvlMovesMap.values()).sort((a, b) => a.lvl - b.lvl);

      // Sort TM moves by name
      tmMovesList.sort((a, b) => a.name.localeCompare(b.name));

      // Build EV yield
      let highestStat = 'spe';
      let maxVal = 0;
      for (const [st, val] of Object.entries(stats)) {
        if (val > maxVal) { maxVal = val; highestStat = st; }
      }
      const statPtMap = { hp: "HP", atk: "Ataque", def: "Defesa", spa: "Ataque Especial", spd: "Defesa Especial", spe: "Velocidade" };
      const evYieldText = `+${p.evos ? (p.evos.length > 0 ? '1' : '3') : '2'} ${statPtMap[highestStat] || 'Ataque Especial'}`;

      // Nature
      let nature = "Timid (+Vel, -Atk) ou Modest (+SpA, -Atk)";
      if (stats.atk > stats.spa) {
        nature = stats.spe >= 80 ? "Jolly (+Vel, -SpA) ou Adamant (+Atk, -SpA)" : "Adamant (+Atk, -SpA)";
      } else if (stats.def > 100 || stats.spd > 100) {
        nature = stats.def > stats.spd ? "Bold (+Def, -Atk) ou Impish (+Def, -SpA)" : "Calm (+SpD, -Atk) ou Careful (+SpD, -SpA)";
      }

      // Evolution
      let evoCondition = "Estágio Final";
      if (p.evoLevel) evoCondition = `Evolui no Nível ${p.evoLevel}`;
      else if (p.evoItem) evoCondition = `Evolui com ${p.evoItem}`;
      else if (p.evoType) evoCondition = `Evolui por ${p.evoType}`;
      else if (p.prevo) evoCondition = `Evoluído de ${p.prevo}`;
      else if (p.evos && p.evos.length > 0) evoCondition = `Evolui para ${p.evos.join(', ')}`;

      // Top 4 Competitive Moves (select best matching learned or standard STABs)
      let compMoves = [];
      if (sortedLvlMoves.length >= 4) {
        // Pick best attacks
        const powerfulMoves = [...sortedLvlMoves, ...tmMovesList].filter(m => m.power >= 70 || m.power === 0);
        const uniqueMoves = [];
        const seenNames = new Set();
        for (const m of powerfulMoves) {
          if (!seenNames.has(m.name)) {
            seenNames.add(m.name);
            uniqueMoves.push({
              name: m.name,
              namePt: m.namePt,
              type: m.type,
              power: m.power,
              desc: m.power > 0 ? `STAB / Cobertura com poder base de ${m.power}` : "Ataque tático de suporte competitivo"
            });
          }
          if (uniqueMoves.length >= 4) break;
        }
        compMoves = uniqueMoves;
      }

      if (compMoves.length < 4) {
        compMoves = [
          { name: "Protect", namePt: "Proteção", type: "normal", power: 0, desc: "Bloqueia ataques para scout de turno" },
          { name: "Substitute", namePt: "Substituto", type: "normal", power: 0, desc: "Cria clone sacrificando 25% do HP" },
          { name: "Toxic", namePt: "Tóxico", type: "poison", power: 0, desc: "Envenenamento progressivo de alto dano" },
          { name: "Rest", namePt: "Descanso", type: "psychic", power: 0, desc: "Recupera 100% de vida adormecendo 2 turnos" }
        ];
      }

      // Check Megas
      const megas = [];
      if (p.otherFormes) {
        p.otherFormes.forEach(formeName => {
          const formeKey = formeName.toLowerCase().replace(/[^a-z0-9]/g, '');
          const formeData = showdownPokedex[formeKey];
          if (formeData && formeData.forme && formeData.forme.includes('Mega')) {
            megas.push({
              name: formeData.name,
              types: formeData.types.map(t => t.toLowerCase()),
              ability: Object.values(formeData.abilities)[0] || "Habilidade Aumentada",
              sprite: `https://play.pokemonshowdown.com/sprites/gen5/${formeKey}.png`,
              shinySprite: `https://play.pokemonshowdown.com/sprites/gen5-shiny/${formeKey}.png`,
              stats: formeData.baseStats,
              stone: formeData.requiredItem || "Mega Stone"
            });
          }
        });
      }

      const localFile = path.join(__dirname, 'src', 'assets', 'sprites', `${num}.png`);
      const spritePath = fs.existsSync(localFile) 
        ? `./assets/sprites/${num}.png` 
        : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${num}.png`;

      const shinyLocal = path.join(__dirname, 'src', 'assets', 'sprites', `${num}_shiny.png`);
      const shinySpritePath = fs.existsSync(shinyLocal)
        ? `./assets/sprites/${num}_shiny.png`
        : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${num}.png`;

      allList.push({
        id: num,
        name: { en: p.name, pt: p.name },
        types: formattedTypes,
        sprite: spritePath,
        shinySprite: shinySpritePath,
        stats: stats,
        evYieldText: { en: evYieldText, pt: evYieldText },
        evolution: {
          condition: { en: evoCondition, pt: evoCondition },
          next: p.evos || []
        },
        competitiveMoves: compMoves,
        competitiveMeta: {
          tier: p.tier || "OU / VGC",
          item: stats.spe > 100 ? "Life Orb (Esfera Vital) / Choice Specs" : "Leftovers (Sobras)",
          ability: Object.values(p.abilities)[0] || "Standard",
          nature: nature
        },
        levelMoves: sortedLvlMoves.length > 0 ? sortedLvlMoves : [
          { lvl: 1, name: "Tackle", namePt: "Investida", type: "normal", power: 40 }
        ],
        tmMoves: tmMovesList.map((tm, idx) => ({
          id: `TM${String(idx + 1).padStart(2, '0')}`,
          name: tm.name,
          namePt: tm.namePt,
          type: tm.type,
          power: tm.power
        })),
        megas: megas
      });
    }
  }

  allList.sort((a, b) => a.id - b.id);
  console.log(`Pronto! Processados ${allList.length} Pokémon completos com golpes reais por nível e todos os TMs!`);

  const outputPath = path.join(__dirname, 'src', 'data', 'all_pokemon.js');
  fs.writeFileSync(outputPath, `const allPokemonDatabase = ${JSON.stringify(allList)};\n`, 'utf-8');
  console.log("Arquivo salvo com sucesso em src/data/all_pokemon.js!");
}

buildFullDatabase().catch(console.error);
