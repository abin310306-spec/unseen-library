# The Unseen Library

A library for things you did not know you were looking for. Type one word, and it gives you five nearby ideas, one unexpected one, and a source for each.

**Live:** https://unseen-library.vercel.app (the interface is in Indonesian)

![Results page: one unexpected discovery followed by five nearby ideas](docs/img/results.png)

## What it does

- **Search or browse.** The search box forgives typos, accents and Indonesian affixes. If nothing on the shelf matches well, it offers Wikipedia results, labelled as not curated.
- **One unexpected, five near.** Every topic opens a numbered index. The unexpected idea comes first.
- **Reasons you can check.** Each connection says why two ideas are linked and whether that link is sourced or an interpretation.
- **Trails.** The app remembers the path you followed, including side branches. You can share the main line as a link.

![Landing page](docs/img/landing.png)

## The data, and its limits

The shelf holds 509 ideas and 1,658 connections (`public/data/discoveries.json`, v0.3).

**AI wrote every summary and every connection reason, and none has passed human review yet.** Read them as starting points and open the source.

| | Count |
|---|---|
| Connections labelled as interpretation | 1,354 |
| Connections labelled as sourced | 304 |
| Of those, backed only by one article linking to the other, reason not compared | 251 |
| Summaries checked against their article and corrected on 25 Dec 2026 | 18 |
| Summaries still holding claims their article does not mention | 43 |
| Summaries added in v0.3, article confirmed to exist but text not compared | 347 |

Nearly all sources are Wikipedia articles. The full check, claim by claim, is in [docs/cek-sumber-2026-12-12.md](docs/cek-sumber-2026-12-12.md).

## Run it

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
npm run preview  # serve the build locally
```

There are no API keys and no `.env` file. The build is a folder of static files, so any static host works.

## How it is built

React 19 and Vite, plain CSS, no router or UI library.

| Path | Purpose |
|---|---|
| `src/data.js` | Loads the JSON, builds the graph, runs local search, picks 5 near + 1 unexpected |
| `src/trail.js` | Trail storage in `localStorage` |
| `src/wiki.js` | Wikipedia fallback, called from the browser, no key |
| `src/router.js` | Hash routing, so static hosts need no rewrite rules |
| `src/components/` | Pages and interface |
| `scripts/data-v3/` | Scripts that built the v0.3 dataset |

Three decisions shape the project: it stays static with no backend, account or paid service; anything uncertain is labelled as uncertain; and a trail shows one main line with its side branches kept, never a tree.

## Who did what

Ahmad Rafsan owns the product: the idea, the scope and the final calls on visuals. Claude, an AI coding agent, wrote most of the code, the dataset, the source checks and this README, including work committed under Rafsan's name.

## Not done yet

- Human review of the summaries
- The 43 summaries listed above
- Automated tests
- One indexable page per idea (hash routes look like a single page to search engines)

## Credits

Components, fonts and images are listed in [CREDITS.md](CREDITS.md). The code is under the [MIT License](LICENSE). That licence does not cover the third-party parts listed in the credits, the Wikipedia extracts in `scripts/data-v3/` (CC BY-SA 4.0), or the summaries and connections in `public/data/`.
