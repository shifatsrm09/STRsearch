<h1 align="center"><sup><img src="frontend/public/str-search-lockup.svg" alt="STR Search logo" width="40" height="40" align="middle"></sup>&nbsp;STR Search</h1>

<p align="center">
  <strong>A property matching workspace for short-term rental acquisitions.</strong>
</p>

<p align="center">
  Review client-specific returns, compare renovation plans, explore markets, and record feedback.<br>
  Built with Next.js, TypeScript, FastAPI, and PostgreSQL.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-171a21?logo=nextdotjs&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&amp;logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?logo=fastapi&amp;logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&amp;logoColor=white">
  <img alt="In active development" src="https://img.shields.io/badge/status-active%20development-1a9fff">
</p>

<p align="center">
  <a href="#features">Features</a>
  &middot; <a href="#a-look-around">A look around</a>
  &middot; <a href="#run-locally">Run locally</a>
  &middot; <a href="#how-matching-works">How matching works</a>
  &middot; <a href="#tests">Tests</a>
</p>

<br>

<p align="center">
  <img src="frontend/public/reel-content.png" alt="STR Search property card for 3094 Willow Trl showing client-specific cash needed, cash flow, return scenarios, renovation-plan comparison, and feedback controls" width="100%">
  <br><sub><strong>Review the whole deal:</strong> client-specific numbers, the reason it fits, the compromise, and the next conversation.</sub>
</p>

<h1 align="center">A Look Around</h1>

<table>
<tr>
<td width="50%" valign="top">
  <h3>Property shortlist</h3>
  <p>Browse properties in reels or list view. Review cash needed, low/mid/high cash-on-cash returns, and the reasoning behind each recommendation.</p>
</td>
<td width="50%" valign="top">
  <h3>Client profile</h3>
  <p>Keep budgets, preferred markets, bedroom requirements, and evidence from client conversations close to the decision.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
  <h3>Market exploration</h3>
  <p>Compare settings and eligible inventory, then use suggested questions to help undecided clients choose a direction.</p>
</td>
<td width="50%" valign="top">
  <h3>Feedback and exclusions</h3>
  <p>Record reactions and comments, revisit liked properties, and inspect the rule behind each excluded deal.</p>
</td>
</tr>
</table>

## Overview

STR Search helps acquisitions reps choose which short-term rental properties to discuss with a client. The same property can have different returns for different clients, so financing and management fees are applied before filtering and ranking.

The supplied dataset contains 45 deal records, 15 clients, and 14 markets. Recommendations combine financial eligibility, investment goals, market preferences, and feedback. The property artwork is illustrative, not listing photography.

## Features

- **Client-specific underwriting:** Calculate upfront cash, annual debt service, cash flow, and cash-on-cash returns for three revenue scenarios.
- **Hard-rule filtering:** Check budget, avoided markets, minimum bedrooms, and conservative financial viability before ranking.
- **Goal-based ranking:** Account for cash flow, tax savings, appreciation, or lifestyle priorities.
- **Renovation-plan comparison:** Show the cash and revenue differences between alternative plans for the same address.
- **Feedback-driven recommendations:** Record likes, dislikes, and comments; use rule-based preference signals in subsequent recommendations.
- **Market guidance:** Show eligible inventory and prompts for the next client conversation.
- **Database-backed feedback:** Read from PostgreSQL or Supabase and persist feedback when the database connection is available. JSON seed files support a local fallback.

## Run locally

### Requirements

- Node.js 20.9 or newer and npm
- Python 3.11 or newer
- PostgreSQL or Supabase for durable feedback storage; optional for the JSON-backed demo

From the repository root, start the backend:

```bash
python -m pip install -r backend/requirements.txt
python -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

In another terminal, start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). API documentation is available at [localhost:8000/docs](http://localhost:8000/docs).

### Database setup

Import `data/seed.sql` into a PostgreSQL database, then add its connection string to a root `.env` file:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

Restart the backend after configuring the connection. Without a connection, or if the initial database load fails, the application falls back to JSON. Feedback in fallback mode is held in memory and is lost on restart. Keep credentials out of version control.

Docker Compose configuration is included, but the backend Dockerfile's copy paths need to be aligned with its root build context before relying on the full Compose startup. Use the local commands above in the meantime.

## How matching works

| Stage | Behavior |
| --- | --- |
| Deal math | Cash needed = purchase price × down payment + purchase price × closing-cost rate + setup costs × 1.10. Debt service uses a 30-year fixed loan. |
| Return scenarios | Cash flow = revenue − operating expenses − revenue × co-host fee − debt service. CoC = cash flow ÷ cash needed. |
| Eligibility | Apply budget, location, bedroom, and viability rules before ranking. Flexible budgets allow 10% extra; lifestyle clients require nonnegative low-revenue cash flow instead of the 3% low-CoC minimum. |
| Ranking | Combine the client's main focus with market, setting, and feedback signals. A ranking score is not a purchase probability. |
| Explanation | Return the financials, fit explanation, compromise, and next step alongside excluded deals and their reasons. |

The approach is deterministic: financial calculations stay in Python, while curated historical signals and keyword rules interpret preferences. It runs without an LLM API key. Rule-based text interpretation remains limited when comments are ambiguous or contradictory.

## Tests

From the repository root:

```bash
python -m pytest -v
```

The suite includes deal-math examples, eligibility checks, API responses, feedback logic, plan comparison, and a check across all 675 client–deal combinations. These are checks of the implementation, not evidence of improved purchase conversion.

Frontend checks:

```bash
npm --prefix frontend run lint
cd frontend
npx tsc --noEmit
```

## Assumptions and tradeoffs

- **Unverified bedrooms:** A projected conversion does not establish a current bedroom count; missing counts require verification.
- **Turnkey costs:** Turnkey does not mean zero setup spending. All supplied setup items remain in the cash calculation.
- **Same property, different plans:** D-116 and D-126 share an address but retain separate underwriting and feedback. Priya's lighter plan requires $44,825 less upfront cash.
- **Geographic aliases:** Names such as Smokies, St. Augustine, and Lake Harmony are normalized to the supplied markets.
- **Tax and appreciation:** Supplied estimates inform ranking; they are not independently verified forecasts or personalized tax calculations.

## Next steps

Strengthen boundary and persistence tests, derive every inventory-gap explanation from current exclusions, and improve preference handling for conflicting comments. Questions for STR Search include renovation lead times, revenue-comp validation thresholds, and how exchange deadlines should affect priority.

## AI assistance

AI tools assisted with scaffolding, interface styling, and implementation review. During planning, an AI-generated proposal overstated Priya's cash needed for D-126 as $292,825 and incorrectly excluded D-101 on budget. Independent calculations showed $235,295 for D-126 and $304,595 for D-101, below her $330,000 flexible cap. This reinforced the decision to keep underwriting deterministic and verify generated claims against the data.
