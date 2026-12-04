# User Flow – Felvételi gyakorló app (javított)

Ez a dokumentum a `userflow_HA.pdf` / `user_flow_7 ora HF.png` flow bővített változata: **három felvételi sáv**, szülő–diák összekötés, interaktív gyakorlás elsőbbsége, értékelés utáni gyenge-témák út (v2 roadmap).

## Fő folyamat

```mermaid
flowchart TD
  openSite[Weboldal megnyitasa]
  newUser{Uj felhasznalo?}
  register[Regisztracio]
  login[Bejelentkezes]
  role{Szuloi fiok?}
  parentLink[Szulo: meghivo kod / gyerekek]
  parentDash[Szuloi dashboard]
  onboarding{examTrack beallitva?}
  pickTrack[Valaszd: gym6 / gym8 / year9]
  studentDash[Diak dashboard]
  startPractice[Gyakorlas kezdese]
  subject{Matek vagy magyar?}
  setSelect[Feladatsor valasztas track szerint]
  practice[Gyakorlo oldal idozitve]
  evalNode[Ertekeles pontszam + temakorok]
  continueQ{Folytatod?}
  weakQ{Gyenge temak gyakorlasa?}
  weakPractice[Gyenge temak - v2]
  endNode[Vege / kijelentkezes]

  openSite --> newUser
  newUser -->|igen| register --> onboarding
  newUser -->|nem| login --> role
  role -->|igen| parentLink --> parentDash
  role -->|nem| onboarding
  onboarding -->|nem| pickTrack --> studentDash
  onboarding -->|igen| studentDash
  parentDash -->|gyerek kivalasztasa| studentDash
  studentDash --> startPractice --> subject
  subject --> setSelect --> practice --> evalNode
  evalNode --> continueQ
  continueQ -->|igen| weakQ
  continueQ -->|nem| endNode
  weakQ -->|igen v2| weakPractice --> practice
  weakQ -->|nem / MVP| studentDash
```

## Onboarding: felvételi típus

Kötelező lépés regisztráció után (és Beállításokban később módosítható):

**„Melyik felvételire készülsz?”**

| Választás | examTrack | Cél |
| --- | --- | --- |
| 8 évfolyamos gimnázium | `gym8` | Alsósabb UX, egyszerűbb nyelv |
| 6 évfolyamos gimnázium | `gym6` | Középső korosztály |
| 9. évfolyam | `year9` | 7–8. osztályos célcsoport |

Opcionális: aktuális évfolyam + cél vizsgadátum → countdown a helyes napra.

## Szülő–diák összekapcsolás

```mermaid
flowchart LR
  parentReg[Szulo regisztral]
  createCode[Diak general meghivo kodot]
  enterCode[Szulo beirja a kodot]
  linked[Kapcsolat letrejott]
  multiKid[Tobb gyerek: kulon examTrack]

  parentReg --> enterCode
  createCode --> enterCode --> linked --> multiKid
```

- Nem elég a „Szülői account?” igen/nem elágazás önmagában.
- Szülő több gyermeket is követhet (pl. egyik `gym6`, másik `year9`).
- Szülői dashboard: progress, teljesített feladatsorok, aktivitás, fiókadatok – gyerekenként.

## Diák dashboard elemei

- Progress / szint (értelmezhető nevek: Kezdő, Gyakorlott felvételiző, Magabiztos vizsgázó)
- Feladatsorok listája (**csak a választott examTrack**)
- Korábban megkezdett / befejezett feladatok
- Napi kihívás + XP
- Countdown a saját vizsgára
- Gyakorlás kezdése
- Beállítások (track váltás)
- Kijelentkezés

## Gyakorlás ága (interaktív elsőbbség)

1. Tárgy: Matek **vagy** Magyar  
2. Forrás / lista: korábbi évek feladatsorai a track szerint  
3. Elsődleges: **interaktív kitöltés** a Gyakorló oldalon  
4. Másodlagos: OH hivatalos PDF link (nem kötelező letöltés-központú út)  
5. Időzítő; megszakítás esetén folytatható állapot  
6. Értékelés: összpontszám + **témakör-bontás**

## Értékelés utáni loop

```mermaid
flowchart TD
  evalNode[Feladatsor ertekelese]
  topics[Temakorok: eros / gyenge]
  choice{Mit szeretnel?}
  again[Uj feladatsor a dashboardrol]
  weak[Gyenge temak gyakorlasa]
  stop[Kilepes]

  evalNode --> topics --> choice
  choice -->|masik sor| again
  choice -->|gyenge temak| weak
  choice -->|kesobb| stop
```

- **MVP:** témakör-statisztika látszik; „gyenge témák” gomb roadmap / disabled vagy egyszerű ismétlés ugyanabból a témakörből a meglévő feladatokból.  
- **v2:** új generált feladatok a gyenge témákra.

## Freemium a flow-n

Regisztráció után a csomag korlátozhatja:

- hány feladatsor érhető el,
- jár-e teljes magyarázat,
- elérhető-e a szülői nézet.

Ingyenes: 1 próba-feladatsor / tárgy. Előfizetés: teljes archívum a tracken.

## Korosztály-UX megjegyzés

`gym8` pályán egyszerűbb szöveg, nagyobb gombok, kevesebb „Expert / világbajnok” stílus. A `year9` pályán maradhat a sűrűbb, vizsgaszimuláció-hangulat.

## Változások az eredeti flow-hoz képest

| Eredeti | Javított |
| --- | --- |
| Nincs vizsgatípus-választás | Kötelező `examTrack` onboarding |
| Szülő: csak igen/nem ág | Meghívó kód + több gyerek |
| Letöltés / új feladatsor keveredik | Interaktív kitöltés elsődleges |
| Értékelés után csak dashboard | Témakörök + gyenge-témák út (v2) |
| Basic / Advanced / Expert a regnél | Freemium: Basic vs előfizetés; Expert = v2+ |
