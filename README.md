<div align="center">

# JDEX — Pokédex Gaming Overlay (v3.1)

**Uma Pokédex flutuante com transparência ajustável para consultar Base Stats, fraquezas e resistências, EVs, builds competitivas, evoluções completas, Megas e golpes sem precisar dar Alt+Tab no jogo.**

[![Download Windows](https://img.shields.io/badge/Download-Windows%20(x64)-00b4d8?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest)
[![Download Android APK](https://img.shields.io/badge/Download-Android%20(APK)-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest/download/JDEX-v3.1-Android.apk)
[![Versão](https://img.shields.io/github/v/release/JonnyZ-Dev/jdex-pokedex?style=for-the-badge&color=e11d48&label=Vers%C3%A3o)](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/JonnyZ-Dev/jdex-pokedex/total?style=for-the-badge&color=10b981&label=Downloads)](https://github.com/JonnyZ-Dev/jdex-pokedex/releases)

<br />

<img src="docs/preview.png" alt="Preview do JDEX 3.0 Overlay" width="380" />

</div>

---

## Novidades da v3.1

- **Bolinha Flutuante (PC & Android)**: minimize a JDEX para uma bolinha flutuante que sobrepõe o jogo — arraste para qualquer canto e toque/clique para reabrir instantaneamente (no Windows também funciona com o atalho global `Alt+J`; no Android segure a bolinha para fechar).
- **Auto-Atualização ao Abrir**: ao iniciar, a JDEX verifica automaticamente novas versões no GitHub e atualiza com 1 clique (no Windows baixa e reinicia sozinho; no Android baixa o novo APK direto).
- **Novo Design System**: interface limpa e precisa inspirada em hardware portátil moderno, com ícones SVG vetoriais, tipografia `Plus Jakarta Sans` + `JetBrains Mono` e cor de destaque adaptativa conforme o tipo primário do Pokémon.
- **Base Stats & BST**: barras coloridas por faixa para HP, ATK, DEF, SPA, SPD, SPE e soma total (BST).
- **Calculadora de Fraquezas & Resistências (Gen 9)**: exibe instantaneamente multiplicadores `4×`, `2×`, `½×`, `¼×` e imunidades `0×`.
- **Itens Dropados (Wild Held Items)**: mostra quais itens cada Pokémon selvagem carrega nos jogos oficiais da franquia, com ícone, `%` de chance e jogos onde dropa — além de **busca reversa por item** (digite `Lucky Egg`, `Metal Coat`, `Leftovers`, etc. na busca).
- **Time Rápido / Favoritos**: fixe seus Pokémon favoritos no topo do overlay para alternar com 1 clique durante a partida (salvo automaticamente).
- **Linha Evolutiva Completa**: grafo evolutivo reconstruído para mostrar toda a família (incluindo ramificações como Eevee) e requisitos traduzidos/limpos.
- **Megas com Comparação de Stats**: exibe todos os 6 stats da Mega Evolução com o delta (`+ATK`, `+SPA`, etc.) em relação à forma base.
- **Catálogo & Golpes com Filtros**: filtre por Geração (Gen I–IX), Tipo, Favoritos ou busque golpes por nome/tipo dentro das abas Nível e TM/HM.
- **Atalhos de Teclado**: `/` para buscar, `←` / `→` para navegar entre Pokémon, `Esc` para fechar o catálogo, e botão de copiar build competitiva.

---

## Como Baixar e Usar (Windows & Android)

### Windows
1. Acesse a página de **[Releases](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest)** e baixe o arquivo `.zip` para Windows x64.
2. Extraia a pasta em qualquer lugar do seu PC.
3. Abra o arquivo **`JDEX.exe`**.
4. Arraste a janela para o canto da tela, ajuste a **Opacidade** e jogue (Cobblemon, Pixelmon, emuladores, Pokémon Showdown, etc.) sem dar Alt+Tab.

### Android (APK)
1. Baixe diretamente o **[`JDEX-v3.1-Android.apk`](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest/download/JDEX-v3.1-Android.apk)** na página de **[Releases](https://github.com/JonnyZ-Dev/jdex-pokedex/releases/latest)**.
2. Instale no celular (habilite *Instalar apps desconhecidos* se solicitado).
3. Toque no ícone de **Bolinha** no topo da JDEX para ativar a permissão *"Exibir sobre outros apps"* e deixar a bolinha flutuando sobre o seu jogo/emulador!

> **Aviso do Windows SmartScreen:** por ser um projeto independente e gratuito sem certificado pago, o Windows pode exibir a tela *"O Windows protegeu o computador"*. Basta clicar em **Mais informações → Executar assim mesmo**.

---

## Rodar pelo Código-Fonte

```bash
git clone https://github.com/JonnyZ-Dev/jdex-pokedex.git
cd jdex-pokedex
npm install
npm start
```

Para gerar o executável Windows standalone:

```bash
npm run build:standalone
```

---

## English Summary

**JDEX 3.0** is a lightweight desktop **Pokédex Gaming Overlay** for Windows built with Electron. Pin it over your game (Cobblemon, Pixelmon, emulators, Showdown) with live opacity control, PT-BR / EN toggle, Base Stats & BST, Gen 9 type weaknesses/resistances, pinned team favorites, full evolution lines, Mega stat deltas, competitive builds, and searchable moves/TMs — all 100% offline.

---

## Aviso Legal / Disclaimer

Este é um **projeto de fã, gratuito e sem fins lucrativos**, criado para auxiliar jogadores. Pokémon e todos os nomes e sprites relacionados são marcas registradas da Nintendo, Game Freak e The Pokémon Company. Este projeto não possui afiliação ou endosso oficial.
