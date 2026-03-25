# PaperCSS

**What if OCR boxes were queryable like DOM nodes?**

PaperCSS is a tiny spatial-selector engine for OCR / Document AI outputs.

Not another parser.
Not another extraction wrapper.
A geometry layer that lets developers target document regions with `rightOf`, `below`, `sameLineAs`, and `near` instead of re-writing brittle layout heuristics from scratch.

## Breakout hook layer

- **Shocking angle:** you can target a PDF section header like a frontend developer targets a DOM node.
- **Contrarian take:** the next breakout Document AI primitive may be selectors, not a sixth OCR wrapper.
- **"I didn't know OCR can do this" moment:** raw LiteParse boxes from a real PDF can be lifted into line-aware, spatial queries with almost no schema work.

## Why this exists

OCR/VLM stacks got good at producing boxes, tokens, and regions.

But a weird gap remains:

- engineers still hand-roll geometry logic per project
- layout retrieval code gets copy-pasted across repos
- prompt pipelines still need brittle `find the text near X` utilities
- document agents still lack a simple selector layer between raw OCR and higher-level actions

That gap is what PaperCSS attacks.

## The idea

Take outputs from tools like:

- **LiteParse**
- **Tesseract / Tesseract.js**
- **PDF extraction tools with coordinates**
- **VLM pipelines that emit token or region boxes**

Then query them like this:

```js
import { PaperPage } from './src/papercss.js';

const page = PaperPage.fromLiteParseFile('report.json', 1);

const header = page.phrase('Executive Summary').line();
const sectionTitle = page.all()
  .rightOf(page.text('1.'))
  .sameLineAs(page.text('Summary'));
const nearbyContext = page.all().below(page.text('can:')).above(page.text('A suitable'));
```

## Why builders may care

This makes OCR outputs feel less like dead JSON and more like a programmable surface.

Possible uses:

- selector-based retrieval before LLM calls
- post-OCR document automation rules
- prompt grounding with precise layout neighborhoods
- test fixtures for layout-sensitive extraction
- document-agent action routing
- annotation/debug tools

## Demo

This repo ships with a demo built from tonight's real **LiteParse** experiment on `container_damage_assessment_final_report.pdf`.

Run it:

```bash
npm install
npm run demo
open out/demo/index.html
```

You will get:

- an interactive HTML viewer
- a real page screenshot with selector highlights
- JSON output of matched boxes
- a visual card in `docs/papercss-card.svg`

## CLI

```bash
node bin/papercss.js ../tmp/liteparse_exp/report.json "phrase:Executive Summary|line"
```

```bash
node bin/papercss.js ../tmp/liteparse_exp/report.json "text:Summary|sameLineAs:1."
```

## Current status

MVP / experiment.

Weird finding from the first pass: once the line grouping is good enough, selector ergonomics matter more than model complexity for a lot of layout-debugging tasks.

## Visual proof

![PaperCSS card](docs/papercss-card.svg)

## Roadmap

- adapters for Tesseract TSV / HOCR / Azure OCR / DocTR outputs
- richer phrase grouping across line wraps
- region graph primitives like `inside`, `intersects`, `columnOf`
- browser inspector package for live box querying
- selector tests for document automation pipelines

## License

MIT
