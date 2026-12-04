# Feladatsor tartalommodell

Forrásreferencia:  
https://www.oktatas.hu/kozneveles/kozepfoku_felveteli_eljaras/kozponti_feladatsorok

## examTrack értékek

| Érték | Jelentés |
| --- | --- |
| `gym8` | 8 évfolyamos gimnázium felvételi |
| `gym6` | 6 évfolyamos gimnázium felvételi |
| `year9` | 9. évfolyamra szóló központi írásbeli |

## Séma

```yaml
ExamPaper:
  id: string
  examTrack: gym6 | gym8 | year9
  subject: math | hungarian
  year: number          # pl. 2018–2026
  title: string
  durationMinutes: number
  maxScore: number
  sourceUrl: string | null   # hivatalos OH link
  licenseStatus: own | oh_linked | oh_licensed
  tasks:
    - id: string
      order: number
      prompt: string
      answerKey: string | object
      maxPoints: number
      topics: string[]   # pl. szovegertes, helyesiras, geometria, szamolas, logika
```

## UI szabályok

- Katalógus és szűrők mindig a felhasználó `examTrack` profilértéke szerint.
- Matek / magyar választás a track után.
- Countdown a track (+ opcionális vizsgadátum) alapján.
- `licenseStatus`:
  - `own` – saját gyakorló feladat
  - `oh_linked` – csak link az OH PDF-re
  - `oh_licensed` – engedéllyel beágyazott / interaktív OH tartalom
