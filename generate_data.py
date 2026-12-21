import json
import os

pokemon_database = [
    {
        "id": 1,
        "name": {"en": "Bulbasaur", "pt": "Bulbassauro"},
        "species": "Seed Pokémon",
        "types": ["grass", "poison"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/1.png",
        "stats": {"hp": 45, "atk": 49, "def": 49, "spa": 65, "spd": 65, "spe": 45},
        "evYield": {"spa": 1},
        "evYieldText": {"en": "+1 Special Attack", "pt": "+1 Ataque Especial"},
        "evolution": {
            "stage": 1,
            "condition": {"en": "Evolves into Ivysaur at Level 16", "pt": "Evolui para Ivysaur no Nível 16"},
            "next": [2]
        },
        "competitiveMoves": [
            {"name": "Sludge Bomb", "namePt": "Bomba de Lodo", "type": "poison", "category": "special", "power": 90, "desc": "STAB forte contra fadas e grama com 30% chance de veneno"},
            {"name": "Giga Drain", "namePt": "Giga Dreno", "type": "grass", "category": "special", "power": 75, "desc": "STAB com recuperação constante de vida"},
            {"name": "Sleep Powder", "namePt": "Pó Sonífero", "type": "grass", "category": "status", "power": 0, "desc": "Coloca ameaças inimigas para dormir"},
            {"name": "Synthesis", "namePt": "Síntese", "type": "grass", "category": "status", "power": 0, "desc": "Cura instantânea confiável"}
        ],
        "competitiveMeta": {
            "tier": "LC (Little Cup)",
            "item": "Eviolite (Eviolite)",
            "ability": "Chlorophyll (Clorofila)",
            "nature": "Modest (+SpA, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Tackle", "namePt": "Investida", "type": "normal", "power": 40},
            {"lvl": 3, "name": "Growl", "namePt": "Rosnado", "type": "normal", "power": 0},
            {"lvl": 7, "name": "Leech Seed", "namePt": "Semente Sanguessuga", "type": "grass", "power": 0},
            {"lvl": 9, "name": "Vine Whip", "namePt": "Chicote de Vinha", "type": "grass", "power": 45},
            {"lvl": 13, "name": "Sleep Powder", "namePt": "Pó Sonífero", "type": "grass", "power": 0},
            {"lvl": 19, "name": "Razor Leaf", "namePt": "Folha Navalha", "type": "grass", "power": 55},
            {"lvl": 33, "name": "Synthesis", "namePt": "Síntese", "type": "grass", "power": 0},
            {"lvl": 37, "name": "Seed Bomb", "namePt": "Bomba de Sementes", "type": "grass", "power": 80}
        ],
        "tmMoves": [
            {"id": "TM06", "name": "Toxic", "namePt": "Tóxico", "type": "poison"},
            {"id": "TM19", "name": "Giga Drain", "namePt": "Giga Dreno", "type": "grass"},
            {"id": "TM22", "name": "Solar Beam", "namePt": "Raio Solar", "type": "grass"},
            {"id": "TM36", "name": "Sludge Bomb", "namePt": "Bomba de Lodo", "type": "poison"},
            {"id": "HM01", "name": "Cut", "namePt": "Cortar", "type": "normal"},
            {"id": "HM04", "name": "Strength", "namePt": "Força", "type": "normal"}
        ],
        "megas": []
    },
    {
        "id": 2,
        "name": {"en": "Ivysaur", "pt": "Ivyssauro"},
        "species": "Seed Pokémon",
        "types": ["grass", "poison"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/2.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/2.png",
        "stats": {"hp": 60, "atk": 62, "def": 63, "spa": 80, "spd": 80, "spe": 60},
        "evYield": {"spa": 1, "spd": 1},
        "evYieldText": {"en": "+1 Special Attack, +1 Special Defense", "pt": "+1 Ataque Especial, +1 Defesa Especial"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves into Venusaur at Level 32", "pt": "Evolui para Venusaur no Nível 32"},
            "previous": 1,
            "next": [3]
        },
        "competitiveMoves": [
            {"name": "Giga Drain", "namePt": "Giga Dreno", "type": "grass", "category": "special", "power": 75, "desc": "Cura com alto dano sob o sol"},
            {"name": "Sludge Bomb", "namePt": "Bomba de Lodo", "type": "poison", "category": "special", "power": 90, "desc": "Dano massivo venenoso"},
            {"name": "Sleep Powder", "namePt": "Pó Sonífero", "type": "grass", "category": "status", "power": 0, "desc": "Neutraliza oponente chave"},
            {"name": "Weather Ball", "namePt": "Esfera Climática", "type": "normal", "category": "special", "power": 100, "desc": "Vira golpe de fogo tipo 100 power no Sol"}
        ],
        "competitiveMeta": {
            "tier": "NFE (Not Fully Evolved)",
            "item": "Eviolite (Eviolite)",
            "ability": "Chlorophyll (Clorofila)",
            "nature": "Timid (+Spe, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Vine Whip", "namePt": "Chicote de Vinha", "type": "grass", "power": 45},
            {"lvl": 20, "name": "Razor Leaf", "namePt": "Folha Navalha", "type": "grass", "power": 55},
            {"lvl": 44, "name": "Solar Beam", "namePt": "Raio Solar", "type": "grass", "power": 120}
        ],
        "tmMoves": [
            {"id": "TM06", "name": "Toxic", "namePt": "Tóxico", "type": "poison"},
            {"id": "TM19", "name": "Giga Drain", "namePt": "Giga Dreno", "type": "grass"},
            {"id": "HM01", "name": "Cut", "namePt": "Cortar", "type": "normal"}
        ],
        "megas": []
    },
    {
        "id": 3,
        "name": {"en": "Venusaur", "pt": "Venussauro"},
        "species": "Seed Pokémon",
        "types": ["grass", "poison"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/3.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/3.png",
        "stats": {"hp": 80, "atk": 82, "def": 83, "spa": 100, "spd": 100, "spe": 80},
        "evYield": {"spa": 2, "spd": 1},
        "evYieldText": {"en": "+2 Special Attack, +1 Special Defense", "pt": "+2 Ataque Especial, +1 Defesa Especial"},
        "evolution": {
            "stage": 3,
            "condition": {"en": "Final Evolution (Can Mega Evolve with Venusaurite)", "pt": "Evolução Final (Pode Megaevoluir com Venusaurete)"},
            "previous": 2
        },
        "competitiveMoves": [
            {"name": "Giga Drain", "namePt": "Giga Dreno", "type": "grass", "category": "special", "power": 75, "desc": "Dano estável com recuperação instantânea"},
            {"name": "Sludge Bomb", "namePt": "Bomba de Lodo", "type": "poison", "category": "special", "power": 90, "desc": "Ameaça mortal para tipos Fada e Grama"},
            {"name": "Earth Power", "namePt": "Poder da Terra", "type": "ground", "category": "special", "power": 90, "desc": "Cobertura crucial contra tipos Fogo, Aço e Veneno"},
            {"name": "Growth", "namePt": "Crescimento", "type": "normal", "category": "status", "power": 0, "desc": "+2 Atk e +2 SpA em times de Sol (Sun Sweeper)"}
        ],
        "competitiveMeta": {
            "tier": "OU (Sun Sweeper) / UU",
            "item": "Life Orb (Esfera Vital) / Venusaurite",
            "ability": "Chlorophyll (Clorofila) / Thick Fat (Gordura Grossa na Mega)",
            "nature": "Modest (+SpA, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Petal Dance", "namePt": "Dança das Pétalas", "type": "grass", "power": 120},
            {"lvl": 32, "name": "Petal Blizzard", "namePt": "Nevasca de Pétalas", "type": "grass", "power": 90},
            {"lvl": 45, "name": "Solar Beam", "namePt": "Raio Solar", "type": "grass", "power": 120}
        ],
        "tmMoves": [
            {"id": "TM06", "name": "Toxic", "namePt": "Tóxico", "type": "poison"},
            {"id": "TM15", "name": "Hyper Beam", "namePt": "Hiper Raio", "type": "normal"},
            {"id": "TM22", "name": "Solar Beam", "namePt": "Raio Solar", "type": "grass"},
            {"id": "TM26", "name": "Earthquake", "namePt": "Terremoto", "type": "ground"},
            {"id": "TM36", "name": "Sludge Bomb", "namePt": "Bomba de Lodo", "type": "poison"},
            {"id": "HM01", "name": "Cut", "namePt": "Cortar", "type": "normal"},
            {"id": "HM04", "name": "Strength", "namePt": "Força", "type": "normal"}
        ],
        "megas": [
            {
                "name": "Mega Venusaur",
                "types": ["grass", "poison"],
                "ability": "Thick Fat (Reduz dano recebido de Fogo e Gelo pela metade)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10033.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10033.png",
                "stats": {"hp": 80, "atk": 100, "def": 123, "spa": 122, "spd": 120, "spe": 80},
                "stone": "Venusaurite (Venusaurete)"
            }
        ]
    },
    {
        "id": 4,
        "name": {"en": "Charmander", "pt": "Charmander"},
        "species": "Lizard Pokémon",
        "types": ["fire"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/4.png",
        "stats": {"hp": 39, "atk": 52, "def": 43, "spa": 60, "spd": 50, "spe": 65},
        "evYield": {"spe": 1},
        "evYieldText": {"en": "+1 Speed", "pt": "+1 Velocidade"},
        "evolution": {
            "stage": 1,
            "condition": {"en": "Evolves into Charmeleon at Level 16", "pt": "Evolui para Charmeleon no Nível 16"},
            "next": [5]
        },
        "competitiveMoves": [
            {"name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire", "category": "special", "power": 90, "desc": "STAB principal com dano de fogo constante"},
            {"name": "Dragon Pulse", "namePt": "Pulso do Dragão", "type": "dragon", "category": "special", "power": 85, "desc": "Excelente cobertura contra dragões"},
            {"name": "Fire Blast", "namePt": "Explosão de Fogo", "type": "fire", "category": "special", "power": 110, "desc": "Nuke poderoso para nocautear oponentes"},
            {"name": "Will-O-Wisp", "namePt": "Fogo-Fátuo", "type": "fire", "category": "status", "power": 0, "desc": "Corta o Ataque físico do adversário pela metade"}
        ],
        "competitiveMeta": {
            "tier": "LC (Little Cup)",
            "item": "Choice Scarf (Lenço da Escolha)",
            "ability": "Solar Power (Poder Solar)",
            "nature": "Timid (+Spe, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Scratch", "namePt": "Arranhão", "type": "normal", "power": 40},
            {"lvl": 4, "name": "Ember", "namePt": "Brasa", "type": "fire", "power": 40},
            {"lvl": 24, "name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire", "power": 90}
        ],
        "tmMoves": [
            {"id": "TM35", "name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire"},
            {"id": "TM38", "name": "Fire Blast", "namePt": "Explosão de Fogo", "type": "fire"},
            {"id": "HM01", "name": "Cut", "namePt": "Cortar", "type": "normal"}
        ],
        "megas": []
    },
    {
        "id": 5,
        "name": {"en": "Charmeleon", "pt": "Charmeleon"},
        "species": "Flame Pokémon",
        "types": ["fire"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/5.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/5.png",
        "stats": {"hp": 58, "atk": 64, "def": 58, "spa": 80, "spd": 65, "spe": 80},
        "evYield": {"spa": 1, "spe": 1},
        "evYieldText": {"en": "+1 Special Attack, +1 Speed", "pt": "+1 Ataque Especial, +1 Velocidade"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves into Charizard at Level 36", "pt": "Evolui para Charizard no Nível 36"},
            "previous": 4,
            "next": [6]
        },
        "competitiveMoves": [
            {"name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire", "category": "special", "power": 90, "desc": "Alto dano incendiário"},
            {"name": "Dragon Pulse", "namePt": "Pulso do Dragão", "type": "dragon", "category": "special", "power": 85, "desc": "Cobertura neutra confiável"},
            {"name": "Fire Blast", "namePt": "Explosão de Fogo", "type": "fire", "category": "special", "power": 110, "desc": "Poder bruto no sol"},
            {"name": "Focus Blast", "namePt": "Explosão Focalizada", "type": "fighting", "category": "special", "power": 120, "desc": "Dano super efetivo contra pedras e aço"}
        ],
        "competitiveMeta": {
            "tier": "NFE (Not Fully Evolved)",
            "item": "Eviolite (Eviolite)",
            "ability": "Solar Power (Poder Solar)",
            "nature": "Timid (+Spe, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Scratch", "namePt": "Arranhão", "type": "normal", "power": 40},
            {"lvl": 30, "name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire", "power": 90}
        ],
        "tmMoves": [
            {"id": "TM35", "name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire"},
            {"id": "HM01", "name": "Cut", "namePt": "Cortar", "type": "normal"}
        ],
        "megas": []
    },
    {
        "id": 6,
        "name": {"en": "Charizard", "pt": "Charizard"},
        "species": "Flame Pokémon",
        "types": ["fire", "flying"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/6.png",
        "stats": {"hp": 78, "atk": 84, "def": 78, "spa": 109, "spd": 85, "spe": 100},
        "evYield": {"spa": 3},
        "evYieldText": {"en": "+3 Special Attack", "pt": "+3 Ataque Especial"},
        "evolution": {
            "stage": 3,
            "condition": {"en": "Final Evolution (Has Mega X and Mega Y)", "pt": "Evolução Final (Possui Mega X e Mega Y)"},
            "previous": 5
        },
        "competitiveMoves": [
            {"name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire", "category": "special", "power": 90, "desc": "STAB potente amplificado por Drought ou Solar Power"},
            {"name": "Air Slash", "namePt": "Golpe de Ar", "type": "flying", "category": "special", "power": 75, "desc": "STAB voador com 30% de chance de flinch"},
            {"name": "Solar Beam", "namePt": "Raio Solar", "type": "grass", "category": "special", "power": 120, "desc": "Dispara em 1 turno no Sol destruindo tipos Água e Pedra"},
            {"name": "Roost", "namePt": "Pouso", "type": "flying", "category": "status", "power": 0, "desc": "Recupera 50% de HP mitigando dano de Stealth Rock"}
        ],
        "competitiveMeta": {
            "tier": "OU / Uber (Mega Y & Mega X)",
            "item": "Charizardite Y / Charizardite X / Heavy-Duty Boots",
            "ability": "Solar Power (Poder Solar) / Drought (Mega Y) / Tough Claws (Mega X)",
            "nature": "Timid (+Spe, -Atk) ou Jolly para Mega X"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Dragon Claw", "namePt": "Garra de Dragão", "type": "dragon", "power": 80},
            {"lvl": 1, "name": "Air Slash", "namePt": "Golpe de Ar", "type": "flying", "power": 75},
            {"lvl": 47, "name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire", "power": 90},
            {"lvl": 62, "name": "Fire Blast", "namePt": "Explosão de Fogo", "type": "fire", "power": 110},
            {"lvl": 77, "name": "Flare Blitz", "namePt": "Bombardeio de Chamas", "type": "fire", "power": 120}
        ],
        "tmMoves": [
            {"id": "TM02", "name": "Dragon Claw", "namePt": "Garra de Dragão", "type": "dragon"},
            {"id": "TM22", "name": "Solar Beam", "namePt": "Raio Solar", "type": "grass"},
            {"id": "TM26", "name": "Earthquake", "namePt": "Terremoto", "type": "ground"},
            {"id": "TM35", "name": "Flamethrower", "namePt": "Lança-Chamas", "type": "fire"},
            {"id": "TM38", "name": "Fire Blast", "namePt": "Explosão de Fogo", "type": "fire"},
            {"id": "TM52", "name": "Focus Blast", "namePt": "Explosão Focalizada", "type": "fighting"},
            {"id": "HM01", "name": "Cut", "namePt": "Cortar", "type": "normal"},
            {"id": "HM02", "name": "Fly", "namePt": "Voar", "type": "flying"},
            {"id": "HM04", "name": "Strength", "namePt": "Força", "type": "normal"}
        ],
        "megas": [
            {
                "name": "Mega Charizard X",
                "types": ["fire", "dragon"],
                "ability": "Tough Claws (+30% dano em golpes de contato físico)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10034.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10034.png",
                "stats": {"hp": 78, "atk": 130, "def": 111, "spa": 130, "spd": 85, "spe": 100},
                "stone": "Charizardite X"
            },
            {
                "name": "Mega Charizard Y",
                "types": ["fire", "flying"],
                "ability": "Drought (Invoca Sol Intenso automaticamente ao entrar)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10035.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10035.png",
                "stats": {"hp": 78, "atk": 104, "def": 78, "spa": 159, "spd": 115, "spe": 100},
                "stone": "Charizardite Y"
            }
        ]
    },
    {
        "id": 7,
        "name": {"en": "Squirtle", "pt": "Squirtle"},
        "species": "Tiny Turtle Pokémon",
        "types": ["water"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/7.png",
        "stats": {"hp": 44, "atk": 48, "def": 65, "spa": 50, "spd": 64, "spe": 43},
        "evYield": {"def": 1},
        "evYieldText": {"en": "+1 Defense", "pt": "+1 Defesa"},
        "evolution": {
            "stage": 1,
            "condition": {"en": "Evolves into Wartortle at Level 16", "pt": "Evolui para Wartortle no Nível 16"},
            "next": [8]
        },
        "competitiveMoves": [
            {"name": "Water Pulse", "namePt": "Pulso d'Água", "type": "water", "category": "special", "power": 60, "desc": "Buffado por Mega Launcher com chance de confusão"},
            {"name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice", "category": "special", "power": 90, "desc": "Cobertura crucial contra tipos Planta e Dragão"},
            {"name": "Rapid Spin", "namePt": "Giro Rápido", "type": "normal", "category": "physical", "power": 50, "desc": "Remove riscos de campo (hazards) e aumenta Speed"},
            {"name": "Scald", "namePt": "Escaldar", "type": "water", "category": "special", "power": 80, "desc": "Causa queimadura em atacantes físicos"}
        ],
        "competitiveMeta": {
            "tier": "LC (Little Cup)",
            "item": "Eviolite (Eviolite)",
            "ability": "Rain Dish (Prato de Chuva)",
            "nature": "Bold (+Def, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Tackle", "namePt": "Investida", "type": "normal", "power": 40},
            {"lvl": 3, "name": "Water Gun", "namePt": "Revólver d'Água", "type": "water", "power": 40},
            {"lvl": 9, "name": "Rapid Spin", "namePt": "Giro Rápido", "type": "normal", "power": 50},
            {"lvl": 15, "name": "Water Pulse", "namePt": "Pulso d'Água", "type": "water", "power": 60},
            {"lvl": 33, "name": "Hydro Pump", "namePt": "Jato d'Água", "type": "water", "power": 110}
        ],
        "tmMoves": [
            {"id": "TM13", "name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice"},
            {"id": "TM55", "name": "Scald", "namePt": "Escaldar", "type": "water"},
            {"id": "HM03", "name": "Surf", "namePt": "Surfe", "type": "water"}
        ],
        "megas": []
    },
    {
        "id": 8,
        "name": {"en": "Wartortle", "pt": "Wartortle"},
        "species": "Turtle Pokémon",
        "types": ["water"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/8.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/8.png",
        "stats": {"hp": 59, "atk": 63, "def": 80, "spa": 65, "spd": 80, "spe": 58},
        "evYield": {"def": 1, "spd": 1},
        "evYieldText": {"en": "+1 Defense, +1 Special Defense", "pt": "+1 Defesa, +1 Defesa Especial"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves into Blastoise at Level 36", "pt": "Evolui para Blastoise no Nível 36"},
            "previous": 7,
            "next": [9]
        },
        "competitiveMoves": [
            {"name": "Scald", "namePt": "Escaldar", "type": "water", "category": "special", "power": 80, "desc": "Suporte defensivo com 30% queima"},
            {"name": "Rapid Spin", "namePt": "Giro Rápido", "type": "normal", "category": "physical", "power": 50, "desc": "Limpa perigos do lado do time"},
            {"name": "Toxic", "namePt": "Tóxico", "type": "poison", "category": "status", "power": 0, "desc": "Desgaste progressivo de HP"},
            {"name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice", "category": "special", "power": 90, "desc": "Dano contra dragões e grama"}
        ],
        "competitiveMeta": {
            "tier": "NFE (Not Fully Evolved)",
            "item": "Eviolite (Eviolite)",
            "ability": "Rain Dish (Prato de Chuva)",
            "nature": "Bold (+Def, -Atk)"
        },
        "levelMoves": [
            {"lvl": 16, "name": "Water Pulse", "namePt": "Pulso d'Água", "type": "water", "power": 60},
            {"lvl": 37, "name": "Hydro Pump", "namePt": "Jato d'Água", "type": "water", "power": 110}
        ],
        "tmMoves": [
            {"id": "TM13", "name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice"},
            {"id": "HM03", "name": "Surf", "namePt": "Surfe", "type": "water"}
        ],
        "megas": []
    },
    {
        "id": 9,
        "name": {"en": "Blastoise", "pt": "Blastoise"},
        "species": "Shellfish Pokémon",
        "types": ["water"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/9.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/9.png",
        "stats": {"hp": 79, "atk": 83, "def": 100, "spa": 85, "spd": 105, "spe": 78},
        "evYield": {"spd": 3},
        "evYieldText": {"en": "+3 Special Defense", "pt": "+3 Defesa Especial"},
        "evolution": {
            "stage": 3,
            "condition": {"en": "Final Evolution (Can Mega Evolve with Blastoisinite)", "pt": "Evolução Final (Pode Megaevoluir com Blastoisita)"},
            "previous": 8
        },
        "competitiveMoves": [
            {"name": "Shell Smash", "namePt": "Quebra de Concha", "type": "normal", "category": "status", "power": 0, "desc": "Dobra Atk, SpA e Speed em troca de defesas (+2 em tudo)"},
            {"name": "Hydro Pump", "namePt": "Jato d'Água", "type": "water", "category": "special", "power": 110, "desc": "Nuke esmagador de água"},
            {"name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice", "category": "special", "power": 90, "desc": "Destrói tipos Dragão e Grama defensivos"},
            {"name": "Aura Sphere", "namePt": "Esfera de Aura", "type": "fighting", "category": "special", "power": 80, "desc": "Golpe que nunca erra, ampliado por Mega Launcher"}
        ],
        "competitiveMeta": {
            "tier": "UU / Uber (Mega Blastoise)",
            "item": "White Herb (Erva Branca) / Blastoisinite",
            "ability": "Torrent (Torrente) / Mega Launcher (+50% em tiros e pulsos na Mega)",
            "nature": "Modest (+SpA, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Flash Cannon", "namePt": "Canhão de Luz", "type": "steel", "power": 80},
            {"lvl": 1, "name": "Hydro Pump", "namePt": "Jato d'Água", "type": "water", "power": 110},
            {"lvl": 60, "name": "Skull Bash", "namePt": "Cabeçada Quebra-Crânio", "type": "normal", "power": 130}
        ],
        "tmMoves": [
            {"id": "TM13", "name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice"},
            {"id": "TM15", "name": "Hyper Beam", "namePt": "Hiper Raio", "type": "normal"},
            {"id": "TM26", "name": "Earthquake", "namePt": "Terremoto", "type": "ground"},
            {"id": "TM55", "name": "Scald", "namePt": "Escaldar", "type": "water"},
            {"id": "HM03", "name": "Surf", "namePt": "Surfe", "type": "water"},
            {"id": "HM07", "name": "Waterfall", "namePt": "Cachoeira", "type": "water"}
        ],
        "megas": [
            {
                "name": "Mega Blastoise",
                "types": ["water"],
                "ability": "Mega Launcher (+50% poder em golpes de Pulso e Aura)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10036.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10036.png",
                "stats": {"hp": 79, "atk": 103, "def": 120, "spa": 135, "spd": 115, "spe": 78},
                "stone": "Blastoisinite (Blastoisita)"
            }
        ]
    },
    {
        "id": 25,
        "name": {"en": "Pikachu", "pt": "Pikachu"},
        "species": "Mouse Pokémon",
        "types": ["electric"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/25.png",
        "stats": {"hp": 35, "atk": 55, "def": 40, "spa": 50, "spd": 50, "spe": 90},
        "evYield": {"spe": 2},
        "evYieldText": {"en": "+2 Speed", "pt": "+2 Velocidade"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves into Raichu using a Thunder Stone (or Alolan Raichu in Alola)", "pt": "Evolui para Raichu usando a Pedra do Trovão (ou Raichu de Alola em Alola)"},
            "next": [26]
        },
        "competitiveMoves": [
            {"name": "Volt Tackle", "namePt": "Investida Trovão", "type": "electric", "category": "physical", "power": 120, "desc": "Golpe assinatura devastador que causa dano colossal com Light Ball"},
            {"name": "Thunderbolt", "namePt": "Raio do Trovão", "type": "electric", "category": "special", "power": 90, "desc": "Ataque elétrico estável e preciso com 10% paralisia"},
            {"name": "Fake Out", "namePt": "Surpresa Amiga", "type": "normal", "category": "physical", "power": 40, "desc": "Prioridade +3 garantindo flinch no 1º turno"},
            {"name": "Extreme Speed", "namePt": "Velocidade Extrema", "type": "normal", "category": "physical", "power": 80, "desc": "Finalizador prioritário ultra rápido"}
        ],
        "competitiveMeta": {
            "tier": "NFE / VGC Support",
            "item": "Light Ball (Dobra o Atk e SpA de Pikachu)",
            "ability": "Lightning Rod (Para-Raios)",
            "nature": "Naive (+Spe, -SpD) ou Jolly"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Thunder Shock", "namePt": "Choque do Trovão", "type": "electric", "power": 40},
            {"lvl": 10, "name": "Quick Attack", "namePt": "Ataque Rápido", "type": "normal", "power": 40},
            {"lvl": 29, "name": "Thunderbolt", "namePt": "Raio do Trovão", "type": "electric", "power": 90},
            {"lvl": 37, "name": "Wild Charge", "namePt": "Carga Selvagem", "type": "electric", "power": 90}
        ],
        "tmMoves": [
            {"id": "TM24", "name": "Thunderbolt", "namePt": "Raio do Trovão", "type": "electric"},
            {"id": "TM73", "name": "Thunder Wave", "namePt": "Onda do Trovão", "type": "electric"},
            {"id": "HM04", "name": "Strength", "namePt": "Força", "type": "normal"}
        ],
        "megas": []
    },
    {
        "id": 26,
        "name": {"en": "Raichu", "pt": "Raichu"},
        "species": "Mouse Pokémon",
        "types": ["electric"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/26.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/26.png",
        "stats": {"hp": 60, "atk": 90, "def": 55, "spa": 90, "spd": 80, "spe": 110},
        "evYield": {"spe": 3},
        "evYieldText": {"en": "+3 Speed", "pt": "+3 Velocidade"},
        "evolution": {
            "stage": 3,
            "condition": {"en": "Final Evolution (Evolved with Thunder Stone)", "pt": "Evolução Final (Evoluído com Pedra do Trovão)"},
            "previous": 25
        },
        "competitiveMoves": [
            {"name": "Thunderbolt", "namePt": "Raio do Trovão", "type": "electric", "category": "special", "power": 90, "desc": "Dano elétrico principal"},
            {"name": "Volt Switch", "namePt": "Troca de Voltagem", "type": "electric", "category": "special", "power": 70, "desc": "Gera iniciativa mantendo momentum e trocando de monstro"},
            {"name": "Focus Blast", "namePt": "Explosão Focalizada", "type": "fighting", "category": "special", "power": 120, "desc": "Destrói tipos Pedra, Terra e Aço"},
            {"name": "Nasty Plot", "namePt": "Plano Malicioso", "type": "dark", "category": "status", "power": 0, "desc": "Dobra o Ataque Especial (+2 SpA)"}
        ],
        "competitiveMeta": {
            "tier": "PU / VGC Support Staples",
            "item": "Focus Sash (Faixa de Foco) / Life Orb",
            "ability": "Lightning Rod (Para-Raios)",
            "nature": "Timid (+Spe, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Thunderbolt", "namePt": "Raio do Trovão", "type": "electric", "power": 90},
            {"lvl": 1, "name": "Quick Attack", "namePt": "Ataque Rápido", "type": "normal", "power": 40}
        ],
        "tmMoves": [
            {"id": "TM24", "name": "Thunderbolt", "namePt": "Raio do Trovão", "type": "electric"},
            {"id": "TM72", "name": "Volt Switch", "namePt": "Troca de Voltagem", "type": "electric"}
        ],
        "megas": []
    },
    {
        "id": 94,
        "name": {"en": "Gengar", "pt": "Gengar"},
        "species": "Shadow Pokémon",
        "types": ["ghost", "poison"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/94.png",
        "stats": {"hp": 60, "atk": 65, "def": 60, "spa": 130, "spd": 75, "spe": 110},
        "evYield": {"spa": 3},
        "evYieldText": {"en": "+3 Special Attack", "pt": "+3 Ataque Especial"},
        "evolution": {
            "stage": 3,
            "condition": {"en": "Evolves from Haunter by Trading (Can Mega Evolve)", "pt": "Evolui de Haunter por Troca (Pode Megaevoluir)"}
        },
        "competitiveMoves": [
            {"name": "Shadow Ball", "namePt": "Bola Sombria", "type": "ghost", "category": "special", "power": 80, "desc": "STAB fantasma incrível com chance de baixar SpD"},
            {"name": "Sludge Wave", "namePt": "Onda de Lodo", "type": "poison", "category": "special", "power": 95, "desc": "STAB venenoso mortal para fadas"},
            {"name": "Focus Blast", "namePt": "Explosão Focalizada", "type": "fighting", "category": "special", "power": 120, "desc": "Cobre a fraqueza contra tipos Noturno e Aço perfeitamente"},
            {"name": "Nasty Plot", "namePt": "Plano Malicioso", "type": "dark", "category": "status", "power": 0, "desc": "Transforma o Gengar em um sweeper imparável"}
        ],
        "competitiveMeta": {
            "tier": "UUBL / Uber (Mega Gengar)",
            "item": "Choice Specs / Life Orb / Gengarite",
            "ability": "Cursed Body / Shadow Tag (Na Mega)",
            "nature": "Timid (+Spe, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Shadow Ball", "namePt": "Bola Sombria", "type": "ghost", "power": 80},
            {"lvl": 1, "name": "Hypnosis", "namePt": "Hipnose", "type": "psychic", "power": 0},
            {"lvl": 30, "name": "Night Shade", "namePt": "Sombra Noturna", "type": "ghost", "power": 0}
        ],
        "tmMoves": [
            {"id": "TM30", "name": "Shadow Ball", "namePt": "Bola Sombria", "type": "ghost"},
            {"id": "TM36", "name": "Sludge Bomb", "namePt": "Bomba de Lodo", "type": "poison"},
            {"id": "TM52", "name": "Focus Blast", "namePt": "Explosão Focalizada", "type": "fighting"}
        ],
        "megas": [
            {
                "name": "Mega Gengar",
                "types": ["ghost", "poison"],
                "ability": "Shadow Tag (Impede completamente a troca do Pokémon adversário)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10038.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10038.png",
                "stats": {"hp": 60, "atk": 65, "def": 80, "spa": 170, "spd": 95, "spe": 130},
                "stone": "Gengarite (Gengarita)"
            }
        ]
    },
    {
        "id": 130,
        "name": {"en": "Gyarados", "pt": "Gyarados"},
        "species": "Atrocious Pokémon",
        "types": ["water", "flying"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/130.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/130.png",
        "stats": {"hp": 95, "atk": 125, "def": 79, "spa": 60, "spd": 100, "spe": 81},
        "evYield": {"atk": 2},
        "evYieldText": {"en": "+2 Attack", "pt": "+2 Ataque"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves from Magikarp at Level 20 (Can Mega Evolve)", "pt": "Evolui de Magikarp no Nível 20 (Pode Megaevoluir)"}
        },
        "competitiveMoves": [
            {"name": "Dragon Dance", "namePt": "Dança do Dragão", "type": "dragon", "category": "status", "power": 0, "desc": "+1 Ataque e +1 Velocidade por uso"},
            {"name": "Waterfall", "namePt": "Cachoeira", "type": "water", "category": "physical", "power": 80, "desc": "STAB confiável de água com 20% flinch"},
            {"name": "Earthquake", "namePt": "Terremoto", "type": "ground", "category": "physical", "power": 100, "desc": "Elimina sua fraqueza 4x contra tipos Elétricos"},
            {"name": "Bounce", "namePt": "Salto Saltitante", "type": "flying", "category": "physical", "power": 85, "desc": "STAB voador com chance de paralisia"}
        ],
        "competitiveMeta": {
            "tier": "UU / OU (Mega Gyarados)",
            "item": "Leftovers (Sobras) / Gyaradosite / Heavy-Duty Boots",
            "ability": "Intimidate (Intimidação) / Mold Breaker (Na Mega)",
            "nature": "Jolly (+Spe, -SpA) ou Adamant"
        },
        "levelMoves": [
            {"lvl": 21, "name": "Waterfall", "namePt": "Cachoeira", "type": "water", "power": 80},
            {"lvl": 42, "name": "Dragon Dance", "namePt": "Dança do Dragão", "type": "dragon", "power": 0}
        ],
        "tmMoves": [
            {"id": "TM26", "name": "Earthquake", "namePt": "Terremoto", "type": "ground"},
            {"id": "HM03", "name": "Surf", "namePt": "Surfe", "type": "water"},
            {"id": "HM07", "name": "Waterfall", "namePt": "Cachoeira", "type": "water"}
        ],
        "megas": [
            {
                "name": "Mega Gyarados",
                "types": ["water", "dark"],
                "ability": "Mold Breaker (Ignora habilidades defensivas como Levitate e Sturdy)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10041.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10041.png",
                "stats": {"hp": 95, "atk": 155, "def": 109, "spa": 70, "spd": 130, "spe": 81},
                "stone": "Gyaradosite (Gyaradosita)"
            }
        ]
    },
    {
        "id": 150,
        "name": {"en": "Mewtwo", "pt": "Mewtwo"},
        "species": "Genetic Pokémon",
        "types": ["psychic"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/150.png",
        "stats": {"hp": 106, "atk": 110, "def": 90, "spa": 154, "spd": 90, "spe": 130},
        "evYield": {"spa": 3},
        "evYieldText": {"en": "+3 Special Attack", "pt": "+3 Ataque Especial"},
        "evolution": {
            "stage": 1,
            "condition": {"en": "Legendary Pokémon (Does not evolve - Has Mega X & Mega Y)", "pt": "Pokémon Lendário (Não evolui - Possui Mega X e Mega Y)"}
        },
        "competitiveMoves": [
            {"name": "Psystrike", "namePt": "Golpe Psíquico", "type": "psychic", "category": "special", "power": 100, "desc": "Calcula o dano usando a Defesa Física do alvo, destruindo Blissey"},
            {"name": "Focus Blast", "namePt": "Explosão Focalizada", "type": "fighting", "category": "special", "power": 120, "desc": "Cobre fraquezas contra tipos Noturno e Aço"},
            {"name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice", "category": "special", "power": 90, "desc": "Destrói lendários dragões e voadores"},
            {"name": "Calm Mind", "namePt": "Mente Serena", "type": "psychic", "category": "status", "power": 0, "desc": "+1 Ataque Especial e +1 Defesa Especial"}
        ],
        "competitiveMeta": {
            "tier": "Uber / AG (Anything Goes)",
            "item": "Life Orb / Mewtwonite Y / Mewtwonite X",
            "ability": "Pressure (Pressão) / Insomnia (Mega Y) / Steadfast (Mega X)",
            "nature": "Timid (+Spe, -Atk) ou Naive"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Confusion", "namePt": "Confusão", "type": "psychic", "power": 50},
            {"lvl": 56, "name": "Aura Sphere", "namePt": "Esfera de Aura", "type": "fighting", "power": 80},
            {"lvl": 80, "name": "Psystrike", "namePt": "Golpe Psíquico", "type": "psychic", "power": 100}
        ],
        "tmMoves": [
            {"id": "TM13", "name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice"},
            {"id": "TM24", "name": "Thunderbolt", "namePt": "Raio do Trovão", "type": "electric"},
            {"id": "TM29", "name": "Psychic", "namePt": "Psíquico", "type": "psychic"},
            {"id": "TM52", "name": "Focus Blast", "namePt": "Explosão Focalizada", "type": "fighting"}
        ],
        "megas": [
            {
                "name": "Mega Mewtwo X",
                "types": ["psychic", "fighting"],
                "ability": "Steadfast (Aumenta velocidade ao sofrer flinch)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10043.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10043.png",
                "stats": {"hp": 106, "atk": 190, "def": 100, "spa": 154, "spd": 100, "spe": 130},
                "stone": "Mewtwonite X"
            },
            {
                "name": "Mega Mewtwo Y",
                "types": ["psychic"],
                "ability": "Insomnia (Imune a sono)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10044.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10044.png",
                "stats": {"hp": 106, "atk": 150, "def": 70, "spa": 194, "spd": 120, "spe": 140},
                "stone": "Mewtwonite Y"
            }
        ]
    },
    {
        "id": 448,
        "name": {"en": "Lucario", "pt": "Lucario"},
        "species": "Aura Pokémon",
        "types": ["fighting", "steel"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/448.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/448.png",
        "stats": {"hp": 70, "atk": 110, "def": 70, "spa": 115, "spd": 70, "spe": 90},
        "evYield": {"atk": 1, "spa": 1},
        "evYieldText": {"en": "+1 Attack, +1 Special Attack", "pt": "+1 Ataque, +1 Ataque Especial"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves from Riolu with High Friendship during Day (Can Mega Evolve)", "pt": "Evolui de Riolu com Alta Amizade durante o Dia (Pode Megaevoluir)"}
        },
        "competitiveMoves": [
            {"name": "Close Combat", "namePt": "Corpo a Corpo", "type": "fighting", "category": "physical", "power": 120, "desc": "Dano físico nuclear com Adaptability na Mega"},
            {"name": "Meteor Mash", "namePt": "Meteoro Esmagador", "type": "steel", "category": "physical", "power": 90, "desc": "STAB de aço poderoso com 20% de subir o Ataque"},
            {"name": "Extreme Speed", "namePt": "Velocidade Extrema", "type": "normal", "category": "physical", "power": 80, "desc": "Prioridade insana +2 para aniquilar alvos fracos"},
            {"name": "Swords Dance", "namePt": "Dança das Espadas", "type": "normal", "category": "status", "power": 0, "desc": "Dobra o Ataque instantaneamente (+2 Atk)"}
        ],
        "competitiveMeta": {
            "tier": "UU / Uber (Mega Lucario)",
            "item": "Life Orb / Lucarionite",
            "ability": "Adaptability (Dobra bônus STAB de 1.5x para 2.0x na Mega)",
            "nature": "Jolly (+Spe, -SpA) ou Adamant"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Aura Sphere", "namePt": "Esfera de Aura", "type": "fighting", "power": 80},
            {"lvl": 42, "name": "Close Combat", "namePt": "Corpo a Corpo", "type": "fighting", "power": 120},
            {"lvl": 51, "name": "Extreme Speed", "namePt": "Velocidade Extrema", "type": "normal", "power": 80}
        ],
        "tmMoves": [
            {"id": "TM26", "name": "Earthquake", "namePt": "Terremoto", "type": "ground"},
            {"id": "TM71", "name": "Stone Edge", "namePt": "Borda de Pedra", "type": "rock"},
            {"id": "HM04", "name": "Strength", "namePt": "Força", "type": "normal"}
        ],
        "megas": [
            {
                "name": "Mega Lucario",
                "types": ["fighting", "steel"],
                "ability": "Adaptability (Aumenta o STAB para 200% de dano)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10059.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10059.png",
                "stats": {"hp": 70, "atk": 145, "def": 88, "spa": 140, "spd": 70, "spe": 112},
                "stone": "Lucarionite (Lucarionita)"
            }
        ]
    },
    {
        "id": 445,
        "name": {"en": "Garchomp", "pt": "Garchomp"},
        "species": "Mach Pokémon",
        "types": ["dragon", "ground"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/445.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/445.png",
        "stats": {"hp": 108, "atk": 130, "def": 95, "spa": 80, "spd": 85, "spe": 102},
        "evYield": {"atk": 3},
        "evYieldText": {"en": "+3 Attack", "pt": "+3 Ataque"},
        "evolution": {
            "stage": 3,
            "condition": {"en": "Evolves from Gabite at Level 48 (Can Mega Evolve)", "pt": "Evolui de Gabite no Nível 48 (Pode Megaevoluir)"}
        },
        "competitiveMoves": [
            {"name": "Earthquake", "namePt": "Terremoto", "type": "ground", "category": "physical", "power": 100, "desc": "STAB terrestre devastador sem desvantagens"},
            {"name": "Outrage", "namePt": "Ultraje Furioso", "type": "dragon", "category": "physical", "power": 120, "desc": "STAB dragão de força monstruosa"},
            {"name": "Swords Dance", "namePt": "Dança das Espadas", "type": "normal", "category": "status", "power": 0, "desc": "Dobra o Ataque para sweep completo"},
            {"name": "Stealth Rock", "namePt": "Pedras Ocultas", "type": "rock", "category": "status", "power": 0, "desc": "Causa dano a qualquer adversário ao entrar"}
        ],
        "competitiveMeta": {
            "tier": "OU (OverUsed)",
            "item": "Rocky Helmet (Capacete Dentado) / Life Orb / Garchompite",
            "ability": "Rough Skin (Pele Áspera) / Sand Force (Na Mega)",
            "nature": "Jolly (+Spe, -SpA)"
        },
        "levelMoves": [
            {"lvl": 40, "name": "Dragon Claw", "namePt": "Garra de Dragão", "type": "dragon", "power": 80},
            {"lvl": 48, "name": "Earthquake", "namePt": "Terremoto", "type": "ground", "power": 100}
        ],
        "tmMoves": [
            {"id": "TM02", "name": "Dragon Claw", "namePt": "Garra de Dragão", "type": "dragon"},
            {"id": "TM26", "name": "Earthquake", "namePt": "Terremoto", "type": "ground"},
            {"id": "TM71", "name": "Stone Edge", "namePt": "Borda de Pedra", "type": "rock"},
            {"id": "HM03", "name": "Surf", "namePt": "Surfe", "type": "water"}
        ],
        "megas": [
            {
                "name": "Mega Garchomp",
                "types": ["dragon", "ground"],
                "ability": "Sand Force (+30% dano em Terra, Pedra e Aço na Tempestade de Areia)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10058.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10058.png",
                "stats": {"hp": 108, "atk": 170, "def": 115, "spa": 120, "spd": 95, "spe": 92},
                "stone": "Garchompite (Garchompita)"
            }
        ]
    },
    {
        "id": 384,
        "name": {"en": "Rayquaza", "pt": "Rayquaza"},
        "species": "Sky High Pokémon",
        "types": ["dragon", "flying"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/384.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/384.png",
        "stats": {"hp": 105, "atk": 150, "def": 90, "spa": 150, "spd": 90, "spe": 95},
        "evYield": {"atk": 2, "spa": 1},
        "evYieldText": {"en": "+2 Attack, +1 Special Attack", "pt": "+2 Ataque, +1 Ataque Especial"},
        "evolution": {
            "stage": 1,
            "condition": {"en": "Legendary Pokémon (Mega Evolves knowing Dragon Ascent)", "pt": "Lendário (Megaevolui conhecendo Dragon Ascent)"}
        },
        "competitiveMoves": [
            {"name": "Dragon Ascent", "namePt": "Ascensão do Dragão", "type": "flying", "category": "physical", "power": 120, "desc": "Permite Megaevoluir segurando qualquer item! Dano descomunal"},
            {"name": "V-create", "namePt": "Criar em V", "type": "fire", "category": "physical", "power": 180, "desc": "O golpe de fogo mais forte do jogo"},
            {"name": "Extreme Speed", "namePt": "Velocidade Extrema", "type": "normal", "category": "physical", "power": 80, "desc": "Prioridade devastadora com ataque absurdo"},
            {"name": "Dragon Dance", "namePt": "Dança do Dragão", "type": "dragon", "category": "status", "power": 0, "desc": "+1 Ataque e +1 Velocidade"}
        ],
        "competitiveMeta": {
            "tier": "AG (Anything Goes - Banido de Ubers)",
            "item": "Life Orb (Esfera Vital) / Choice Band",
            "ability": "Delta Stream (Cria ventos que neutralizam fraquezas voadoras)",
            "nature": "Jolly (+Spe, -SpA) ou Adamant"
        },
        "levelMoves": [
            {"lvl": 45, "name": "Extreme Speed", "namePt": "Velocidade Extrema", "type": "normal", "power": 80},
            {"lvl": 81, "name": "Outrage", "namePt": "Ultraje Furioso", "type": "dragon", "power": 120}
        ],
        "tmMoves": [
            {"id": "TM02", "name": "Dragon Claw", "namePt": "Garra de Dragão", "type": "dragon"},
            {"id": "TM26", "name": "Earthquake", "namePt": "Terremoto", "type": "ground"},
            {"id": "HM02", "name": "Fly", "namePt": "Voar", "type": "flying"}
        ],
        "megas": [
            {
                "name": "Mega Rayquaza",
                "types": ["dragon", "flying"],
                "ability": "Delta Stream (Ventos Misteriosos que neutralizam fraquezas voadoras)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10079.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10079.png",
                "stats": {"hp": 105, "atk": 180, "def": 100, "spa": 180, "spd": 100, "spe": 115},
                "stone": "Dragon Ascent Move (Sem pedra necessária)"
            }
        ]
    },
    {
        "id": 133,
        "name": {"en": "Eevee", "pt": "Eevee"},
        "species": "Evolution Pokémon",
        "types": ["normal"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/133.png",
        "stats": {"hp": 55, "atk": 55, "def": 50, "spa": 45, "spd": 65, "spe": 55},
        "evYield": {"spd": 1},
        "evYieldText": {"en": "+1 Special Defense", "pt": "+1 Defesa Especial"},
        "evolution": {
            "stage": 1,
            "condition": {"en": "Has 8 evolutions: Water Stone (Vaporeon), Thunder (Jolteon), Fire (Flareon), Day Friendship (Espeon), Night Friendship (Umbreon), Leaf (Leafeon), Ice (Glaceon), Fairy Move (Sylveon)", "pt": "8 evoluções: Pedra Água (Vaporeon), Trovão (Jolteon), Fogo (Flareon), Amizade Dia (Espeon), Amizade Noite (Umbreon), Folha (Leafeon), Gelo (Glaceon), Golpe Fada (Sylveon)"},
            "next": [197, 700]
        },
        "competitiveMoves": [
            {"name": "Wish", "namePt": "Desejo de Cura", "type": "normal", "category": "status", "power": 0, "desc": "Cura metade do HP no turno seguinte"},
            {"name": "Protect", "namePt": "Proteção", "type": "normal", "category": "status", "power": 0, "desc": "Bloqueia ataques recebendo a cura de Wish"},
            {"name": "Double-Edge", "namePt": "Fio Duplo", "type": "normal", "category": "physical", "power": 120, "desc": "Ataque forte físico com recuo"},
            {"name": "Heal Bell", "namePt": "Sino de Cura", "type": "normal", "category": "status", "power": 0, "desc": "Cura todos os problemas de status da equipe"}
        ],
        "competitiveMeta": {
            "tier": "LC (Little Cup)",
            "item": "Eviolite (Eviolite)",
            "ability": "Adaptability (Adaptabilidade)",
            "nature": "Careful (+SpD, -SpA)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Tackle", "namePt": "Investida", "type": "normal", "power": 40},
            {"lvl": 10, "name": "Quick Attack", "namePt": "Ataque Rápido", "type": "normal", "power": 40}
        ],
        "tmMoves": [
            {"id": "TM17", "name": "Protect", "namePt": "Proteção", "type": "normal"},
            {"id": "HM04", "name": "Strength", "namePt": "Força", "type": "normal"}
        ],
        "megas": []
    },
    {
        "id": 197,
        "name": {"en": "Umbreon", "pt": "Umbreon"},
        "species": "Moonlight Pokémon",
        "types": ["dark"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/197.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/197.png",
        "stats": {"hp": 95, "atk": 65, "def": 110, "spa": 60, "spd": 130, "spe": 65},
        "evYield": {"spd": 2},
        "evYieldText": {"en": "+2 Special Defense", "pt": "+2 Defesa Especial"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves from Eevee with High Friendship at Night", "pt": "Evolui de Eevee com Alta Amizade de Noite"},
            "previous": 133
        },
        "competitiveMoves": [
            {"name": "Wish", "namePt": "Desejo de Cura", "type": "normal", "category": "status", "power": 0, "desc": "Restaura imensa quantidade de HP a si ou parceiro"},
            {"name": "Protect", "namePt": "Proteção", "type": "normal", "category": "status", "power": 0, "desc": "Garante segurança para recuperação de Wish e Leftovers"},
            {"name": "Foul Play", "namePt": "Jogo Sujo", "type": "dark", "category": "physical", "power": 95, "desc": "Calcula o dano usando o Ataque DO ADVERSÁRIO punindo atacantes"},
            {"name": "Toxic", "namePt": "Tóxico", "type": "poison", "category": "status", "power": 0, "desc": "Dano por desgaste acumulativo mortal"}
        ],
        "competitiveMeta": {
            "tier": "UU / OU Defensive Wall",
            "item": "Leftovers (Sobras)",
            "ability": "Synchronize (Sincronia)",
            "nature": "Calm (+SpD, -Atk)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Confuse Ray", "namePt": "Raio da Confusão", "type": "ghost", "power": 0},
            {"lvl": 25, "name": "Moonlight", "namePt": "Luz do Luar", "type": "fairy", "power": 0}
        ],
        "tmMoves": [
            {"id": "TM06", "name": "Toxic", "namePt": "Tóxico", "type": "poison"},
            {"id": "TM17", "name": "Protect", "namePt": "Proteção", "type": "normal"}
        ],
        "megas": []
    },
    {
        "id": 700,
        "name": {"en": "Sylveon", "pt": "Sylveon"},
        "species": "Intertwining Pokémon",
        "types": ["fairy"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/700.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/700.png",
        "stats": {"hp": 95, "atk": 65, "def": 65, "spa": 110, "spd": 130, "spe": 60},
        "evYield": {"spd": 2},
        "evYieldText": {"en": "+2 Special Defense", "pt": "+2 Defesa Especial"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves from Eevee knowing a Fairy Move with High Friendship", "pt": "Evolui de Eevee conhecendo um Golpe Fada com Alta Amizade"},
            "previous": 133
        },
        "competitiveMoves": [
            {"name": "Hyper Voice", "namePt": "Voz Hiperespacial", "type": "normal", "category": "special", "power": 90, "desc": "Com Pixilate vira Fada, ganha +20% poder e atravessa Substitutos"},
            {"name": "Mystical Fire", "namePt": "Fogo Místico", "type": "fire", "category": "special", "power": 75, "desc": "Destrói tipos Aço e reduz o Ataque Especial inimigo em 1 estágio"},
            {"name": "Wish", "namePt": "Desejo de Cura", "type": "normal", "category": "status", "power": 0, "desc": "Suporte de cura monumental para todo o time"},
            {"name": "Protect", "namePt": "Proteção", "type": "normal", "category": "status", "power": 0, "desc": "Segurança defensiva e garantia de recuperação"}
        ],
        "competitiveMeta": {
            "tier": "UU / VGC Doubles Powerhouse",
            "item": "Throat Spray / Choice Specs / Leftovers",
            "ability": "Pixilate (Pele de Fada - Golpe Normal vira Fada +20% poder)",
            "nature": "Modest (+SpA, -Atk) ou Bold"
        },
        "levelMoves": [
            {"lvl": 20, "name": "Draining Kiss", "namePt": "Beijo Drenante", "type": "fairy", "power": 50},
            {"lvl": 25, "name": "Moonblast", "namePt": "Explosão Lunar", "type": "fairy", "power": 95}
        ],
        "tmMoves": [
            {"id": "TM03", "name": "Psyshock", "namePt": "Choque Psíquico", "type": "psychic"},
            {"id": "TM99", "name": "Dazzling Gleam", "namePt": "Brilho Mágico", "type": "fairy"}
        ],
        "megas": []
    },
    {
        "id": 212,
        "name": {"en": "Scizor", "pt": "Scizor"},
        "species": "Pincer Pokémon",
        "types": ["bug", "steel"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/212.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/212.png",
        "stats": {"hp": 70, "atk": 130, "def": 100, "spa": 55, "spd": 80, "spe": 65},
        "evYield": {"atk": 2},
        "evYieldText": {"en": "+2 Attack", "pt": "+2 Ataque"},
        "evolution": {
            "stage": 2,
            "condition": {"en": "Evolves from Scyther holding Metal Coat by Trading (Can Mega Evolve)", "pt": "Evolui de Scyther segurando Revestimento Metálico por Troca (Pode Megaevoluir)"}
        },
        "competitiveMoves": [
            {"name": "Bullet Punch", "namePt": "Soco Bala", "type": "steel", "category": "physical", "power": 40, "desc": "Prioridade +1 boosted por Technician e STAB (Vira 90 Power!)"},
            {"name": "U-turn", "namePt": "Meia-Volta", "type": "bug", "category": "physical", "power": 70, "desc": "Causa alto dano de inseto e troca garantindo iniciativa"},
            {"name": "Knock Off", "namePt": "Derrubar Item", "type": "dark", "category": "physical", "power": 65, "desc": "Remove o item do adversário desestabilizando o time inimigo"},
            {"name": "Swords Dance", "namePt": "Dança das Espadas", "type": "normal", "category": "status", "power": 0, "desc": "+2 no Ataque tornando Bullet Punch devastador"}
        ],
        "competitiveMeta": {
            "tier": "OU / UU",
            "item": "Choice Band / Life Orb / Scizorite",
            "ability": "Technician (Aumenta golpes de poder até 60 em 50%)",
            "nature": "Adamant (+Atk, -SpA)"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Bullet Punch", "namePt": "Soco Bala", "type": "steel", "power": 40},
            {"lvl": 37, "name": "Iron Head", "namePt": "Cabeça de Ferro", "type": "steel", "power": 80}
        ],
        "tmMoves": [
            {"id": "TM89", "name": "U-turn", "namePt": "Meia-Volta", "type": "bug"},
            {"id": "HM01", "name": "Cut", "namePt": "Cortar", "type": "normal"}
        ],
        "megas": [
            {
                "name": "Mega Scizor",
                "types": ["bug", "steel"],
                "ability": "Technician (Aumenta poder de golpes fracos em 50%)",
                "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10046.png",
                "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10046.png",
                "stats": {"hp": 70, "atk": 150, "def": 140, "spa": 65, "spd": 100, "spe": 75},
                "stone": "Scizorite (Scizorita)"
            }
        ]
    },
    {
        "id": 149,
        "name": {"en": "Dragonite", "pt": "Dragonite"},
        "species": "Dragon Pokémon",
        "types": ["dragon", "flying"],
        "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/149.png",
        "shinySprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/149.png",
        "stats": {"hp": 91, "atk": 134, "def": 95, "spa": 100, "spd": 100, "spe": 80},
        "evYield": {"atk": 3},
        "evYieldText": {"en": "+3 Attack", "pt": "+3 Ataque"},
        "evolution": {
            "stage": 3,
            "condition": {"en": "Evolves from Dragonair at Level 55", "pt": "Evolui de Dragonair no Nível 55"}
        },
        "competitiveMoves": [
            {"name": "Extreme Speed", "namePt": "Velocidade Extrema", "type": "normal", "category": "physical", "power": 80, "desc": "Prioridade +2 que ultrapassa quase todos os golpes com Tera Normal"},
            {"name": "Dragon Dance", "namePt": "Dança do Dragão", "type": "dragon", "category": "status", "power": 0, "desc": "+1 Ataque e +1 Velocidade sob proteção de Multiscale"},
            {"name": "Earthquake", "namePt": "Terremoto", "type": "ground", "category": "physical", "power": 100, "desc": "Destrói tipos Pedra, Aço e Elétrico"},
            {"name": "Roost", "namePt": "Pouso", "type": "flying", "category": "status", "power": 0, "desc": "Restaura 50% de HP reativando a habilidade Multiscale"}
        ],
        "competitiveMeta": {
            "tier": "OU (Top #1 Threat Gen 9 OU & VGC)",
            "item": "Heavy-Duty Boots / Choice Band / Weakness Policy",
            "ability": "Multiscale (Reduz qualquer dano recebido pela metade se o HP estiver cheio)",
            "nature": "Adamant (+Atk, -SpA) ou Jolly"
        },
        "levelMoves": [
            {"lvl": 1, "name": "Extreme Speed", "namePt": "Velocidade Extrema", "type": "normal", "power": 80},
            {"lvl": 67, "name": "Outrage", "namePt": "Ultraje Furioso", "type": "dragon", "power": 120}
        ],
        "tmMoves": [
            {"id": "TM02", "name": "Dragon Claw", "namePt": "Garra de Dragão", "type": "dragon"},
            {"id": "TM13", "name": "Ice Beam", "namePt": "Raio de Gelo", "type": "ice"},
            {"id": "TM26", "name": "Earthquake", "namePt": "Terremoto", "type": "ground"},
            {"id": "HM02", "name": "Fly", "namePt": "Voar", "type": "flying"},
            {"id": "HM03", "name": "Surf", "namePt": "Surfe", "type": "water"}
        ],
        "megas": []
    }
]

output_dir = r"C:\Users\jhona\Desktop\jdex\src\data"
os.makedirs(output_dir, exist_ok=True)
output_path = os.path.join(output_dir, "pokemon_data.json")

with open(output_path, "w", encoding="utf-8") as f:
    json.dump(pokemon_database, f, ensure_ascii=False, indent=2)

print(f"Generated Desktop database at {output_path}")
