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
  <a href="#1-how-to-run-it">How to run it</a>
  &middot; <a href="#2-how-your-recommendations-work-and-why-you-chose-that-approach">How it works</a>
  &middot; <a href="#4-assumptions-about-the-data-and-business">Assumptions</a>
  &middot; <a href="#5-what-id-ask-str-search-before-building-v2">v2 Questions</a>
  &middot; <a href="#9-tests">Tests</a>
</p>

### 1. How to run it

```bash
git clone https://github.com/shifatsrm09/STRsearch.git
cd STRsearch
docker compose up -d
```

### 2. How your recommendations work, and why we chose that approach

1. **Client-specific underwriting first:** Every property is underwritten with the client's exact down payment, closing costs, interest rate, and co-host fee before any filtering happens.
2. **Hard-rule eligibility:** Deals that violate budget, avoided markets, minimum bedrooms, or conservative cash-flow/CoC thresholds are excluded upfront with an explicit reason.
3. **Goal-based & feedback-driven ranking:** Eligible deals are scored by the client's primary goal (cash flow, tax savings, appreciation, or lifestyle) and re-ranked using their likes, passes, and notes.

**Why this approach:** Acquisitions reps and buyers need to trust *why* a deal is recommended or excluded. Deterministic underwriting and transparent, rule-based ranking make every number and trade-off auditable—no black-box scores.

### 3. What I researched, and what changed my thinking

- **What I researched:** For Part B, I spent a lot of time researching how to extract the most relevant preferences and signals from client profiles and conversations. I explored running a local LLM with **Ollama** to parse client data and drive the matching logic.
- **What changed my thinking:** Running an LLM per client added noticeable latency, compute cost, and inconsistent results for financial decisions. Switching to a **deterministic, algorithm-based approach** made underwriting and ranking instant, zero-cost per client, and 100% explainable.

### 4. Assumptions about the data and business

- **Financing & deal math:** Debt service assumes a 30-year fixed-rate loan, upfront cash needed includes a 10% buffer (`× 1.10`) on setup/renovation costs, and co-host fees scale as a percentage of gross revenue.
- **Eligibility & viability:** Flexible budgets allow up to 10% above the stated max budget. Non-lifestyle clients require at least a 3% Cash-on-Cash return in the low-revenue scenario, while lifestyle clients require nonnegative low-revenue cash flow.
- **Data & scoring:** The 45 deals, 15 clients, and 14 markets represent underwriting snapshots (low/mid/high revenue scenarios) rather than live MLS feeds. Property artwork is illustrative, and ranking scores measure goal fit rather than purchase probability.

### 5. What I'd ask STR Search before building v2

- **Live data vs. static snapshots:** Should v2 pull live MLS listings and dynamic STR revenue estimates, and allow reps to override financing assumptions per deal in real time?
- **Feedback scope:** Should likes, passes, and notes only re-rank an individual client's shortlist, or also surface team-wide signals across reps?
- **Tax-strategy depth:** For tax-focused buyers, should v2 model marginal tax brackets, cost-segregation/bonus depreciation, and STR material-participation status?
- **Access & CRM workflow:** Is v2 for internal acquisitions reps sharing a workspace or self-serve buyers with separate accounts, and should shortlists/notes sync with an external CRM?

### 6. What I'd build next with more time

- **Proper authentication & sessions:** Add full login, sign-up, sign-out, and session/JWT management with role-based access (acquisitions reps vs. clients) instead of direct workspace entry.
- **Interactive "What-If" underwriting controls:** Let reps adjust down payment %, interest rate, or renovation budget on a property card and see cash needed, cash flow, and CoC recalculate live.
- **Shareable client shortlists:** Generate read-only shortlist links or PDF deal sheets so clients can review numbers and leave feedback directly.
- **End-to-end browser tests in CI:** Add Playwright E2E tests covering Reels view, List view, and database-backed feedback persistence against the Docker Compose stack.

### 7. Video demonstration

[Watch the video walkthrough](https://youtu.be/XKXEsLMqN-0)

### 8. Where AI tools helped

- **Supabase & database integration:** Setting up PostgreSQL/Supabase schema seeding, connection handling, and automatic JSON fallback.
- **UI & copy iteration:** Refining the landing page messaging, fixing mobile layout clutter, and polishing component styling.
- **Backend & test scaffolding:** Structuring FastAPI endpoints and deterministic underwriting/ranking tests.
- **Dockerization & debugging:** Aligning `backend/Dockerfile` build-context paths, cleaning up `docker-compose.yml`, and verifying the multi-container startup.

> [!NOTE]
> No LLM is used in the live application itself—all underwriting, filtering, and ranking run deterministically in code.

### 9. Tests

From the repository root:

```bash
python -m pytest -v
```

Frontend typecheck:

```bash
cd frontend
npx tsc --noEmit
```
