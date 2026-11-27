"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { RecommendationItem } from "../lib/types";
import { PropertyVectorArt } from "./PropertyVectorArt";
import {
  Bed,
  Bath,
  ThumbsUp,
  ThumbsDown,
  ChevronUp,
  ChevronDown,
  Layers,
  MessageSquarePlus,
} from "lucide-react";

interface ShortlistReelsProps {
  recommendations: RecommendationItem[];
  onSwipeReaction: (deal: RecommendationItem, reaction: "up" | "down") => Promise<void>;
  onOpenFeedbackModal: (deal: RecommendationItem, reaction: "up" | "down") => void;
}

export function ShortlistReels({
  recommendations,
  onSwipeReaction,
  onOpenFeedbackModal,
}: ShortlistReelsProps) {
  const [activeDealId, setActiveDealId] = useState<string | null>(
    recommendations[0]?.deal_id ?? null
  );
  const [dragX, setDragX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sessionReactions, setSessionReactions] = useState<Record<string, "up" | "down">>({});

  // Track exiting card (flying all the way sideways at an angle) and rising state for incoming card
  const [exitingCard, setExitingCard] = useState<{
    deal: RecommendationItem;
    direction: "left" | "right";
    startDragX: number;
    animateOut: boolean;
  } | null>(null);
  const [isRisingFromBelow, setIsRisingFromBelow] = useState(false);

  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<{
    x: number;
    y: number;
    active: boolean;
    lockedHorizontal: boolean;
  }>({
    x: 0,
    y: 0,
    active: false,
    lockedHorizontal: false,
  });

  useEffect(() => {
    if (recommendations.length === 0) {
      setActiveDealId(null);
      return;
    }
    const exists = recommendations.some((r) => r.deal_id === activeDealId);
    if (!exists) {
      setActiveDealId(recommendations[0].deal_id);
      setSessionReactions({});
      setExitingCard(null);
      setIsRisingFromBelow(false);
    }
  }, [recommendations, activeDealId]);

  const activeIndex = Math.max(
    0,
    recommendations.findIndex((r) => r.deal_id === activeDealId)
  );
  const rec = recommendations[activeIndex] || recommendations[0];

  useEffect(() => {
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [rec?.deal_id]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= recommendations.length || submitting) return;
      const nextDeal = recommendations[nextIdx];
      setIsRisingFromBelow(true);
      setActiveDealId(nextDeal.deal_id);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsRisingFromBelow(false);
        });
      });
    },
    [recommendations, submitting]
  );

  const triggerReactionAndAdvance = useCallback(
    (deal: RecommendationItem, reaction: "up" | "down", currentDragX = 0) => {
      if (submitting) return;
      setSubmitting(true);

      const currentIdx = recommendations.findIndex((r) => r.deal_id === deal.deal_id);
      const nextDeal =
        currentIdx >= 0 && currentIdx + 1 < recommendations.length
          ? recommendations[currentIdx + 1]
          : recommendations[0];

      const direction: "left" | "right" = reaction === "up" ? "right" : "left";

      setSessionReactions((prev) => ({ ...prev, [deal.deal_id]: reaction }));

      setExitingCard({
        deal,
        direction,
        startDragX: currentDragX,
        animateOut: false,
      });

      setDragX(0);
      if (nextDeal && nextDeal.deal_id !== deal.deal_id) {
        setIsRisingFromBelow(true);
        setActiveDealId(nextDeal.deal_id);
      }

      void onSwipeReaction(deal, reaction);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setExitingCard((prev) => (prev ? { ...prev, animateOut: true } : null));
          setIsRisingFromBelow(false);
        });
      });

      setTimeout(() => {
        setExitingCard(null);
        setSubmitting(false);
      }, 320);
    },
    [recommendations, submitting, onSwipeReaction]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select")) return;
      if (!rec) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        goToIndex(activeIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goToIndex(activeIndex - 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, goToIndex, rec]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (submitting) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select")) return;

    pointerStart.current = {
      x: e.clientX,
      y: e.clientY,
      active: true,
      lockedHorizontal: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!pointerStart.current.active || submitting) return;

    const dx = e.clientX - pointerStart.current.x;
    const dy = e.clientY - pointerStart.current.y;

    if (!pointerStart.current.lockedHorizontal) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        pointerStart.current.lockedHorizontal = true;
        setIsSwiping(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      } else if (Math.abs(dy) > 12) {
        pointerStart.current.active = false;
        return;
      }
    }

    if (pointerStart.current.lockedHorizontal) {
      setDragX(dx);
    }
  };

  const finishSwipe = (e?: React.PointerEvent<HTMLElement>) => {
    if (!pointerStart.current.active) return;
    const wasHorizontal = pointerStart.current.lockedHorizontal;
    pointerStart.current.active = false;
    pointerStart.current.lockedHorizontal = false;
    setIsSwiping(false);

    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }

    if (!wasHorizontal || !rec) {
      setDragX(0);
      return;
    }

    const SWIPE_THRESHOLD = 75;
    if (Math.abs(dragX) >= SWIPE_THRESHOLD) {
      triggerReactionAndAdvance(rec, dragX > 0 ? "up" : "down", dragX);
    } else {
      setDragX(0);
    }
  };

  if (!rec) return null;

  const swipeProgress = Math.min(Math.abs(dragX) / 100, 1);
  const swipeDirection: "like" | "dislike" | null =
    exitingCard?.direction === "right"
      ? "like"
      : exitingCard?.direction === "left"
      ? "dislike"
      : dragX > 14
      ? "like"
      : dragX < -14
      ? "dislike"
      : null;

  const sideIconOpacity = exitingCard ? 0.55 : swipeProgress * 0.55;

  const renderCardInner = (cardRec: RecommendationItem, isScrollable: boolean) => {
    const cardReaction = sessionReactions[cardRec.deal_id];

    return (
      <>
        {/* Top Visual Hero with Bespoke Vector Art */}
        <div className="relative h-48 sm:h-52 shrink-0 border-b border-line overflow-hidden bg-canvas">
          <PropertyVectorArt
            setting={cardRec.setting}
            dealId={cardRec.deal_id}
            highlights={cardRec.highlights}
            turnkey={cardRec.turnkey}
          />

          {/* Top Overlays */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-md bg-canvas/85 backdrop-blur-sm border border-line text-xs font-mono font-semibold text-ink">
                #{cardRec.rank} · {cardRec.deal_id}
              </span>
              <span className="px-2 py-1 rounded-md bg-canvas/85 backdrop-blur-sm border border-line text-[11px] font-medium text-secondary">
                {cardRec.market_name}, {cardRec.state}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {cardReaction && (
                <span
                  className={`px-2 py-1 rounded-md bg-canvas/90 border text-[11px] font-mono font-semibold ${
                    cardReaction === "up"
                      ? "border-emerald-400/60 text-emerald-400"
                      : "border-red-400/60 text-red-400"
                  }`}
                >
                  {cardReaction === "up" ? "Liked" : "Disliked"}
                </span>
              )}
              {cardRec.turnkey && (
                <span className="px-2 py-1 rounded-md bg-canvas/85 backdrop-blur-sm border border-line text-[11px] font-medium text-positive">
                  Turnkey
                </span>
              )}
              <span className="px-2.5 py-1 rounded-md bg-canvas/90 backdrop-blur-sm border border-line-strong text-xs font-mono font-bold text-ink">
                {cardRec.fit_score}
              </span>
            </div>
          </div>

          {/* Bottom Address & Specs Gradient Overlay */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-canvas via-canvas/80 to-transparent px-4 pt-8 pb-3 pointer-events-none">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h4 className="text-base font-semibold text-ink leading-snug">
                  {cardRec.address || `${cardRec.city} Property`}
                </h4>
                <div className="flex items-center gap-3 text-xs text-secondary mt-0.5">
                  <span className="flex items-center gap-1">
                    <Bed className="w-3.5 h-3.5" /> {cardRec.bedrooms ?? "—"} bd
                  </span>
                  <span className="flex items-center gap-1">
                    <Bath className="w-3.5 h-3.5" /> {cardRec.baths ?? "—"} ba
                  </span>
                  {cardRec.lot_acres && <span>{cardRec.lot_acres} ac</span>}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase tracking-wider text-muted block">
                  Ask Price
                </span>
                <span className="font-mono text-sm font-semibold text-ink">
                  ${cardRec.purchase_price.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content Inside Vertical Card */}
        <div
          ref={isScrollable ? bodyScrollRef : undefined}
          className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3.5 text-xs"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-canvas border border-line rounded-lg p-2.5">
              <span className="text-muted block text-[11px]">Cash Needed</span>
              <span className="font-mono text-base font-semibold text-ink mt-0.5 block">
                ${cardRec.financials.cash_needed.toLocaleString()}
              </span>
            </div>
            <div className="bg-canvas border border-line rounded-lg p-2.5">
              <span className="text-muted block text-[11px]">Cash Flow (Mid)</span>
              <span className="font-mono text-base font-semibold text-positive mt-0.5 block">
                ${cardRec.financials.cash_flow.mid.toLocaleString()}/yr
              </span>
            </div>
            <div className="bg-canvas border border-line rounded-lg p-2.5">
              <span className="text-muted block text-[11px]">CoC (Low / Mid / High)</span>
              <span className="font-mono text-xs font-semibold text-ink mt-1 block">
                {(cardRec.financials.coc.low * 100).toFixed(1)}% /{" "}
                <span className="text-positive">
                  {(cardRec.financials.coc.mid * 100).toFixed(1)}%
                </span>{" "}
                / {(cardRec.financials.coc.high * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-canvas border border-line rounded-lg p-2.5">
              <span className="text-muted block text-[11px]">Yr 1 Tax Shield</span>
              <span className="font-mono text-xs font-semibold text-ink mt-1 block">
                ${cardRec.financials.est_year1_tax_savings.toLocaleString()} (
                {(cardRec.financials.tax_roi * 100).toFixed(1)}%)
              </span>
            </div>
          </div>

          {cardRec.plan_metadata?.has_alternate_plan && (
            <div className="bg-raised border border-line-strong rounded-lg p-3 flex items-start gap-2.5">
              <Layers className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="font-semibold text-ink block">
                  Plan Option: {cardRec.plan_metadata.plan_type}
                </span>
                <p className="text-secondary leading-relaxed">
                  {cardRec.plan_metadata.plan_comparison_note}
                </p>
              </div>
            </div>
          )}

          <div className="border-l-2 border-positive pl-3 py-0.5 space-y-1">
            <span className="font-semibold text-secondary block">Why this fits</span>
            <p className="text-ink leading-relaxed">{cardRec.why_this_deal}</p>
          </div>

          <div className="border-l-2 border-negative/70 pl-3 py-0.5 space-y-1">
            <span className="font-semibold text-secondary block">Known compromise</span>
            <p className="text-ink leading-relaxed">{cardRec.compromise}</p>
          </div>

          {cardRec.next_step && (
            <div className="bg-canvas border border-line rounded-lg p-2.5 space-y-0.5">
              <span className="font-semibold text-muted block text-[11px]">
                Recommended next step
              </span>
              <p className="text-secondary">{cardRec.next_step}</p>
            </div>
          )}

          {cardRec.highlights.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="font-semibold text-muted block text-[11px]">
                Property highlights
              </span>
              <div className="flex flex-wrap gap-1.5">
                {cardRec.highlights.map((h, i) => (
                  <span
                    key={i}
                    className="bg-canvas px-2 py-1 rounded text-[11px] text-secondary border border-line"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}

          {cardRec.analyst_notes && (
            <p className="text-[11px] text-muted italic pt-1">
              Analyst note: {cardRec.analyst_notes}
            </p>
          )}
        </div>

        {/* Sticky Bottom Reels Action Bar */}
        <div className="shrink-0 border-t border-line bg-canvas/95 px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => triggerReactionAndAdvance(cardRec, "down", -40)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-raised hover:bg-red-500/15 border border-line hover:border-red-400/60 text-red-400 text-xs font-semibold transition-colors"
            title="Dislike (or swipe left)"
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            Dislike
          </button>

          <button
            type="button"
            onClick={() => onOpenFeedbackModal(cardRec, "up")}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-muted hover:text-ink text-[11px] font-medium transition-colors"
            title="Add detailed comment"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Add note</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => triggerReactionAndAdvance(cardRec, "up", 40)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-raised hover:bg-emerald-500/15 border border-line hover:border-emerald-400/60 text-emerald-400 text-xs font-semibold transition-colors"
            title="Like (or swipe right)"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            Like
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {/* Top Controls Bar (Counter, Prev/Next, and Like/Dislike moved to top) */}
      <div className="w-full max-w-[440px] flex items-center justify-between gap-2 bg-panel border border-line rounded-xl px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenFeedbackModal(rec, "down")}
            className="p-1.5 rounded-lg bg-canvas border border-line hover:border-red-400/60 text-red-400 transition-colors"
            title="Dislike with comment"
            aria-label="Dislike with comment"
          >
            <ThumbsDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenFeedbackModal(rec, "up")}
            className="p-1.5 rounded-lg bg-canvas border border-line hover:border-emerald-400/60 text-emerald-400 transition-colors"
            title="Like with comment"
            aria-label="Like with comment"
          >
            <ThumbsUp className="w-4 h-4" />
          </button>
        </div>

        <span className="text-[11px] text-muted hidden sm:inline">
          ← Dislike · Swipe · Like →
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={activeIndex === 0 || submitting}
            onClick={() => goToIndex(activeIndex - 1)}
            className="p-1.5 rounded-lg bg-canvas border border-line hover:border-line-strong text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Previous deal (↑)"
            aria-label="Previous deal"
          >
            <ChevronUp className="w-4 h-4" />
          </button>

          <div className="px-2.5 py-1 rounded-md bg-canvas border border-line font-mono text-xs text-secondary">
            {activeIndex + 1} / {recommendations.length}
          </div>

          <button
            type="button"
            disabled={activeIndex >= recommendations.length - 1 || submitting}
            onClick={() => goToIndex(activeIndex + 1)}
            className="p-1.5 rounded-lg bg-canvas border border-line hover:border-line-strong text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Next deal (↓)"
            aria-label="Next deal"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Reels Stage — clipPath clips bottom rise while allowing cards to fly all the way left/right */}
      <div className="relative w-full flex justify-center">
        <div
          style={{ clipPath: "inset(-140px -100vw 0px -100vw)" }}
          className="w-full max-w-[440px] h-[74vh] min-h-[600px] max-h-[820px] relative"
        >
          {/* Left Side Big Minimal-Visibility Dislike Icon */}
          {swipeDirection === "dislike" && (
            <div
              style={{ opacity: sideIconOpacity }}
              className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 z-30 hidden sm:flex items-center justify-center rounded-full border border-red-400/40 bg-panel/60 p-5"
            >
              <ThumbsDown className="w-14 h-14 text-red-400 stroke-[1.5]" />
            </div>
          )}

          {/* Right Side Big Minimal-Visibility Like Icon */}
          {swipeDirection === "like" && (
            <div
              style={{ opacity: sideIconOpacity }}
              className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 z-30 hidden sm:flex items-center justify-center rounded-full border border-emerald-400/40 bg-panel/60 p-5"
            >
              <ThumbsUp className="w-14 h-14 text-emerald-400 stroke-[1.5]" />
            </div>
          )}

          {/* Mobile Side Indicators (pinned to outer edges when swiping) */}
          {swipeDirection === "dislike" && (
            <div
              style={{ opacity: sideIconOpacity }}
              className="pointer-events-none sm:hidden absolute left-2 top-1/2 -translate-y-1/2 z-30 rounded-full border border-red-400/40 bg-canvas/70 p-3.5"
            >
              <ThumbsDown className="w-10 h-10 text-red-400 stroke-[1.5]" />
            </div>
          )}
          {swipeDirection === "like" && (
            <div
              style={{ opacity: sideIconOpacity }}
              className="pointer-events-none sm:hidden absolute right-2 top-1/2 -translate-y-1/2 z-30 rounded-full border border-emerald-400/40 bg-canvas/70 p-3.5"
            >
              <ThumbsUp className="w-10 h-10 text-emerald-400 stroke-[1.5]" />
            </div>
          )}

          {/* Incoming / Active Card (rises from below when advancing) */}
          <article
            key={rec.deal_id}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishSwipe}
            onPointerCancel={finishSwipe}
            style={{
              transform: isRisingFromBelow
                ? "translateY(100%)"
                : `translateX(${dragX}px) rotate(${dragX * 0.055}deg)`,
              opacity: isRisingFromBelow ? 0.35 : 1,
              transition: isSwiping
                ? "none"
                : isRisingFromBelow
                ? "none"
                : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out",
              touchAction: "pan-y",
            }}
            className={`relative z-10 h-full w-full rounded-2xl border border-line-strong bg-panel flex flex-col overflow-hidden shadow-2xl ${
              isSwiping ? "cursor-grabbing select-none" : "cursor-grab"
            }`}
          >
            {renderCardInner(rec, true)}
          </article>

          {/* Exiting Card Layer (flies all the way left/right at an angle without clipping) */}
          {exitingCard && (
            <article
              style={{
                transform: exitingCard.animateOut
                  ? exitingCard.direction === "right"
                    ? "translateX(150vw) rotate(18deg)"
                    : "translateX(-150vw) rotate(-18deg)"
                  : `translateX(${exitingCard.startDragX}px) rotate(${
                      exitingCard.startDragX * 0.055
                    }deg)`,
                opacity: exitingCard.animateOut ? 0.15 : 1,
                transition:
                  "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out",
              }}
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl border border-line-strong bg-panel flex flex-col overflow-hidden shadow-2xl"
            >
              {renderCardInner(exitingCard.deal, false)}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
