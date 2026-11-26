# Herní design dokument (GDD): Přijďte zítra
  
**Projekt:** 2D tahová roguelike hra  
**Název hry:** Přijďte zítra  
**Verze:** 1.0  
**Datum:** Listopad 2026  

---

## 1. Vize a koncept hry

### 1.1 Anotace (Pitch)
*Přijďte zítra* je 2D tahová roguelike hra v retro pixel-artové grafice, zasazená do absurdního a nepřátelského prostředí fiktivního úřadu („Ministerstvo nekonečných řízení“). Hráč se v roli bezbranného žadatele snaží překonat byrokratický aparát, projít 10 pater úředního bludiště, posbírat potřebné formuláře, porazit vedoucího odboru a dosáhnout konečného schválení své žádosti.

### 1.2 Klíčové pilíře (Core Pillars)
- **Tahový systém:** Čas se hýbe pouze tehdy, když se pohne hráč (pohyb, útok nebo čekání ve frontě).
- **Tematická atmosféra:** Místo zdraví má hráč *Trpělivost*, nepřátelé jsou úředníci a předměty zahrnují kávu či razítka.
- **Permadeath a znovuhratelnost:** Pokud dojde trpělivost, žádost je zamítnuta a hráč musí začít znovu od 1. patra.
- **Dostupnost bez instalace:** Hra běží v libovolném moderním webovém prohlížeči a zároveň jako samostatná desktopová aplikace (Electron).

---

## 2. Herní smyčka (Core Loop)

1. **Vstup do patra:** Hráč začíná v rohu procedurálně generovaného patra úřadu.
2. **Průzkum a sběr:** Hráč prochází chodbami, vyhýbá se nebo čelí nepřátelům a sbírá formuláře (3 až 5 na patro).
3. **Management zdrojů:** Hráč takticky využívá předměty na mapě (káva doplňuje trpělivost, sušenka zvyšuje útok, razítko zdvojuje příští úder).
4. **Odemčení výtahu:** Po sebrání všech formulářů se odemkne výtah do dalšího patra.
5. **Klimax v 10. patře:** V posledním patře musí hráč porazit generálního ředitele Ing. Šimla, získat Zlaté razítko a vstoupit do výtahu pro závěrečné schválení.

---

## 3. Herní mechaniky a systémy

### 3.1 Pohyb a souboj
- **Pohyb:** 4 směry (`WASD`, šipky nebo kliknutí myší). Pohyb do pole s nepřítelem vyvolá útok.
- **Čekání:** Mezerník (hráč stojí a nepřátelé odehrají svůj tah).
- **Trpělivost (Životy):** Pokud klesne na 0, hra končí úředním odmítnutím „Přijďte zítra.“
- **Útok a poškození:** Každý útok hráče i nepřítele ubírá stanovený počet bodů. Po porážce běžného nepřítele existuje 50% šance na drop bonusového předmětu.

### 3.2 Postup patry a generování
- Úřad má celkem **10 pater**.
- Každé patro je náhodně vygenerované bludiště s ověřenou průchodností (BFS algoritmus zaručuje dostupnost všech formulářů a výtahu).
- S každým patrem roste obtížnost: zvyšuje se počet formulářů (3–5), přibývá nepřátel a roste podíl agresivní ochranky.

### 3.3 Předměty a boosty
- **Káva (+5 Trpělivosti):** Okamžitě doplní nervy a trpělivost žadatele.
- **Sušenka (+1 Útok):** Posiluje útočný argument žadatele až do konce aktuálního patra.
- **Razítko (2x Útok):** Příští útok způsobí dvojnásobné poškození.
- **Zlaté razítko:** Unikátní předmět, který upustí pouze boss Ing. Šiml v 10. patře. Bez něj nelze hru vyhrát.

---

## 4. Postavy a nepřátelé

### 4.1 Hratelné postavy (třídy)
Před spuštěním hry si hráč může v menu vybrat ze 3 postav s odlišnými herními styly:
1. **Zkušený občan (Vyvážený):**
   - *Trpělivost:* 12 | *Útok:* 2
   - *Pasivní schopnost:* Euroobal – automaticky vykryje první nepřátelský zásah na každém patře bez ztráty trpělivosti.
2. **Právník (Skleněné dělo / Glass Cannon):**
   - *Trpělivost:* 10 | *Útok:* 3
   - *Pasivní schopnost:* Paragraf – 20% šance na kritický zásah zákonem (dvojnásobné poškození).
3. **Důchodce s holí (Tank / Vytrvalec):**
   - *Trpělivost:* 16 | *Útok:* 2
   - *Pasivní schopnost:* Odhození a výdrž – každý útok odhodí nepřítele o 1 pole zpět. Každých 5 tahů navíc zregeneruje 1 bod trpělivosti.

### 4.2 Nepřátelé a AI
1. **Důchodce ve frontě:**
   - *Životy:* 3 HP | *Útok:* 1 | *Rychlost:* Pohybuje se pouze každé 2 tahy.
   - *Chování:* Pomalý blokovač chodeb, který se snaží přiblížit k hráči.
2. **Ochranka úřadu:**
   - *Životy:* 4 HP | *Útok:* 2 | *Rychlost:* Pohybuje se každý tah.
   - *Chování:* Agresivní hlídač, který využívá BFS hledání nejkratší cesty k hráči.
3. **Boss: Ing. Šiml (10. patro):**
   - *Životy:* 12 HP | *Útok:* 1
   - *Speciální mechanika (Plošné razidlo):* Každých 5 tahů zaměří oblast 3×3 pole kolem hráče. Tato zóna je 1 tah předem červeně zvýrazněna, což dává hráči šanci uhnout. Pokud hráč neuhne, utrpí plošné poškození 2 body.

---

## 5. Uživatelské rozhraní a audiovizuální styl

### 5.1 Vizuální styl
- **Retro Pixel Art:** Grafika s rozlišením dlaždic (tileset 48×48 px) vykreslovaná procedurálně pixel po pixelu přímo kódem bez nutnosti externích bitmap.
- **Pixelated rendering:** Nastavení `image-rendering: pixelated` pro zachování ostrých hran při libovolném zvětšení.
- **Dynamické škálování:** Responzivní přizpůsobení velikosti okna se zachováním poměru stran (letterboxing).

### 5.2 Zvukový design
- **Procedurální syntéza:** Využití standardu Web Audio API (oscilátory `square`, `sawtooth`, `triangle`, šumové generátory).
- Žádné externí zvukové soubory (nulová závislost na síti, 100% offline spolehlivost).
- Obsahuje zvukové efekty pro: krok, zásah/útok, sebrání formuláře, razítkování, varování bosse, explozi razidla, prohru a vítěznou fanfáru.

---

## 6. Technická architektura

- **Frontend:** Vanilla JavaScript (ES6+ Modules), HTML5, CSS3.
- **Grafický subsystém:** HTML5 2D Canvas API.
- **Desktopový wrapper:** Electron (verze 34+) s podporou režimu celé obrazovky (F11) a automatickým škálováním.
- **Build systém:** `electron-packager` pro Windows x64.
- **Struktura kódu:** Modulární architektura rozdělena do čistých souborů (všechny do 300 řádků):
  - `src/main.js` – inicializace, menu, UI handlery, fullscreen
  - `src/game.js` – jádro hry, herní smyčka, BFS navigace, boss mechaniky
  - `src/characters.js` – definice a statistiky hratelných postav
  - `src/sprites.js` – pixel-art renderer pro postavy, dlaždice a formuláře
  - `src/audio.js` – Web Audio API syntéza zvuků
