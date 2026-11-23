# STR Search — Client Match Desk

An acquisitions copilot designed for **STR Search** reps to solve the core business challenge: **helping clients see fewer, better-fit short-term rental deals, explaining why, and guiding buyers who are undecided on where to buy.**

Built with **Next.js (App Router, TypeScript, Tailwind CSS)**, **FastAPI (Python, Pydantic v2)**, and **PostgreSQL (Docker Compose / Supabase ready)**.

---

## 1. How to Run It

### Option A: One-Command Startup (Docker Compose — Recommended)
```bash
docker compose up --build
```
- **Frontend Desk:** `http://localhost:3000`
- **FastAPI Backend & Interactive Swagger Docs:** `http://localhost:8000/docs`
- **PostgreSQL Database:** `localhost:5432` (pre-seeded with `data/seed.sql`)

### Option B: Local Development (Without Docker)

1. **Backend:**
   ```bash
   pip install -r backend/requirements.txt
   python -m uvicorn app.main:app --app-dir backend --reload --port 8000
   ```
2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:3000`.

### Running Tests (One Command)
```bash
pytest -v
```
All 15 automated test suites run in under a second, verifying exact mathematical formulas, boundary conditions, edge cases, and an exhaustive evaluation across all **675 client–deal combinations**.

---

## 2. How the Recommendations Work (and Why This Approach)

We chose a **Hybrid Architecture** balancing deterministic financial underwriting with evidence-backed preference learning:

```
Raw Deals (45) & Clients (15)
               │
               ▼
   [ Deterministic Deal Math ] ──── 30-year Amortization + 10% Setup Buffer + OpEx + Co-host Fee
               │
               ▼
   [ Hard Exclusion Filters ] ──── Budget (+10% flex), Avoid Markets, Min Beds, Viability (CoC >= 3%)
               │
               ▼
   [ Signal & Preference Engine ] ─ Sarcasm handling, Timing vs Dislike, Dual Plan Comparison
               │
               ▼
   [ Goal-Specific Ranker ] ────── Cash Flow (Risk-adjusted CoC), Tax ROI, Appreciation, Lifestyle
               │
               ▼
   [ Client Match Desk UI ] ────── Shortlist (Top 3) + Honest Inventory Gaps + Exclusions Audit
```

1. **Strict Deterministic Floor (Part A):**
   - Financial math and hard exclusions are executed deterministically in Python. Math is never outsourced to an LLM.
   - **Cash Needed:** `(Price × Down%) + (Price × Closing%) + (Setup Items × 1.10)` (enforcing the required 10% overrun buffer).
   - **Debt Service:** Exact 30-year fixed amortization with monthly compounding.
   - **Hard Rule Gates:** Deals exceeding flexible budget, in avoided markets, below bedroom count, or failing the 3% low-revenue CoC threshold (or $< \$0$ cash flow for lifestyle clients) are strictly disqualified.

2. **Goal-Optimized Scoring (Part B):**
   - Deals are ranked according to each client's explicit `main_focus`:
     - **`cash_flow`:** Weighted on Risk-Adjusted CoC (`0.6 × CoC_mid + 0.4 × CoC_low`).
     - **`tax_savings`:** Weighted on Tax Shield Efficiency (`est_year1_tax_savings / cash_needed`).
     - **`appreciation`:** Weighted on market annual appreciation rate and property setting.
     - **`lifestyle`:** Weighted on trip setting rank (#1 choice), turnkey condition, and downside cash flow safety.

3. **Evidence-Linked Signals:**
   - Evaluates call summaries and feedback to extract source-verified preferences:
     - **Hannah (`C-05`):** Evolving preference toward lake access/docks over standard mountain cabins.
     - **Dev (`C-04`):** Correctly parses sarcasm (*"Oh sure, I'd love to fix a 1970s kitchen on vacation. Pass."*) as a renovation objection rather than positive sentiment.
     - **Marcus (`C-02`):** Distinguishes a temporary timing objection (*"bad timing this month"*) from a dislike of the property or market.
     - **Olivia (`C-15`):** Applies latest reaction chronologically (downvote superseded by partner upvote).

---

## 3. What We Researched & What Changed Our Thinking

1. **The Same-Property, Dual-Plan Revelation (`D-116` vs `D-126`):**
   - We noticed both `D-116` and `D-126` share the address `3094 Willow Trl, East Stroudsburg, PA`.
   - `D-116` is the Full Plan ($154.5k setup, $148k mid rev); `D-126` is the Light Plan ($113.8k setup, $129k mid rev).
   - For Priya (`C-01`), both pass all financial rules. However, Priya explicitly upvoted `D-126` and downvoted `D-116` (*"Same house as before? Way more cash than we want to put in"*).
   - **What changed:** Rather than treating them as disconnected listings, we built an interactive **Plan Comparison feature** on the property card. The system favors the light plan because she explicitly preferred saving $44,825 in upfront cash over higher projected returns.

2. **Honest Inventory Gaps vs. Forcing Matches:**
   - Grace (`C-08`) wants a Catskills ski house (Hunter/Windham). All 3 Catskills properties fail her conservative 3% CoC threshold.
   - Sam (`C-07`) wants a coastal, turnkey property. None of his 9 eligible deals satisfy both conditions.
   - Ben (`C-12`) is undecided on location. Neither Broken Bow property pencils for him (low CoC of -1.26% and +1.19%).
   - **What changed:** Rather than relaxing hard rules or manufacturing weak recommendations, we introduced **Honest Inventory Gap Alerts** and a dedicated **Market Explorer** view that suggests the exact clarification questions reps should ask on their next call.

---

## 4. Assumptions Made About the Data & Business

1. **Missing Data Handling:**
   - **`D-135` (`bedrooms: null`):** While listing notes state *"Bed / Bath (projected): 5 / 3, office converts to 5th bedroom"*, an unverified conversion cannot be treated as certified inventory. It is routed to `needs_verification` with projected specs highlighted for the rep.
   - **`D-109` (`lot_acres: null`):** Handled gracefully as unknown, avoiding default zero values that skew sorting.
2. **Geographic Resolution:**
   - Regional exclusions like `"Florida"` map to all Florida markets (`Clearwater Area`, `Bradenton`, `Panama City Beach`, `Saint Augustine`).
   - Synonyms and aliases are normalized: `"Lake Harmony"` $\rightarrow$ `Poconos`, `"St. Augustine"` $\rightarrow$ `Saint Augustine`, `"Mc Gaheysville"` $\rightarrow$ `Shenandoah Valley`, and `"Smokies"` $\rightarrow$ `Smoky Mountains`.
3. **Turnkey Definition:**
   - `turnkey: true` in this dataset (only `D-101`) still includes $102,000 in setup costs before buffer (furniture, decor, project management). We display setup costs transparently rather than assuming zero upfront out-of-pocket setup.

---

## 5. What We Would Ask STR Search Before Building V2

1. **Comp Underwriting Confidence Intervals:** `D-117`’s projected mid-revenue ($152,000) is ~31% above the average of its supplied comps ($115,875). What is the underwriting tolerance threshold before analysts require secondary comp validation?
2. **Post-Close Renovation Timelines:** How does STR Search model seasonal vacancy during setup? (e.g. A 4-month renovation in a ski market during winter fundamentally alters Year 1 cash flow).
3. **1031 Exchange Workflows:** For clients like Kayla & Drew (`C-13`) facing strict identification deadlines (Dec 20), should the system prioritize properties with fast-close escrow status over raw yield?
4. **Co-Hosting Commission Attribution:** Is the co-hosting fee calculated purely on gross rental revenue, or after deducting cleaning fees and lodging taxes?

---

## 6. What We Would Build Next with More Time

1. **AirDNA / Key Data Live Benchmark Integration:** Real-time revenue benchmarking to validate analyst projections against live market occupancy rates and RevPAR.
2. **Interactive Renovation Plan Builder:** Allow reps to toggle optional amenities (e.g., Hot Tub +$16.2k, Sauna +$15.7k) and see real-time recalculations of Cash Needed and CoC.
3. **Automated Rep SMS/Email Pitch Generator:** One-click generation of client-facing portal pitches with customizable tone (investor-analytical vs lifestyle-aspirational).
4. **Client Collaboration Portal Mode:** A read-only client view where investors can review shortlisted deals, view the light vs full plan comparison, and leave comments directly.

---

## 7. AI Tool Assistance & Real AI Error Story (Required)

### Where AI Tools Helped
- Generating scaffolding for Next.js components and Tailwind styling.
- Accelerating regex and pattern recognition for the geographic normalizer.
- Calculating approximate LLM cost per client: by using pre-computed, verified signals for historical data and triggering the LLM only for live incoming comments, runtime cost is **under $0.002 per client**.

### The Real AI Error Caught During Development
During the initial design phase, an LLM assistant generated sample UI layout data and financial calculations. In the sample text, the LLM hallucinated that:
- Deal `D-126` for Priya required **$292,825** in cash needed with a **10.3%** mid CoC.
- Deal `D-101` was excluded for Priya because it exceeded her $330,000 flexible budget.

Because we built an independent automated test suite (`backend/tests/test_deal_math.py`), the test immediately failed:
- **Actual calculation for `D-126`:** Price ($479k) + Down (20%) + Closing (3%) + Setup ($113,750 × 1.10) = **$235,295** cash needed, yielding **16.91%** mid CoC.
- **Actual calculation for `D-101`:** Cash needed is **$304,595**, which is $\le \$330,000$ (Priya actually passed the budget rule; she simply downvoted it for price-per-size).

This reinforced our foundational design rule: **all financial calculations, eligibility gates, and plan trade-offs must remain 100% deterministic in Python, reserving AI strictly for qualitative text extraction.**
