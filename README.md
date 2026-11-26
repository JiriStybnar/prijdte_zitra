# Přijďte zítra

2D tahová roguelike hra na téma úřadů a byrokracie v pixel artové grafice. Hra běží buď jako desktopová aplikace přes Electron, nebo přímo v libovolném moderním webovém prohlížeči.

---

## 📋 Požadavky

- **Node.js** (verze 18 nebo novější) a **npm** (součást instalace Node.js).
- Stáhněte a nainstalujte z [nodejs.org](https://nodejs.org/).

---

## 🚀 Postup spuštění (vývojový režim)

1. **Instalace závislostí:**
   Otevřete terminál (příkazovou řádku nebo PowerShell) ve složce hry a zadejte:
   ```bash
   npm install
   ```

2. **Spuštění hry v Electronu:**
   ```bash
   npm start
   ```
   Hra se otevře v samostatném okně o rozměrech 960 × 720 px bez rušivé menu lišty. Velikost okna lze libovolně měnit nebo maximalizovat.

---

## 📦 Vytvoření samostatného .exe (Windows x64)

Pro zabalení hry do samostatného spustitelného balíčku pro Windows (x64) spusťte:

```bash
npm run build
```

Tento příkaz pomocí nástroje `electron-packager`:
1. Vytvoří výstupní složku `dist/prijdte-zitra-win32-x64/`.
2. Uvnitř vygeneruje spustitelný soubor `prijdte-zitra.exe` se všemi potřebnými knihovnami.
3. Složku můžete libovolně přesunout nebo zazipovat – hra poběží i na počítačích bez nainstalovaného Node.js.

---

## 🌐 Spuštění v prohlížeči (bez Electronu)

Hra funguje také 100% offline v běžném prohlížeči (Chrome, Firefox, Edge, Safari):
- Stačí dvojklikem otevřít soubor `index.html`.
- Nebo spustit lokální HTTP server, např.:
  ```bash
  npx serve .
  ```

---

## 🎮 Ovládání

| Klávesa / Vstup | Akce |
|---|---|
| `W`, `A`, `S`, `D` / Šipky | Pohyb po chodbách úřadu a útok nárazem do nepřítele |
| `Mezerník` | Čekání ve frontě (odehraje se tah nepřátel) |
| Levé tlačítko myši | Kliknutí na sousední pole pro pohyb / útok, kliknutí na sebe pro čekání |
| `F11` | Přepnutí do režimu celé obrazovky (fullscreen) a zpět |
| `Esc` | Návrat do hlavního menu |

---

## 🧑‍💼 Hratelné postavy

Před zahájením hry si můžete v menu **Postavy** zvolit žadatele:
1. **Zkušený občan** – vyvážený úřední veterán (Trpělivost: 12, Útok: 2). Díky neprůstřelnému euroobalu vykryje první nepřátelský zásah na každém patře.
2. **Právník** – slabší na těle, ale argumentačně drtivý (Trpělivost: 10, Útok: 3). Má 20% šanci na kritický zásah zákonem (dvojnásobné poškození).
3. **Důchodce s holí** – nezdolný čekatel (Trpělivost: 16, Útok: 2). Každý zásah odhodí nepřítele o jedno pole zpět a každých 5 tahů zregeneruje 1 bod trpělivosti.

---

## 🏢 Herní principy

- **10 pater úřadu:** Na každém patře posbírejte všechny formuláře (3 až 5 podle patra), čímž se odemkne výtah do dalšího patra.
- **Nepřátelé:** Důchodci (pomalí, hýbou se ob tah) a nekompromisní Ochranka (rychlá, hýbe se každý tah).
- **Boosty na mapě:** Káva (+5 trpělivosti), Sušenka (+1 útok do konce patra) a Razítko (příští úder způsobí dvojnásobné poškození).
- **Finální boss (10. patro):** Ředitel Ing. Šiml (12 životů), který každých 5 tahů zaměří plošné razidlo (3×3 pole s varováním). Po jeho porážce získáte Zlaté razítko nutné k finálnímu schválení žádosti.

---

## 🛠️ Použité technologie

- **Jazyk:** Čistý JavaScript (Vanilla JS, ECMAScript 2022+ / ES Modules)
- **Vykreslování:** HTML5 `<canvas>` 2D API s dynamickým škálováním a ostrým pixel-art renderingem (`image-rendering: pixelated`)
- **Zvukový subsystém:** Web Audio API (procedurální generování 8-bit zvukových efektů a syntezátor bez externích MP3/WAV souborů)
- **Uživatelské rozhraní:** HTML5, CSS3 (Flexbox, CSS proměnné, responzivní layout)
- **Desktopová platforma:** [Electron](https://www.electronjs.org/) (verze 34+)
- **Sestavení balíčku:** `electron-packager` pro tvorbu samostatné Windows x64 aplikace

---

## 🧪 Ruční testovací scénář

Pro ověření správné funkčnosti hry na jakémkoliv zařízení projděte následující kroky:

1. **Spuštění a hlavní menu:**
   - **Krok:** Otevřete hru v Electronu (`npm start` / `.exe`) nebo otevřete `index.html` v prohlížeči.
   - **Očekávaný výsledek:** Zobrazí se hlavní menu s titulkem „Přijďte zítra“, razítkem a tlačítky Nová žádost, Postavy, Ovládání, Zvuk a Celá obrazovka.

2. **Výběr postavy:**
   - **Krok:** Klikněte na tlačítko **Postavy**. Klikněte na kartu *Právník* nebo *Důchodce s holí* a klikněte na **Zpět**.
   - **Očekávaný výsledek:** Vybraná postava má zlatý rámeček. Po spuštění hry se jméno a odpovídající statistiky zobrazují v horní liště HUD.

3. **Pohyb a sběr formulářů:**
   - **Krok:** Spusťte hru (**Nová žádost**). Pohybujte se klávesami `WASD` nebo šipkami po chodbě. Vstupte na políčko s formulářem.
   - **Očekávaný výsledek:** Formulář zmizí, ozve se zvuk sebrání a v horní liště se zvedne počet sebraných formulářů.

4. **Souboj a tahový systém:**
   - **Krok:** Přistupte k nepříteli (Důchodce / Ochranka) a stiskněte směr do něj.
   - **Očekávaný výsledek:** Hráč zaútočí, nepřítel ztratí životy a následně nepřátelé odehrají svůj tah. Pokud byl zasažen hráč, klesne hodnota Trpělivosti a ozve se zvuk zásahu.

5. **Postup do dalšího patra (Výtah):**
   - **Krok:** Posbírejte všechny formuláře na patře (např. 3/3 na 1. patře). Vstupte na políčko výtahu.
   - **Očekávaný výsledek:** Hra se přepne na další patro (zobrazí se „Patro 2/10“), vygeneruje se nové bludiště a rozmístí noví nepřátelé.

6. **Ztlumení zvuku a celá obrazovka:**
   - **Krok:** Stiskněte tlačítko zvuku v HUD (nebo `M`) a stiskněte klávesu `F11`.
   - **Očekávaný výsledek:** Zvuky se ztlumí (ikona se změní). Okno se plynule roztáhne na celou obrazovku bez rozmazání grafiky.

7. **Konec hry a výhra / prohra:**
   - **Krok A (Prohra):** Nechte klesnout Trpělivost na 0. Zobrazí se obrazovka s úředním odmítnutím „Přijďte zítra.“ a dosaženým patrem.
   - **Krok B (Výhra na 10. patře):** Na 10. patře porazte ředitele Ing. Šimla (12 HP, pozor na červeně vyznačený 3×3 útok každých 5 tahů), seberte Zlaté razítko a vstupte do výtahu. Zobrazí se vítězná obrazovka „SCHVÁLENO“.
