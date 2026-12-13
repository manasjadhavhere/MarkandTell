# MarkandTell

Website project for **MarkandTell**, the independent creative and digital marketing agency in Mumbai.

## Project layout

```text
MarkandTell/
├── website/                  The production site (Next.js App Router, React, TypeScript)
├── docs/
│   └── IMPLEMENTATION.md     Implementation plan the website follows
├── content/
│   └── MarkandTell_Website_Content_Revised.docx   Approved copy, sitemap, enquiry fields
├── brand/                    Original logo artwork (PDF, PNG lockup) and brand colour sheet
├── reference/                Read-only design references; nothing here ships
│   ├── constellation-prototype/   The Constellation homepage prototype (source of the hero)
│   ├── design-preview/            Earlier design preview, creative brief and handoff notes
│   └── alternate-concepts/        Earlier HTML concepts kept for precedent
└── archive/                  Stray files kept out of the way (browser debug log, copy extract)
```

## Getting started

```powershell
cd website
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run lint`, `npm run build`, `npm start`. See [website/README.md](website/README.md)
for architecture, content editing and enquiry configuration.

## Where things come from

| Need | Source |
| --- | --- |
| Homepage composition, motion, geometry | `reference/constellation-prototype/constellation.html` |
| Copy, services, industries, method | `content/MarkandTell_Website_Content_Revised.docx` |
| Logo, wordmark, palette | `brand/` (palette: #080808, #F2F2F2, #BFBFBF, #292929) |
| Build order and acceptance criteria | `docs/IMPLEMENTATION.md` |
