# AX CARE – prototype

Clickable on-premise-style web app from the *AX CARE – Prototype PRD* (BBCG, 5 Nov 2026). Everything runs on **simulated sample data** in the browser: 6 welding stations, one weld every 2 s each, signals every 1 s, 50,000 welds of history.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

Production: `npm run build && npm start`, or deploy the folder to Vercel.

**Gemini (optional).** Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`. The key is only read by the server route `src/app/api/ai/route.ts`. Without a key every AI feature uses template answers built from the rules and statistics, and Settings shows "AI offline – using templates". Model IDs come from `GEMINI_PRO_MODEL` / `GEMINI_FLASH_MODEL`; check them on the day of the demo.

## 3–4 minute demo script

1. **Overview**: one sentence says whether the line is OK, and the picture shows the six stations live. Click a station to see it in the side panel.
2. **Demo: show me a problem** (or left menu → *Play a scenario* → S1): the lamp on WELD-03 turns amber, then red, and the headline changes to "WELD-03: the protective window is getting dirty". The spare window is ordered automatically at 80 % used.
3. **See what to do** opens the alert: why it matters, what to do, what AX CARE already did. *Explain this alert* → *Create work order* → Service & parts → *Complete and close*. The alert is resolved and written to the value ledger.
4. **Stations → WELD-03**: the cut-away machine shows which part is the problem. The *Live signals* tab has the technical charts for engineers.
5. **Plan: QUALITY+ → Quality**: search `MOD-2611-0482`; all 36 welds with depth, gap, plasma, score and verdict. Export CSV / JSON or print the PDF certificate. S3 *Depth drop* fills the re-inspection queue.
6. **Ask AI**: "Why did WELD-05 drift?" (after S2), "Write the shift report". Numbers that are not in the data sent to the model are greyed out.
7. **Value report**: what the service saved compared with its fee. Hover an underlined number for its formula; the assumptions are editable.

**How it works** explains the four steps, what leaves the plant and what does not, and the four plans. It is a good first screen for people who are new to AX CARE.

**S0 Normal** resets the whole demo. The *Plan* selector under *Demo controls* locks and unlocks screens (RETROFIT → CARE → CARE+ → QUALITY+).

## Where things are

| Area | File |
|---|---|
| Simulation engine: signals, welds, scoring, rules, anomaly score, remaining life, scenarios, actions | `src/lib/sim.ts` |
| Thresholds, stations, tiers, roles | `src/lib/config.ts` |
| AI context snapshot, templates, number checking, client calls (12 s timeout, 10/min, cache) | `src/lib/ai.ts` |
| Gemini proxy (REST `generateContent`, structured JSON output) | `src/app/api/ai/route.ts` |
| Screens | `src/app/*/page.tsx` |
| Shell: left menu, top bar, demo controls (plan, role, scenarios), AI drawer | `src/components/Shell.tsx`, `Copilot.tsx` |
| Live picture of the line and cut-away of one machine (SVG, driven by the sim) | `src/components/LineScene.tsx`, `MachineDiagram.tsx` |
| Plain-language headlines and part states | `src/lib/plain.ts` |
| Illustrations (same set as the pitch deck appendix) | `public/art/` |

## PRD coverage

All 12 P0 features (F01–F12) are built. From P1, F13 shift report, F14 alert explainer, F15 work orders and calendar, F16 value report, F17 MES export with an OPC UA / REST settings mock, and F18 EN/KO labels (nav and main labels only) are also in. Not built: F19 AXBIS service console and F20 weld-photo check (both P2).

Thresholds are prototype values, not AXBIS or customer limits. Prices are placeholders.
