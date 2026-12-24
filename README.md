<div align="center">

# JDEX

Pokédex overlay offline para **Windows** e **Android** — feita para consultar stats, fraquezas, drops de itens, evoluções e builds sem sair do jogo.

[![Release](https://img.shields.io/github/v/release/JonnyZ-Dev/jdex-pokedex?style=flat-square&color=e11d48&label=release)](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/JonnyZ-Dev/jdex-pokedex/total?style=flat-square&color=27272a)](https://github.com/JonnyZ-Dev/jdex-pokedex/releases)
[![Android APK](https://img.shields.io/badge/Android-APK-10b981?style=flat-square&logo=android&logoColor=white)](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest/download/JDEX-v3.2-Android.apk)
[![Windows x64](https://img.shields.io/badge/Windows-x64-0284c7?style=flat-square&logo=windows&logoColor=white)](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest/download/JDEX-v3.1-Windows-x64.zip)

<br />

<img src="docs/preview.png" alt="JDEX v3.1" width="360" />

</div>

---

## Download

| Plataforma | Arquivo | Como usar |
| :--- | :--- | :--- |
| **Windows (x64)** | [`JDEX-v3.1-Windows-x64.zip`](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest/download/JDEX-v3.1-Windows-x64.zip) | Extraia o `.zip` e abra `JDEX.exe` |
| **Android** | [`JDEX-v3.2-Android.apk`](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest/download/JDEX-v3.2-Android.apk) | Instale o APK e ative *"Exibir sobre outros apps"* para usar a bolinha + mini-janela flutuante com opacidade |

> No Windows, se aparecer o aviso do SmartScreen por falta de certificado pago, clique em **Mais informações → Executar assim mesmo**.

---

## O que tem dentro

- **Overlay sobre o jogo + Bolinha flutuante** — no Windows fica fixado no topo com opacidade ajustável e recolhe para uma bolinha arrastável (`Alt+J`); no Android roda em segundo plano com bolinha flutuante nativa sobre emuladores (toque abre, segure fecha).
- **1025 Pokémon offline** — Base Stats com BST, calculadora de fraquezas/resistências/imunidades (Gen 9), EV yield, sprites normais e Shiny, e idioma **PT-BR / EN**.
- **Wild Held Items + busca reversa** — veja quais itens cada Pokémon selvagem dropa nos jogos oficiais (com `%` e versões) ou digite `Lucky Egg`, `Metal Coat`, `Leftovers`, etc. na busca para listar quem dropa.
- **Evoluções, Megas, Golpes e Meta** — linha evolutiva completa (incluindo ramificações), Megas com delta de stats, tabela filtrável de golpes por nível e TMs, build competitiva copiável e barra de **Time Rápido** no topo.
- **Auto-update ao abrir** — verifica novas releases automaticamente e atualiza em 1 clique.

### Atalhos (Windows)

| Tecla | Ação |
| :--- | :--- |
| `Alt + J` | Alterna entre janela completa e bolinha flutuante (global) |
| `/` | Foca a barra de busca |
| `←` / `→` | Pokémon anterior / próximo |
| `Esc` | Limpa busca / fecha o catálogo |

---

## Desenvolvimento

```bash
git clone https://github.com/JonnyZ-Dev/jdex-pokedex.git
cd jdex-pokedex
npm install
npm start
```

| Script | Descrição |
| :--- | :--- |
| `npm start` | Abre a JDEX em modo desenvolvimento (Electron) |
| `npm run build:standalone` | Gera o executável portátil em `dist/JDEX-win32-x64/JDEX.exe` |
| `npm run android:sync` | Sincroniza `src/` com o projeto Capacitor em `android/` |

### Estrutura

```text
jdex/
├── main.js / preload.js      # Processo principal Electron (overlay, bolinha, auto-update)
├── src/                      # Interface web + banco offline (all_pokemon.js, held_items.js)
├── android/                  # Projeto Capacitor + serviço nativo da bolinha flutuante
├── scripts/                  # Geradores de dados e empacotamento standalone
└── .github/workflows/        # Build automático do APK Release assinado
```

---

<p align="center">
  <sub>Projeto independente de fã, gratuito e open-source (<a href="LICENSE">MIT</a>). Pokémon e seus nomes/sprites são marcas da Nintendo, Game Freak e The Pokémon Company.</sub>
</p>
