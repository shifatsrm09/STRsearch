"use client";

import "./portfolio.css";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  getClients,
  getClientDetail,
  getClientRecommendations,
  getClientMarketGuidance,
  postFeedback,
  resetDatabase,
  getDealFeedback,
  getAllMarketDeals,
  DealFeedbackEntry
} from "../../lib/api";
import {
  ClientSummary,
  ClientDetail,
  RecommendationResponse,
  RecommendationItem,
  MarketGuidanceResponse
} from "../../lib/types";
import {
  Building2,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Filter,
  Bed,
  Bath,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  Layers,
  MessageSquareQuote,
  ChevronDown,
  ChevronUp,
  X,
  Smartphone,
  Monitor,
  LayoutList,
  Settings,
  HelpCircle,
  Search
} from "lucide-react";
import { ShortlistReels } from "../../components/ShortlistReels";

export default function Home() {
  const router = useRouter();
  const [clients, setClients] = useState<ClientSummary[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("C-01");
  const [clientDetail, setClientDetail] = useState<ClientDetail | null>(null);
  const [recsData, setRecsData] = useState<RecommendationResponse | null>(null);
  const [marketGuidance, setMarketGuidance] = useState<MarketGuidanceResponse | null>(null);
  const [activeTab, setActiveTab] = useState<"shortlist" | "full_market" | "markets" | "exclusions" | "liked" | "how_it_works">("shortlist");
  const [fullMarketDeals, setFullMarketDeals] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Exclusions filter
  const [exclusionFilter, setExclusionFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showSearchSuggestions, setShowSearchSuggestions] = useState<boolean>(false);
  const [expandedExclusionId, setExpandedExclusionId] = useState<string | null>(null);
  const [showAllRecs, setShowAllRecs] = useState<boolean>(false);
  const [shortlistView, setShortlistView] = useState<"reels" | "list">("reels");
  const [reelViewport, setReelViewport] = useState<"mobile" | "web">("mobile");
  const [showPortfolio, setShowPortfolio] = useState<boolean>(false);
  const [showSidebar, setShowSidebar] = useState<boolean>(true);
  const [showSettingsMenu, setShowSettingsMenu] = useState<boolean>(false);

  // Feedback Modal State
  const [feedbackDeal, setFeedbackDeal] = useState<RecommendationItem | null>(null);
  const [feedbackReaction, setFeedbackReaction] = useState<"up" | "down">("up");
  const [feedbackComment, setFeedbackComment] = useState<string>("");
  const [isSubmittingFb, setIsSubmittingFb] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [viewFeedbackDeal, setViewFeedbackDeal] = useState<RecommendationItem | null>(null);
  const [dealFeedbackList, setDealFeedbackList] = useState<DealFeedbackEntry[]>([]);
  const [loadingDealFeedback, setLoadingDealFeedback] = useState<boolean>(false);

  const feedbackDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!feedbackDeal) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const dialog = feedbackDialogRef.current;
    const controls = () => Array.from(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), textarea') || []);
    controls()[0]?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmittingFb) setFeedbackDeal(null);
      if (event.key !== 'Tab') return;
      const items = controls();
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.removeEventListener('keydown', handleKey); previousFocus?.focus(); };
  }, [feedbackDeal, isSubmittingFb]);

  // Load clients on mount
  useEffect(() => {
    async function loadInitial() {
      try {
        const clientList = await getClients();
        setClients(clientList);
        if (clientList.length > 0) {
          setSelectedClientId(clientList[0].id);
        }
      } catch (err: unknown) {
        setError((err instanceof Error ? err.message : "") || "Failed to load clients");
      }
    }
    loadInitial();
  }, []);

  // Load selected client data
  useEffect(() => {
    if (!selectedClientId) return;
    async function loadClientData() {
      setLoading(true);
      setError(null);
      try {
        const [detail, recs, guidance, allDeals] = await Promise.all([
          getClientDetail(selectedClientId),
          getClientRecommendations(selectedClientId),
          getClientMarketGuidance(selectedClientId),
          getAllMarketDeals(selectedClientId),
        ]);
        setClientDetail(detail);
        setRecsData(recs);
        setMarketGuidance(guidance);
        setFullMarketDeals(allDeals);
      } catch (err: unknown) {
        setError((err instanceof Error ? err.message : "") || "Failed to load recommendation data");
      } finally {
        setLoading(false);
      }
    }
    loadClientData();
  }, [selectedClientId]);

  // Handle Feedback Submission
  const handleOpenFeedback = (deal: RecommendationItem, reaction: "up" | "down") => {
    setFeedbackDeal(deal);
    setFeedbackReaction(reaction);
    setFeedbackComment("");
  };

  const handleOpenViewFeedbacks = async (deal: RecommendationItem) => {
    setViewFeedbackDeal(deal);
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

  const handleSubmitFeedback = async () => {
    if (!feedbackDeal || !selectedClientId) return;
    setIsSubmittingFb(true);
    try {
      const res = await postFeedback({
        client_id: selectedClientId,
        deal_id: feedbackDeal.deal_id,
        reaction: feedbackReaction,
        comment: feedbackComment
      });

      setToastMessage(res.impact_summary);
      setTimeout(() => setToastMessage(null), 5000);

      // Refresh recommendations
      const updatedRecs = await getClientRecommendations(selectedClientId);
      const updatedDetail = await getClientDetail(selectedClientId);
      setRecsData(updatedRecs);
      setClientDetail(updatedDetail);
      setFeedbackDeal(null);
    } catch (err: unknown) {
      alert("Failed to submit feedback: " + (err instanceof Error ? err.message : "Please try again"));
    } finally {
      setIsSubmittingFb(false);
    }
  };

  const handleQuickReaction = async (deal: RecommendationItem, reaction: "up" | "down") => {
    if (!selectedClientId) return;

    const previousDetail = clientDetail;
    const optimisticEntry = {
      id: Date.now(),
      client_id: selectedClientId,
      deal_id: deal.deal_id,
      reaction,
      comment: "",
      created_at: new Date().toISOString().slice(0, 10),
    };

    // Optimistically update Liked counter immediately
    setClientDetail((prev) =>
      prev
        ? {
            ...prev,
            feedback_history: [...prev.feedback_history, optimisticEntry],
          }
        : prev
    );

    try {
      const res = await postFeedback({
        client_id: selectedClientId,
        deal_id: deal.deal_id,
        reaction,
        comment: ""
      });

      const actionLabel = reaction === "up" ? "Liked" : "Disliked";
      setToastMessage(`${actionLabel} ${deal.deal_id}. ${res.impact_summary}`);
      setTimeout(() => setToastMessage(null), 5000);

      const [updatedRecs, updatedDetail] = await Promise.all([
        getClientRecommendations(selectedClientId),
        getClientDetail(selectedClientId)
      ]);
      setRecsData(updatedRecs);
      setClientDetail(updatedDetail);
    } catch (err: unknown) {
      setClientDetail(previousDetail);
      alert("Failed to record reaction: " + (err instanceof Error ? err.message : "Please try again"));
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
        <div className="bg-panel border border-line text-negative p-6 rounded-xl max-w-md ">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> Couldn’t load the workspace
          </h2>
          <p className="mt-2 text-sm">{error}</p>
          <p className="mt-2 text-xs text-negative">The data service is unavailable. Try again in a moment.</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-negative text-white rounded-lg text-sm font-medium hover:bg-negative"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const primeDeals = recsData?.recommendations.slice(0, 3) || [];
  const remainingDeals = recsData?.recommendations.slice(3) || [];

  // Compute latest liked deals chronologically from client's feedback history
  const likedItems = (() => {
    if (!clientDetail?.feedback_history) return [];
    const latestByDeal = new Map<string, (typeof clientDetail.feedback_history)[number]>();
    for (const fb of clientDetail.feedback_history) {
      latestByDeal.set(fb.deal_id, fb);
    }
    const recsMap = new Map((recsData?.recommendations || []).map((r) => [r.deal_id, r]));
    const excMap = new Map((recsData?.excluded || []).map((e) => [e.deal_id, e]));
    return Array.from(latestByDeal.values())
      .filter((fb) => fb.reaction === "up")
      .map((fb) => ({
        feedback: fb,
        rec: recsMap.get(fb.deal_id) || null,
        excluded: excMap.get(fb.deal_id) || null,
      }));
  })();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesSearch = (item: { deal_id: string; address?: string | null; city?: string; state?: string; market_name?: string; highlights?: string[] }) => {
    if (!normalizedQuery) return true;
    const haystack = [item.deal_id, item.address || "", item.city || "", item.state || "", item.market_name || "", ...(item.highlights || [])].join(" ").toLowerCase();
    return haystack.includes(normalizedQuery);
  };
  const filteredShortlist = (recsData?.recommendations || []).filter(matchesSearch);
  const filteredFullMarket = fullMarketDeals.filter(matchesSearch);
  const searchSuggestions = normalizedQuery ? filteredFullMarket.slice(0, 6) : [];

  const filteredExclusions = recsData?.excluded.filter((ex) => {
    if (!matchesSearch(ex)) return false;
    if (exclusionFilter === "all") return true;
    if (exclusionFilter === "budget") return ex.rule_broken === "budget_exceeded";
    if (exclusionFilter === "avoid") return ex.rule_broken === "avoid_market";
    if (exclusionFilter === "bedrooms") return ex.rule_broken === "min_bedrooms" || ex.rule_broken === "unverified_bedrooms";
    if (exclusionFilter === "coc") return ex.rule_broken === "low_coc" || ex.rule_broken === "low_cash_flow";
    return true;
  }) || [];

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-transparent text-ink">
      {/* Toast Notification */}
      {toastMessage && (
        <div role="status" className="fixed bottom-6 right-6 z-50 bg-[#171a21] text-white px-5 py-3 rounded-[2px] shadow-xl flex items-center gap-3 border border-line animate-fade-in">
          <MessageSquareQuote className="w-5 h-5 text-accent" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Header (Steam #171a21 Charcoal-Navy Bar + Integrated Navigation & Portfolio Drawer) */}
      <header className="desk-header shrink-0 bg-[#171a21] border-b border-black/70 shadow-[0_4px_16px_rgba(0,0,0,0.65)] relative z-40">
        {/* Primary Steam Navbar Row */}
        <div className="w-full px-5 md:pl-5 md:pr-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Brand + 3-Bar Sidebar Toggle aligned inside the right wall of the w-72 (288px) sidebar */}
          <div className="flex items-center justify-between gap-3 md:w-[268px] md:pr-3">
            <div className="flex items-center gap-3">
              <img
                src="/str-search-lockup.svg"
                alt="STR Search"
                className="h-[34px] w-auto select-none"
              />
              <h1 className="text-[19px] font-bold text-white uppercase tracking-wider brand">
                STR Search
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowSidebar((prev) => !prev)}
              aria-expanded={showSidebar}
              aria-label="Toggle navigation sidebar"
              title={showSidebar ? "Hide sidebar" : "Show sidebar"}
              className="p-1 text-ink hover:text-white transition-colors"
            >
              <svg viewBox="0 0 20 20" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <line x1="2.5" y1="4.5" x2="17.5" y2="4.5" />
                <line x1="2.5" y1="10" x2="17.5" y2="10" />
                <line x1="2.5" y1="15.5" x2="17.5" y2="15.5" />
              </svg>
            </button>
          </div>

          {/* Right Controls: Reel Viewport Toggle + Client Selector + Client Portfolio Toggle */}
          {/* Center: Property Search Bar */}
          <div className="flex-1 flex justify-start pl-4 pr-2 min-w-[200px]">
            <div className="relative w-full max-w-sm">
              <div className="h-8 w-full flex items-center gap-2 bg-[#223648] px-3 rounded-[2px] border border-line">
                <Search className="w-3.5 h-3.5 text-secondary shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setShowSearchSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSearchSuggestions(false), 150)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    setShowSearchSuggestions(true);
                    if (val.trim() && activeTab !== "full_market") {
                      setActiveTab("full_market");
                    }
                  }}
                  placeholder="Search properties..."
                  aria-label="Search properties"
                  style={{ outline: "none", boxShadow: "none" }}
                  className="w-full bg-transparent text-xs text-white placeholder:text-secondary focus:outline-none focus-visible:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setShowSearchSuggestions(false);
                    }}
                    aria-label="Clear search"
                    className="text-secondary hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {showSearchSuggestions && normalizedQuery && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-[#16202d] border border-[#2a475e] rounded-[2px] shadow-2xl z-50 max-h-72 overflow-y-auto py-1">
                  {searchSuggestions.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-secondary">No matching properties</div>
                  ) : (
                    searchSuggestions.map((item) => (
                      <button
                        key={item.deal_id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSearchQuery(item.deal_id);
                          setShowSearchSuggestions(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-[#223648] flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            <span className="font-mono text-accent mr-1.5">{item.deal_id}</span>
                            {item.address || `${item.city} Property`}
                          </div>
                          <div className="text-[11px] text-secondary truncate">
                            {item.market_name}, {item.state}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-accent shrink-0">
                          {item.fit_score}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setReelViewport((prev) => (prev === "mobile" ? "web" : "mobile"))}
              aria-pressed={reelViewport === "web"}
              aria-label={reelViewport === "mobile" ? "Switch to Web View" : "Switch to Mobile View"}
              title={reelViewport === "mobile" ? "Switch to Web View (wider reels)" : "Switch to Mobile View (compact reels)"}
              className="w-8 h-8 bg-[#223648] hover:bg-raised border border-line rounded-[2px] text-white flex items-center justify-center transition-colors"
            >
              {reelViewport === "mobile" ? (
                <Smartphone className="w-4 h-4 text-accent" />
              ) : (
                <Monitor className="w-4 h-4 text-accent" />
              )}
            </button>

            <div className="h-8 flex items-center gap-2 bg-[#223648] px-1 rounded-[2px] border border-line">
              <label htmlFor="client-select" className="text-[11px] uppercase tracking-wider font-semibold text-secondary pl-1.5">
                Client
              </label>
              <select
                id="client-select"
                value={selectedClientId}
                onChange={(e) => { setSelectedClientId(e.target.value); setShowAllRecs(false); }}
                className="h-6 bg-[#171a21] text-xs font-semibold text-white border border-line rounded-[2px] px-2 focus:outline-none focus:ring-1 focus:ring-steam-blue"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id}: {c.name} ({c.main_focus.replaceAll("_", " ")})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowPortfolio((prev) => !prev)}
              aria-expanded={showPortfolio}
              className="h-8 bg-[#223648] hover:bg-raised border border-line rounded-[2px] text-white flex items-center gap-2 px-3 text-xs font-semibold transition-colors"
            >
              <span>Client Portfolio</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${
                  showPortfolio ? "rotate-180" : ""
                }`}
              />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSettingsMenu((prev) => !prev)}
                aria-expanded={showSettingsMenu}
                aria-label="Settings"
                title="Settings"
                className="w-8 h-8 bg-[#223648] hover:bg-raised border border-line rounded-[2px] text-white flex items-center justify-center transition-colors"
              >
                <Settings className="w-4 h-4 text-ink" />
              </button>

              {showSettingsMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-44 bg-[#16202d] border border-[#2a475e] rounded-[2px] shadow-2xl z-50 py-1">
                  <button
                    type="button"
                    onClick={async () => {
                      setShowSettingsMenu(false);
                      try {
                        const res = await resetDatabase();
                        const [detail, recs, guidance] = await Promise.all([
                          getClientDetail(selectedClientId),
                          getClientRecommendations(selectedClientId),
                          getClientMarketGuidance(selectedClientId),
                        ]);
                        setClientDetail(detail);
                        setRecsData(recs);
                        setMarketGuidance(guidance);
                        setToastMessage(res.message);
                      } catch (err: unknown) {
                        setError((err instanceof Error ? err.message : "") || "Failed to reset database");
                      }
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-ink hover:bg-[#223648] hover:text-white transition-colors"
                  >
                    Reset DATABASE
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSettingsMenu(false);
                      setShowPortfolio(false);
                      router.push("/");
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-negative hover:bg-[#223648] transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Client Portfolio Drawer inside Navbar */}
        {clientDetail && showPortfolio && (
          <div role="region" aria-label="Client portfolio" className="portfolio-drawer absolute left-0 right-0 top-full z-50 max-h-[75vh] overflow-y-auto">
            <div className="portfolio-content max-w-[1440px] mx-auto px-6 py-5 space-y-4">
              <div className="portfolio-toolbar"><span>Client portfolio</span><button type="button" onClick={() => setShowPortfolio(false)} aria-label="Close client portfolio"><X className="w-4 h-4" /></button></div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-line pb-3">
                    <div>
                      {/* Center: Property Search Bar */}
          <div className="flex-1 flex justify-start pl-4 pr-2 min-w-[200px]">
            <div className="relative w-full max-w-sm">
              <div className="h-8 w-full flex items-center gap-2 bg-[#223648] px-3 rounded-[2px] border border-line">
                <Search className="w-3.5 h-3.5 text-secondary shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setShowSearchSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSearchSuggestions(false), 150)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    setShowSearchSuggestions(true);
                    if (val.trim() && activeTab !== "full_market") {
                      setActiveTab("full_market");
                    }
                  }}
                  placeholder="Search properties..."
                  aria-label="Search properties"
                  style={{ outline: "none", boxShadow: "none" }}
                  className="w-full bg-transparent text-xs text-white placeholder:text-secondary focus:outline-none focus-visible:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setShowSearchSuggestions(false);
                    }}
                    aria-label="Clear search"
                    className="text-secondary hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {showSearchSuggestions && normalizedQuery && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-[#16202d] border border-[#2a475e] rounded-[2px] shadow-2xl z-50 max-h-72 overflow-y-auto py-1">
                  {searchSuggestions.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-secondary">No matching properties</div>
                  ) : (
                    searchSuggestions.map((item) => (
                      <button
                        key={item.deal_id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSearchQuery(item.deal_id);
                          setShowSearchSuggestions(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-[#223648] flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            <span className="font-mono text-accent mr-1.5">{item.deal_id}</span>
                            {item.address || `${item.city} Property`}
                          </div>
                          <div className="text-[11px] text-secondary truncate">
                            {item.market_name}, {item.state}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-accent shrink-0">
                          {item.fit_score}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
                        <h2 className="text-2xl font-medium text-white">{clientDetail.name}</h2>
                        <span className="px-2 py-0.5 rounded-[2px] text-xs font-semibold bg-raised text-accent border border-line">
                          {clientDetail.main_focus.replaceAll("_", " ")}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-[2px] text-xs font-semibold border ${
                            clientDetail.budget_flexibility === "flexible"
                              ? "bg-[#171a21] text-secondary border-line"
                              : "bg-raised text-secondary border-line"
                          }`}
                        >
                          {clientDetail.budget_flexibility === "flexible" ? "10% budget flexibility" : "Fixed budget"}
                        </span>
                      </div>
                      <p className="text-xs text-secondary mt-1">
                        Onboarded {clientDetail.onboarded_at || "Recent"} • {clientDetail.min_bedrooms} bedrooms minimum •{" "}
                        {(clientDetail.down_payment_pct * 100).toFixed(0)}% down • Co-host:{" "}
                        {(clientDetail.cohost_fee_pct * 100).toFixed(0)}%
                      </p>
                    </div>

                    <div className="flex items-center gap-6 text-right">
                      <div>
                        <div className="text-xs text-secondary font-medium">Cash budget</div>
                        <div className="text-xl font-medium text-white money">
                          ${clientDetail.budget.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                      {clientDetail.budget_flexibility === "flexible" && (
                        <div>
                          <div className="text-xs text-secondary font-medium">With flexibility</div>
                          <div className="text-xl font-medium text-white money">
                            ${(clientDetail.budget * 1.1).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Structured Constraints Grid */}
                  <div className="portfolio-facts grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="bg-[#111923] p-3 rounded-[2px] border border-line">
                      <span className="font-medium text-secondary text-xs block mb-1">
                        Target markets
                      </span>
                      <span className="text-ink font-medium">
                        {clientDetail.market_preferences.length > 0
                          ? clientDetail.market_preferences.join(", ")
                          : "No specific market (Open to all)"}
                      </span>
                      {clientDetail.avoid_markets.length > 0 && (
                        <div className="mt-1 text-negative">
                          <span className="font-semibold">Avoids: </span>
                          {clientDetail.avoid_markets.join(", ")}
                        </div>
                      )}
                    </div>

                    <div className="bg-[#111923] p-3 rounded-[2px] border border-line">
                      <span className="font-medium text-secondary text-xs block mb-1">
                        Preferred settings
                      </span>
                      <div className="space-y-0.5 text-ink">
                        {Object.entries(clientDetail.setting_rank)
                          .sort(([, a], [, b]) => a - b)
                          .map(([setting, rank]) => (
                            <div key={setting} className="flex justify-between">
                              <span className="capitalize">{setting.replaceAll("_", " ")}:</span>
                              <span className="font-medium text-white">#{rank}</span>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="bg-[#111923] p-3 rounded-[2px] border border-line">
                      <span className="font-medium text-secondary text-xs block mb-1">
                        Client notes
                      </span>
                      <p className="text-ink">
                        &ldquo;{clientDetail.notes || "Standard profile completed."}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Evidence-Linked Preferences Panel ("What we’ve learned") */}
                  {recsData && recsData.learned_preferences.length > 0 && (
                    <div className="evidence-panel border-t border-line pt-3 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-medium text-secondary">
                        <MessageSquareQuote className="w-4 h-4 text-accent" />
                        What we’ve learned
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        {recsData.learned_preferences.map((lp, idx) => (
                          <div key={idx} className="evidence-note text-ink space-y-1">
                            <div className="flex items-center justify-between font-semibold text-white">
                              <span className="capitalize">{lp.topic.replaceAll("_", " ")}</span>
                              <span className="text-xs text-secondary">{(lp.source || "Client conversation").replace(/^call_/, "Call · ").replace(/^feedback_/, "Feedback · ").replaceAll("_", " ")}</span>
                            </div>
                            <p className="text-secondary">&ldquo;{lp.quote}&rdquo;</p>
                            <p className="portfolio-effect">→ {lp.effect}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
        )}
      </header>

      {/* Workspace Shell: Left Sidebar + Main Content */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        {/* Left Navigation Sidebar (288px width, slides smoothly and pushes main content) */}
        <aside
          aria-label="Primary views"
          aria-hidden={!showSidebar}
          className={`shrink-0 bg-[#171a21]/95 overflow-hidden transition-[width,height,opacity,border-color] duration-300 ease-out ${
            showSidebar
              ? "w-full md:w-72 border-b md:border-b-0 md:border-r border-[#2a475e] opacity-100"
              : "h-0 md:h-auto w-full md:w-0 border-0 opacity-0 pointer-events-none"
          }`}
        >
          <div className="w-full md:w-72 px-5 py-3 md:py-6 flex md:flex-col gap-2.5 overflow-x-auto md:overflow-x-visible">
          <span className="hidden md:block text-xs font-semibold uppercase tracking-wider text-secondary px-3 pb-2">
            Views
          </span>

          <button
            type="button"
            onClick={() => setActiveTab("shortlist")}
            className={`px-3.5 py-2.5 rounded-[2px] flex items-center justify-between gap-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === "shortlist"
                ? "bg-[#223648] border-b-2 md:border-b-0 md:border-l-2 border-steam-blue text-white"
                : "text-ink hover:bg-[#1e2d3d] hover:text-white border-b-2 md:border-b-0 md:border-l-2 border-transparent"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <CheckCircle2 className={`w-5 h-5 ${activeTab === "shortlist" ? "text-accent" : "text-secondary"}`} />
              <span>Shortlist</span>
            </span>
            <span className="font-mono text-[13px] text-accent">
              {recsData?.recommendations.length || 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("markets")}
            className={`px-3.5 py-2.5 rounded-[2px] flex items-center justify-between gap-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === "markets"
                ? "bg-[#223648] border-b-2 md:border-b-0 md:border-l-2 border-steam-blue text-white"
                : "text-ink hover:bg-[#1e2d3d] hover:text-white border-b-2 md:border-b-0 md:border-l-2 border-transparent"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Compass className={`w-5 h-5 ${activeTab === "markets" ? "text-accent" : "text-secondary"}`} />
              <span>Explore market</span>
            </span>
            <span className="font-mono text-[13px] text-accent">
              {marketGuidance?.guidance.length || 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("exclusions")}
            className={`px-3.5 py-2.5 rounded-[2px] flex items-center justify-between gap-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === "exclusions"
                ? "bg-[#223648] border-b-2 md:border-b-0 md:border-l-2 border-steam-blue text-white"
                : "text-ink hover:bg-[#1e2d3d] hover:text-white border-b-2 md:border-b-0 md:border-l-2 border-transparent"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Filter className={`w-5 h-5 ${activeTab === "exclusions" ? "text-accent" : "text-secondary"}`} />
              <span>Exclusion</span>
            </span>
            <span className="font-mono text-[13px] text-accent">
              {recsData?.excluded.length || 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("full_market")}
            className={`px-3.5 py-2.5 rounded-[2px] flex items-center justify-between gap-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === "full_market"
                ? "bg-[#223648] border-b-2 md:border-b-0 md:border-l-2 border-steam-blue text-white"
                : "text-ink hover:bg-[#1e2d3d] hover:text-white border-b-2 md:border-b-0 md:border-l-2 border-transparent"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Building2 className={`w-5 h-5 ${activeTab === "full_market" ? "text-accent" : "text-secondary"}`} />
              <span>Full Market</span>
            </span>
            <span className="font-mono text-[13px] text-accent">
              {fullMarketDeals.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("liked")}
            className={`px-3.5 py-2.5 rounded-[2px] flex items-center justify-between gap-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === "liked"
                ? "bg-[#223648] border-b-2 md:border-b-0 md:border-l-2 border-steam-blue text-white"
                : "text-ink hover:bg-[#1e2d3d] hover:text-white border-b-2 md:border-b-0 md:border-l-2 border-transparent"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <ThumbsUp className={`w-5 h-5 ${activeTab === "liked" ? "text-accent" : "text-secondary"}`} />
              <span>Liked</span>
            </span>
            <span className="font-mono text-[13px] text-accent">
              {likedItems.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("how_it_works")}
            className={`px-3.5 py-2.5 rounded-[2px] flex items-center justify-between gap-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === "how_it_works"
                ? "bg-[#223648] border-b-2 md:border-b-0 md:border-l-2 border-steam-blue text-white"
                : "text-ink hover:bg-[#1e2d3d] hover:text-white border-b-2 md:border-b-0 md:border-l-2 border-transparent"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <HelpCircle className={`w-5 h-5 ${activeTab === "how_it_works" ? "text-accent" : "text-secondary"}`} />
              <span>How it works?</span>
            </span>
          </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main
          className={`desk-main flex-1 min-w-0 min-h-0 w-full transition-all duration-300 ease-out ${
            (activeTab === "shortlist" || activeTab === "full_market") && shortlistView === "reels"
              ? "overflow-hidden !py-0 flex flex-col justify-center"
              : "overflow-y-auto py-4"
          }`}
        >
        <div className={`w-full max-w-[1440px] mx-auto px-6 ${(activeTab === "shortlist" || activeTab === "full_market") && shortlistView === "reels" ? "" : "space-y-4"}`}>
        {loading && <div role="status" className="loading-state">Loading client workspace…</div>}
        <div hidden={loading} className={(activeTab === "shortlist" || activeTab === "full_market") && shortlistView === "reels" ? "w-full" : "space-y-4"}>

        {/* Inventory Status Banner (Honest Inventory Gaps) */}
        {recsData && recsData.inventory_status !== "healthy_matches" && (
          <div
            className={`p-4 rounded-xl border flex items-start gap-3  ${
              recsData.inventory_status === "inventory_gap"
                ? "bg-panel border-line text-warning"
                : "bg-raised border-line text-accent"
            }`}
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-warning" />
            <div className="space-y-1">
              <h3 className="font-medium text-sm">
                {recsData.inventory_status === "inventory_gap" ? "No strong match in current inventory" : "Help this client choose a market"}
              </h3>
              <p className="text-xs leading-relaxed">{recsData.inventory_gap_reason}</p>
              {recsData.inventory_status === "undecided_client" && (
                <button
                  onClick={() => setActiveTab("markets")}
                  className="mt-2 text-xs font-semibold text-accent hover:text-accent flex items-center gap-1"
                >
                  Explore suitable markets <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 1 & 1B: SHORTLIST / FULL MARKET */}
        {(activeTab === "shortlist" || activeTab === "full_market") && (
          <div className="space-y-2">
            <div className="fixed right-4 sm:right-8 top-[88px] z-30 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider">
              <span className="text-secondary mr-1">Viewing</span>
              <button
                type="button"
                onClick={() => setShortlistView("reels")}
                className={`px-2.5 py-1 rounded-[2px] flex items-center gap-1.5 transition-colors ${
                  shortlistView === "reels"
                    ? "bg-[#2f5bd8] text-white"
                    : "bg-[#223648] text-ink hover:bg-raised"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Reels
              </button>
              <button
                type="button"
                onClick={() => setShortlistView("list")}
                className={`px-2.5 py-1 rounded-[2px] flex items-center gap-1.5 transition-colors ${
                  shortlistView === "list"
                    ? "bg-[#2f5bd8] text-white"
                    : "bg-[#223648] text-ink hover:bg-raised"
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" />
                List
              </button>
            </div>

            {activeTab === "shortlist" && filteredShortlist.length === 0 && !loading && <div className="empty-state"><h4>{searchQuery ? "No matching properties" : "No eligible properties"}</h4><p>{searchQuery ? "Try a different address, deal ID, city, or market." : "Review exclusions or explore markets to plan your next conversation."}</p></div>}

            {shortlistView === "reels" && (activeTab === "full_market" ? filteredFullMarket.length > 0 : filteredShortlist.length > 0) ? (
              <ShortlistReels
                recommendations={activeTab === "full_market" ? filteredFullMarket : filteredShortlist}
                onSwipeReaction={handleQuickReaction}
                onOpenFeedbackModal={handleOpenFeedback}
                onOpenViewFeedbacks={handleOpenViewFeedbacks}
                reelViewport={reelViewport}
              />
            ) : (
              <div className="space-y-5 pt-12">
                {(activeTab === "full_market" ? filteredFullMarket : filteredShortlist).map((rec) => (
                <div
                  key={rec.deal_id}
                  className="deal-card bg-panel rounded-xl border p-6 space-y-4"
                  style={{ background: "#16202d", borderColor: "#343b45" }}
                >
                  {/* Card Header */}
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 border-b border-line pb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="deal-reference text-muted text-xs font-mono">
                          #{rec.rank} — {rec.deal_id}
                        </span>
                        <span className="property-address text-ink font-medium text-lg">
                          {rec.address}, {rec.city}, {rec.state}
                        </span>
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-raised text-ink">
                          {rec.market_name}
                        </span>
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-raised text-accent capitalize">
                          {rec.setting.replaceAll("_", " ")}
                        </span>
                        {rec.turnkey && (
                          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-panel text-positive border border-line">
                            Turnkey
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted mt-1">
                        <span className="flex items-center gap-1">
                          <Bed className="w-4 h-4" /> {rec.bedrooms} Beds
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="w-4 h-4" /> {rec.baths} Baths
                        </span>
                        {rec.lot_acres && <span>{rec.lot_acres} Acres</span>}
                        <span>Purchase price: ${rec.purchase_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-xs text-muted font-medium">Ranking score</div>
                        <div className="text-xl font-medium text-accent">{rec.fit_score}</div>
                      </div>
                      <div className="flex items-center gap-1.5 pl-2 border-l border-line">
                        <button
                          onClick={() => handleOpenFeedback(rec, "up")}
                          className="p-2 rounded-lg bg-raised hover:bg-panel text-secondary hover:text-positive transition-colors"
                          title="Record Interested"
                        >
                          <ThumbsUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenFeedback(rec, "down")}
                          className="p-2 rounded-lg bg-raised hover:bg-panel text-secondary hover:text-negative transition-colors"
                          title="Record Not a fit"
                        >
                          <ThumbsDown className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Dual Plan Banner if present (e.g. D-126 vs D-116) */}
                  {rec.plan_metadata && rec.plan_metadata.has_alternate_plan && (
                    <div className="bg-raised/70 border border-line rounded-lg p-3 text-xs text-accent flex items-start gap-3">
                      <Layers className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="font-medium text-accent block">
                          Renovation option · {rec.plan_metadata.plan_type}
                        </span>
                        <p className="text-secondary leading-relaxed">{rec.plan_metadata.plan_comparison_note}</p>
                      </div>
                    </div>
                  )}

                  {/* Financial Underwriting Grid */}
                  <div className="financial-grid grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4 bg-canvas p-4 rounded-lg border border-line text-xs">
                    <div>
                      <span className="text-muted block">Cash needed</span>
                      <span className="font-medium text-ink text-xl money">
                        ${rec.financials.cash_needed.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted block">Annual debt service</span>
                      <span className="font-semibold text-ink">
                        ${rec.financials.debt_service.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr
                      </span>
                    </div>

                    <div>
                      <span className="text-muted block">Setup incl. 10% buffer</span>
                      <span className="font-semibold text-ink">
                        ${rec.financials.setup_with_buffer.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </span>
                    </div>

                    <div>
                      <span className="text-muted block">Annual cash flow · mid</span>
                      <span className="font-medium text-accent text-xl money">
                        ${rec.financials.cash_flow.mid.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr
                      </span>
                    </div>

                    <div>
                      <span className="text-muted block">CoC · low / mid / high</span>
                      <span className="font-medium text-ink">
                        {(rec.financials.coc.low * 100).toFixed(1)}% /{" "}
                        <span className="text-positive">{(rec.financials.coc.mid * 100).toFixed(1)}%</span> /{" "}
                        {(rec.financials.coc.high * 100).toFixed(1)}%
                      </span>
                    </div>

                    <div>
                      <span className="text-muted block">Year-one tax estimate</span>
                      <span className="font-semibold text-ink">
                        ${rec.financials.est_year1_tax_savings.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>

                  {/* Qualitative Explanations */}
                  <div className="deal-reasons grid grid-cols-1 md:grid-cols-3 gap-4 text-sm pt-1">
                    <div className="bg-panel/50 border border-line p-3 rounded-lg">
                      <span className="font-medium text-positive block mb-0.5">Why it fits</span>
                      <p className="text-ink leading-relaxed">{rec.why_this_deal}</p>
                    </div>

                    <div className="bg-panel/50 border border-line p-3 rounded-lg">
                      <span className="font-medium text-warning block mb-0.5">The tradeoff</span>
                      <p className="text-ink leading-relaxed">{rec.compromise}</p>
                    </div>

                    <div className="bg-raised/70 border border-line p-3 rounded-lg">
                      <span className="font-medium text-ink block mb-0.5">Next step</span>
                      <p className="text-secondary leading-relaxed">{rec.next_step}</p>
                    </div>
                  </div>

                  {/* Highlights / Evidence Tags */}
                  {rec.highlights.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap text-xs text-secondary pt-1">
                      <span className="font-semibold text-secondary">Highlights:</span>
                      {rec.highlights.map((h, i) => (
                        <span key={i} className="bg-raised px-2 py-0.5 rounded text-secondary border border-line">
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: EXPLORE MARKETS (FOR UNDECIDED CLIENTS) */}
        {activeTab === "markets" && marketGuidance && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-medium text-ink">
                Market guide for {marketGuidance.client_name}
              </h3>
              <p className="text-xs text-muted">
                Matches the client’s #{clientDetail?.setting_rank[marketGuidance.target_setting] || 1} setting choice (
                {marketGuidance.target_setting.replaceAll("_", " ")}) against active inventory and financial viability.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {marketGuidance.guidance.map((mg) => (
                <div
                  key={mg.market_id}
                  className={`bg-panel rounded-xl border p-4  space-y-3 ${
                    mg.eligible_deal_count > 0 ? "border-line" : "border-line/60 opacity-80"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-ink text-xl money">
                        {mg.market_name}, {mg.state}
                      </h4>
                      <span className="text-xs text-muted capitalize">{mg.setting.replaceAll("_", " ")}</span>
                    </div>

                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        mg.eligible_deal_count > 0
                          ? "bg-panel text-positive"
                          : "bg-raised text-secondary"
                      }`}
                    >
                      {mg.eligible_deal_count} Eligible
                    </span>
                  </div>

                  <p className="text-xs text-secondary line-clamp-2">
                    <span className="font-medium text-secondary">Traveler: </span>
                    {mg.typical_traveler}
                  </p>

                  <div className="text-xs bg-canvas p-2 rounded border border-line space-y-1">
                    <div className="flex justify-between text-secondary">
                      <span>Annual appreciation</span>
                      <span className="font-medium">{(mg.annual_appreciation * 100).toFixed(2)}%</span>
                    </div>
                    {mg.top_deal_id && (
                      <div className="flex justify-between text-secondary">
                        <span>Top eligible deal</span>
                        <span className="font-medium text-accent">{mg.top_deal_id}</span>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-ink leading-snug">
                    <span className="font-medium text-ink block mb-0.5">Market fit</span>
                    {mg.fit_assessment}
                  </div>

                  {mg.recommended_question && (
                    <div className="text-xs bg-raised/70 p-3 rounded border border-line text-accent">
                      <span className="font-medium text-accent block mb-0.5">Ask on your next call</span>
                      &ldquo;{mg.recommended_question}&rdquo;
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: EXCLUSIONS AUDIT */}
        {activeTab === "exclusions" && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-medium text-ink">
                  Excluded deals ({recsData?.excluded.length} filtered out)
                </h3>
                <p className="text-xs text-muted">
                  Review the financial or client constraint behind each exclusion.
                </p>
              </div>

              {/* Exclusion Filter Tabs */}
              <div className="flex items-center gap-1.5 bg-raised p-1 rounded-lg border border-line text-xs font-semibold">
                {["all", "budget", "avoid", "bedrooms", "coc"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setExclusionFilter(f)}
                    className={`px-2.5 py-1 rounded capitalize transition-colors ${
                      exclusionFilter === f ? "bg-panel text-ink " : "text-secondary hover:text-ink"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Excluded List */}
            <div className="space-y-2.5">
              {filteredExclusions.map((ex) => {
                const fullDeal = fullMarketDeals.find((d) => d.deal_id === ex.deal_id);
                const isExpanded = expandedExclusionId === ex.deal_id;
                return (
                <div
                  key={ex.deal_id}
                  className={`bg-panel rounded-lg border p-4 text-xs space-y-3 ${
                    ex.status === "needs_verification" ? "border-line bg-panel/30" : "border-line"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink">{ex.deal_id}</span>
                      <span className="text-secondary">
                        {ex.address || "Address pending"}, {ex.city}, {ex.state} ({ex.market_name})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium  ${
                          ex.status === "needs_verification"
                            ? "bg-panel text-warning border border-line"
                            : "bg-panel text-negative border border-line"
                        }`}
                      >
                        {ex.rule_broken.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="text-secondary">{ex.rule_explanation}</p>
                    {ex.projected_specs && (
                      <p className="text-warning font-medium text-xs">
                        Listing note: {ex.projected_specs}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-right flex-shrink-0">
                    <div>
                      <span className="text-muted block text-xs">Purchase price</span>
                      <span className="font-semibold text-ink">${ex.purchase_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
                    </div>
                    {ex.calculated_cash_needed && (
                      <div>
                        <span className="text-muted block text-xs">Cash needed</span>
                        <span className="font-semibold text-ink">
                          ${ex.calculated_cash_needed.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedExclusionId(isExpanded ? null : ex.deal_id)}
                      className="px-2.5 py-1.5 rounded-[2px] bg-[#223648] hover:bg-raised border border-line text-accent text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{isExpanded ? "Show less" : "View more"}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  </div>

                  {isExpanded && fullDeal && (
                    <div className="border-t border-line pt-4 space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-muted block">Setup incl. 10% buffer</span>
                          <span className="font-semibold text-ink">
                            ${fullDeal.financials.setup_with_buffer.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted block">Annual cash flow · mid</span>
                          <span className="font-medium text-accent text-base money">
                            ${fullDeal.financials.cash_flow.mid.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr
                          </span>
                        </div>
                        <div>
                          <span className="text-muted block">CoC · low / mid / high</span>
                          <span className="font-medium text-ink">
                            {(fullDeal.financials.coc.low * 100).toFixed(1)}% /{" "}
                            <span className="text-positive">{(fullDeal.financials.coc.mid * 100).toFixed(1)}%</span> /{" "}
                            {(fullDeal.financials.coc.high * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div>
                          <span className="text-muted block">Year-one tax estimate</span>
                          <span className="font-semibold text-ink">
                            ${fullDeal.financials.est_year1_tax_savings.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                      </div>

                      <div className="deal-reasons grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="bg-panel/50 border border-line p-3 rounded-lg">
                          <span className="font-medium text-positive block mb-0.5">Why it fits</span>
                          <p className="text-ink leading-relaxed">{fullDeal.why_this_deal}</p>
                        </div>
                        <div className="bg-panel/50 border border-line p-3 rounded-lg">
                          <span className="font-medium text-warning block mb-0.5">The tradeoff</span>
                          <p className="text-ink leading-relaxed">{fullDeal.compromise}</p>
                        </div>
                        <div className="bg-raised/70 border border-line p-3 rounded-lg">
                          <span className="font-medium text-ink block mb-0.5">Next step</span>
                          <p className="text-secondary leading-relaxed">{fullDeal.next_step}</p>
                        </div>
                      </div>

                      {fullDeal.highlights.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap text-xs text-secondary">
                          <span className="font-semibold text-secondary">Highlights:</span>
                          {fullDeal.highlights.map((h, i) => (
                            <span key={i} className="bg-raised px-2 py-0.5 rounded text-secondary border border-line">
                              {h}
                            </span>
                          ))}
                        </div>
                      )}

                      {fullDeal.analyst_notes && (
                        <p className="text-xs text-secondary italic">Analyst note: {fullDeal.analyst_notes}</p>
                      )}

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
                        <button
                          type="button"
                          onClick={() => handleQuickReaction(fullDeal, "down")}
                          className="px-3 py-1.5 rounded-[2px] bg-[#2a475e]/40 hover:bg-negative/20 border border-line hover:border-negative text-negative text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                          Dislike
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenFeedback(fullDeal, "up")}
                          className="px-3 py-1.5 rounded-[2px] bg-[#223648] hover:bg-raised border border-line text-ink hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <MessageSquareQuote className="w-3.5 h-3.5 text-accent" />
                          Add a Feedback
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickReaction(fullDeal, "up")}
                          className="px-3.5 py-1.5 rounded-[2px] bg-[#2f5bd8] hover:bg-[#3b68e6] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          Like
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: LIKED PROPERTIES */}
        {activeTab === "liked" && clientDetail && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-medium text-white">
                Liked properties for {clientDetail.name} ({likedItems.length})
              </h3>
              <p className="text-xs text-secondary">
                Shows every deal whose latest reaction from {clientDetail.name} is positive.
              </p>
            </div>

            {likedItems.length === 0 ? (
              <div className="empty-state">
                <h4>No liked properties yet</h4>
                <p>Swipe right or click Like on any property in the Shortlist.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {likedItems.map(({ feedback, rec, excluded }) => {
                  const title =
                    rec?.address || excluded?.address || `Deal ${feedback.deal_id}`;
                  const location = rec
                    ? `${rec.city}, ${rec.state} (${rec.market_name})`
                    : excluded
                    ? `${excluded.city}, ${excluded.state} (${excluded.market_name})`
                    : "";

                  return (
                    <div
                      key={feedback.deal_id}
                      className="bg-panel border border-line rounded-[2px] p-4 space-y-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-semibold text-accent">
                              {feedback.deal_id}
                            </span>
                            {rec && (
                              <span className="px-1.5 py-0.5 rounded-[2px] bg-[#1a9fff]/20 border border-steam-blue/50 font-mono text-[10px] text-white">
                                #{rec.rank} · Fit {rec.fit_score}
                              </span>
                            )}
                            {excluded && (
                              <span className="px-1.5 py-0.5 rounded-[2px] bg-negative/15 border border-negative/40 text-[10px] text-negative">
                                Excluded ({excluded.rule_broken.replaceAll("_", " ")})
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-medium text-white mt-1">{title}</h4>
                          {location && <p className="text-secondary text-[11px]">{location}</p>}
                        </div>
                        {feedback.created_at && (
                          <span className="text-[10px] font-mono text-muted shrink-0">
                            {feedback.created_at}
                          </span>
                        )}
                      </div>

                      {rec && (
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-line/60">
                          <div>
                            <span className="text-[10px] text-secondary block">Cash needed</span>
                            <span className="font-mono font-semibold text-white">
                              ${rec.financials.cash_needed.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-secondary block">Mid CoC</span>
                            <span className="font-mono font-semibold text-positive">
                              {(rec.financials.coc.mid * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      )}

                      {feedback.comment && (
                        <p className="text-ink italic text-[11px] border-l-2 border-steam-blue pl-2">
                          &ldquo;{feedback.comment}&rdquo;
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {/* TAB 5: HOW IT WORKS? (PART A & PART B) */}
        {activeTab === "how_it_works" && (
          <div className="space-y-4">
          <div className="bg-panel border border-line rounded-[2px] p-6 space-y-5">
            <div className="border-b border-line pb-4 space-y-1">
              <h2 className="text-base font-semibold text-white">
                How Part A Underwriting Works
              </h2>
              <p className="text-xs text-secondary">
                Deterministic formulas used in <span className="font-mono text-ink">deal_math.py</span> for every client–property pair.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  1. Setup &amp; Cash Needed
                </h3>
                <div className="bg-[#111923] border border-line rounded-[2px] p-3 font-mono text-xs text-ink space-y-1">
                  <div>Setup (+10% buf) = sum(setup_items) × 1.10</div>
                  <div>Cash Needed = (Price × Down Payment %) + (Price × Closing Cost %) + Setup (+10% buf)</div>
                </div>
                <p className="text-xs text-secondary">
                  Includes a 10% buffer on all setup/renovation items plus client down payment and deal closing costs.
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  2. Loan &amp; Annual Debt Service
                </h3>
                <div className="bg-[#111923] border border-line rounded-[2px] p-3 font-mono text-xs text-ink space-y-1">
                  <div>Loan Amount = Price × (1 - Down Payment %)</div>
                  <div>r = Annual Rate / 12, n = 360 months (30 yr)</div>
                  <div>Monthly Pmt = Loan × [r(1 + r)^n] / [(1 + r)^n - 1]</div>
                  <div>Annual Debt Service = Monthly Pmt × 12</div>
                </div>
                <p className="text-xs text-secondary">
                  Fixed-rate 30-year amortizing mortgage with 12 monthly payments per year.
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  3. Cash Flow &amp; Cash-on-Cash (Low / Mid / High)
                </h3>
                <div className="bg-[#111923] border border-line rounded-[2px] p-3 font-mono text-xs text-ink space-y-1">
                  <div>Cash Flow = Revenue - Annual OpEx - (Revenue × Cohost Fee %) - Annual Debt Service</div>
                  <div>CoC = Cash Flow / Cash Needed</div>
                </div>
                <p className="text-xs text-secondary">
                  Computed independently for Low, Mid, and High revenue scenarios.
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  4. Year 1 Tax Shield &amp; Tax ROI
                </h3>
                <div className="bg-[#111923] border border-line rounded-[2px] p-3 font-mono text-xs text-ink space-y-1">
                  <div>Tax ROI = Est. Year 1 Tax Savings / Cash Needed</div>
                </div>
                <p className="text-xs text-secondary">
                  Measures Year 1 depreciation/tax-shield benefit relative to upfront cash invested.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-panel border border-line rounded-[2px] p-6 space-y-5 mt-4">
            <div className="border-b border-line pb-4 space-y-1">
              <h2 className="text-base font-semibold text-white">
                How Part B Eligibility &amp; Ranking Works
              </h2>
              <p className="text-xs text-secondary">
                Deterministic filtering (<span className="font-mono text-ink">filtering.py</span>) and fit scoring (<span className="font-mono text-ink">ranking.py</span>) across all 45 properties.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  1. Eligibility Gates (Hard Exclusions)
                </h3>
                <div className="bg-[#111923] border border-line rounded-[2px] p-3 font-mono text-xs text-ink space-y-1">
                  <div>Budget: purchase_price ≤ client.budget (+ flexibility)</div>
                  <div>Market: deal market/state ∉ client.avoid_markets</div>
                  <div>Bedrooms: deal.bedrooms ≥ client.min_bedrooms (must be verified)</div>
                  <div>Cash-flow floor: mid cash_flow &amp; mid CoC must meet focus minimum</div>
                </div>
                <p className="text-xs text-secondary">
                  Any property failing a gate is moved to the Exclusion tab with the exact rule broken.
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  2. Fit Score Formula (10.0 – 99.0)
                </h3>
                <div className="bg-[#111923] border border-line rounded-[2px] p-3 font-mono text-xs text-ink space-y-1">
                  <div>Fit Score = clamp(Base Score + Preference Match + Signal Score, 10.0, 99.0)</div>
                  <div>Base Score (10–50 pts):</div>
                  <div>  • cash_flow: (0.6 × CoC_mid + 0.4 × CoC_low) × 200</div>
                  <div>  • tax_savings: Tax ROI × 100</div>
                  <div>  • appreciation: annual_appreciation × 800</div>
                  <div>  • lifestyle: setting_rank (30/18/5) + turnkey (15)</div>
                  <div>Preference Match (0–30 pts): +15 preferred market, +15/+8 setting rank</div>
                  <div>Signal Score:</div>
                  <div>  • Past reactions: +20 Liked, -20 Disliked (-5 if timing-only objection)</div>
                  <div>  • Dynamic mining (wow_factors + call_summaries + comments): +5/match (max +15), -6 negative</div>
                  <div>  • Low-reno / turnkey alignment: +8 turnkey, -6 heavy dated setup</div>
                  <div>  • Comps &amp; analyst notes: +4 conservative vs comps, +3 price drop / existing STR</div>
                </div>
                <p className="text-xs text-secondary">
                  Signals are extracted dynamically from client notes, call summaries, live feedback comments, comps, and analyst notes, re-ranking every shortlist in real time.
                </p>
              </div>
            </div>
          </div>
          </div>
        )}
        </div>
        </div>
      </main>
      </div>

      {/* VIEW DEAL FEEDBACKS MODAL */}
      {viewFeedbackDeal && (
        <div
          className="fixed inset-0 bg-canvas/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-feedback-dialog-title"
        >
          <div className="bg-panel rounded-[2px] max-w-lg w-full p-6 border border-[#2a475e] shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-line pb-3">
              <div>
                <h3 id="view-feedback-dialog-title" className="text-base font-semibold text-white">
                  Feedback on {viewFeedbackDeal.deal_id}
                </h3>
                <p className="text-xs text-secondary mt-0.5">
                  {viewFeedbackDeal.address} · {viewFeedbackDeal.market_name}, {viewFeedbackDeal.state}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewFeedbackDeal(null)}
                aria-label="Close"
                className="text-secondary hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1">
              {loadingDealFeedback ? (
                <p className="text-xs text-secondary py-4 text-center">Loading feedback…</p>
              ) : dealFeedbackList.length === 0 ? (
                <p className="text-xs text-secondary py-4 text-center">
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
                        {fb.client_name} <span className="text-secondary font-mono">({fb.client_id})</span>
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

            <div className="flex justify-end pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => setViewFeedbackDeal(null)}
                className="px-4 py-1.5 bg-[#223648] hover:bg-raised border border-line rounded-[2px] text-xs font-semibold text-white transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FEEDBACK RECORD MODAL */}
      {feedbackDeal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div ref={feedbackDialogRef} role="dialog" aria-modal="true" aria-labelledby="feedback-title" className="bg-panel rounded-2xl max-w-md w-full p-6 shadow-2xl border border-line space-y-4 animate-scale-in">
            <div className="flex items-center justify-between">
              <h3 id="feedback-title" className="text-lg font-medium text-ink">Record client feedback</h3>
              <button
                onClick={() => setFeedbackDeal(null)}
                aria-label="Close feedback" className="text-muted hover:text-secondary p-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-secondary bg-canvas p-3 rounded-lg border border-line">
              <div className="font-semibold text-ink">
                {feedbackDeal.deal_id} — {feedbackDeal.address}, {feedbackDeal.city}
              </div>
              <div className="text-muted">Client: {clientDetail?.name}</div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFeedbackReaction("up")}
                className={`flex-1 py-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                  feedbackReaction === "up"
                    ? "bg-positive text-white border-line"
                    : "bg-canvas text-secondary border-line hover:bg-raised"
                }`}
              >
                <ThumbsUp className="w-4 h-4" /> Interested
              </button>

              <button
                type="button"
                onClick={() => setFeedbackReaction("down")}
                className={`flex-1 py-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                  feedbackReaction === "down"
                    ? "bg-negative text-white border-line"
                    : "bg-canvas text-secondary border-line hover:bg-raised"
                }`}
              >
                <ThumbsDown className="w-4 h-4" /> Not a fit
              </button>
            </div>

            <div className="space-y-1">
              <label htmlFor="fb-comment" className="text-xs font-semibold text-secondary">
                Client comment or call notes (optional)
              </label>
              <textarea
                id="fb-comment"
                rows={3}
                value={feedbackComment}
                onChange={(e) => setFeedbackComment(e.target.value)}
                placeholder="e.g. Backyard feels too small, or Likes the lake access"
                className="w-full text-xs p-3 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFeedbackDeal(null)}
                className="px-4 py-2 text-xs font-semibold text-secondary hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmittingFb}
                onClick={handleSubmitFeedback}
                className="px-4 py-2 bg-ink hover:bg-accent text-canvas text-xs font-medium rounded-lg  disabled:opacity-50"
              >
                {isSubmittingFb ? "Saving..." : "Save feedback"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
