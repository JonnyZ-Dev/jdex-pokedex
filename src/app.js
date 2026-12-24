// JDEX 3.0 — Precision Pokédex Overlay Engine
(() => {
  'use strict';

  const APP_VERSION = '3.2.0';
  const GITHUB_RELEASES_API = 'https://api.github.com/repos/JonnyZ-Dev/jdex-pokedex/releases/latest';

  const STORAGE_KEYS = {
    lang: 'jdex_lang',
    opacity: 'jdex_opacity',
    lastId: 'jdex_last_id',
    favorites: 'jdex_favorites'
  };

  const TYPE_LIST = [
    'normal', 'fire', 'water', 'electric', 'grass', 'ice',
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ];

  // Gen 9 defensive effectiveness chart: ATTACKING_TYPE -> { DEFENDING_TYPE: multiplier }
  const TYPE_CHART = {
    normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
    fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
    electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
    fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
    poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
    bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
    dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
    dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
    steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
    fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
  };

  const TYPE_ACCENTS = {
    normal:   { hex: '#94a3b8', rgb: '148, 163, 184' },
    fire:     { hex: '#f97316', rgb: '249, 115, 22' },
    water:    { hex: '#3b82f6', rgb: '59, 130, 246' },
    grass:    { hex: '#22c55e', rgb: '34, 197, 94' },
    electric: { hex: '#eab308', rgb: '234, 179, 8' },
    ice:      { hex: '#22d3ee', rgb: '34, 211, 238' },
    fighting: { hex: '#ef4444', rgb: '239, 68, 68' },
    poison:   { hex: '#a855f7', rgb: '168, 85, 247' },
    ground:   { hex: '#d97706', rgb: '217, 119, 6' },
    flying:   { hex: '#818cf8', rgb: '129, 140, 248' },
    psychic:  { hex: '#ec4899', rgb: '236, 72, 153' },
    bug:      { hex: '#84cc16', rgb: '132, 204, 22' },
    rock:     { hex: '#ca8a04', rgb: '202, 138, 4' },
    ghost:    { hex: '#8b5cf6', rgb: '139, 92, 246' },
    dragon:   { hex: '#6366f1', rgb: '99, 102, 241' },
    dark:     { hex: '#64748b', rgb: '100, 116, 139' },
    steel:    { hex: '#94a3b8', rgb: '148, 163, 184' },
    fairy:    { hex: '#f472b6', rgb: '244, 114, 182' }
  };

  const GENERATIONS = [
    { id: 1, roman: 'GEN I',   min: 1,   max: 151 },
    { id: 2, roman: 'GEN II',  min: 152, max: 251 },
    { id: 3, roman: 'GEN III', min: 252, max: 386 },
    { id: 4, roman: 'GEN IV',  min: 387, max: 493 },
    { id: 5, roman: 'GEN V',   min: 494, max: 649 },
    { id: 6, roman: 'GEN VI',  min: 650, max: 721 },
    { id: 7, roman: 'GEN VII', min: 722, max: 809 },
    { id: 8, roman: 'GEN VIII',min: 810, max: 905 },
    { id: 9, roman: 'GEN IX',  min: 906, max: 1025 }
  ];

  const TYPE_NAMES = {
    normal:   { pt: 'Normal',   en: 'Normal' },
    fire:     { pt: 'Fogo',     en: 'Fire' },
    water:    { pt: 'Água',     en: 'Water' },
    grass:    { pt: 'Planta',   en: 'Grass' },
    electric: { pt: 'Elétrico', en: 'Electric' },
    ice:      { pt: 'Gelo',     en: 'Ice' },
    fighting: { pt: 'Lutador',  en: 'Fighting' },
    poison:   { pt: 'Veneno',   en: 'Poison' },
    ground:   { pt: 'Terra',    en: 'Ground' },
    flying:   { pt: 'Voador',   en: 'Flying' },
    psychic:  { pt: 'Psíquico', en: 'Psychic' },
    bug:      { pt: 'Inseto',   en: 'Bug' },
    rock:     { pt: 'Pedra',    en: 'Rock' },
    ghost:    { pt: 'Fantasma', en: 'Ghost' },
    dragon:   { pt: 'Dragão',   en: 'Dragon' },
    steel:    { pt: 'Aço',      en: 'Steel' },
    dark:     { pt: 'Noturno',  en: 'Dark' },
    fairy:    { pt: 'Fada',     en: 'Fairy' }
  };

  const I18N = {
    pt: {
      opacityLabel: 'Opacidade',
      searchPlaceholder: 'Buscar Pokémon, nº, tipo ou item...',
      catalogBtn: 'Catálogo',
      catalogBtnBack: 'Voltar',
      tabOverview: 'Stats',
      tabCompetitive: 'Meta',
      tabEvolution: 'Evolução',
      tabMegas: 'Megas',
      tabMoves: 'Golpes',
      baseStatsTitle: 'Base Stats',
      matchupsTitle: 'Fraquezas & Resistências',
      heldItemsTitle: 'Itens Dropados (Selvagem)',
      noHeldItems: 'Nenhum item selvagem conhecido nos jogos oficiais.',
      weakTo: 'Fraco contra',
      resistantTo: 'Resistente a',
      immuneTo: 'Imune a',
      noWeakness: 'Sem fraquezas',
      buildTitle: 'Build Recomendada',
      copyBuild: 'Copiar',
      copiedBuild: 'Copiado',
      top4Title: '4 Melhores Golpes',
      natureTitle: 'Nature Recomendada',
      tier: 'Tier',
      item: 'Item',
      ability: 'Habilidade',
      evoReqTitle: 'Requisitos de Evolução',
      evoFamilyTitle: 'Linha Evolutiva Completa',
      noEvolution: 'Este Pokémon não possui linha evolutiva.',
      noMegas: 'Este Pokémon não possui Mega Evolução.',
      megaStone: 'Mega Stone',
      movesFilterPlaceholder: 'Filtrar golpe ou tipo...',
      filterLevel: 'Nível',
      filterTm: 'TM / HM',
      levelMovesTitle: 'Golpes por Nível',
      tmsTitle: 'TMs e HMs Compatíveis',
      moveName: 'Golpe',
      moveType: 'Tipo',
      movePower: 'Pwr',
      catalogHeading: 'Pokédex Nacional',
      allGens: 'Todas Gens',
      allTypes: 'Todos Tipos',
      favFilter: 'Time',
      records: 'registros',
      emptyCatalog: 'Nenhum Pokémon encontrado com esses filtros.',
      emptyMoves: 'Nenhum golpe encontrado.',
      teamEmptyHint: '★ Salve seu time',
      overlayPinned: 'Overlay fixado',
      overlayUnpinned: 'Overlay solto',
      mobileOffline: 'Offline · 1025 Pokémon',
      shortcutsHint: '← → navegar · / buscar',
      shinyOn: 'Shiny',
      shinyOff: 'Shiny'
    },
    en: {
      opacityLabel: 'Opacity',
      searchPlaceholder: 'Search Pokémon, #, type or item...',
      catalogBtn: 'Catalog',
      catalogBtnBack: 'Back',
      tabOverview: 'Stats',
      tabCompetitive: 'Meta',
      tabEvolution: 'Evolution',
      tabMegas: 'Megas',
      tabMoves: 'Moves',
      baseStatsTitle: 'Base Stats',
      matchupsTitle: 'Weaknesses & Resistances',
      heldItemsTitle: 'Wild Held Items (Drops)',
      noHeldItems: 'No known wild held items in mainline games.',
      weakTo: 'Weak to',
      resistantTo: 'Resistant to',
      immuneTo: 'Immune to',
      noWeakness: 'No weaknesses',
      buildTitle: 'Recommended Build',
      copyBuild: 'Copy',
      copiedBuild: 'Copied',
      top4Title: 'Top 4 Moves',
      natureTitle: 'Recommended Nature',
      tier: 'Tier',
      item: 'Item',
      ability: 'Ability',
      evoReqTitle: 'Evolution Requirements',
      evoFamilyTitle: 'Full Evolution Line',
      noEvolution: 'This Pokémon does not evolve.',
      noMegas: 'This Pokémon has no Mega Evolution.',
      megaStone: 'Mega Stone',
      movesFilterPlaceholder: 'Filter move or type...',
      filterLevel: 'Level',
      filterTm: 'TM / HM',
      levelMovesTitle: 'Level-Up Moves',
      tmsTitle: 'Compatible TMs & HMs',
      moveName: 'Move',
      moveType: 'Type',
      movePower: 'Pwr',
      catalogHeading: 'National Pokédex',
      allGens: 'All Gens',
      allTypes: 'All Types',
      favFilter: 'Team',
      records: 'entries',
      emptyCatalog: 'No Pokémon match the current filters.',
      emptyMoves: 'No moves found.',
      teamEmptyHint: '★ Pin your team',
      overlayPinned: 'Overlay pinned',
      overlayUnpinned: 'Overlay unpinned',
      mobileOffline: 'Offline · 1025 Pokémon',
      shortcutsHint: '← → browse · / search',
      shinyOn: 'Shiny',
      shinyOff: 'Shiny'
    }
  };

  // App state
  let pokemonList = [];
  let pokemonById = new Map();
  let pokemonByName = new Map();
  let evoParentMap = new Map(); // id -> parentId
  let evoChildrenMap = new Map(); // id -> number[]

  let currentPokemon = null;
  let currentLanguage = loadStorage(STORAGE_KEYS.lang, 'pt');
  let isShiny = false;
  let isPinned = true;
  let isCatalogOpen = false;
  let isMobileMode = false;
  let activeMoveFilter = 'level'; // 'level' | 'tm'
  let favOnlyFilter = false;
  let favorites = loadFavorites();

  // DOM references
  const els = {
    searchInput: document.getElementById('searchInput'),
    btnClearSearch: document.getElementById('btnClearSearch'),
    searchKbd: document.getElementById('searchKbd'),
    btnToggleCatalog: document.getElementById('btnToggleCatalog'),
    txtCatalogBtn: document.getElementById('txtCatalogBtn'),
    detailView: document.getElementById('detailView'),
    catalogView: document.getElementById('catalogView'),
    catalogListItems: document.getElementById('catalogListItems'),
    catalogCount: document.getElementById('catalogCount'),
    filterGen: document.getElementById('filterGen'),
    filterType: document.getElementById('filterType'),
    btnFilterFavs: document.getElementById('btnFilterFavs'),
    quickTeamStrip: document.getElementById('quickTeamStrip'),

    pkNumber: document.getElementById('pkNumber'),
    pkGenTag: document.getElementById('pkGenTag'),
    pkName: document.getElementById('pkName'),
    pkTypes: document.getElementById('pkTypes'),
    pkMainSprite: document.getElementById('pkMainSprite'),
    pkEvYieldText: document.getElementById('pkEvYieldText'),
    btnShinyToggle: document.getElementById('btnShinyToggle'),
    shinyBtnText: document.getElementById('shinyBtnText'),
    btnFavToggle: document.getElementById('btnFavToggle'),
    btnPrevPk: document.getElementById('btnPrevPk'),
    btnNextPk: document.getElementById('btnNextPk'),

    pkBstValue: document.getElementById('pkBstValue'),
    baseStatsContainer: document.getElementById('baseStatsContainer'),
    matchupsContainer: document.getElementById('matchupsContainer'),
    heldItemsCount: document.getElementById('heldItemsCount'),
    heldItemsContainer: document.getElementById('heldItemsContainer'),

    compMetaContainer: document.getElementById('compMetaContainer'),
    top4MovesContainer: document.getElementById('top4MovesContainer'),
    btnCopyBuild: document.getElementById('btnCopyBuild'),
    txtCopyBuild: document.getElementById('txtCopyBuild'),

    evoConditionText: document.getElementById('evoConditionText'),
    evoChainContainer: document.getElementById('evoChainContainer'),

    megaCountBadge: document.getElementById('megaCountBadge'),
    megasContainer: document.getElementById('megasContainer'),

    moveSearchInput: document.getElementById('moveSearchInput'),
    levelMovesCard: document.getElementById('levelMovesCard'),
    tmMovesCard: document.getElementById('tmMovesCard'),
    lvlMovesCount: document.getElementById('lvlMovesCount'),
    tmMovesCount: document.getElementById('tmMovesCount'),
    lvlMovesTableBody: document.getElementById('lvlMovesTableBody'),
    tmMovesTableBody: document.getElementById('tmMovesTableBody'),

    opacitySlider: document.getElementById('opacitySlider'),
    opacityValText: document.getElementById('opacityValText'),
    updateBanner: document.getElementById('updateBanner'),
    updateBannerMsg: document.getElementById('updateBannerMsg'),
    btnApplyUpdate: document.getElementById('btnApplyUpdate'),
    btnDismissUpdate: document.getElementById('btnDismissUpdate'),
    btnBubble: document.getElementById('btnBubble'),
    floatingBubble: document.getElementById('floatingBubble'),
    bubbleSprite: document.getElementById('bubbleSprite'),
    btnPin: document.getElementById('btnPin'),
    btnMinimize: document.getElementById('btnMinimize'),
    btnClose: document.getElementById('btnClose'),
    btnLangPt: document.getElementById('btnLangPt'),
    btnLangEn: document.getElementById('btnLangEn'),
    pinStatusDot: document.getElementById('pinStatusDot')
  };

  function loadStorage(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.favorites);
      if (!raw) return [6, 25, 94, 445]; // Sensible starter team
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(n => typeof n === 'number') : [];
    } catch {
      return [];
    }
  }

  function saveFavorites() {
    saveStorage(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }

  function normalizeText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function getGeneration(id) {
    return GENERATIONS.find(g => id >= g.min && id <= g.max) || GENERATIONS[0];
  }

  function getBst(stats) {
    if (!stats) return 0;
    return (stats.hp || 0) + (stats.atk || 0) + (stats.def || 0) +
           (stats.spa || 0) + (stats.spd || 0) + (stats.spe || 0);
  }

  function getSpriteFallback(id, shiny = false) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${shiny ? 'shiny/' : ''}${id}.png`;
  }

  function translateType(type) {
    return TYPE_NAMES[type] ? TYPE_NAMES[type][currentLanguage] : type;
  }

  function sanitizeEvText(evObj) {
    const raw = (evObj && (evObj[currentLanguage] || evObj.pt || evObj.en)) || '—';
    if (currentLanguage === 'en') {
      return raw
        .replace(/Ataque Especial/gi, 'Sp. Atk')
        .replace(/Defesa Especial/gi, 'Sp. Def')
        .replace(/Velocidade/gi, 'Speed')
        .replace(/Ataque/gi, 'Attack')
        .replace(/Defesa/gi, 'Defense')
        .replace(/HP/gi, 'HP');
    }
    return raw;
  }

  function sanitizeEvoCondition(condObj) {
    let raw = (condObj && (condObj[currentLanguage] || condObj.pt || condObj.en)) || '';
    if (!raw) return I18N[currentLanguage].noEvolution;

    const ptMap = [
      [/levelFriendship/gi, 'Amizade (Friendship)'],
      [/levelHold/gi, 'Subir nível segurando item'],
      [/levelMove/gi, 'Subir nível sabendo golpe específico'],
      [/levelExtra/gi, 'Condição especial ao subir nível'],
      [/useItem/gi, 'Usar Pedra / Item evolutivo'],
      [/trade/gi, 'Troca (Trade)'],
      [/other/gi, 'Condição especial']
    ];

    const enMap = [
      [/Evolui no N[ií]vel\s*(\d+)/gi, 'Evolves at Level $1'],
      [/Evolui para\s*/gi, 'Evolves into '],
      [/Evolui por\s*/gi, 'Evolves via '],
      [/Forma final/gi, 'Final evolution stage'],
      [/N[aã]o evolui/gi, 'Does not evolve'],
      [/levelFriendship/gi, 'High Friendship'],
      [/levelHold/gi, 'Level up holding item'],
      [/levelMove/gi, 'Level up knowing move'],
      [/levelExtra/gi, 'Special level-up condition'],
      [/useItem/gi, 'Use Evolution Item / Stone'],
      [/trade/gi, 'Trade'],
      [/other/gi, 'Special condition']
    ];

    const pairs = currentLanguage === 'pt' ? ptMap : enMap;
    for (const [regex, replacement] of pairs) {
      raw = raw.replace(regex, replacement);
    }
    return raw;
  }

  function buildIndexes() {
    pokemonById.clear();
    pokemonByName.clear();
    evoParentMap.clear();
    evoChildrenMap.clear();

    for (const pk of pokemonList) {
      pokemonById.set(pk.id, pk);
      pokemonByName.set(normalizeText(pk.name.en), pk);
      pokemonByName.set(normalizeText(pk.name.pt), pk);
    }

    for (const pk of pokemonList) {
      const nextList = (pk.evolution && Array.isArray(pk.evolution.next)) ? pk.evolution.next : [];
      const childIds = [];

      for (const nxt of nextList) {
        let target = null;
        if (typeof nxt === 'number') {
          target = pokemonById.get(nxt);
        } else if (typeof nxt === 'string') {
          const clean = normalizeText(nxt);
          target = pokemonByName.get(clean) || pokemonByName.get(clean.split('-')[0]);
        }
        if (target && target.id !== pk.id && !childIds.includes(target.id)) {
          childIds.push(target.id);
          if (!evoParentMap.has(target.id)) {
            evoParentMap.set(target.id, pk.id);
          }
        }
      }

      if (childIds.length > 0) {
        evoChildrenMap.set(pk.id, childIds);
      }

      // Also honor explicit previous if present
      if (pk.evolution && typeof pk.evolution.previous === 'number' && !evoParentMap.has(pk.id)) {
        evoParentMap.set(pk.id, pk.evolution.previous);
        const existing = evoChildrenMap.get(pk.evolution.previous) || [];
        if (!existing.includes(pk.id)) {
          existing.push(pk.id);
          evoChildrenMap.set(pk.evolution.previous, existing);
        }
      }
    }
  }

  function getEvolutionStages(pkId) {
    // Walk up to root (with cycle guard)
    let rootId = pkId;
    const seenUp = new Set([rootId]);
    while (evoParentMap.has(rootId)) {
      const parent = evoParentMap.get(rootId);
      if (seenUp.has(parent)) break;
      seenUp.add(parent);
      rootId = parent;
    }

    // BFS by depth to build clean stages
    const stages = [];
    const visited = new Set([rootId]);
    let frontier = [rootId];

    while (frontier.length > 0) {
      stages.push(frontier.map(id => pokemonById.get(id)).filter(Boolean));
      const nextFrontier = [];
      for (const id of frontier) {
        const children = evoChildrenMap.get(id) || [];
        for (const cid of children) {
          if (!visited.has(cid)) {
            visited.add(cid);
            nextFrontier.push(cid);
          }
        }
      }
      frontier = nextFrontier;
    }

    return stages;
  }

  function computeTypeMatchups(types) {
    const weak = [];
    const resist = [];
    const immune = [];

    for (const atkType of TYPE_LIST) {
      let mult = 1;
      const chartRow = TYPE_CHART[atkType] || {};
      for (const defType of types) {
        if (chartRow[defType] !== undefined) {
          mult *= chartRow[defType];
        }
      }

      if (mult === 0) {
        immune.push({ type: atkType, mult });
      } else if (mult > 1) {
        weak.push({ type: atkType, mult });
      } else if (mult < 1) {
        resist.push({ type: atkType, mult });
      }
    }

    weak.sort((a, b) => b.mult - a.mult);
    resist.sort((a, b) => a.mult - b.mult);
    return { weak, resist, immune };
  }

  function formatMult(mult) {
    if (mult === 4) return '4×';
    if (mult === 2) return '2×';
    if (mult === 0.5) return '½×';
    if (mult === 0.25) return '¼×';
    if (mult === 0) return '0×';
    return `${mult}×`;
  }

  function getStatTierClass(val) {
    if (val < 50) return 'stat-tier-low';
    if (val < 75) return 'stat-tier-mid';
    if (val < 100) return 'stat-tier-good';
    if (val < 130) return 'stat-tier-high';
    return 'stat-tier-elite';
  }

  function applyTypeTheme(primaryType) {
    const accent = TYPE_ACCENTS[primaryType] || TYPE_ACCENTS.fire;
    document.documentElement.style.setProperty('--type-accent', accent.hex);
    document.documentElement.style.setProperty('--type-accent-rgb', accent.rgb);
  }

  function populateTypeFilter() {
    const prevVal = els.filterType.value || 'all';
    els.filterType.innerHTML = `<option value="all">${I18N[currentLanguage].allTypes}</option>`;
    for (const t of TYPE_LIST) {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = translateType(t);
      els.filterType.appendChild(opt);
    }
    els.filterType.value = prevVal;
  }

  function getHeldItems(pkId) {
    if (typeof heldItemsDatabase === 'undefined') return [];
    return heldItemsDatabase[pkId] || [];
  }

  function getMatchingHeldItem(pkId, query) {
    if (!query || query.length < 2) return null;
    const items = getHeldItems(pkId);
    return items.find(it =>
      normalizeText(it.name).includes(query) ||
      normalizeText(it.slug).includes(query)
    ) || null;
  }

  function getFilteredCatalog() {
    const query = normalizeText(els.searchInput.value);
    const genVal = els.filterGen.value;
    const typeVal = els.filterType.value;

    const results = pokemonList.filter(pk => {
      if (favOnlyFilter && !favorites.includes(pk.id)) return false;

      if (genVal !== 'all') {
        const g = getGeneration(pk.id);
        if (String(g.id) !== genVal) return false;
      }

      if (typeVal !== 'all' && !pk.types.includes(typeVal)) return false;

      if (query) {
        const nameEn = normalizeText(pk.name.en);
        const namePt = normalizeText(pk.name.pt);
        const idStr = String(pk.id);
        const paddedId = idStr.padStart(3, '0');
        const matchesType = pk.types.some(t =>
          t.includes(query) || normalizeText(translateType(t)).includes(query)
        );
        const matchesItem = Boolean(getMatchingHeldItem(pk.id, query));
        return (
          nameEn.includes(query) ||
          namePt.includes(query) ||
          idStr === query ||
          paddedId === query ||
          `#${paddedId}`.includes(query) ||
          matchesType ||
          matchesItem
        );
      }

      return true;
    });

    // If query matches items, prioritize higher drop rate
    if (query.length >= 2) {
      results.sort((a, b) => {
        const itemA = getMatchingHeldItem(a.id, query);
        const itemB = getMatchingHeldItem(b.id, query);
        if (itemA && itemB) return itemB.rarity - itemA.rarity || a.id - b.id;
        return a.id - b.id;
      });
    }

    return results;
  }

  function renderQuickTeamStrip() {
    els.quickTeamStrip.innerHTML = '';
    if (favorites.length === 0) {
      els.quickTeamStrip.innerHTML = `<span class="team-empty-hint">${I18N[currentLanguage].teamEmptyHint}</span>`;
      return;
    }

    favorites.slice(0, 8).forEach(id => {
      const pk = pokemonById.get(id);
      if (!pk) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `team-slot-btn ${currentPokemon && currentPokemon.id === pk.id ? 'active' : ''}`;
      btn.title = `#${String(pk.id).padStart(3, '0')} ${pk.name[currentLanguage]}`;
      btn.innerHTML = `<img src="${pk.sprite}" alt="${pk.name.en}" onerror="this.src='${getSpriteFallback(pk.id)}'">`;
      btn.addEventListener('click', () => selectPokemon(pk, true));
      els.quickTeamStrip.appendChild(btn);
    });
  }

  function renderCatalogList(list) {
    els.catalogListItems.innerHTML = '';
    els.catalogCount.textContent = `${list.length} ${I18N[currentLanguage].records}`;

    if (list.length === 0) {
      els.catalogListItems.innerHTML = `<div class="empty-state">${I18N[currentLanguage].emptyCatalog}</div>`;
      els.catalogView.onscroll = null;
      return;
    }

    const batchSize = 60;
    let rendered = 0;

    const appendBatch = () => {
      const frag = document.createDocumentFragment();
      const slice = list.slice(rendered, rendered + batchSize);
      for (const pk of slice) {
        frag.appendChild(createCatalogItem(pk));
      }
      els.catalogListItems.appendChild(frag);
      rendered += slice.length;
    };

    appendBatch();

    els.catalogView.onscroll = () => {
      if (rendered < list.length &&
          els.catalogView.scrollTop + els.catalogView.clientHeight >= els.catalogView.scrollHeight - 120) {
        appendBatch();
      }
    };
  }

  function createCatalogItem(pk) {
    const item = document.createElement('div');
    const isCurrent = currentPokemon && currentPokemon.id === pk.id;
    item.className = `catalog-item ${isCurrent ? 'current' : ''}`;

    const displayName = pk.name[currentLanguage] || pk.name.en;
    const bst = getBst(pk.stats);
    const pills = pk.types.map(t => `<span class="type-pill sm type-${t}">${translateType(t)}</span>`).join('');
    const matchedItem = getMatchingHeldItem(pk.id, normalizeText(els.searchInput.value));
    const dropTagHtml = matchedItem
      ? `<span class="catalog-drop-tag">${matchedItem.name} · ${matchedItem.rarity}%</span>`
      : '';

    item.innerHTML = `
      <div class="catalog-item-left">
        <img class="catalog-thumb" src="${pk.sprite}" alt="${displayName}" loading="lazy" onerror="this.src='${getSpriteFallback(pk.id)}'">
        <div class="catalog-info">
          <div class="catalog-id-row">
            <span class="catalog-num">#${String(pk.id).padStart(3, '0')}</span>
            <span class="catalog-bst">BST ${bst}</span>
          </div>
          <span class="catalog-name">${displayName}</span>
          ${dropTagHtml}
        </div>
      </div>
      <div class="catalog-right">${pills}</div>
    `;

    item.addEventListener('click', () => selectPokemon(pk, true));
    return item;
  }

  function toggleCatalogView(show) {
    isCatalogOpen = show;
    els.detailView.hidden = show;
    els.catalogView.hidden = !show;
    els.btnToggleCatalog.classList.toggle('active', show);
    els.txtCatalogBtn.textContent = show
      ? I18N[currentLanguage].catalogBtnBack
      : I18N[currentLanguage].catalogBtn;

    if (show) {
      renderCatalogList(getFilteredCatalog());
    }
  }

  function selectPokemon(pk, closeCatalog = true) {
    if (!pk) return;
    currentPokemon = pk;
    saveStorage(STORAGE_KEYS.lastId, pk.id);
    applyTypeTheme(pk.types[0]);
    renderPokemonDetails(pk);
    renderQuickTeamStrip();

    if (closeCatalog && isCatalogOpen) {
      toggleCatalogView(false);
    }
  }

  function updateSprite() {
    if (!currentPokemon) return;
    const src = isShiny ? currentPokemon.shinySprite : currentPokemon.sprite;
    els.pkMainSprite.src = src;
    els.pkMainSprite.onerror = () => {
      els.pkMainSprite.src = getSpriteFallback(currentPokemon.id, isShiny);
    };
    if (els.bubbleSprite) {
      els.bubbleSprite.src = src;
      els.bubbleSprite.onerror = () => {
        els.bubbleSprite.src = getSpriteFallback(currentPokemon.id, isShiny);
      };
    }
  }

  function renderPokemonDetails(pk) {
    const gen = getGeneration(pk.id);
    els.pkNumber.textContent = `#${String(pk.id).padStart(3, '0')}`;
    els.pkGenTag.textContent = gen.roman;
    els.pkName.textContent = pk.name[currentLanguage] || pk.name.en;
    els.pkEvYieldText.textContent = sanitizeEvText(pk.evYieldText);

    els.pkTypes.innerHTML = pk.types
      .map(t => `<span class="type-pill type-${t}">${translateType(t)}</span>`)
      .join('');

    els.btnFavToggle.classList.toggle('active', favorites.includes(pk.id));
    updateSprite();

    const megaCount = (pk.megas && pk.megas.length) || 0;
    els.megaCountBadge.textContent = String(megaCount);
    els.megaCountBadge.hidden = megaCount === 0;

    renderBaseStats(pk);
    renderMatchups(pk);
    renderHeldItems(pk);
    renderCompetitiveMeta(pk);
    renderEvolution(pk);
    renderMegas(pk);
    renderMovelists(pk);
  }

  function renderBaseStats(pk) {
    const stats = pk.stats || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
    const rows = [
      { key: 'HP',  val: stats.hp },
      { key: 'ATK', val: stats.atk },
      { key: 'DEF', val: stats.def },
      { key: 'SPA', val: stats.spa },
      { key: 'SPD', val: stats.spd },
      { key: 'SPE', val: stats.spe }
    ];

    els.pkBstValue.textContent = String(getBst(stats));
    els.baseStatsContainer.innerHTML = rows.map(r => {
      const pct = Math.min(100, Math.round((r.val / 200) * 100));
      const tierClass = getStatTierClass(r.val);
      return `
        <div class="stat-row">
          <span class="stat-label">${r.key}</span>
          <span class="stat-val">${r.val}</span>
          <div class="stat-track">
            <div class="stat-fill ${tierClass}" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderMatchups(pk) {
    const dict = I18N[currentLanguage];
    const { weak, resist, immune } = computeTypeMatchups(pk.types);

    const buildGroup = (label, cls, items) => {
      if (items.length === 0) return '';
      const chips = items.map(item => `
        <span class="matchup-chip">
          <span class="type-pill sm type-${item.type}">${translateType(item.type)}</span>
          <span class="matchup-mult ${item.mult === 4 ? 'x4' : item.mult === 0 ? 'x0' : ''}">${formatMult(item.mult)}</span>
        </span>
      `).join('');

      return `
        <div class="matchup-group">
          <div class="matchup-group-label ${cls}">${label}</div>
          <div class="matchup-pills">${chips}</div>
        </div>
      `;
    };

    const html = [
      weak.length > 0
        ? buildGroup(dict.weakTo, 'weak', weak)
        : `<div class="matchup-group"><div class="matchup-group-label">${dict.noWeakness}</div></div>`,
      buildGroup(dict.resistantTo, 'resist', resist),
      buildGroup(dict.immuneTo, 'immune', immune)
    ].filter(Boolean).join('');

    els.matchupsContainer.innerHTML = html;
  }

  function renderHeldItems(pk) {
    const items = getHeldItems(pk.id);
    els.heldItemsCount.textContent = String(items.length);

    if (items.length === 0) {
      els.heldItemsContainer.innerHTML = `<div class="held-empty-line">${I18N[currentLanguage].noHeldItems}</div>`;
      return;
    }

    els.heldItemsContainer.innerHTML = items.map(item => {
      const rarityCls = item.rarity >= 100
        ? 'rarity-guaranteed'
        : item.rarity >= 50
          ? 'rarity-common'
          : 'rarity-rare';

      // Show up to 6 most recent versions + overflow badge
      const maxShown = 6;
      const shownVersions = item.versions.slice(-maxShown);
      const hiddenCount = item.versions.length - shownVersions.length;
      const versionsHtml = shownVersions.map(v => `<span class="ver-chip">${v}</span>`).join('') +
        (hiddenCount > 0 ? `<span class="ver-chip" title="${item.versions.join(', ')}">+${hiddenCount}</span>` : '');

      const iconUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${item.slug}.png`;

      return `
        <div class="held-item-row">
          <div class="held-item-icon-wrap">
            <img class="held-item-icon" src="${iconUrl}" alt="${item.name}" loading="lazy" onerror="this.style.display='none'">
          </div>
          <div class="held-item-info">
            <div class="held-item-top">
              <span class="held-item-name">${item.name}</span>
              <span class="held-item-rarity ${rarityCls}">${item.rarity}%</span>
            </div>
            <div class="held-item-versions">${versionsHtml}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderCompetitiveMeta(pk) {
    const dict = I18N[currentLanguage];
    const meta = pk.competitiveMeta || { nature: '—', tier: '—', item: '—', ability: '—' };

    els.compMetaContainer.innerHTML = `
      <div class="meta-item full highlight">
        <span class="meta-key">${dict.natureTitle}</span>
        <span class="meta-val">${meta.nature || '—'}</span>
      </div>
      <div class="meta-item">
        <span class="meta-key">${dict.tier}</span>
        <span class="meta-val">${meta.tier || '—'}</span>
      </div>
      <div class="meta-item">
        <span class="meta-key">${dict.ability}</span>
        <span class="meta-val">${meta.ability || '—'}</span>
      </div>
      <div class="meta-item full">
        <span class="meta-key">${dict.item}</span>
        <span class="meta-val">${meta.item || '—'}</span>
      </div>
    `;

    els.top4MovesContainer.innerHTML = '';
    const moves = pk.competitiveMoves || [];
    moves.forEach(move => {
      const card = document.createElement('div');
      card.className = 'move-card';
      const title = currentLanguage === 'pt' ? (move.namePt || move.name) : move.name;
      const alt = currentLanguage === 'pt' ? move.name : (move.namePt || '');
      const showAlt = alt && normalizeText(alt) !== normalizeText(title);

      card.innerHTML = `
        <div class="move-card-top">
          <div class="move-card-title">
            <span>${title}</span>
            ${showAlt ? `<span class="move-card-sub">(${alt})</span>` : ''}
          </div>
          <div class="move-card-right">
            <span class="type-pill sm type-${move.type}">${translateType(move.type)}</span>
            <span class="move-pwr">${move.power > 0 ? move.power : 'STATUS'}</span>
          </div>
        </div>
        ${move.desc ? `<div class="move-card-desc">${move.desc}</div>` : ''}
      `;
      els.top4MovesContainer.appendChild(card);
    });
  }

  function renderEvolution(pk) {
    els.evoConditionText.textContent = sanitizeEvoCondition(pk.evolution && pk.evolution.condition);
    els.evoChainContainer.innerHTML = '';

    const stages = getEvolutionStages(pk.id);
    if (stages.length === 0) {
      els.evoChainContainer.innerHTML = `<div class="empty-state">${I18N[currentLanguage].noEvolution}</div>`;
      return;
    }

    stages.forEach((stagePks, stageIdx) => {
      if (stageIdx > 0) {
        const arrow = document.createElement('div');
        arrow.className = 'evo-arrow';
        arrow.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
        els.evoChainContainer.appendChild(arrow);
      }

      const stageCol = document.createElement('div');
      stageCol.className = `evo-stage ${stagePks.length >= 4 ? 'branch-grid' : ''}`;

      stagePks.forEach(chainPk => {
        const node = document.createElement('div');
        node.className = `evo-node ${chainPk.id === pk.id ? 'current' : ''}`;
        const label = chainPk.name[currentLanguage] || chainPk.name.en;
        node.innerHTML = `
          <img src="${chainPk.sprite}" alt="${label}" onerror="this.src='${getSpriteFallback(chainPk.id)}'">
          <span class="evo-node-name">${label}</span>
          <span class="evo-node-id">#${String(chainPk.id).padStart(3, '0')}</span>
        `;
        node.addEventListener('click', () => selectPokemon(chainPk, false));
        stageCol.appendChild(node);
      });

      els.evoChainContainer.appendChild(stageCol);
    });
  }

  function getMegaSpriteSrc(mega) {
    if (!isShiny) {
      const nameLower = mega.name.toLowerCase();
      if (nameLower.includes('charizard') && nameLower.includes('x')) return './assets/sprites/mega_charizard_x.png';
      if (nameLower.includes('charizard') && nameLower.includes('y')) return './assets/sprites/mega_charizard_y.png';
      if (nameLower.includes('venusaur')) return './assets/sprites/mega_venusaur.png';
      if (nameLower.includes('blastoise')) return './assets/sprites/mega_blastoise.png';
      if (nameLower.includes('gengar')) return './assets/sprites/mega_gengar.png';
      if (nameLower.includes('gyarados')) return './assets/sprites/mega_gyarados.png';
      if (nameLower.includes('lucario')) return './assets/sprites/mega_lucario.png';
      if (nameLower.includes('garchomp')) return './assets/sprites/mega_garchomp.png';
      if (nameLower.includes('rayquaza')) return './assets/sprites/mega_rayquaza.png';
      if (nameLower.includes('mewtwo') && nameLower.includes('y')) return './assets/sprites/mega_mewtwo_y.png';
    }
    return isShiny ? (mega.shinySprite || mega.sprite) : mega.sprite;
  }

  function renderMegas(pk) {
    els.megasContainer.innerHTML = '';
    const dict = I18N[currentLanguage];

    if (!pk.megas || pk.megas.length === 0) {
      els.megasContainer.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>
          <span>${dict.noMegas}</span>
        </div>
      `;
      return;
    }

    const baseStats = pk.stats || {};

    pk.megas.forEach(mega => {
      const card = document.createElement('div');
      card.className = 'mega-card';

      const pills = mega.types
        .map(t => `<span class="type-pill sm type-${t}">${translateType(t)}</span>`)
        .join('');

      const primarySrc = getMegaSpriteSrc(mega);
      const fallbackSrc = isShiny
        ? (mega.pixelShinySprite || mega.pixelSprite || mega.sprite)
        : (mega.pixelSprite || mega.sprite);

      const statKeys = [
        ['HP', 'hp'], ['ATK', 'atk'], ['DEF', 'def'],
        ['SPA', 'spa'], ['SPD', 'spd'], ['SPE', 'spe']
      ];

      const statsGridHtml = statKeys.map(([label, key]) => {
        const val = (mega.stats && mega.stats[key]) || 0;
        const diff = val - (baseStats[key] || 0);
        const diffStr = diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : '—';
        const diffCls = diff > 0 ? 'pos' : diff < 0 ? 'neg' : 'zero';
        return `
          <div class="mega-stat-cell">
            <span class="mega-stat-k">${label}</span>
            <span class="mega-stat-v">${val}</span>
            <span class="mega-stat-d ${diffCls}">${diffStr}</span>
          </div>
        `;
      }).join('');

      card.innerHTML = `
        <div class="mega-top">
          <div class="mega-name">${mega.name}</div>
          <div class="types-row">${pills}</div>
        </div>
        <div class="mega-body">
          <img class="mega-sprite" src="${primarySrc}" alt="${mega.name}" onerror="this.onerror=null; if('${fallbackSrc}') this.src='${fallbackSrc}';">
          <div class="mega-meta">
            <div class="mega-line"><strong>${dict.megaStone}:</strong> ${mega.stone}</div>
            <div class="mega-line"><strong>${dict.ability}:</strong> ${mega.ability}</div>
            <div class="mega-line"><strong>BST:</strong> ${getBst(mega.stats)}</div>
          </div>
        </div>
        <div class="mega-stats-grid">${statsGridHtml}</div>
      `;
      els.megasContainer.appendChild(card);
    });
  }

  function renderMovelists(pk) {
    const query = normalizeText(els.moveSearchInput.value);

    const filterMoves = (list) => {
      if (!Array.isArray(list)) return [];
      if (!query) return list;
      return list.filter(m =>
        normalizeText(m.name).includes(query) ||
        normalizeText(m.namePt).includes(query) ||
        normalizeText(m.type).includes(query) ||
        normalizeText(translateType(m.type)).includes(query) ||
        (m.id && normalizeText(m.id).includes(query))
      );
    };

    const lvlList = filterMoves(pk.levelMoves);
    const tmList = filterMoves(pk.tmMoves);

    els.lvlMovesCount.textContent = String(lvlList.length);
    els.tmMovesCount.textContent = String(tmList.length);

    if (lvlList.length === 0) {
      els.lvlMovesTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:14px;">${I18N[currentLanguage].emptyMoves}</td></tr>`;
    } else {
      els.lvlMovesTableBody.innerHTML = lvlList.map(m => {
        const primary = currentLanguage === 'pt' ? (m.namePt || m.name) : m.name;
        const alt = currentLanguage === 'pt' ? m.name : (m.namePt || '');
        const showAlt = alt && normalizeText(alt) !== normalizeText(primary);
        return `
          <tr>
            <td class="col-lvl">${m.lvl}</td>
            <td><span class="move-cell-name">${primary}</span>${showAlt ? `<span class="move-cell-alt">${alt}</span>` : ''}</td>
            <td><span class="type-pill sm type-${m.type}">${translateType(m.type)}</span></td>
            <td class="col-num">${m.power > 0 ? m.power : '—'}</td>
          </tr>
        `;
      }).join('');
    }

    if (tmList.length === 0) {
      els.tmMovesTableBody.innerHTML = `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:14px;">${I18N[currentLanguage].emptyMoves}</td></tr>`;
    } else {
      els.tmMovesTableBody.innerHTML = tmList.map(tm => {
        const primary = currentLanguage === 'pt' ? (tm.namePt || tm.name) : tm.name;
        const alt = currentLanguage === 'pt' ? tm.name : (tm.namePt || '');
        const showAlt = alt && normalizeText(alt) !== normalizeText(primary);
        return `
          <tr>
            <td class="col-tm">${tm.id}</td>
            <td><span class="move-cell-name">${primary}</span>${showAlt ? `<span class="move-cell-alt">${alt}</span>` : ''}</td>
            <td><span class="type-pill sm type-${tm.type}">${translateType(tm.type)}</span></td>
          </tr>
        `;
      }).join('');
    }
  }

  function updateLanguageTexts() {
    const d = I18N[currentLanguage];
    document.getElementById('txtOpacityLabel').textContent = d.opacityLabel;
    els.searchInput.placeholder = d.searchPlaceholder;
    els.txtCatalogBtn.textContent = isCatalogOpen ? d.catalogBtnBack : d.catalogBtn;
    document.getElementById('btnTabOverview').textContent = d.tabOverview;
    document.getElementById('btnTabCompetitive').textContent = d.tabCompetitive;
    document.getElementById('btnTabEvolution').textContent = d.tabEvolution;
    document.getElementById('txtTabMegas').textContent = d.tabMegas;
    document.getElementById('btnTabMoves').textContent = d.tabMoves;
    document.getElementById('txtBaseStatsTitle').textContent = d.baseStatsTitle;
    document.getElementById('txtMatchupsTitle').textContent = d.matchupsTitle;
    document.getElementById('txtHeldItemsTitle').textContent = d.heldItemsTitle;
    document.getElementById('txtBuildTitle').textContent = d.buildTitle;
    els.txtCopyBuild.textContent = d.copyBuild;
    document.getElementById('txtTop4Title').textContent = d.top4Title;
    document.getElementById('txtEvoReqTitle').textContent = d.evoReqTitle;
    document.getElementById('txtEvoFamilyTitle').textContent = d.evoFamilyTitle;
    els.moveSearchInput.placeholder = d.movesFilterPlaceholder;
    document.getElementById('btnFilterLevel').textContent = d.filterLevel;
    document.getElementById('btnFilterTm').textContent = d.filterTm;
    document.getElementById('txtLevelMovesTitle').textContent = d.levelMovesTitle;
    document.getElementById('txtTmMovesTitle').textContent = d.tmsTitle;
    document.getElementById('thLvlName').textContent = d.moveName;
    document.getElementById('thLvlType').textContent = d.moveType;
    document.getElementById('thLvlPower').textContent = d.movePower;
    document.getElementById('thTmName').textContent = d.moveName;
    document.getElementById('thTmType').textContent = d.moveType;
    document.getElementById('txtCatalogHeading').textContent = d.catalogHeading;
    document.getElementById('txtFavFilter').textContent = d.favFilter;
    document.getElementById('txtOverlayActive').textContent = isMobileMode
      ? d.mobileOffline
      : (isPinned ? d.overlayPinned : d.overlayUnpinned);
    document.getElementById('txtShortcutsHint').textContent = d.shortcutsHint;

    els.filterGen.options[0].textContent = d.allGens;
    populateTypeFilter();

    els.btnLangPt.classList.toggle('active', currentLanguage === 'pt');
    els.btnLangEn.classList.toggle('active', currentLanguage === 'en');
  }

  function stepPokemon(delta) {
    if (!currentPokemon || pokemonList.length === 0) return;
    const idx = pokemonList.findIndex(p => p.id === currentPokemon.id);
    if (idx === -1) return;
    const nextIdx = (idx + delta + pokemonList.length) % pokemonList.length;
    selectPokemon(pokemonList[nextIdx], false);
  }

  function setupEventListeners() {
    // Electron window controls + browser preview fallback for opacity
    const savedOpacity = parseFloat(loadStorage(STORAGE_KEYS.opacity, '1.0'));
    if (!Number.isNaN(savedOpacity)) {
      els.opacitySlider.value = String(savedOpacity);
      els.opacityValText.textContent = `${Math.round(savedOpacity * 100)}%`;
      if (window.electronAPI) window.electronAPI.setOpacity(savedOpacity);
    }

    els.opacitySlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      els.opacityValText.textContent = `${Math.round(val * 100)}%`;
      saveStorage(STORAGE_KEYS.opacity, val);
      if (window.electronAPI) {
        window.electronAPI.setOpacity(val);
      } else {
        document.getElementById('appShell').style.opacity = String(val);
      }
    });

    els.btnPin.addEventListener('click', () => {
      isPinned = !isPinned;
      els.btnPin.classList.toggle('active', isPinned);
      els.pinStatusDot.classList.toggle('unpinned', !isPinned);
      document.getElementById('txtOverlayActive').textContent = isPinned
        ? I18N[currentLanguage].overlayPinned
        : I18N[currentLanguage].overlayUnpinned;
      if (window.electronAPI) window.electronAPI.setAlwaysOnTop(isPinned);
    });

    els.btnMinimize.addEventListener('click', () => {
      if (window.electronAPI) window.electronAPI.minimizeWindow();
    });

    els.btnClose.addEventListener('click', () => {
      if (window.electronAPI) window.electronAPI.closeWindow();
    });

    // Floating Bubble Mode (Windows Electron + Android Capacitor)
    const setBubbleVisual = (active) => {
      document.body.classList.toggle('is-bubble', active);
      els.floatingBubble.hidden = !active;
    };

    if (window.electronAPI && window.electronAPI.onBubbleModeChanged) {
      window.electronAPI.onBubbleModeChanged((active) => {
        setBubbleVisual(active);
        if (!active) {
          const val = parseFloat(els.opacitySlider.value || '1.0');
          window.electronAPI.setOpacity(val);
        }
      });
    }

    els.btnBubble.addEventListener('click', async () => {
      if (window.electronAPI && window.electronAPI.toggleBubbleMode) {
        window.electronAPI.toggleBubbleMode(true);
        return;
      }
      const capBubble = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FloatingBubble;
      if (capBubble) {
        try {
          await capBubble.minimizeToBubble();
        } catch {
          // Permission dialog opened or cancelled
        }
      }
    });

    // Drag & Click handling for Electron Floating Bubble
    let bubbleDragging = false;
    let bubbleMoved = false;
    let lastScreenX = 0;
    let lastScreenY = 0;

    els.floatingBubble.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      bubbleDragging = true;
      bubbleMoved = false;
      lastScreenX = e.screenX;
      lastScreenY = e.screenY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!bubbleDragging) return;
      const dx = e.screenX - lastScreenX;
      const dy = e.screenY - lastScreenY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        bubbleMoved = true;
      }
      if (bubbleMoved && window.electronAPI && window.electronAPI.moveBubble) {
        window.electronAPI.moveBubble(dx, dy);
        lastScreenX = e.screenX;
        lastScreenY = e.screenY;
      }
    });

    window.addEventListener('mouseup', () => {
      if (!bubbleDragging) return;
      bubbleDragging = false;
      if (!bubbleMoved && window.electronAPI && window.electronAPI.toggleBubbleMode) {
        window.electronAPI.toggleBubbleMode(false);
      }
    });

    // Language switch
    const setLang = (lang) => {
      currentLanguage = lang;
      saveStorage(STORAGE_KEYS.lang, lang);
      updateLanguageTexts();
      renderQuickTeamStrip();
      if (currentPokemon) renderPokemonDetails(currentPokemon);
      if (isCatalogOpen) renderCatalogList(getFilteredCatalog());
    };

    els.btnLangPt.addEventListener('click', () => setLang('pt'));
    els.btnLangEn.addEventListener('click', () => setLang('en'));

    // Shiny toggle (button + clicking sprite)
    const toggleShiny = () => {
      isShiny = !isShiny;
      els.btnShinyToggle.classList.toggle('active', isShiny);
      updateSprite();
      if (currentPokemon) renderMegas(currentPokemon);
    };

    els.btnShinyToggle.addEventListener('click', toggleShiny);
    els.pkMainSprite.addEventListener('click', toggleShiny);

    // Favorites / Team toggle
    els.btnFavToggle.addEventListener('click', () => {
      if (!currentPokemon) return;
      const idx = favorites.indexOf(currentPokemon.id);
      if (idx >= 0) {
        favorites.splice(idx, 1);
      } else {
        favorites.push(currentPokemon.id);
      }
      saveFavorites();
      els.btnFavToggle.classList.toggle('active', favorites.includes(currentPokemon.id));
      renderQuickTeamStrip();
      if (isCatalogOpen && favOnlyFilter) renderCatalogList(getFilteredCatalog());
    });

    // Prev / Next navigation
    els.btnPrevPk.addEventListener('click', () => stepPokemon(-1));
    els.btnNextPk.addEventListener('click', () => stepPokemon(1));

    // Catalog toggle
    els.btnToggleCatalog.addEventListener('click', () => {
      toggleCatalogView(!isCatalogOpen);
    });

    // Search input
    const handleSearchChange = () => {
      const hasQuery = els.searchInput.value.trim().length > 0;
      els.btnClearSearch.hidden = !hasQuery;
      els.searchKbd.hidden = hasQuery;

      if (hasQuery && !isCatalogOpen) {
        toggleCatalogView(true);
      } else if (isCatalogOpen) {
        renderCatalogList(getFilteredCatalog());
      }
    };

    els.searchInput.addEventListener('input', handleSearchChange);
    els.btnClearSearch.addEventListener('click', () => {
      els.searchInput.value = '';
      handleSearchChange();
      els.searchInput.focus();
    });

    // Catalog filters
    els.filterGen.addEventListener('change', () => renderCatalogList(getFilteredCatalog()));
    els.filterType.addEventListener('change', () => renderCatalogList(getFilteredCatalog()));
    els.btnFilterFavs.addEventListener('click', () => {
      favOnlyFilter = !favOnlyFilter;
      els.btnFilterFavs.classList.toggle('active', favOnlyFilter);
      renderCatalogList(getFilteredCatalog());
    });

    // Main section tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const target = document.getElementById(btn.dataset.tab);
        if (target) target.classList.add('active');
      });
    });

    // Moves subtabs & filter
    const subtabs = document.querySelectorAll('.subtab-btn');
    subtabs.forEach(btn => {
      btn.addEventListener('click', () => {
        subtabs.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeMoveFilter = btn.dataset.moveFilter;
        els.levelMovesCard.hidden = activeMoveFilter !== 'level';
        els.tmMovesCard.hidden = activeMoveFilter !== 'tm';
      });
    });

    els.moveSearchInput.addEventListener('input', () => {
      if (currentPokemon) renderMovelists(currentPokemon);
    });

    // Copy build button
    els.btnCopyBuild.addEventListener('click', async () => {
      if (!currentPokemon) return;
      const pk = currentPokemon;
      const meta = pk.competitiveMeta || {};
      const moves = (pk.competitiveMoves || []).map(m => `- ${m.name}`).join('\n');
      const text = `${pk.name.en} @ ${meta.item || 'Leftovers'}\nAbility: ${meta.ability || '-'}\nNature: ${meta.nature || '-'}\n${moves}`;

      try {
        await navigator.clipboard.writeText(text);
        els.btnCopyBuild.classList.add('copied');
        els.txtCopyBuild.textContent = I18N[currentLanguage].copiedBuild;
        setTimeout(() => {
          els.btnCopyBuild.classList.remove('copied');
          els.txtCopyBuild.textContent = I18N[currentLanguage].copyBuild;
        }, 1500);
      } catch {
        // Fallback ignored if clipboard blocked
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      const inInput = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';

      if (e.key === '/' && !inInput) {
        e.preventDefault();
        els.searchInput.focus();
        els.searchInput.select();
        return;
      }

      if (e.key === 'Escape') {
        if (els.searchInput.value) {
          els.searchInput.value = '';
          handleSearchChange();
        }
        if (isCatalogOpen) {
          toggleCatalogView(false);
        }
        if (document.activeElement) document.activeElement.blur();
        return;
      }

      if (!inInput && !isCatalogOpen) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepPokemon(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepPokemon(1);
        }
      }
    });
  }

  function initApp() {
    const isOverlayMini = new URLSearchParams(window.location.search).get('overlay') === '1';
    const isCapacitor = Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    const isCoarsePointer = !window.electronAPI && window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    isMobileMode = isOverlayMini || isCapacitor || isCoarsePointer;
    if (isMobileMode) {
      document.body.classList.add('is-mobile');
    }
    if (isOverlayMini) {
      document.body.classList.add('is-overlay-mini');
    }

    if (typeof allPokemonDatabase !== 'undefined' && Array.isArray(allPokemonDatabase)) {
      pokemonList = [...allPokemonDatabase].sort((a, b) => a.id - b.id);
    }

    buildIndexes();
    setupEventListeners();
    updateLanguageTexts();
    renderQuickTeamStrip();

    const lastId = parseInt(loadStorage(STORAGE_KEYS.lastId, '6'), 10);
    const initialPk = pokemonById.get(lastId) || pokemonById.get(6) || pokemonList[0];
    selectPokemon(initialPk, false);

    // Silent background update check on launch (non-blocking, works offline safely)
    setTimeout(checkForAppUpdates, 1500);
  }

  function isNewerVersion(remoteVer, localVer) {
    const a = String(remoteVer || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    const b = String(localVer || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const av = a[i] || 0;
      const bv = b[i] || 0;
      if (av > bv) return true;
      if (av < bv) return false;
    }
    return false;
  }

  async function checkForAppUpdates() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    try {
      const res = await fetch(GITHUB_RELEASES_API, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store'
      });
      if (!res.ok) return;
      const release = await res.json();
      const latestTag = release.tag_name || '';
      if (!isNewerVersion(latestTag, APP_VERSION)) return;

      const assets = Array.isArray(release.assets) ? release.assets : [];
      const winZip = assets.find(a => /\.zip$/i.test(a.name));
      const apkAsset = assets.find(a => /\.apk$/i.test(a.name));
      const releaseUrl = release.html_url || 'https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest';

      els.updateBannerMsg.textContent = currentLanguage === 'pt'
        ? `Nova versão ${latestTag} disponível`
        : `New version ${latestTag} available`;
      els.btnApplyUpdate.textContent = currentLanguage === 'pt' ? 'Atualizar' : 'Update';
      els.updateBanner.hidden = false;

      if (window.electronAPI && window.electronAPI.onUpdateProgress) {
        window.electronAPI.onUpdateProgress((pct) => {
          els.btnApplyUpdate.textContent = `${pct}%`;
        });
      }

      els.btnDismissUpdate.onclick = () => {
        els.updateBanner.hidden = true;
      };

      els.btnApplyUpdate.onclick = async () => {
        if (window.electronAPI && window.electronAPI.installWindowsUpdate) {
          els.btnApplyUpdate.disabled = true;
          els.btnApplyUpdate.textContent = currentLanguage === 'pt' ? 'Baixando...' : 'Downloading...';
          await window.electronAPI.installWindowsUpdate(winZip ? winZip.browser_download_url : null, releaseUrl);
        } else {
          const targetUrl = (apkAsset && apkAsset.browser_download_url) || releaseUrl;
          window.open(targetUrl, '_blank');
        }
      };
    } catch {
      // Offline or rate-limited — fail silently
    }
  }

  window.addEventListener('DOMContentLoaded', initApp);
})();
