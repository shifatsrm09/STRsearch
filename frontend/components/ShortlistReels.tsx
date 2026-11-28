"use client";

import React, { useRef, useState, useEffect, useLayoutEffect, useCallback } from "react";
import { RecommendationItem } from "../lib/types";
import { getDealFeedback, DealFeedbackEntry } from "../lib/api";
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
  MessageSquare,
  ArrowLeft,
  AlertTriangle,
  X,
} from "lucide-react";

interface ShortlistReelsProps {
  recommendations: RecommendationItem[];
  onSwipeReaction: (deal: RecommendationItem, reaction: "up" | "down") => Promise<void>;
  onOpenFeedbackModal: (deal: RecommendationItem, reaction: "up" | "down") => void;
  onOpenViewFeedbacks?: (deal: RecommendationItem) => void;
  reelViewport?: "mobile" | "web";
  inventoryStatus?: string;
  inventoryGapReason?: string | null;
  onExploreMarkets?: () => void;
}

export function ShortlistReels({
  recommendations,
  onSwipeReaction,
  onOpenFeedbackModal,
  onOpenViewFeedbacks,
  reelViewport = "mobile",
  inventoryStatus,
  inventoryGapReason,
  onExploreMarkets,
}: ShortlistReelsProps) {
  // Keep a stable reel queue order so swiping left/right never removes or reshuffles
  // a deal out from under the user when they scroll back up.
  const [orderedDeals, setOrderedDeals] = useState<RecommendationItem[]>(recommendations);
  const [activeDealId, setActiveDealId] = useState<string | null>(
    recommendations[0]?.deal_id ?? null
  );
  const [dragX, setDragX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sessionReactions, setSessionReactions] = useState<Record<string, "up" | "down">>({});
  const [expandedDealId, setExpandedDealId] = useState<string | null>(null);
  const [hasOverflow, setHasOverflow] = useState<boolean>(false);
  const [feedbackViewDealId, setFeedbackViewDealId] = useState<string | null>(null);
  const [dealFeedbackList, setDealFeedbackList] = useState<DealFeedbackEntry[]>([]);
  const [loadingDealFeedback, setLoadingDealFeedback] = useState<boolean>(false);
  const [showIntroNotice, setShowIntroNotice] = useState<boolean>(true);

  useEffect(() => {
    setShowIntroNotice(Boolean(inventoryStatus && inventoryStatus !== "healthy_matches"));
  }, [inventoryStatus, recommendations]);

  // Track exiting card (either angled sideways swipe or vertical reel scroll) and incoming entry offset
  const [exitingCard, setExitingCard] = useState<{
    deal: RecommendationItem;
    exitType: "swipe-left" | "swipe-right" | "scroll-up" | "scroll-down";
    startDragX: number;
    animateOut: boolean;
  } | null>(null);
  const [enterFrom, setEnterFrom] = useState<"bottom" | "top" | null>(null);

  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lastWheelNavRef = useRef<number>(0);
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
      setOrderedDeals([]);
      setActiveDealId(null);
      return;
    }

    const incomingById = new Map(recommendations.map((r) => [r.deal_id, r]));
    const isSameDealSet =
      orderedDeals.length === recommendations.length &&
      orderedDeals.every((d) => incomingById.has(d.deal_id));

    if (!isSameDealSet) {
      // New client or different shortlist — reset queue
      setOrderedDeals(recommendations);
      setActiveDealId(recommendations[0].deal_id);
      setSessionReactions({});
      setExitingCard(null);
      setEnterFrom(null);
    } else {
      // Same client after a swipe — preserve queue positions, refresh item data
      setOrderedDeals((prev) => prev.map((d) => incomingById.get(d.deal_id) ?? d));
    }
  }, [recommendations]);

  const activeIndex = Math.max(
    0,
    orderedDeals.findIndex((r) => r.deal_id === activeDealId)
  );
  const rec = orderedDeals[activeIndex] || orderedDeals[0];

  useEffect(() => {
    setExpandedDealId(null);
    setFeedbackViewDealId(null);
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [rec?.deal_id]);

  const handleOpenFeedbackView = async (deal: RecommendationItem) => {
    setFeedbackViewDealId(deal.deal_id);
    setDealFeedbackList([]);
    setLoadingDealFeedback(true);
    try {
      const res = await getDealFeedback(deal.deal_id);
      setDealFeedbackList(res.feedback);
    } catch {
      setDealFeedbackList([]);
    } finally {
      setLoadingDealFeedback(false);
    }
  };

  useEffect(() => {
    if (!feedbackViewDealId) return;
    let cancelled = false;
    getDealFeedback(feedbackViewDealId)
      .then((res) => {
        if (!cancelled) setDealFeedbackList(res.feedback);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [feedbackViewDealId, recommendations]);

  // Show every block that fits with at least a 15px gap above "View more";
  // hide only blocks that would cross into that 15px buffer until expanded.
  useLayoutEffect(() => {
    const el = bodyScrollRef.current;
    if (!el || !rec) return;

    const isExpanded = expandedDealId === rec.deal_id;
    const blocks = Array.from(el.querySelectorAll<HTMLElement>("[data-reel-block]"));

    const measure = () => {
      // Reset visibility to measure true heights
      for (const b of blocks) {
        b.style.display = "";
      }

      if (reelViewport === "web") {
        setHasOverflow(false);
        return;
      }

      if (isExpanded) {
        setHasOverflow(true);
        return;
      }

      const maxBottom = el.clientHeight - 15; // strict >= 15px clearance above View more
      let anyHidden = false;

      for (const b of blocks) {
        const bottom = b.offsetTop + b.offsetHeight;
        if (anyHidden || bottom > maxBottom) {
          b.style.display = "none";
          anyHidden = true;
        }
      }

      setHasOverflow(anyHidden);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [rec?.deal_id, expandedDealId, rec, reelViewport, feedbackViewDealId]);

  const goToIndex = useCallback(
    (nextIdx: number, instant = false) => {
      if (nextIdx < 0 || nextIdx >= orderedDeals.length || !rec) return;
      if (nextIdx === activeIndex) return;

      const nextDeal = orderedDeals[nextIdx];

      if (instant) {
        setExitingCard(null);
        setEnterFrom(null);
        setActiveDealId(nextDeal.deal_id);
        return;
      }

      if (submitting) return;
      const isNext = nextIdx > activeIndex;

      setExitingCard({
        deal: rec,
        exitType: isNext ? "scroll-up" : "scroll-down",
        startDragX: 0,
        animateOut: false,
      });

      setEnterFrom(isNext ? "bottom" : "top");
      setActiveDealId(nextDeal.deal_id);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setExitingCard((prev) => (prev ? { ...prev, animateOut: true } : null));
          setEnterFrom(null);
        });
      });

      setTimeout(() => {
        setExitingCard(null);
      }, 650);
    },
    [orderedDeals, submitting, rec, activeIndex]
  );

  const triggerReactionAndAdvance = useCallback(
    (deal: RecommendationItem, reaction: "up" | "down", currentDragX = 0) => {
      if (submitting) return;
      setSubmitting(true);

      const currentIdx = orderedDeals.findIndex((r) => r.deal_id === deal.deal_id);
      const nextDeal =
        currentIdx >= 0 && currentIdx + 1 < orderedDeals.length
          ? orderedDeals[currentIdx + 1]
          : orderedDeals[0];

      const exitType = reaction === "up" ? "swipe-right" : "swipe-left";

      setSessionReactions((prev) => ({ ...prev, [deal.deal_id]: reaction }));

      setExitingCard({
        deal,
        exitType,
        startDragX: currentDragX,
        animateOut: false,
      });

      setDragX(0);
      if (nextDeal && nextDeal.deal_id !== deal.deal_id) {
        setEnterFrom("bottom");
        setActiveDealId(nextDeal.deal_id);
      }

      void onSwipeReaction(deal, reaction);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setExitingCard((prev) => (prev ? { ...prev, animateOut: true } : null));
        });
      });

      // Brief delay so the swiped card visibly glides out before the next card rises
      setTimeout(() => {
        setEnterFrom(null);
      }, 320);

      setTimeout(() => {
        setExitingCard(null);
        setSubmitting(false);
      }, 1200);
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
        goToIndex(activeIndex + 1, true);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goToIndex(activeIndex - 1, true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, goToIndex, rec]);

  // Mouse wheel navigation between reels; when "View more" is expanded, allow inner scroll first
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const handleWheel = (e: WheelEvent) => {
      if (submitting || !rec) return;
      if (Math.abs(e.deltaY) < 8) return;

      if (expandedDealId === rec.deal_id) {
        const bodyEl = bodyScrollRef.current;
        if (bodyEl && bodyEl.contains(e.target as Node)) {
          const hasOverflow = bodyEl.scrollHeight > bodyEl.clientHeight + 2;
          const atBottom = bodyEl.scrollTop + bodyEl.clientHeight >= bodyEl.scrollHeight - 2;
          const atTop = bodyEl.scrollTop <= 2;

          if (hasOverflow && ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop))) {
            return;
          }
        }
      }

      const now = Date.now();
      if (e.deltaY > 0 && activeIndex < orderedDeals.length - 1) {
        e.preventDefault();
        if (now - lastWheelNavRef.current > 650) {
          lastWheelNavRef.current = now;
          goToIndex(activeIndex + 1);
        }
      } else if (e.deltaY < 0 && activeIndex > 0) {
        e.preventDefault();
        if (now - lastWheelNavRef.current > 650) {
          lastWheelNavRef.current = now;
          goToIndex(activeIndex - 1);
        }
      }
    };

    stageEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => stageEl.removeEventListener("wheel", handleWheel);
  }, [activeIndex, goToIndex, rec, orderedDeals.length, submitting, expandedDealId]);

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
      } else if (e.pointerType === "touch" && Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.25) {
        pointerStart.current.active = false;
        if (dy < 0 && activeIndex < orderedDeals.length - 1) {
          goToIndex(activeIndex + 1);
        } else if (dy > 0 && activeIndex > 0) {
          goToIndex(activeIndex - 1);
        }
        return;
      } else if (e.pointerType !== "touch" && Math.abs(dy) > 12) {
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

    const SWIPE_THRESHOLD = 155;
    if (Math.abs(dragX) >= SWIPE_THRESHOLD) {
      triggerReactionAndAdvance(rec, dragX > 0 ? "up" : "down", dragX);
    } else {
      setDragX(0);
    }
  };

  if (!rec) return null;

  const SWIPE_ACTIVATION_OFFSET = 35;
  const effectiveDrag = Math.max(0, Math.abs(dragX) - SWIPE_ACTIVATION_OFFSET);
  const swipeProgress = Math.min(effectiveDrag / 120, 1);
  const swipeDirection: "like" | "dislike" | null =
    exitingCard?.exitType === "swipe-right"
      ? "like"
      : exitingCard?.exitType === "swipe-left"
      ? "dislike"
      : dragX > SWIPE_ACTIVATION_OFFSET
      ? "like"
      : dragX < -SWIPE_ACTIVATION_OFFSET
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
            index={Math.max(0, orderedDeals.findIndex((d) => d.deal_id === cardRec.deal_id))}
            highlights={cardRec.highlights}
            turnkey={cardRec.turnkey}
            wide={reelViewport === "web"}
          />

          {/* Top Overlays */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-[2px] bg-[#171a21]/90 border border-line text-xs font-mono font-semibold text-accent">
                #{cardRec.rank} · {cardRec.deal_id}
              </span>
              <span className="px-2 py-0.5 rounded-[2px] bg-[#171a21]/90 border border-line text-[11px] font-medium text-ink">
                {cardRec.market_name}, {cardRec.state}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {cardReaction && (
                <span
                  className={`px-2 py-0.5 rounded-[2px] bg-[#171a21]/95 border text-[11px] font-mono font-semibold ${
                    cardReaction === "up"
                      ? "border-steam-blue text-accent"
                      : "border-negative text-negative"
                  }`}
                >
                  {cardReaction === "up" ? "Recommended" : "Passed"}
                </span>
              )}
              {cardRec.turnkey && (
                <span className="px-2 py-0.5 rounded-[2px] bg-[#171a21]/90 border border-steam-green text-[11px] font-medium text-positive">
                  Turnkey
                </span>
              )}
              <span className="px-2 py-0.5 rounded-[2px] bg-[#1a9fff]/20 border border-steam-blue/60 text-xs font-mono font-bold text-white">
                {cardRec.fit_score}
              </span>
            </div>
          </div>

          {/* Bottom Address & Specs Gradient Overlay */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#16202d] via-[#16202d]/85 to-transparent px-4 pt-8 pb-3 pointer-events-none">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h4 className="text-base font-medium text-white leading-snug">
                  {cardRec.address || `${cardRec.city} Property`}
                </h4>
                <div className="flex items-center gap-3 text-xs text-secondary mt-0.5">
                  <span className="flex items-center gap-1">
                    <Bed className="w-3.5 h-3.5 text-accent" /> {cardRec.bedrooms ?? "—"} bd
                  </span>
                  <span className="flex items-center gap-1">
                    <Bath className="w-3.5 h-3.5 text-accent" /> {cardRec.baths ?? "—"} ba
                  </span>
                  {cardRec.lot_acres && <span>{cardRec.lot_acres} ac</span>}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-secondary block">
                  Ask price
                </span>
                <span className="font-mono text-sm font-medium text-white tabular-nums">
                  ${cardRec.purchase_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Card Body: shows full content naturally; or inline feedbacks view */}
        {(() => {
          const isWeb = reelViewport === "web";
          const isExpanded = isScrollable && expandedDealId === cardRec.deal_id;
          const isViewingFeedbacks = isScrollable && feedbackViewDealId === cardRec.deal_id;

          if (isViewingFeedbacks) {
            return (
              <div className="flex-1 min-h-0 flex flex-col bg-panel">
                <div className="shrink-0 px-4 py-2.5 border-b border-line flex items-center justify-between bg-[#111923]">
                  <button
                    type="button"
                    onClick={() => setFeedbackViewDealId(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to deal
                  </button>
                  <span className="text-[11px] font-mono text-secondary">
                    Feedbacks ({dealFeedbackList.length})
                  </span>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-2.5">
                  {loadingDealFeedback ? (
                    <p className="text-xs text-secondary py-6 text-center">Loading feedback…</p>
                  ) : dealFeedbackList.length === 0 ? (
                    <p className="text-xs text-secondary py-6 text-center">
                      No feedback recorded for this property yet.
                    </p>
                  ) : (
                    dealFeedbackList.map((fb) => (
                      <div
                        key={fb.id}
                        className="bg-[#111923] border border-line rounded-[2px] p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">
                            {fb.client_name}{" "}
                            <span className="text-secondary font-mono">({fb.client_id})</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold uppercase ${
                                fb.reaction === "up"
                                  ? "bg-[#2f5bd8]/20 text-accent border border-[#2f5bd8]/50"
                                  : "bg-negative/15 text-negative border border-negative/40"
                              }`}
                            >
                              {fb.reaction === "up" ? "Liked" : "Disliked"}
                            </span>
                            <span className="text-[11px] font-mono text-secondary">{fb.created_at}</span>
                          </div>
                        </div>
                        {fb.comment ? (
                          <p className="text-xs text-ink leading-relaxed">{fb.comment}</p>
                        ) : (
                          <p className="text-xs text-secondary italic">No comment added.</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          }

          const financialsBlock = (
            <div data-reel-block className="bg-[#111923] border border-white/10 rounded-[2px] p-3 grid grid-cols-2 gap-x-4 gap-y-3 tabular-nums">
              <div>
                <span className="text-secondary block text-[11px]">Cash needed</span>
                <span className="font-mono text-sm font-medium text-white mt-0.5 block">
                  ${Math.round(cardRec.financials.cash_needed).toLocaleString("en-US")}
                </span>
              </div>
              <div>
                <span className="text-secondary block text-[11px]">Cash flow (mid)</span>
                <span className="font-mono text-sm font-medium text-accent mt-0.5 block">
                  ${Math.round(cardRec.financials.cash_flow.mid).toLocaleString("en-US")}/yr
                </span>
              </div>
              <div>
                <span className="text-secondary block text-[11px]">CoC (low / mid / high)</span>
                <span className="font-mono text-xs font-medium text-ink mt-0.5 block">
                  {(cardRec.financials.coc.low * 100).toFixed(1)}% /{" "}
                  <span className="text-positive">
                    {(cardRec.financials.coc.mid * 100).toFixed(1)}%
                  </span>{" "}
                  / {(cardRec.financials.coc.high * 100).toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-secondary block text-[11px]">Year 1 tax shield</span>
                <span className="font-mono text-xs font-medium text-ink mt-0.5 block">
                  ${Math.round(cardRec.financials.est_year1_tax_savings).toLocaleString("en-US")} (
                  {(cardRec.financials.tax_roi * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
          );

          const debtSetupBlock = (
            <div data-reel-block className="bg-[#111923] border border-white/10 rounded-[2px] p-3 grid grid-cols-2 gap-x-4 tabular-nums">
              <div>
                <span className="text-secondary block text-[11px]">Annual debt service</span>
                <span className="font-mono text-xs font-medium text-ink mt-0.5 block">
                  ${Math.round(cardRec.financials.debt_service).toLocaleString("en-US")}/yr
                </span>
              </div>
              <div>
                <span className="text-secondary block text-[11px]">Setup (+10% buffer)</span>
                <span className="font-mono text-xs font-medium text-ink mt-0.5 block">
                  ${Math.round(cardRec.financials.setup_with_buffer).toLocaleString("en-US")}
                </span>
              </div>
            </div>
          );

          const planBlock = cardRec.plan_metadata?.has_alternate_plan && (
            <div data-reel-block className="bg-[#111923] border border-white/10 rounded-[2px] p-3 flex items-start gap-2.5">
              <Layers className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" strokeWidth={1.5} />
              <div className="min-w-0">
                <span className="font-medium text-white block">
                  Plan option: {cardRec.plan_metadata.plan_type}
                </span>
                <p className="text-ink/90 leading-snug">
                  {cardRec.plan_metadata.plan_comparison_note}
                </p>
              </div>
            </div>
          );

          const whyBlock = (
            <div data-reel-block className="border-l-2 border-[#2f5bd8] pl-3 py-0.5 space-y-1">
              <span className="font-medium text-accent text-[11px] block">
                Why it fits
              </span>
              <p className="text-ink/90 leading-relaxed">{cardRec.why_this_deal}</p>
            </div>
          );

          const compromiseBlock = (
            <div data-reel-block className="border-l-2 border-negative/70 pl-3 py-0.5 space-y-1">
              <span className="font-medium text-negative text-[11px] block">
                Known compromise
              </span>
              <p className="text-ink/90 leading-relaxed">{cardRec.compromise}</p>
            </div>
          );

          const nextStepBlock = cardRec.next_step && (
            <div data-reel-block className="space-y-0.5 pt-0.5">
              <span className="font-medium text-secondary block text-[11px]">
                Next step
              </span>
              <p className="text-ink/90">{cardRec.next_step}</p>
            </div>
          );

          const highlightsBlock = cardRec.highlights.length > 0 && (
            <div data-reel-block className="space-y-1.5 pt-1">
              <span className="font-medium text-secondary block text-[11px]">
                Highlights
              </span>
              <div className="flex flex-wrap gap-1.5">
                {cardRec.highlights.map((h, i) => (
                  <span
                    key={i}
                    className="bg-[#111923] px-2 py-0.5 rounded-[2px] text-[11px] text-ink/80 border border-white/10"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          );

          const analystNoteBlock = cardRec.analyst_notes && (
            <p data-reel-block className="text-[11px] text-secondary pt-1">
              Analyst note: {cardRec.analyst_notes}
            </p>
          );

          return (
            <div className="flex-1 min-h-0 relative flex flex-col bg-panel">
              <div
                ref={isScrollable ? bodyScrollRef : undefined}
                className={`flex-1 min-h-0 p-4 text-xs ${
                  isWeb || isExpanded
                    ? "overflow-y-auto overscroll-contain"
                    : "overflow-hidden"
                } ${isWeb ? "" : "space-y-3"}`}
              >
                {isWeb ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    <div className="space-y-3">
                      {financialsBlock}
                      {debtSetupBlock}
                      {planBlock}
                      {highlightsBlock}
                      {analystNoteBlock}
                    </div>
                    <div className="space-y-3">
                      {whyBlock}
                      {compromiseBlock}
                      {nextStepBlock}
                    </div>
                  </div>
                ) : (
                  <>
                    {financialsBlock}
                    {debtSetupBlock}
                    {planBlock}
                    {whyBlock}
                    {compromiseBlock}
                    {nextStepBlock}
                    {highlightsBlock}
                    {analystNoteBlock}
                  </>
                )}

                {!isWeb && isScrollable && hasOverflow && !isExpanded && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setExpandedDealId(cardRec.deal_id)}
                      className="text-xs font-semibold text-accent hover:text-white inline-flex items-center gap-1 transition-colors"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                      View more
                    </button>
                  </div>
                )}

                {!isWeb && isExpanded && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setExpandedDealId(null)}
                      className="text-xs font-semibold text-accent hover:text-white inline-flex items-center gap-1 transition-colors"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                      Show less
                    </button>
                  </div>
                )}
              </div>

              {isScrollable && (
                <div className="shrink-0 px-4 pb-2.5 pt-1 bg-panel">
                  <button
                    type="button"
                    onClick={() => handleOpenFeedbackView(cardRec)}
                    className="w-full py-1.5 px-3 rounded-[2px] bg-[#111923] hover:bg-[#223648] border border-white/10 text-ink hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
                    View feedbacks
                  </button>
                </div>
              )}
            </div>
          );
        })()}

        {/* Sticky Bottom Reels Action Bar */}
        <div className="shrink-0 border-t border-line bg-[#171a21] px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => triggerReactionAndAdvance(cardRec, "down", -40)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[2px] bg-[#2a475e]/40 hover:bg-negative/20 border border-line hover:border-negative text-negative text-xs font-medium transition-colors"
            title="Dislike (or swipe left)"
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            Dislike
          </button>

          <button
            type="button"
            onClick={() => onOpenFeedbackModal(cardRec, "up")}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] text-secondary hover:text-white text-[11px] font-medium transition-colors"
            title="Add a Feedback"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-accent" />
            <span>Add a Feedback</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => triggerReactionAndAdvance(cardRec, "up", 40)}
            className="bg-[#2f5bd8] hover:bg-[#3b68e6] text-white border border-[#2f5bd8] rounded-[2px] flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold transition-colors"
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
    <div className="flex flex-col items-center justify-center w-full h-full min-h-0 py-2 md:py-0">
      {/* Minimal Vertical Up / Counter / Down Controls on the very right (desktop/tablet) */}
      <div className="hidden md:flex fixed right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 flex-col items-center gap-7">
        <button
          type="button"
          disabled={activeIndex === 0}
          onClick={() => goToIndex(activeIndex - 1, true)}
          className="p-1 text-ink hover:text-accent disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
          title="Previous deal (↑)"
          aria-label="Previous deal"
        >
          <ChevronUp className="w-6 h-6" />
        </button>

        <div className="font-mono text-xs text-accent text-center select-none">
          {activeIndex + 1}/{orderedDeals.length}
        </div>

        <button
          type="button"
          disabled={activeIndex >= orderedDeals.length - 1}
          onClick={() => goToIndex(activeIndex + 1, true)}
          className="p-1 text-ink hover:text-accent disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
          title="Next deal (↓)"
          aria-label="Next deal"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
      </div>

      {/* Main Reels Stage — clipPath clips vertical scroll cleanly while allowing horizontal swipes all the way left/right */}
      <div className="relative w-full h-full flex items-center justify-center min-h-0">
        <div
          ref={stageRef}
          style={{
            touchAction:
              expandedDealId === rec?.deal_id || feedbackViewDealId === rec?.deal_id
                ? "pan-y"
                : "none",
            clipPath:
              exitingCard?.exitType === "scroll-up" || exitingCard?.exitType === "scroll-down"
                ? "inset(0px -100vw 0px -100vw)"
                : "inset(-140px -100vw 0px -100vw)",
          }}
          className={`w-full ${
            reelViewport === "web" ? "max-w-[1100px]" : "max-w-[440px]"
          } h-full md:h-[calc(100dvh-135px)] min-h-[320px] max-h-[820px] relative transition-[max-width] duration-300 ease-out`}
        >
        {showIntroNotice && inventoryStatus && inventoryStatus !== "healthy_matches" && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#0d131a]/80 backdrop-blur-sm rounded-[2px]">
            <div
              className={`w-full ${
                reelViewport === "web" ? "max-w-[520px]" : "max-w-[380px]"
              } bg-[#16202d] border border-white/10 rounded-[2px] p-6 space-y-4 shadow-2xl`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-warning shrink-0" strokeWidth={1.5} />
                  <h4 className="text-sm font-medium text-white">
                    {inventoryStatus === "inventory_gap"
                      ? "No exact match in current inventory"
                      : "Help this client choose a market"}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIntroNotice(false)}
                  aria-label="Dismiss notice"
                  className="text-secondary hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {inventoryGapReason && (
                <p className="text-xs text-ink/90 leading-relaxed border-l-2 border-warning/70 pl-3">
                  {inventoryGapReason}
                </p>
              )}

              <p className="text-xs text-secondary leading-relaxed">
                We still got you covered — take a look around and swipe or scroll through the closest deals that might interest you.
              </p>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                {inventoryStatus === "undecided_client" && onExploreMarkets ? (
                  <button
                    type="button"
                    onClick={onExploreMarkets}
                    className="h-8 px-3 rounded-[2px] bg-[#111923] hover:bg-[#1e2d3d] border border-white/10 text-xs font-medium text-ink hover:text-white transition-colors"
                  >
                    Explore markets
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => setShowIntroNotice(false)}
                  className="h-8 px-4 rounded-[2px] bg-[#2f5bd8] hover:bg-[#3b68e6] text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Browse deals</span>
                  <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        )}
          {/* Left Side Big Minimal-Visibility Dislike Icon (placed far left of reel) */}
          {swipeDirection === "dislike" && (
            <div
              style={{ opacity: sideIconOpacity }}
              className="pointer-events-none absolute -left-40 md:-left-56 top-1/2 -translate-y-1/2 z-30 hidden sm:flex items-center justify-center rounded-[3px] border border-negative/50 bg-[#171a21]/80 p-5 transition-opacity duration-150"
            >
              <ThumbsDown className="w-16 h-16 text-negative stroke-[1.75]" />
            </div>
          )}

          {/* Right Side Big Minimal-Visibility Like Icon (placed far right of reel, Steam Recommended blue) */}
          {swipeDirection === "like" && (
            <div
              style={{ opacity: sideIconOpacity }}
              className="pointer-events-none absolute -right-40 md:-right-56 top-1/2 -translate-y-1/2 z-30 hidden sm:flex items-center justify-center rounded-[3px] border border-steam-blue/60 bg-[#1a4c6e]/70 p-5 transition-opacity duration-150"
            >
              <ThumbsUp className="w-16 h-16 text-accent stroke-[1.75]" />
            </div>
          )}

          {/* Mobile Side Indicators (pinned to outer edges when swiping) */}
          {swipeDirection === "dislike" && (
            <div
              style={{ opacity: sideIconOpacity }}
              className="pointer-events-none sm:hidden absolute left-2 top-1/2 -translate-y-1/2 z-30 rounded-[3px] border border-negative/50 bg-[#171a21]/85 p-3.5 transition-opacity duration-150"
            >
              <ThumbsDown className="w-10 h-10 text-negative stroke-[1.75]" />
            </div>
          )}
          {swipeDirection === "like" && (
            <div
              style={{ opacity: sideIconOpacity }}
              className="pointer-events-none sm:hidden absolute right-2 top-1/2 -translate-y-1/2 z-30 rounded-[3px] border border-steam-blue/60 bg-[#1a4c6e]/75 p-3.5 transition-opacity duration-150"
            >
              <ThumbsUp className="w-10 h-10 text-accent stroke-[1.75]" />
            </div>
          )}

          {/* Incoming / Active Card (rises from below or slides from top without blinking) */}
          <article
            key={rec.deal_id}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishSwipe}
            onPointerCancel={finishSwipe}
            style={{
              transform:
                enterFrom === "bottom"
                  ? "translateY(100%)"
                  : enterFrom === "top"
                  ? "translateY(-100%)"
                  : `translateX(${dragX}px) rotate(${dragX * 0.055}deg)`,
              opacity: 1,
              willChange: "transform",
              transition: isSwiping
                ? "none"
                : enterFrom !== null
                ? "none"
                : exitingCard?.exitType === "scroll-up" || exitingCard?.exitType === "scroll-down"
                ? "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
              touchAction: "pan-y",
            }}
            className={`relative z-10 h-full w-full rounded-none border border-black/25 bg-panel flex flex-col overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.45)] select-none ${
              isSwiping ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {renderCardInner(rec, true)}
          </article>

          {/* Exiting Card Layer */}
          {exitingCard && (
            <article
              style={{
                transform: exitingCard.animateOut
                  ? exitingCard.exitType === "swipe-right"
                    ? "translateX(calc(55vw + 260px)) rotate(16deg)"
                    : exitingCard.exitType === "swipe-left"
                    ? "translateX(calc(-55vw - 260px)) rotate(-16deg)"
                    : exitingCard.exitType === "scroll-up"
                    ? "translateY(-100%)"
                    : "translateY(100%)"
                  : exitingCard.exitType === "swipe-left" || exitingCard.exitType === "swipe-right"
                  ? `translateX(${exitingCard.startDragX}px) rotate(${
                      exitingCard.startDragX * 0.055
                    }deg)`
                  : "translateY(0%)",
                opacity:
                  exitingCard.animateOut &&
                  (exitingCard.exitType === "swipe-left" || exitingCard.exitType === "swipe-right")
                    ? 0.8
                    : 1,
                willChange: "transform, opacity",
                transition:
                  exitingCard.exitType === "scroll-up" || exitingCard.exitType === "scroll-down"
                    ? "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)"
                    : "transform 1100ms cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 1100ms ease-out",
              }}
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-none border border-black/25 bg-panel flex flex-col overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
            >
              {renderCardInner(exitingCard.deal, false)}
            </article>
          )}
        </div>
      </div>

    </div>
  );
}
