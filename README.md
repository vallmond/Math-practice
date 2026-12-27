# Тренажёр по математике

A small static site for practising arithmetic. Pick a level, get 5 or 10 unique problems
(`3 + 4 = ?`, `7 + ? = 10`, `? × 6 = 42` …), type the answers, press «Проверить» and see the score,
a school grade (5/4/3/2) and every mistake next to the correct answer.

No build step, no frameworks, no backend. UI is in Russian.

![Checked set](docs/checked-set-result.jpg)

## Files

- `index.html` — the page.
- `levels.js` — the level table and the problem generator. Change levels here.
- `app.js` — the UI. All UI strings are in the `T` object at the top.
- `style.css` — styles (light and dark).
- `test.js` — quick checks of the generator.

## Levels

| # | Level | Example |
|---|-------|---------|
| 0 | Сложение до 10 | `4 + 4 = ?` |
| 1 | Вычитание до 10 | `8 − 6 = ?` |
| 2 | Состав числа 10 | `? + 4 = 10`, `10 − ? = 7` |
| 3 | Сложение до 20 (result 11–20) | `9 + 9 = ?` |
| 4 | Вычитание до 20 (from 11–20) | `17 − 13 = ?` |
| 5 | Сложение и вычитание до 20, с пропусками | `8 + ? = 11` |
| 6 | Сложение и вычитание до 100 (two-digit numbers) | `39 + 59 = ?` |
| 7 | Умножение на 2, 3, 4, 5 | `4 × 5 = ?` |
| 8 | Умножение на 6, 7, 8, 9 | `4 × 8 = ?` |
| 9 | Вся таблица умножения (2–10) | `7 × 5 = ?` |
| 10 | Таблица умножения: найди множитель | `? × 5 = 35` |
| 11 | Деление по таблице | `35 ÷ 7 = ?` |
| 12 | Умножение на 11–15 (by 2–10) | `14 × 2 = ?` |
| 13 | Деление на 11–15 | `28 ÷ 14 = ?` |
| 14 | Умножение и деление, с пропусками | `7 × ? = 35` |
| 15 | Всё вперемешку | `39 + ? = 98` |

Each level is a list of parts; a part is a list of facts (`a op b = c`) and the forms allowed
(`c` hidden → `a + b = ?`, `b` hidden → `a + ? = c`, `a` hidden → `? + b = c`). To add a level, add an
entry to `LEVELS` in `levels.js`.

Grade: 90%+ → 5, 70%+ → 4, 50%+ → 3, otherwise 2.

## Run locally

Open `index.html` in a browser. Or serve the folder:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Checks

```sh
node test.js
```

For every level and both set sizes (200 runs each) it checks that the set has the requested size, no
problem repeats, the arithmetic is right, numbers are whole and in 0–1000, division is exact, and each
problem has exactly one `?`. It also checks the grade boundaries.

## GitHub Pages

```sh
gh repo create vallmond/Math-practice --public --source . --push
gh api -X POST repos/vallmond/Math-practice/pages -f 'source[branch]=main' -f 'source[path]=/'
```

Or in the repo: Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
The site appears at `https://vallmond.github.io/Math-practice/`.
