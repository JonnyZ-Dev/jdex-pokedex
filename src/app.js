// JDEX Engine v2.0 - 1025 Pokemon Gaming Overlay
let pokemonList = (typeof allPokemonDatabase !== 'undefined') ? allPokemonDatabase : [];
let currentPokemon = null;
let currentLanguage = 'pt';
let isShiny = false;
let isPinned = true;
let isCatalogOpen = false;

const i18n = {
  pt: {
    opacityLabel: "Opacidade",
    searchPlaceholder: "Buscar por nome ou nº (ex: Charizard, 6)...",
    catalogBtn: "TODOS POKÉMONS",
    catalogBtnBack: "VOLTAR AO CARD",
    evDropLabel: "EV:",
    tabCompetitive: "Competitivo",
    tabEvolution: "Evolução",
    tabMegas: "Megas",
    tabMoves: "Golpes / TM",
    top4Title: "🏆 4 MELHORES GOLPES (META ATUAL)",
    natureTitle: "Melhor Nature Recomendada",
    evoReqTitle: "🧬 Requisitos de Evolução",
    evoFamilyTitle: "Linha Evolutiva",
    tmsTitle: "💿 TMs e HMs Compatíveis",
    levelMovesTitle: "📜 Golpes Aprendidos por Nível",
    overlayActive: "JDEX OVERLAY ATIVO",
    noMegas: "Este Pokémon não possui Mega Evolução conhecida.",
    moveName: "Golpe",
    moveType: "Tipo",
    movePower: "Poder",
    tier: "Tier",
    item: "Item Ideal",
    ability: "Habilidade",
    nature: "Melhor Nature"
  },
  en: {
    opacityLabel: "Opacity",
    searchPlaceholder: "Search by name or # (e.g. Charizard, 6)...",
    catalogBtn: "ALL POKÉMON",
    catalogBtnBack: "BACK TO CARD",
    evDropLabel: "EV:",
    tabCompetitive: "Competitive",
    tabEvolution: "Evolution",
    tabMegas: "Megas",
    tabMoves: "Moves / TM",
    top4Title: "🏆 TOP 4 MOVES (CURRENT META)",
    natureTitle: "Best Recommended Nature",
    evoReqTitle: "🧬 Evolution Requirements",
    evoFamilyTitle: "Evolution Chain",
    tmsTitle: "💿 Compatible TMs & HMs",
    levelMovesTitle: "📜 Moves Learned by Leveling Up",
    overlayActive: "JDEX OVERLAY ACTIVE",
    noMegas: "This Pokémon does not have any known Mega Evolution.",
    moveName: "Move",
    moveType: "Type",
    movePower: "Power",
    tier: "Tier",
    item: "Best Item",
    ability: "Ability",
    nature: "Best Nature"
  }
};

const typeTranslations = {
  normal: { pt: "Normal", en: "Normal" },
  fire: { pt: "Fogo", en: "Fire" },
  water: { pt: "Água", en: "Water" },
  grass: { pt: "Planta", en: "Grass" },
  electric: { pt: "Elétrico", en: "Electric" },
  ice: { pt: "Gelo", en: "Ice" },
  fighting: { pt: "Lutador", en: "Fighting" },
  poison: { pt: "Veneno", en: "Poison" },
  ground: { pt: "Terra", en: "Ground" },
  flying: { pt: "Voador", en: "Flying" },
  psychic: { pt: "Psíquico", en: "Psychic" },
  bug: { pt: "Inseto", en: "Bug" },
  rock: { pt: "Pedra", en: "Rock" },
  ghost: { pt: "Fantasma", en: "Ghost" },
  dragon: { pt: "Dragão", en: "Dragon" },
  steel: { pt: "Aço", en: "Steel" },
  dark: { pt: "Noturno", en: "Dark" },
  fairy: { pt: "Fada", en: "Fairy" }
};

// DOM
const searchInput = document.getElementById('searchInput');
const btnToggleCatalog = document.getElementById('btnToggleCatalog');
const txtCatalogBtn = document.getElementById('txtCatalogBtn');
const detailView = document.getElementById('detailView');
const catalogView = document.getElementById('catalogView');
const catalogListItems = document.getElementById('catalogListItems');
const catalogCount = document.getElementById('catalogCount');

const pkNumber = document.getElementById('pkNumber');
const pkName = document.getElementById('pkName');
const pkTypes = document.getElementById('pkTypes');
const pkMainSprite = document.getElementById('pkMainSprite');
const btnShinyToggle = document.getElementById('btnShinyToggle');
const shinyBtnText = document.getElementById('shinyBtnText');
const pkEvYieldText = document.getElementById('pkEvYieldText');
const evoConditionText = document.getElementById('evoConditionText');
const evoChainContainer = document.getElementById('evoChainContainer');
const top4MovesContainer = document.getElementById('top4MovesContainer');
const compMetaContainer = document.getElementById('compMetaContainer');
const megasContainer = document.getElementById('megasContainer');
const tmMovesTableBody = document.getElementById('tmMovesTableBody');
const lvlMovesTableBody = document.getElementById('lvlMovesTableBody');

const opacitySlider = document.getElementById('opacitySlider');
const opacityValText = document.getElementById('opacityValText');
const btnPin = document.getElementById('btnPin');
const btnMinimize = document.getElementById('btnMinimize');
const btnClose = document.getElementById('btnClose');
const btnLangPt = document.getElementById('btnLangPt');
const btnLangEn = document.getElementById('btnLangEn');

function initApp() {
  if (pokemonList.length === 0 && typeof allPokemonDatabase !== 'undefined') {
    pokemonList = allPokemonDatabase;
  }

  pokemonList.sort((a, b) => a.id - b.id);

  setupEventListeners();
  renderCatalogList(pokemonList);

  const defaultPk = pokemonList.find(p => p.id === 6) || pokemonList[0];
  selectPokemon(defaultPk, false);
  updateLanguageTexts();
}

function setupEventListeners() {
  if (window.electronAPI) {
    opacitySlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      opacityValText.innerText = Math.round(val * 100) + '%';
      window.electronAPI.setOpacity(val);
    });

    btnPin.addEventListener('click', () => {
      isPinned = !isPinned;
      btnPin.classList.toggle('active', isPinned);
      window.electronAPI.setAlwaysOnTop(isPinned);
    });

    btnMinimize.addEventListener('click', () => {
      window.electronAPI.minimizeWindow();
    });

    btnClose.addEventListener('click', () => {
      window.electronAPI.closeWindow();
    });
  }

  btnToggleCatalog.addEventListener('click', () => {
    isCatalogOpen = !isCatalogOpen;
    toggleCatalogView(isCatalogOpen);
  });

  btnLangPt.addEventListener('click', () => {
    currentLanguage = 'pt';
    btnLangPt.classList.add('active');
    btnLangEn.classList.remove('active');
    updateLanguageTexts();
    renderCatalogList(pokemonList);
    if (currentPokemon) renderPokemonDetails(currentPokemon);
  });

  btnLangEn.addEventListener('click', () => {
    currentLanguage = 'en';
    btnLangEn.classList.add('active');
    btnLangPt.classList.remove('active');
    updateLanguageTexts();
    renderCatalogList(pokemonList);
    if (currentPokemon) renderPokemonDetails(currentPokemon);
  });

  btnShinyToggle.addEventListener('click', () => {
    isShiny = !isShiny;
    btnShinyToggle.classList.toggle('active', isShiny);
    shinyBtnText.innerText = isShiny ? "Shiny ✨" : "Normal";
    updateSprite();
  });

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const filtered = pokemonList.filter(p => {
      const nameEn = p.name.en.toLowerCase();
      const namePt = p.name.pt.toLowerCase();
      const idStr = p.id.toString();
      return nameEn.includes(query) || namePt.includes(query) || idStr === query;
    });

    renderCatalogList(filtered);

    if (query.length > 0 && !isCatalogOpen) {
      isCatalogOpen = true;
      toggleCatalogView(true);
    }
  });

  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      const targetTab = document.getElementById(btn.dataset.tab);
      if (targetTab) targetTab.classList.add('active');
    });
  });
}

function toggleCatalogView(showCatalog) {
  if (showCatalog) {
    detailView.style.display = 'none';
    catalogView.classList.add('active');
    btnToggleCatalog.classList.add('active');
    txtCatalogBtn.innerText = i18n[currentLanguage].catalogBtnBack;
  } else {
    detailView.style.display = 'flex';
    catalogView.classList.remove('active');
    btnToggleCatalog.classList.remove('active');
    txtCatalogBtn.innerText = i18n[currentLanguage].catalogBtn;
  }
}

function updateLanguageTexts() {
  const dict = i18n[currentLanguage];
  document.getElementById('txtOpacityLabel').innerText = dict.opacityLabel;
  searchInput.placeholder = dict.searchPlaceholder;
  txtCatalogBtn.innerText = isCatalogOpen ? dict.catalogBtnBack : dict.catalogBtn;
  document.getElementById('btnTabCompetitive').innerText = dict.tabCompetitive;
  document.getElementById('btnTabEvolution').innerText = dict.tabEvolution;
  document.getElementById('btnTabMegas').innerText = dict.tabMegas;
  document.getElementById('btnTabMoves').innerText = dict.tabMoves;
  document.getElementById('txtTop4Title').innerText = dict.top4Title;
  document.getElementById('txtEvoReqTitle').innerText = dict.evoReqTitle;
  document.getElementById('txtEvoFamilyTitle').innerText = dict.evoFamilyTitle;
  document.getElementById('txtTmMovesTitle').innerText = dict.tmsTitle;
  document.getElementById('txtLevelMovesTitle').innerText = dict.levelMovesTitle;
  document.getElementById('txtOverlayActive').innerText = dict.overlayActive;

  document.getElementById('thTmName').innerText = dict.moveName;
  document.getElementById('thTmType').innerText = dict.moveType;
  document.getElementById('thLvlName').innerText = dict.moveName;
  document.getElementById('thLvlType').innerText = dict.moveType;
  document.getElementById('thLvlPower').innerText = dict.movePower;
}

function renderCatalogList(list) {
  catalogListItems.innerHTML = '';
  catalogCount.innerText = `${list.length} Registros`;

  // Render first 100 for instant speed, with lazy load on scroll
  const initialBatch = list.slice(0, 100);
  initialBatch.forEach(pk => createCatalogCard(pk));

  // Infinite scroll
  let renderedIndex = 100;
  catalogView.onscroll = () => {
    if (catalogView.scrollTop + catalogView.clientHeight >= catalogView.scrollHeight - 50) {
      if (renderedIndex < list.length) {
        const nextBatch = list.slice(renderedIndex, renderedIndex + 50);
        nextBatch.forEach(pk => createCatalogCard(pk));
        renderedIndex += 50;
      }
    }
  };
}

function createCatalogCard(pk) {
  const item = document.createElement('div');
  const isCurrent = currentPokemon && currentPokemon.id === pk.id;
  item.className = `catalog-item-card ${isCurrent ? 'current' : ''}`;
  
  const displayName = currentLanguage === 'pt' ? pk.name.pt : pk.name.en;
  const typePills = pk.types.map(t => {
    const typeName = typeTranslations[t] ? typeTranslations[t][currentLanguage] : t;
    return `<span class="type-pill type-${t}" style="font-size:9px; padding:2px 6px;">${typeName}</span>`;
  }).join(' ');

  item.innerHTML = `
    <div class="catalog-item-left">
      <img class="catalog-item-thumb" src="${pk.sprite}" alt="${displayName}" onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pk.id}.png'">
      <div class="catalog-item-info">
        <span class="catalog-item-number">#${String(pk.id).padStart(3, '0')}</span>
        <span class="catalog-item-name">${displayName}</span>
      </div>
    </div>
    <div style="display: flex; gap: 4px;">
      ${typePills}
    </div>
  `;

  item.addEventListener('click', () => {
    selectPokemon(pk, true);
  });

  catalogListItems.appendChild(item);
}

function selectPokemon(pk, closeCatalog = true) {
  currentPokemon = pk;
  renderPokemonDetails(pk);

  if (closeCatalog) {
    isCatalogOpen = false;
    toggleCatalogView(false);
  }
}

function updateSprite() {
  if (!currentPokemon) return;
  pkMainSprite.src = isShiny ? currentPokemon.shinySprite : currentPokemon.sprite;
  pkMainSprite.onerror = () => {
    pkMainSprite.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${isShiny ? 'shiny/' : ''}${currentPokemon.id}.png`;
  };
}

function renderPokemonDetails(pk) {
  pkNumber.innerText = `#${String(pk.id).padStart(3, '0')}`;
  pkName.innerText = currentLanguage === 'pt' ? pk.name.pt : pk.name.en;

  pkTypes.innerHTML = '';
  pk.types.forEach(t => {
    const pill = document.createElement('span');
    pill.className = `type-pill type-${t}`;
    const translatedType = typeTranslations[t] ? typeTranslations[t][currentLanguage] : t;
    pill.innerText = translatedType;
    pkTypes.appendChild(pill);
  });

  updateSprite();

  pkEvYieldText.innerText = currentLanguage === 'pt' ? pk.evYieldText.pt : pk.evYieldText.en;
  evoConditionText.innerText = currentLanguage === 'pt' ? pk.evolution.condition.pt : pk.evolution.condition.en;
  renderEvolutionChain(pk);
  renderCompetitiveMeta(pk);
  renderMegas(pk);
  renderMovelists(pk);
}

function renderEvolutionChain(pk) {
  evoChainContainer.innerHTML = '';

  const relatedIds = [];
  if (pk.evolution.previous) relatedIds.push(pk.evolution.previous);
  relatedIds.push(pk.id);
  if (pk.evolution.next && pk.evolution.next.length > 0) {
    pk.evolution.next.forEach(nxt => {
      if (typeof nxt === 'number') {
        relatedIds.push(nxt);
      } else if (typeof nxt === 'string') {
        const found = pokemonList.find(p => p.name.en.toLowerCase() === nxt.toLowerCase());
        if (found) relatedIds.push(found.id);
      }
    });
  }

  const chainPks = relatedIds.map(id => pokemonList.find(p => p.id === id)).filter(Boolean);

  chainPks.forEach((chainPk, index) => {
    if (index > 0) {
      const arrow = document.createElement('div');
      arrow.className = 'evo-arrow';
      arrow.innerText = '➜';
      evoChainContainer.appendChild(arrow);
    }

    const node = document.createElement('div');
    node.className = `evo-node ${chainPk.id === pk.id ? 'current' : ''}`;
    const chainName = currentLanguage === 'pt' ? chainPk.name.pt : chainPk.name.en;
    node.innerHTML = `
      <img src="${chainPk.sprite}" alt="${chainName}" onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${chainPk.id}.png'">
      <span>${chainName}</span>
    `;
    node.addEventListener('click', () => selectPokemon(chainPk, false));
    evoChainContainer.appendChild(node);
  });
}

function renderCompetitiveMeta(pk) {
  const dict = i18n[currentLanguage];
  const meta = pk.competitiveMeta;

  compMetaContainer.innerHTML = `
    <div style="background: linear-gradient(90deg, rgba(255, 214, 0, 0.2) 0%, rgba(245, 158, 11, 0.15) 100%); border: 1.5px solid #ffd600; border-radius: 12px; padding: 7px 10px; display: flex; align-items: center; justify-content: space-between;">
      <span style="font-size: 11px; font-weight: 800; color: #ffd600;">🌟 ${dict.natureTitle}:</span>
      <span style="font-size: 12px; font-weight: 900; color: #fff; text-shadow: 0 0 8px rgba(255, 214, 0, 0.6);">${meta.nature}</span>
    </div>

    <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px;">
      <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); padding: 3px 8px; border-radius: 8px; font-size: 10.5px; color:#cbd5e1;">
        <strong style="color: var(--neon-blue);">${dict.tier}:</strong> ${meta.tier}
      </div>
      <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); padding: 3px 8px; border-radius: 8px; font-size: 10.5px; color:#cbd5e1;">
        <strong style="color: var(--neon-blue);">${dict.item}:</strong> ${meta.item}
      </div>
      <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); padding: 3px 8px; border-radius: 8px; font-size: 10.5px; color:#cbd5e1;">
        <strong style="color: var(--neon-blue);">${dict.ability}:</strong> ${meta.ability}
      </div>
    </div>
  `;

  top4MovesContainer.innerHTML = '';
  pk.competitiveMoves.forEach((move, idx) => {
    const card = document.createElement('div');
    card.className = 'move-card';
    const typeName = typeTranslations[move.type] ? typeTranslations[move.type][currentLanguage] : move.type;
    const moveTitle = currentLanguage === 'pt' ? move.namePt : move.name;
    const moveSecondary = currentLanguage === 'pt' ? move.name : move.namePt;

    card.innerHTML = `
      <div class="move-header">
        <div class="move-title">
          #${idx + 1} ${moveTitle}
          <span>(${moveSecondary})</span>
        </div>
        <div class="move-meta-right">
          <span class="type-pill type-${move.type}">${typeName}</span>
          <span class="move-power">${move.power > 0 ? 'PWR ' + move.power : 'STATUS'}</span>
        </div>
      </div>
      <div class="move-desc">${move.desc}</div>
    `;
    top4MovesContainer.appendChild(card);
  });
}

function getMegaLocalOrRemote(mega) {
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

  // Official PokeAPI artwork URL
  return isShiny ? (mega.shinySprite || mega.sprite) : mega.sprite;
}

function renderMegas(pk) {
  megasContainer.innerHTML = '';
  if (!pk.megas || pk.megas.length === 0) {
    megasContainer.innerHTML = `
      <div class="glass-box" style="text-align: center; color: #94a3b8; padding: 22px; font-size: 11.5px;">
        ${i18n[currentLanguage].noMegas}
      </div>
    `;
    return;
  }

  pk.megas.forEach(mega => {
    const card = document.createElement('div');
    card.className = 'mega-card';
    const typePills = mega.types.map(t => {
      const typeName = typeTranslations[t] ? typeTranslations[t][currentLanguage] : t;
      return `<span class="type-pill type-${t}">${typeName}</span>`;
    }).join(' ');

    const primarySrc = getMegaLocalOrRemote(mega);
    const pixelFallback = isShiny ? (mega.pixelShinySprite || mega.pixelSprite) : (mega.pixelSprite || mega.sprite);

    card.innerHTML = `
      <div class="mega-title-row">
        <div class="mega-name">🌟 ${mega.name}</div>
        <div>${typePills}</div>
      </div>
      <div class="mega-visual-row">
        <img class="mega-sprite" src="${primarySrc}" alt="${mega.name}" onerror="this.onerror=null; if('${pixelFallback}') this.src='${pixelFallback}';">
        <div class="mega-details">
          <div class="mega-stone">💎 Mega Stone: ${mega.stone}</div>
          <div><strong>Habilidade:</strong> ${mega.ability}</div>
          <div style="color: var(--neon-blue); font-weight:800; margin-top: 2px;">
            Atk: ${mega.stats.atk} | SpA: ${mega.stats.spa} | Spe: ${mega.stats.spe}
          </div>
        </div>
      </div>
    `;
    megasContainer.appendChild(card);
  });
}

function renderMovelists(pk) {
  tmMovesTableBody.innerHTML = '';
  if (pk.tmMoves && pk.tmMoves.length > 0) {
    pk.tmMoves.forEach(tm => {
      const row = document.createElement('tr');
      const typeName = typeTranslations[tm.type] ? typeTranslations[tm.type][currentLanguage] : tm.type;
      const moveTitle = currentLanguage === 'pt' ? tm.namePt : tm.name;
      const moveSecondary = currentLanguage === 'pt' ? tm.name : tm.namePt;
      
      row.innerHTML = `
        <td style="font-weight: 800; color: #ffd600;">${tm.id}</td>
        <td><strong>${moveTitle}</strong> <span style="color: #64748b; font-size:9.5px;">(${moveSecondary})</span></td>
        <td><span class="type-pill type-${tm.type}">${typeName}</span></td>
      `;
      tmMovesTableBody.appendChild(row);
    });
  }

  lvlMovesTableBody.innerHTML = '';
  if (pk.levelMoves && pk.levelMoves.length > 0) {
    pk.levelMoves.forEach(m => {
      const row = document.createElement('tr');
      const typeName = typeTranslations[m.type] ? typeTranslations[m.type][currentLanguage] : m.type;
      const moveTitle = currentLanguage === 'pt' ? m.namePt : m.name;
      const moveSecondary = currentLanguage === 'pt' ? m.name : m.namePt;
      
      row.innerHTML = `
        <td style="font-weight: 800; color: var(--neon-blue);">Lv. ${m.lvl}</td>
        <td><strong>${moveTitle}</strong> <span style="color: #64748b; font-size:9.5px;">(${moveSecondary})</span></td>
        <td><span class="type-pill type-${m.type}">${typeName}</span></td>
        <td style="color: #ffd600; font-weight: 800;">${m.power > 0 ? m.power : '-'}</td>
      `;
      lvlMovesTableBody.appendChild(row);
    });
  }
}

window.addEventListener('DOMContentLoaded', initApp);
