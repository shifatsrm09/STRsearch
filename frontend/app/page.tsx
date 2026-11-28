"use client";

import Link from "next/link";
import { ArrowRight, Calculator, Database, Layers } from "lucide-react";
import { PropertyVectorArt } from "../components/PropertyVectorArt";

export default function LandingPage() {
  return (
    <div className="h-dvh overflow-hidden flex flex-col text-ink">
      {/* Quiet Top Bar */}
      <header className="shrink-0 bg-[#171a21] border-b border-black/70">
        <div className="max-w-[1280px] mx-auto px-6 h-[72px] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/str-search-lockup.svg"
              alt="STR Search"
              className="h-8 w-auto select-none"
            />
            <span className="text-lg font-semibold text-white tracking-tight">
              STR Search
            </span>
          </div>

          <Link
            href="/dashboard"
            className="h-9 px-4 bg-[#2f5bd8] hover:bg-[#3b68e6] text-white text-sm font-medium rounded-[2px] inline-flex items-center gap-2 transition-colors"
          >
            <span>Login</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </header>

      {/* Single-Screen Asymmetric Split Hero (No Scroll) */}
      <main className="flex-1 min-h-0 flex items-center">
        <div className="max-w-[1280px] w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Calm Copy & Primary Action */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-mono text-secondary tabular-nums">
                Acquisitions Match Desk · 15 clients · 45 properties · 14 markets
              </p>
              <h1 className="text-3xl sm:text-4xl font-medium text-white leading-[1.15] tracking-[-0.02em]">
                Short-term rental underwriting, matched to every client
              </h1>
              <p className="text-sm sm:text-base text-ink/90 leading-relaxed max-w-xl">
                Evaluate properties against client budget, target cash-on-cash return, and Year 1 tax-shield goals in one workspace. Review shortlists in Reels or List view and persist every reaction directly to PostgreSQL.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3 text-sm text-ink">
                <Calculator className="w-4 h-4 text-secondary shrink-0" strokeWidth={1.5} />
                <span>Deterministic cash needed, debt service, and Year 1 tax-shield underwriting</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-ink">
                <Layers className="w-4 h-4 text-secondary shrink-0" strokeWidth={1.5} />
                <span>Reels &amp; List deal review with transparent exclusions and market guidance</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-ink">
                <Database className="w-4 h-4 text-secondary shrink-0" strokeWidth={1.5} />
                <span>Persistent Supabase PostgreSQL feedback loop that re-ranks every shortlist</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <Link
                href="/dashboard"
                className="h-10 px-5 bg-[#2f5bd8] hover:bg-[#3b68e6] text-white text-sm font-medium rounded-[2px] inline-flex items-center gap-2 transition-colors"
              >
                <span>Login to Desk</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <span className="text-xs text-secondary">
                Direct workspace access · No password required
              </span>
            </div>
          </div>

          {/* Right Column: One Rich Product Moment */}
          <div className="hidden lg:block lg:col-span-6">
            <div className="bg-[#16202d] border border-white/10 rounded-[2px] overflow-hidden shadow-2xl">
              <div className="relative h-48 border-b border-white/10 bg-[#111923]">
                <PropertyVectorArt
                  setting="lake_mountain"
                  dealId="D-126"
                  index={0}
                  highlights={["Lake access", "Turnkey"]}
                  turnkey
                  wide
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-[2px] bg-[#171a21]/90 border border-white/10 text-xs font-mono text-accent tabular-nums">
                      #1 · D-126
                    </span>
                    <span className="px-2 py-0.5 rounded-[2px] bg-[#171a21]/90 border border-white/10 text-xs text-ink">
                      Poconos, PA
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-[2px] bg-[#2f5bd8] text-xs font-mono font-medium text-white tabular-nums">
                    94.3
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#16202d] via-[#16202d]/85 to-transparent px-5 pt-8 pb-3 flex items-end justify-between">
                  <div>
                    <div className="text-base font-medium text-white">3094 Willow Trl</div>
                    <div className="text-xs text-secondary">5 bd · 4 ba · 0.5 ac</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-secondary">Ask price</div>
                    <div className="text-sm font-mono font-medium text-white tabular-nums">$479,000</div>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#111923] border border-white/10 rounded-[2px] p-3">
                    <div className="text-[11px] text-secondary">Cash needed</div>
                    <div className="text-sm font-mono font-medium text-white mt-1 tabular-nums">$235,295</div>
                  </div>
                  <div className="bg-[#111923] border border-white/10 rounded-[2px] p-3">
                    <div className="text-[11px] text-secondary">Mid cash flow</div>
                    <div className="text-sm font-mono font-medium text-accent mt-1 tabular-nums">$39,795/yr</div>
                  </div>
                  <div className="bg-[#111923] border border-white/10 rounded-[2px] p-3">
                    <div className="text-[11px] text-secondary">Mid CoC · Tax shield</div>
                    <div className="text-sm font-mono font-medium text-positive mt-1 tabular-nums">16.9% · $68,700</div>
                  </div>
                </div>

                <div className="border-l-2 border-[#2f5bd8] pl-3 py-0.5">
                  <div className="text-[11px] font-medium text-accent">Why this fits</div>
                  <p className="text-xs text-ink/90 mt-0.5 leading-relaxed">
                    Top cash flow candidate in Poconos. Delivers 16.9% mid CoC ($39,795/yr) on $235,295 cash needed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="shrink-0 border-t border-white/5 bg-[#171a21]/80">
        <div className="max-w-[1280px] mx-auto px-6 h-11 flex items-center justify-between text-xs text-secondary">
          <span>STR Search Acquisitions Desk</span>
          <span className="font-mono">FastAPI · Next.js · Supabase PostgreSQL</span>
        </div>
      </footer>
    </div>
  );
}
