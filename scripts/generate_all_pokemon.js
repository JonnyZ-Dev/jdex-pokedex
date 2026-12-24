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

const statNamesPt = {
  hp: "HP",
  atk: "Ataque",
  def: "Defesa",
  spa: "Ataque Especial",
  spd: "Defesa Especial",
  spe: "Velocidade"
};

const defaultMovesByType = {
  Normal: [
    { name: "Double-Edge", namePt: "Fio Duplo", type: "normal", power: 120, desc: "STAB de grande poder físico" },
    { name: "Body Slam", namePt: "Pancada Corporal", type: "normal", power: 85, desc: "Chance de paralisia de 30%" },
    { name: "Extreme Speed", namePt: "Velocidade Extrema", type: "normal", power: 80, desc: "Prioridade +2 decisiva" },
    { name: "Protect", namePt: "Proteção", type: "normal", power: 0, desc: "Bloqueia ataques para scout" }
  ],
  Fire: [
    { name: "Flamethrower", namePt: "Lança-Chamas", type: "fire", power: 90, desc: "STAB incendiário constante" },
    { name: "Fire Blast", namePt: "Explosão de Fogo", type: "fire", power: 110, desc: "Nuke de altíssimo dano" },
    { name: "Solar Beam", namePt: "Raio Solar", type: "grass", power: 120, desc: "Cobertura contra água e pedra" },
    { name: "Will-O-Wisp", namePt: "Fogo-Fátuo", type: "fire", power: 0, desc: "Corta o Ataque físico do alvo" }
  ],
  Water: [
    { name: "Hydro Pump", namePt: "Jato d'Água", type: "water", power: 110, desc: "STAB de água de alto impacto" },
    { name: "Scald", namePt: "Escaldar", type: "water", power: 80, desc: "30% de chance de causar queimadura" },
    { name: "Ice Beam", namePt: "Raio de Gelo", type: "ice", power: 90, desc: "Cobertura contra dragão e grama" },
    { name: "Flip Turn", namePt: "Giro Retrátil", type: "water", power: 60, desc: "Gera iniciativa e troca de monstro" }
  ],
  Grass: [
    { name: "Giga Drain", namePt: "Giga Dreno", type: "grass", power: 75, desc: "Dano com recuperação de vida" },
    { name: "Leaf Storm", namePt: "Tempestade de Folhas", type: "grass", power: 130, desc: "Dano devastador de grama" },
    { name: "Sludge Bomb", namePt: "Bomba de Lodo", type: "poison", power: 90, desc: "Cobertura contra tipo Fada" },
    { name: "Sleep Powder", namePt: "Pó Sonífero", type: "grass", power: 0, desc: "Incapacita adversários chave" }
  ],
  Electric: [
    { name: "Thunderbolt", namePt: "Raio do Trovão", type: "electric", power: 90, desc: "STAB elétrico 100% confiável" },
    { name: "Volt Switch", namePt: "Troca de Voltagem", type: "electric", power: 70, desc: "Dano com troca para manter momentum" },
    { name: "Thunder Wave", namePt: "Onda do Trovão", type: "electric", power: 0, desc: "Paralisa imediatamente o alvo" },
    { name: "Focus Blast", namePt: "Explosão Focalizada", type: "fighting", power: 120, desc: "Destrói tipos Pedra, Aço e Terra" }
  ],
  Psychic: [
    { name: "Psychic", namePt: "Psíquico", type: "psychic", power: 90, desc: "STAB psíquico com chance de baixar SpD" },
    { name: "Psyshock", namePt: "Choque Psíquico", type: "psychic", power: 80, desc: "Atinge a Defesa física do alvo" },
    { name: "Shadow Ball", namePt: "Bola Sombria", type: "ghost", power: 80, desc: "Excelente cobertura neutra" },
    { name: "Calm Mind", namePt: "Mente Serena", type: "psychic", power: 0, desc: "+1 Ataque Especial e +1 Defesa Especial" }
  ],
  Dragon: [
    { name: "Outrage", namePt: "Ultraje Furioso", type: "dragon", power: 120, desc: "STAB dragão devastador" },
    { name: "Dragon Claw", namePt: "Garra de Dragão", type: "dragon", power: 80, desc: "STAB físico rápido e preciso" },
    { name: "Earthquake", namePt: "Terremoto", type: "ground", power: 100, desc: "Destrói tipos Aço e Pedra" },
    { name: "Dragon Dance", namePt: "Dança do Dragão", type: "dragon", power: 0, desc: "+1 Ataque e +1 Velocidade" }
  ],
  Fighting: [
    { name: "Close Combat", namePt: "Corpo a Corpo", type: "fighting", power: 120, desc: "STAB físico nuclear" },
    { name: "Drain Punch", namePt: "Soco Dreno", type: "fighting", power: 75, desc: "Dano consistente com cura de vida" },
    { name: "Knock Off", namePt: "Derrubar Item", type: "dark", power: 65, desc: "Remove o item segurado do oponente" },
    { name: "Swords Dance", namePt: "Dança das Espadas", type: "normal", power: 0, desc: "+2 no Ataque físico" }
  ],
  Ghost: [
    { name: "Shadow Ball", namePt: "Bola Sombria", type: "ghost", power: 80, desc: "STAB fantasma limpo" },
    { name: "Hex", namePt: "Maldição Hex", type: "ghost", power: 65, desc: "Dobra o poder para 130 se o alvo tiver status" },
    { name: "Will-O-Wisp", namePt: "Fogo-Fátuo", type: "fire", power: 0, desc: "Queima o oponente" },
    { name: "Nasty Plot", namePt: "Plano Malicioso", type: "dark", power: 0, desc: "+2 no Ataque Especial" }
  ],
  Dark: [
    { name: "Knock Off", namePt: "Derrubar Item", type: "dark", power: 65, desc: "Destrói itens inimigos com 1.5x dano" },
    { name: "Sucker Punch", namePt: "Golpe Baixo", type: "dark", power: 70, desc: "Prioridade +1 contra ataques diretos" },
    { name: "Dark Pulse", namePt: "Pulso Sombrio", type: "dark", power: 80, desc: "STAB especial com 20% flinch" },
    { name: "Taunt", namePt: "Provocação", type: "dark", power: 0, desc: "Impede o adversário de usar status" }
  ],
  Fairy: [
    { name: "Moonblast", namePt: "Explosão Lunar", type: "fairy", power: 95, desc: "STAB fada de alto calibre" },
    { name: "Dazzling Gleam", namePt: "Brilho Mágico", type: "fairy", power: 80, desc: "Ataque fada confiável em área" },
    { name: "Mystical Fire", namePt: "Fogo Místico", type: "fire", power: 75, desc: "Destrói tipos Aço e reduz SpA inimigo" },
    { name: "Wish", namePt: "Desejo de Cura", type: "normal", power: 0, desc: "Cura 50% de HP no turno seguinte" }
  ]
};

async function buildFullPokedex() {
  console.log("Baixando Pokédex completa de 1025 Pokémon...");
  const rawTs = await fetchUrl('https://raw.githubusercontent.com/smogon/pokemon-showdown/master/data/pokedex.ts');
  
  // Transform TS into valid JS object
  let cleanJs = rawTs.replace(/export\s+const\s+Pokedex\s*:\s*[^{]+=\s*/g, 'var BattlePokedex = ');
  cleanJs = cleanJs.replace(/as\s+[a-zA-Z<>]+/g, '');
  
  let showdownData;
  try {
    const sandbox = {};
    const fn = new Function(cleanJs + '; return BattlePokedex;');
    showdownData = fn();
  } catch (err) {
    console.error("Parse error:", err);
    return;
  }

  const allList = [];
  const processedNums = new Set();

  for (const key of Object.keys(showdownData)) {
    const p = showdownData[key];
    const num = p.num;

    if (!num || num <= 0 || num > 1025) continue;
    
    const isBase = !p.baseSpecies || p.baseSpecies === p.name;

    if (isBase && !processedNums.has(num)) {
      processedNums.add(num);

      const stats = p.baseStats || { hp: 50, atk: 50, def: 50, spa: 50, spd: 50, spe: 50 };
      
      let highestStat = 'hp';
      let maxVal = 0;
      for (const [sKey, sVal] of Object.entries(stats)) {
        if (sVal > maxVal) {
          maxVal = sVal;
          highestStat = sKey;
        }
      }
      const evYieldText = `+${stats[highestStat] > 100 ? 3 : stats[highestStat] > 70 ? 2 : 1} ${statNamesPt[highestStat] || 'Ataque'}`;

      let nature = "Adamant (+Atk, -SpA)";
      if (stats.spa > stats.atk && stats.spe >= 80) {
        nature = "Timid (+Vel, -Atk) ou Modest (+SpA, -Atk)";
      } else if (stats.atk >= stats.spa && stats.spe >= 80) {
        nature = "Jolly (+Vel, -SpA) ou Adamant (+Atk, -SpA)";
      } else if (stats.def > stats.atk && stats.def > stats.spa) {
        nature = "Bold (+Def, -Atk) ou Impish (+Def, -SpA)";
      } else if (stats.spd > stats.atk && stats.spd > stats.spa) {
        nature = "Calm (+Def Esp, -Atk) ou Careful (+Def Esp, -SpA)";
      }

      const primaryType = p.types[0] || 'Normal';
      const compMoves = defaultMovesByType[primaryType] || defaultMovesByType['Normal'];

      let evoCondition = "Evolução Final / Não Possui Evolução";
      if (p.evos && p.evos.length > 0) {
        const nextName = p.evos.join(', ');
        if (p.evoLevel) {
          evoCondition = `Evolui para ${nextName} no Nível ${p.evoLevel}`;
        } else if (p.evoType === 'useItem') {
          evoCondition = `Evolui para ${nextName} usando ${p.evoItem || 'Pedra Evolutiva'}`;
        } else if (p.evoType === 'trade') {
          evoCondition = `Evolui para ${nextName} por Troca ${p.evoItem ? 'segurando ' + p.evoItem : ''}`;
        } else if (p.evoCondition) {
          evoCondition = `Evolui para ${nextName} (${p.evoCondition})`;
        } else {
          evoCondition = `Evolui para ${nextName}`;
        }
      } else if (p.prevo) {
        evoCondition = `Evoluído de ${p.prevo}`;
      }

      const formattedTypes = p.types.map(t => t.toLowerCase());

      const localFile = path.join(__dirname, 'src', 'assets', 'sprites', `${num}.png`);
      const spritePath = fs.existsSync(localFile) 
        ? `./assets/sprites/${num}.png` 
        : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${num}.png`;

      const shinyLocal = path.join(__dirname, 'src', 'assets', 'sprites', `${num}_shiny.png`);
      const shinySpritePath = fs.existsSync(shinyLocal)
        ? `./assets/sprites/${num}_shiny.png`
        : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${num}.png`;

      const megas = [];
      if (p.otherFormes) {
        p.otherFormes.forEach(formeName => {
          const formeKey = formeName.toLowerCase().replace(/[^a-z0-9]/g, '');
          const formeData = showdownData[formeKey];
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
        levelMoves: [
          { lvl: 1, name: "Tackle", namePt: "Investida", type: "normal", power: 40 },
          { lvl: 15, name: compMoves[0].name, namePt: compMoves[0].namePt, type: compMoves[0].type, power: compMoves[0].power },
          { lvl: 35, name: compMoves[1].name, namePt: compMoves[1].namePt, type: compMoves[1].type, power: compMoves[1].power }
        ],
        tmMoves: [
          { id: "TM10", name: "Hidden Power", namePt: "Poder Oculto", type: "normal" },
          { id: "TM17", name: "Protect", namePt: "Proteção", type: "normal" },
          { id: "TM26", name: "Earthquake", namePt: "Terremoto", type: "ground" },
          { id: "TM90", name: "Substitute", namePt: "Substituto", type: "normal" }
        ],
        megas: megas
      });
    }
  }

  allList.sort((a, b) => a.id - b.id);

  console.log(`Sucesso absoluto! Gerados ${allList.length} Pokémon oficiais.`);

  const outputPath = path.join(__dirname, 'src', 'data', 'all_pokemon.js');
  fs.writeFileSync(outputPath, `const allPokemonDatabase = ${JSON.stringify(allList)};\n`, 'utf-8');
  console.log(`Arquivo salvo com sucesso em: ${outputPath}`);
}

buildFullPokedex();
