"use client";

import Link from "next/link";
import { ArrowRight, Calculator, Database, Layers } from "lucide-react";
import { PropertyVectorArt } from "../components/PropertyVectorArt";

export default function LandingPage() {
  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col text-ink">
      {/* Quiet Top Bar */}
      <header className="shrink-0 bg-[#171a21] border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img
              src="/str-search-lockup.svg"
              alt="STR Search"
              className="h-8 w-auto select-none"
            />
            <span className="text-base sm:text-lg font-medium text-white tracking-tight">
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

      {/* Asymmetric Split Hero (Single-screen on desktop, clean stack on mobile) */}
      <main className="flex-1 min-h-0 flex items-center py-6 lg:py-0">
        <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Column: Calm Copy & Primary Action */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-left flex flex-col items-start">
            <div className="space-y-3 sm:space-y-4">
              <p className="text-xs font-mono text-secondary tabular-nums">
                15 clients · 45 properties · 14 markets
              </p>
              <h1 className="text-2xl sm:text-4xl font-medium text-white leading-[1.15] tracking-[-0.02em]">
                Find short-term rental properties that fit your goals, not just your budget
              </h1>
              <p className="text-sm sm:text-base text-ink/90 leading-relaxed max-w-xl">
                Tell us what you want to spend, the cash-on-cash return you&apos;re targeting, and the Year 1 tax savings you&apos;re after. We find the properties that actually fit, with every number laid out so you can buy with confidence.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3 text-xs sm:text-sm text-ink">
                <Calculator className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <span className="font-medium text-white block">Know your numbers before you buy</span>
               
                </div>
              </div>
              <div className="flex items-start gap-3 text-xs sm:text-sm text-ink">
                <Layers className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <span className="font-medium text-white block">Browse deals your way</span>
              
                </div>
              </div>
              <div className="flex items-start gap-3 text-xs sm:text-sm text-ink">
                <Database className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <span className="font-medium text-white block">A shortlist that learns what you like</span>
                
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-start gap-4">
              <Link
                href="/dashboard"
                className="h-10 px-5 bg-[#2f5bd8] hover:bg-[#3b68e6] text-white text-sm font-medium rounded-[2px] inline-flex items-center gap-2 transition-colors"
              >
                <span>Login to Desk</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <span className="text-xs text-secondary">
                Direct workspace access
              </span>
            </div>
          </div>

          {/* Right Column: One Rich Product Moment (desktop) */}
          <div className="hidden lg:block lg:col-span-6">
            <div className="bg-[#16202d] border border-white/10 rounded-[2px] overflow-hidden">
              <div className="relative h-36 sm:h-48 border-b border-white/10 bg-[#111923]">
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

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#16202d] via-[#16202d]/85 to-transparent px-4 sm:px-5 pt-8 pb-3 flex items-end justify-between">
                  <div>
                    <div className="text-sm sm:text-base font-medium text-white">3094 Willow Trl</div>
                    <div className="text-xs text-secondary">5 bd · 4 ba · 0.5 ac</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-secondary">Ask price</div>
                    <div className="text-sm font-mono font-medium text-white tabular-nums">$479,000</div>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-3 sm:space-y-4">
                <div className="bg-[#111923] border border-white/10 rounded-[2px] p-3 grid grid-cols-3 gap-2 sm:gap-4">
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-secondary">Cash needed</div>
                    <div className="text-xs sm:text-sm font-mono font-medium text-white mt-0.5 tabular-nums">$235,295</div>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-secondary">Mid cash flow</div>
                    <div className="text-xs sm:text-sm font-mono font-medium text-accent mt-0.5 tabular-nums">$39,795/yr</div>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] text-secondary">Mid CoC</div>
                    <div className="text-xs sm:text-sm font-mono font-medium text-positive mt-0.5 tabular-nums">16.9%</div>
                  </div>
                </div>

                <div className="border-l-2 border-[#2f5bd8] pl-3 py-0.5">
                  <div className="text-[11px] font-medium text-accent">Why it fits</div>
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
      <footer className="shrink-0 border-t border-white/10 bg-[#171a21]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-11 flex items-center justify-between text-xs text-secondary">
          <span>STR Search Acquisitions Desk</span>
          <span className="font-mono hidden sm:inline">FastAPI · Next.js · Supabase PostgreSQL</span>
        </div>
      </footer>
    </div>
  );
}
