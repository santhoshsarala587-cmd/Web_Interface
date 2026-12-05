# UnitCon 2.0

A fast, private unit converter. 33 converters and 156 units across 9 categories. Every
conversion runs in the browser: there is no backend, no database and no network API.

Live Site: https://convertix-delta.vercel.app

## Run it

```bash
npm install
npm run dev        # development server
npm run build      # production build -> dist/
npm run preview    # serve the production build
npm test           # conversion + search tests (Node's built-in test runner)
```

Requires Node 18 or newer. There are no new runtime dependencies: icons are inline SVG and all
animation is CSS (with `prefers-reduced-motion` respected).

## Features

- Homepage with a working quick converter, global search bar, popular converters, categories,
  recently used, favorites and recent conversions
- Converter page: validated numeric input, searchable unit selectors, animated swap, reset,
  copy result / formula, quick conversions, and a table with an all-units comparison
- Global search (Ctrl/Cmd + K or `/`) by converter, category, unit name or symbol
- Favorites and conversion history stored in `localStorage` (validated on read, clearable)
- Dark theme by default, light theme available
- Eight educational articles with formulas, worked examples and converter links
- Keyboard shortcuts: Ctrl/Cmd+K and `/` search, `S` swap units, `?` help, `Esc` close

## Conversion accuracy

- Factors use exact definitions where they exist (for example 1 mi = 1609.344 m, 1 lb = 0.45359237 kg).
- **Radiation dose:** gray (absorbed dose) and sievert (equivalent dose) are different quantities.
  Converting between them requires a radiation weighting factor (wR); without one the app refuses.
- **Digital storage:** decimal SI units (kB, MB, GB, TB; powers of 1000) and binary IEC units
  (KiB, MiB, GiB, TiB; powers of 1024) are listed separately and never mixed.
- **Time:** month = 30 days and year = 365 days are labelled as approximations.
- **Mass:** kg, g and lb are described as units of mass.
- **Temperature:** values below absolute zero are rejected.
- Empty input is never treated as 0; invalid input never produces a result.

## Project structure

```
src/
  components/   Navbar, SearchBox/SearchModal, UnitSelector, ResultCard, ConversionTable, ...
  pages/        Home, AllUnits, CategoryGroup, Converter, Articles, ArticleDetail, About, FavoritesPage
  context/      ThemeContext, StoreContext (favorites/history), UIContext (search, toasts, shortcuts)
  hooks/        useFavorites, useConverterHistory, useConversion, useDebounce, ...
  data/         converters.js, articles.js
  utils/        convert.js, formatResult.js, validation.js, search.js, storage.js, clipboard.js
tests/          conversion.test.mjs
```
