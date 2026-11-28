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
  const [showMobileSearch, setShowMobileSearch] = useState<boolean>(false);
  const [dismissedBanner, setDismissedBanner] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setShowSidebar(false);
    }
  }, []);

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
      <header className="desk-header shrink-0 bg-[#171a21] border-b border-white/10 relative z-50">
        {/* Primary Steam Navbar Row */}
        {/* Mobile Single-Row Navbar: Hamburger + Search Left, STR Search + Icon Right */}
        <div className="md:hidden relative z-50 bg-[#171a21] w-full px-3 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSidebar((prev) => !prev)}
              aria-expanded={showSidebar}
              aria-label="Toggle navigation sidebar"
              className="w-9 h-9 rounded-[2px] flex items-center justify-center text-ink hover:text-white hover:bg-[#1e2d3d] transition-colors"
            >
              <svg viewBox="0 0 20 20" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="5" x2="17" y2="5" />
                <line x1="3" y1="10" x2="17" y2="10" />
                <line x1="3" y1="15" x2="17" y2="15" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setShowMobileSearch((prev) => !prev)}
              aria-expanded={showMobileSearch}
              aria-label="Toggle property search"
              className="w-9 h-9 rounded-[2px] bg-[#111923] border border-white/10 flex items-center justify-center text-ink hover:text-white transition-colors"
            >
              <Search className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="ml-auto !w-auto flex items-center justify-end gap-2">
            <span className="text-base font-medium text-white tracking-tight">STR Search</span>
            <img src="/str-search-lockup.svg" alt="STR Search" className="h-8 w-auto select-none" />
          </div>
        </div>

        {/* Mobile Expandable Search Row */}
        {showMobileSearch && (
          <div className="md:hidden relative z-50 bg-[#171a21] border-t border-white/10 px-3 py-2">
            <div className="relative">
              <div className="h-9 w-full flex items-center gap-2 bg-[#111923] px-3 rounded-[2px] border border-white/10">
                <Search className="w-4 h-4 text-secondary shrink-0" strokeWidth={1.5} />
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
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>
              {showSearchSuggestions && normalizedQuery && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-[#16202d] border border-white/10 rounded-[2px] shadow-2xl z-50 max-h-64 overflow-y-auto py-1">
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
                          setShowMobileSearch(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-[#1e2d3d] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            <span className="font-mono text-accent mr-1.5">{item.deal_id}</span>
                            {item.address || `${item.city} Property`}
                          </div>
                          <div className="text-[11px] text-secondary truncate">{item.market_name}, {item.state}</div>
                        </div>
                        <span className="text-[11px] font-mono text-secondary tabular-nums shrink-0">{item.fit_score}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="hidden md:flex relative z-50 bg-[#171a21] w-full px-5 pl-5 pr-6 py-3 flex-wrap items-center justify-between gap-4">
          {/* Brand + 3-Bar Sidebar Toggle */}
          <div className="flex items-center justify-between gap-3 md:w-[268px] md:pr-3">
            <div className="flex items-center gap-3">
              <img
                src="/str-search-lockup.svg"
                alt="STR Search"
                className="h-9 w-auto select-none"
              />
              <h1 className="text-lg font-medium text-white tracking-tight">
                STR Search
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowSidebar((prev) => !prev)}
              aria-expanded={showSidebar}
              aria-label="Toggle navigation sidebar"
              title={showSidebar ? "Hide sidebar" : "Show sidebar"}
              className="w-9 h-9 rounded-[2px] flex items-center justify-center text-secondary hover:text-white hover:bg-[#1e2d3d] transition-colors"
            >
              <svg viewBox="0 0 20 20" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="5" x2="17" y2="5" />
                <line x1="3" y1="10" x2="17" y2="10" />
                <line x1="3" y1="15" x2="17" y2="15" />
              </svg>
            </button>
          </div>

          {/* Property Search Bar */}
          <div className="order-3 md:order-none w-full md:w-auto md:flex-1 flex justify-start md:pl-4 md:pr-2 min-w-0">
            <div className="relative w-full max-w-md">
              <div className="h-9 w-full flex items-center gap-2 bg-[#111923] px-3.5 rounded-[2px] border border-white/10">
                <Search className="w-4 h-4 text-secondary shrink-0" strokeWidth={1.5} />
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
                  className="w-full bg-transparent text-[13px] text-white placeholder:text-secondary focus:outline-none focus-visible:outline-none"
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
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              {showSearchSuggestions && normalizedQuery && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-[#16202d] border border-white/10 rounded-[2px] shadow-2xl z-50 max-h-72 overflow-y-auto py-1">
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
                        className="w-full text-left px-3 py-2 hover:bg-[#1e2d3d] flex items-center justify-between gap-2 transition-colors"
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
                        <span className="text-[11px] font-mono text-secondary tabular-nums shrink-0">
                          {item.fit_score}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setReelViewport((prev) => (prev === "mobile" ? "web" : "mobile"))}
              aria-pressed={reelViewport === "web"}
              aria-label={reelViewport === "mobile" ? "Switch to Web View" : "Switch to Mobile View"}
              title={reelViewport === "mobile" ? "Switch to Web View (wider reels)" : "Switch to Mobile View (compact reels)"}
              className="hidden md:flex w-9 h-9 bg-[#111923] hover:bg-[#1e2d3d] border border-white/10 rounded-[2px] text-ink hover:text-white items-center justify-center transition-colors"
            >
              {reelViewport === "mobile" ? (
                <Smartphone className="w-[18px] h-[18px]" strokeWidth={1.5} />
              ) : (
                <Monitor className="w-[18px] h-[18px]" strokeWidth={1.5} />
              )}
            </button>

            <div className="h-9 flex items-center gap-1.5 sm:gap-2 bg-[#111923] px-2 sm:px-3 rounded-[2px] border border-white/10 max-w-[180px] sm:max-w-none">
              <label htmlFor="client-select" className="text-[13px] text-secondary">
                Client
              </label>
              <select
                id="client-select"
                value={selectedClientId}
                onChange={(e) => { setSelectedClientId(e.target.value); setShowAllRecs(false); }}
                style={{ background: "transparent" }}
                className="w-full min-w-0 truncate bg-transparent text-xs sm:text-[13px] font-medium text-white border-0 pr-1 focus:outline-none"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#16202d] text-white">
                    {c.id}: {c.name} ({c.main_focus.replaceAll("_", " ")})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowPortfolio((prev) => !prev)}
              aria-expanded={showPortfolio}
              className="h-9 bg-[#111923] hover:bg-[#1e2d3d] border border-white/10 rounded-[2px] text-ink hover:text-white flex items-center gap-2 px-3.5 text-[13px] font-medium transition-colors"
            >
              <span>Client portfolio</span>
              <ChevronDown
                className={`w-4 h-4 text-secondary transition-transform duration-300 ${
                  showPortfolio ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
              />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSettingsMenu((prev) => !prev)}
                aria-expanded={showSettingsMenu}
                aria-label="Settings"
                title="Settings"
                className="w-9 h-9 bg-[#111923] hover:bg-[#1e2d3d] border border-white/10 rounded-[2px] text-ink hover:text-white flex items-center justify-center transition-colors"
              >
                <Settings className="w-[18px] h-[18px]" strokeWidth={1.5} />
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
        {clientDetail && (
          <div
            role="region"
            aria-label="Client portfolio"
            aria-hidden={!showPortfolio}
            className={`portfolio-drawer absolute left-0 right-0 top-full z-40 h-[calc(100dvh-61px)] bg-[#16202d] border-b border-white/10 shadow-2xl overflow-y-auto transition-[translate,opacity] duration-700 ease-in-out ${
              showPortfolio
                ? "translate-y-0 opacity-100 pointer-events-auto"
                : "-translate-y-full opacity-0 pointer-events-none"
            }`}
          >
            <div className="portfolio-content max-w-[1440px] mx-auto px-6 py-5 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-xs text-secondary">
                <span>Client portfolio</span>
                <button
                  type="button"
                  onClick={() => setShowPortfolio(false)}
                  aria-label="Close client portfolio"
                  className="text-secondary hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-xl font-medium text-white">{clientDetail.name}</h2>
                    <span className="px-2 py-0.5 rounded-[2px] text-[11px] font-medium bg-[#111923] text-accent border border-white/10">
                      {clientDetail.main_focus.replaceAll("_", " ")}
                    </span>
                    <span className="px-2 py-0.5 rounded-[2px] text-[11px] font-medium bg-[#111923] text-secondary border border-white/10">
                      {clientDetail.budget_flexibility === "flexible" ? "10% budget flexibility" : "Fixed budget"}
                    </span>
                  </div>
                  <p className="text-xs text-secondary tabular-nums">
                    Onboarded {clientDetail.onboarded_at || "Recent"} · {clientDetail.min_bedrooms} bedrooms min ·{" "}
                    {(clientDetail.down_payment_pct * 100).toFixed(0)}% down · Co-host{" "}
                    {(clientDetail.cohost_fee_pct * 100).toFixed(0)}%
                  </p>
                </div>

                <div className="flex items-center gap-6 text-right tabular-nums">
                  <div>
                    <div className="text-[11px] text-secondary">Cash budget</div>
                    <div className="font-mono text-lg font-medium text-white">
                      ${clientDetail.budget.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                  {clientDetail.budget_flexibility === "flexible" && (
                    <div>
                      <div className="text-[11px] text-secondary">With flexibility</div>
                      <div className="font-mono text-lg font-medium text-accent">
                        ${(clientDetail.budget * 1.1).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Structured Constraints Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-[#111923] p-3.5 rounded-[2px] border border-white/10 space-y-1">
                  <span className="font-medium text-secondary block">Target markets</span>
                  <span className="text-ink font-medium block">
                    {clientDetail.market_preferences.length > 0
                      ? clientDetail.market_preferences.join(", ")
                      : "Open to all markets"}
                  </span>
                  {clientDetail.avoid_markets.length > 0 && (
                    <div className="text-negative pt-0.5">
                      Avoids: {clientDetail.avoid_markets.join(", ")}
                    </div>
                  )}
                </div>

                <div className="bg-[#111923] p-3.5 rounded-[2px] border border-white/10 space-y-1.5">
                  <span className="font-medium text-secondary block">Preferred settings</span>
                  <div className="space-y-1 text-ink tabular-nums">
                    {Object.entries(clientDetail.setting_rank)
                      .sort(([, a], [, b]) => a - b)
                      .map(([setting, rank]) => (
                        <div key={setting} className="flex justify-between">
                          <span className="capitalize">{setting.replaceAll("_", " ")}</span>
                          <span className="font-mono font-medium text-white">#{rank}</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="bg-[#111923] p-3.5 rounded-[2px] border border-white/10 space-y-1">
                  <span className="font-medium text-secondary block">Client notes</span>
                  <p className="text-ink/90 leading-relaxed">
                    {clientDetail.notes || "No additional onboarding notes."}
                  </p>
                </div>
              </div>

              {/* Evidence-Linked Preferences ("What we've learned") */}
              {recsData && recsData.learned_preferences.length > 0 && (
                <div className="border-t border-white/10 pt-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-secondary">
                    <MessageSquareQuote className="w-4 h-4 text-accent" strokeWidth={1.5} />
                    <span>What we&apos;ve learned</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {recsData.learned_preferences.map((lp, idx) => (
                      <div key={idx} className="bg-[#111923] border border-white/10 rounded-[2px] p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-white capitalize">{lp.topic.replaceAll("_", " ")}</span>
                          <span className="font-mono text-[11px] text-secondary">
                            {(lp.source || "Client conversation").replace(/^call_/, "Call · ").replace(/^feedback_/, "Feedback · ").replaceAll("_", " ")}
                          </span>
                        </div>
                        <p className="text-ink/90 leading-relaxed">&ldquo;{lp.quote}&rdquo;</p>
                        <p className="text-[11px] text-accent">{lp.effect}</p>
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
          className={`bg-[#171a21] overflow-y-auto md:overflow-hidden fixed inset-x-0 top-[57px] bottom-0 z-40 md:static md:shrink-0 transition-[translate,width,opacity,border-color] duration-300 ease-out ${
            showSidebar
              ? "translate-x-0 w-full md:w-72 md:border-r border-white/10 opacity-100 pointer-events-auto"
              : "-translate-x-full md:translate-x-0 w-full md:w-0 border-0 opacity-0 pointer-events-none"
          }`}
        >
          <div className="w-full md:w-72 px-4 pt-6 pb-4 md:p-4 flex flex-col gap-1">
            {[
              { id: "shortlist" as const, label: "Shortlist", icon: CheckCircle2, count: recsData?.recommendations.length || 0 },
              { id: "markets" as const, label: "Explore market", icon: Compass, count: marketGuidance?.guidance.length || 0 },
              { id: "exclusions" as const, label: "Exclusion", icon: Filter, count: recsData?.excluded.length || 0 },
              { id: "full_market" as const, label: "Full Market", icon: Building2, count: fullMarketDeals.length },
              { id: "liked" as const, label: "Liked", icon: ThumbsUp, count: likedItems.length },
              { id: "how_it_works" as const, label: "How it works?", icon: HelpCircle, count: null },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (typeof window !== "undefined" && window.innerWidth < 768) {
                      setShowSidebar(false);
                    }
                  }}
                  className={`h-10 md:h-9 px-3 rounded-[2px] flex items-center justify-between gap-2.5 text-sm md:text-[13px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-[#1e2d3d] border-l-2 border-[#2f5bd8] text-white"
                      : "text-ink/80 hover:bg-[#1e2d3d]/60 hover:text-white border-l-2 border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${isActive ? "text-white" : "text-secondary"}`}
                      strokeWidth={1.5}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== null && (
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? "text-ink" : "text-secondary"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Mobile-only Controls inside Full-Screen Left Drawer */}
            <div className="md:hidden mt-4 pt-4 border-t border-white/10 space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="mobile-client-select" className="text-xs text-secondary block">
                  Client
                </label>
                <div className="h-10 flex items-center bg-[#111923] px-3 rounded-[2px] border border-white/10">
                  <select
                    id="mobile-client-select"
                    value={selectedClientId}
                    onChange={(e) => {
                      setSelectedClientId(e.target.value);
                      setShowAllRecs(false);
                      setShowSidebar(false);
                    }}
                    style={{ background: "transparent" }}
                    className="w-full bg-transparent text-xs font-medium text-white border-0 focus:outline-none"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#16202d] text-white">
                        {c.id}: {c.name} ({c.main_focus.replaceAll("_", " ")})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowSidebar(false);
                  setShowPortfolio((prev) => !prev);
                }}
                className="w-full h-10 px-3 rounded-[2px] bg-[#111923] hover:bg-[#1e2d3d] border border-white/10 text-ink hover:text-white text-xs font-medium flex items-center justify-between transition-colors"
              >
                <span>Client portfolio</span>
                <ChevronDown className="w-4 h-4 text-secondary" strokeWidth={1.5} />
              </button>

              <div className="pt-2 border-t border-white/10 space-y-1">
                <span className="text-[11px] text-secondary block pb-1">Settings</span>
                <button
                  type="button"
                  onClick={async () => {
                    setShowSidebar(false);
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
                  className="w-full h-9 px-3 rounded-[2px] bg-[#111923] hover:bg-[#1e2d3d] border border-white/10 text-left text-xs font-medium text-ink hover:text-white transition-colors"
                >
                  Reset DATABASE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSidebar(false);
                    setShowPortfolio(false);
                    router.push("/");
                  }}
                  className="w-full h-9 px-3 rounded-[2px] bg-[#111923] hover:bg-negative/15 border border-white/10 text-left text-xs font-medium text-negative transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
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
        <div className={`w-full max-w-[1440px] mx-auto px-3 sm:px-6 ${(activeTab === "shortlist" || activeTab === "full_market") && shortlistView === "reels" ? "h-full min-h-0 flex flex-col" : "space-y-4"}`}>
        {loading && (
          <div role="status" aria-label="Loading client workspace" className="w-full h-full min-h-0 flex flex-col justify-center">
            {(activeTab === "shortlist" || activeTab === "full_market") && shortlistView === "reels" ? (
              <div className="flex items-center justify-center w-full h-full min-h-0 py-2 md:py-0">
                <div
                  className={`w-full ${
                    reelViewport === "web" ? "max-w-[1100px]" : "max-w-[440px]"
                  } h-[calc(100dvh-135px)] min-h-[440px] max-h-[820px] bg-[#16202d] border border-white/10 rounded-[2px] flex flex-col overflow-hidden`}
                >
                  {/* Ghost Hero */}
                  <div className="h-48 sm:h-52 shrink-0 bg-gradient-to-b from-[#1a2940] to-[#16202d] border-b border-white/10 p-4 flex flex-col justify-between">
                    <div className="flex justify-between items-center">
                      <div className="flex gap-2">
                        <div className="skeleton-bar h-5 w-20 rounded-[2px]" />
                        <div className="skeleton-bar h-5 w-24 rounded-[2px]" />
                      </div>
                      <div className="skeleton-bar h-5 w-11 rounded-[2px]" />
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="space-y-2">
                        <div className="skeleton-bar h-4 w-44 rounded-[2px]" />
                        <div className="flex gap-3">
                          <div className="skeleton-bar h-2.5 w-10 rounded-[2px]" />
                          <div className="skeleton-bar h-2.5 w-10 rounded-[2px]" />
                          <div className="skeleton-bar h-2.5 w-12 rounded-[2px]" />
                        </div>
                      </div>
                      <div className="space-y-1.5 text-right">
                        <div className="skeleton-bar h-2.5 w-12 ml-auto rounded-[2px]" />
                        <div className="skeleton-bar h-4 w-20 rounded-[2px]" />
                      </div>
                    </div>
                  </div>

                  {/* Ghost Body */}
                  <div className="flex-1 p-4 space-y-4 overflow-hidden">
                    <div className="bg-[#111923] border border-white/10 rounded-[2px] p-3 grid grid-cols-2 gap-x-4 gap-y-3">
                      {[0, 1, 2, 3].map((k) => (
                        <div key={k} className="space-y-1.5">
                          <div className="skeleton-bar h-2.5 w-20 rounded-[2px]" />
                          <div className="skeleton-bar h-4 w-24 rounded-[2px]" />
                        </div>
                      ))}
                    </div>

                    <div className="bg-[#111923] border border-white/10 rounded-[2px] p-3 grid grid-cols-2 gap-x-4">
                      <div className="space-y-1.5">
                        <div className="skeleton-bar h-2.5 w-24 rounded-[2px]" />
                        <div className="skeleton-bar h-3.5 w-20 rounded-[2px]" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="skeleton-bar h-2.5 w-24 rounded-[2px]" />
                        <div className="skeleton-bar h-3.5 w-16 rounded-[2px]" />
                      </div>
                    </div>

                    <div className="border-l-2 border-[#2f5bd8]/40 pl-3 py-0.5 space-y-2">
                      <div className="skeleton-bar h-2.5 w-16 rounded-[2px]" />
                      <div className="skeleton-bar h-3 w-full rounded-[2px]" />
                      <div className="skeleton-bar h-3 w-4/5 rounded-[2px]" />
                    </div>

                    <div className="border-l-2 border-negative/30 pl-3 py-0.5 space-y-2">
                      <div className="skeleton-bar h-2.5 w-24 rounded-[2px]" />
                      <div className="skeleton-bar h-3 w-11/12 rounded-[2px]" />
                    </div>
                  </div>

                  {/* Ghost Action Bar */}
                  <div className="shrink-0 border-t border-white/10 bg-[#171a21] px-4 py-3 flex items-center justify-between">
                    <div className="skeleton-bar h-7 w-20 rounded-[2px]" />
                    <div className="skeleton-bar h-4 w-24 rounded-[2px]" />
                    <div className="h-7 w-20 bg-[#2f5bd8]/35 rounded-[2px]" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 md:pt-12">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="bg-[#16202d] border border-white/10 rounded-[2px] p-6 space-y-4">
                    <div className="flex justify-between items-start border-b border-white/10 pb-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                          <div className="skeleton-bar h-3.5 w-16 rounded-[2px]" />
                          <div className="skeleton-bar h-4 w-48 rounded-[2px]" />
                          <div className="skeleton-bar h-3 w-28 rounded-[2px]" />
                        </div>
                        <div className="flex gap-4">
                          <div className="skeleton-bar h-3 w-12 rounded-[2px]" />
                          <div className="skeleton-bar h-3 w-12 rounded-[2px]" />
                          <div className="skeleton-bar h-3 w-14 rounded-[2px]" />
                          <div className="skeleton-bar h-3 w-24 rounded-[2px]" />
                        </div>
                      </div>
                      <div className="ml-auto flex items-center gap-2">
                        <div className="skeleton-bar h-8 w-8 rounded-[2px]" />
                        <div className="skeleton-bar h-8 w-24 rounded-[2px]" />
                        <div className="h-8 w-16 bg-[#2f5bd8]/35 rounded-[2px]" />
                      </div>
                    </div>

                    <div className="bg-[#111923] border border-white/10 rounded-[2px] p-4 grid grid-cols-2 sm:grid-cols-6 gap-4">
                      {[0, 1, 2, 3, 4, 5].map((k) => (
                        <div key={k} className="space-y-1.5">
                          <div className="skeleton-bar h-2.5 w-16 rounded-[2px]" />
                          <div className="skeleton-bar h-4 w-20 rounded-[2px]" />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[0, 1, 2].map((k) => (
                        <div key={k} className="space-y-2">
                          <div className="skeleton-bar h-2.5 w-20 rounded-[2px]" />
                          <div className="skeleton-bar h-3 w-full rounded-[2px]" />
                          <div className="skeleton-bar h-3 w-3/4 rounded-[2px]" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div hidden={loading} className={(activeTab === "shortlist" || activeTab === "full_market") && shortlistView === "reels" ? "w-full h-full min-h-0 flex flex-col" : "space-y-4"}>

        {/* Inventory Status Banner (List / non-Reels views, dismissible) */}
        {recsData &&
          recsData.inventory_status !== "healthy_matches" &&
          !dismissedBanner &&
          !(shortlistView === "reels" && (activeTab === "shortlist" || activeTab === "full_market")) && (
            <div className="bg-[#16202d] border border-white/10 border-l-2 border-l-warning rounded-[2px] p-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-warning" strokeWidth={1.5} />
                <div className="space-y-1">
                  <h3 className="font-medium text-sm text-white">
                    {recsData.inventory_status === "inventory_gap"
                      ? "No exact match in current inventory"
                      : "Help this client choose a market"}
                  </h3>
                  <p className="text-xs text-ink/90 leading-relaxed">{recsData.inventory_gap_reason}</p>
                  {recsData.inventory_status === "undecided_client" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("markets")}
                      className="mt-1 text-xs font-medium text-accent hover:text-white inline-flex items-center gap-1"
                    >
                      <span>Explore suitable markets</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDismissedBanner(true)}
                aria-label="Dismiss banner"
                className="text-secondary hover:text-white transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          )}

        {/* TAB 1 & 1B: SHORTLIST / FULL MARKET */}
        {(activeTab === "shortlist" || activeTab === "full_market") && (
          <div className={shortlistView === "reels" ? "h-full min-h-0 flex flex-col" : "space-y-2"}>
            <div className="hidden md:flex md:fixed md:right-8 md:top-[88px] z-30 items-center gap-1.5 text-[11px] font-medium">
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
                inventoryStatus={activeTab === "shortlist" ? recsData?.inventory_status : undefined}
                inventoryGapReason={activeTab === "shortlist" ? recsData?.inventory_gap_reason : undefined}
                onExploreMarkets={() => setActiveTab("markets")}
              />
            ) : (
              <div className="space-y-4 pt-12">
                {(activeTab === "full_market" ? filteredFullMarket : filteredShortlist).map((rec) => (
                  <div
                    key={rec.deal_id}
                    className="bg-[#16202d] border border-white/10 rounded-[2px] p-6 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-white/10 pb-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono text-xs text-accent tabular-nums">
                            #{rec.rank} · {rec.deal_id}
                          </span>
                          <h4 className="text-base font-medium text-white">
                            {rec.address || `${rec.city} Property`}
                          </h4>
                          <span className="text-xs text-secondary">
                            {rec.city}, {rec.state} · {rec.market_name}
                          </span>
                          {rec.turnkey && (
                            <span className="px-2 py-0.5 rounded-[2px] bg-[#111923] border border-white/10 text-[11px] text-positive">
                              Turnkey
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-secondary tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <Bed className="w-4 h-4 text-secondary" strokeWidth={1.5} />
                            {rec.bedrooms ?? "—"} bd
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Bath className="w-4 h-4 text-secondary" strokeWidth={1.5} />
                            {rec.baths ?? "—"} ba
                          </span>
                          {rec.lot_acres && <span>{rec.lot_acres} ac</span>}
                          <span>Ask ${rec.purchase_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right mr-1">
                          <span className="text-[11px] text-secondary block">Fit score</span>
                          <span className="font-mono text-base font-medium text-accent tabular-nums">{rec.fit_score}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickReaction(rec, "down")}
                          className="h-8 px-2.5 rounded-[2px] bg-[#111923] hover:bg-negative/15 border border-white/10 hover:border-negative/40 text-xs font-medium text-secondary hover:text-negative inline-flex items-center gap-1.5 transition-colors"
                          title="Dislike"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenFeedback(rec, "up")}
                          className="h-8 px-3 rounded-[2px] bg-[#111923] hover:bg-[#223648] border border-white/10 text-xs font-medium text-ink hover:text-white inline-flex items-center gap-1.5 transition-colors"
                          title="Add a Feedback"
                        >
                          <MessageSquareQuote className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
                          <span>Add a Feedback</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickReaction(rec, "up")}
                          className="h-8 px-3 rounded-[2px] bg-[#2f5bd8] hover:bg-[#3b68e6] text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
                          title="Like"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Like</span>
                        </button>
                      </div>
                    </div>

                    {rec.plan_metadata?.has_alternate_plan && (
                      <div className="bg-[#111923] border border-white/10 rounded-[2px] p-3 flex items-start gap-2.5 text-xs">
                        <Layers className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={1.5} />
                        <div>
                          <span className="font-medium text-white block">
                            Plan option: {rec.plan_metadata.plan_type}
                          </span>
                          <span className="text-ink/90">{rec.plan_metadata.plan_comparison_note}</span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs bg-[#111923] border border-white/10 rounded-[2px] p-4 tabular-nums">
                      <div>
                        <span className="text-[11px] text-secondary block">Cash needed</span>
                        <span className="font-mono text-sm font-medium text-white mt-0.5 block">
                          ${rec.financials.cash_needed.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-secondary block">Annual debt service</span>
                        <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                          ${rec.financials.debt_service.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-secondary block">Setup (+10% buffer)</span>
                        <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                          ${rec.financials.setup_with_buffer.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-secondary block">Cash flow (mid)</span>
                        <span className="font-mono text-sm font-medium text-accent mt-0.5 block">
                          ${rec.financials.cash_flow.mid.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-secondary block">CoC (low / mid / high)</span>
                        <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                          {(rec.financials.coc.low * 100).toFixed(1)}% /{" "}
                          <span className="text-positive">{(rec.financials.coc.mid * 100).toFixed(1)}%</span> /{" "}
                          {(rec.financials.coc.high * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-secondary block">Year 1 tax shield</span>
                        <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                          ${rec.financials.est_year1_tax_savings.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
                      <div className="space-y-1">
                        <span className="text-[11px] font-medium text-positive block">Why it fits</span>
                        <p className="text-ink/90 leading-relaxed">{rec.why_this_deal}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] font-medium text-warning block">The tradeoff</span>
                        <p className="text-ink/90 leading-relaxed">{rec.compromise}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] font-medium text-secondary block">Next step</span>
                        <p className="text-secondary leading-relaxed">{rec.next_step}</p>
                      </div>
                    </div>

                    {rec.highlights.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap text-[11px] text-secondary pt-1">
                        <span>Highlights:</span>
                        {rec.highlights.map((h, i) => (
                          <span key={i} className="bg-[#111923] px-2 py-0.5 rounded-[2px] text-ink/80 border border-white/10">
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
            <div className="space-y-1">
              <h3 className="text-base font-medium text-white">
                Market guide for {marketGuidance.client_name}
              </h3>
              <p className="text-xs text-secondary">
                Matches the client’s #{clientDetail?.setting_rank[marketGuidance.target_setting] || 1} setting choice (
                {marketGuidance.target_setting.replaceAll("_", " ")}) against active inventory and financial viability.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {marketGuidance.guidance.map((mg) => (
                <div
                  key={mg.market_id}
                  className={`bg-[#16202d] border border-white/10 rounded-[2px] p-5 flex flex-col justify-between gap-4 ${
                    mg.eligible_deal_count > 0 ? "" : "opacity-75"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                      <div>
                        <h4 className="text-base font-medium text-white">
                          {mg.market_name}, {mg.state}
                        </h4>
                        <span className="text-xs text-secondary capitalize">
                          {mg.setting.replaceAll("_", " ")}
                        </span>
                      </div>

                      <span
                        className={`font-mono text-xs font-medium tabular-nums shrink-0 ${
                          mg.eligible_deal_count > 0 ? "text-positive" : "text-muted"
                        }`}
                      >
                        {mg.eligible_deal_count} eligible
                      </span>
                    </div>

                    <p className="text-xs text-secondary leading-relaxed">
                      <span className="text-ink font-medium">Traveler: </span>
                      {mg.typical_traveler}
                    </p>

                    <div className="bg-[#111923] border border-white/10 rounded-[2px] p-3 grid grid-cols-2 gap-3 text-xs tabular-nums">
                      <div>
                        <span className="text-[11px] text-secondary block">Appreciation</span>
                        <span className="font-mono text-sm font-medium text-white mt-0.5 block">
                          {(mg.annual_appreciation * 100).toFixed(2)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-secondary block">Top eligible deal</span>
                        <span className="font-mono text-sm font-medium text-accent mt-0.5 block">
                          {mg.top_deal_id || "—"}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1">
                      <span className="text-[11px] font-medium text-ink block">Market fit</span>
                      <p className="text-ink/90 leading-relaxed">{mg.fit_assessment}</p>
                    </div>
                  </div>

                  {mg.recommended_question && (
                    <div className="border-l-2 border-[#2f5bd8] pl-3 py-0.5 text-xs">
                      <span className="text-[11px] font-medium text-accent block mb-0.5">
                        Ask on your next call
                      </span>
                      <p className="text-ink/90">{mg.recommended_question}</p>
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
              <div className="space-y-1">
                <h3 className="text-base font-medium text-white">
                  Excluded deals ({recsData?.excluded.length} filtered out)
                </h3>
                <p className="text-xs text-secondary">
                  Review the financial or client constraint behind each exclusion.
                </p>
              </div>

              {/* Exclusion Filter Tabs */}
              <div className="flex items-center gap-1 bg-[#111923] p-1 rounded-[2px] border border-white/10 text-xs font-medium">
                {["all", "budget", "avoid", "bedrooms", "coc"].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setExclusionFilter(f)}
                    className={`px-2.5 py-1 rounded-[2px] capitalize transition-colors ${
                      exclusionFilter === f
                        ? "bg-[#1e2d3d] text-white"
                        : "text-secondary hover:text-white"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Excluded List */}
            <div className="space-y-3">
              {filteredExclusions.map((ex) => {
                const fullDeal = fullMarketDeals.find((d) => d.deal_id === ex.deal_id);
                const isExpanded = expandedExclusionId === ex.deal_id;
                return (
                  <div
                    key={ex.deal_id}
                    className="bg-[#16202d] rounded-[2px] border border-white/10 p-5 text-xs space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono font-medium text-accent">{ex.deal_id}</span>
                          <span className="text-white font-medium text-sm">
                            {ex.address || "Address pending"}
                          </span>
                          <span className="text-secondary">
                            {ex.city}, {ex.state} · {ex.market_name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-[2px] text-[11px] font-medium border ${
                              ex.status === "needs_verification"
                                ? "bg-[#111923] text-warning border-white/10"
                                : "bg-[#111923] text-negative border-white/10"
                            }`}
                          >
                            {ex.rule_broken.replaceAll("_", " ")}
                          </span>
                        </div>
                        <p className="text-ink/85 leading-relaxed">{ex.rule_explanation}</p>
                        {ex.projected_specs && (
                          <p className="text-warning text-xs">
                            Listing note: {ex.projected_specs}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-5 text-right shrink-0 tabular-nums">
                        <div>
                          <span className="text-secondary block text-[11px]">Purchase price</span>
                          <span className="font-mono text-sm font-medium text-white">
                            ${ex.purchase_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                        {ex.calculated_cash_needed && (
                          <div>
                            <span className="text-secondary block text-[11px]">Cash needed</span>
                            <span className="font-mono text-sm font-medium text-white">
                              ${ex.calculated_cash_needed.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedExclusionId(isExpanded ? null : ex.deal_id)}
                          className="h-8 px-3 rounded-[2px] bg-[#111923] hover:bg-[#1e2d3d] border border-white/10 text-ink hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                        >
                          <span>{isExpanded ? "Show less" : "View more"}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-secondary" strokeWidth={1.5} />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-secondary" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && fullDeal && (
                      <div className="border-t border-white/10 pt-4 space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-[#111923] border border-white/10 rounded-[2px] p-4 tabular-nums">
                          <div>
                            <span className="text-[11px] text-secondary block">Setup (+10% buffer)</span>
                            <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                              ${fullDeal.financials.setup_with_buffer.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                            </span>
                          </div>
                          <div>
                            <span className="text-[11px] text-secondary block">Cash flow (mid)</span>
                            <span className="font-mono text-sm font-medium text-accent mt-0.5 block">
                              ${fullDeal.financials.cash_flow.mid.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr
                            </span>
                          </div>
                          <div>
                            <span className="text-[11px] text-secondary block">CoC (low / mid / high)</span>
                            <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                              {(fullDeal.financials.coc.low * 100).toFixed(1)}% /{" "}
                              <span className="text-positive">{(fullDeal.financials.coc.mid * 100).toFixed(1)}%</span> /{" "}
                              {(fullDeal.financials.coc.high * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div>
                            <span className="text-[11px] text-secondary block">Year 1 tax shield</span>
                            <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                              ${fullDeal.financials.est_year1_tax_savings.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                          <div className="space-y-1">
                            <span className="text-[11px] font-medium text-positive block">Why it fits</span>
                            <p className="text-ink/90 leading-relaxed">{fullDeal.why_this_deal}</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[11px] font-medium text-warning block">The tradeoff</span>
                            <p className="text-ink/90 leading-relaxed">{fullDeal.compromise}</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[11px] font-medium text-secondary block">Next step</span>
                            <p className="text-secondary leading-relaxed">{fullDeal.next_step}</p>
                          </div>
                        </div>

                        {fullDeal.highlights.length > 0 && (
                          <div className="flex items-center gap-2 flex-wrap text-[11px] text-secondary">
                            <span>Highlights:</span>
                            {fullDeal.highlights.map((h, i) => (
                              <span key={i} className="bg-[#111923] px-2 py-0.5 rounded-[2px] text-ink/80 border border-white/10">
                                {h}
                              </span>
                            ))}
                          </div>
                        )}

                        {fullDeal.analyst_notes && (
                          <p className="text-xs text-secondary">Analyst note: {fullDeal.analyst_notes}</p>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => handleQuickReaction(fullDeal, "down")}
                            className="h-8 px-3 rounded-[2px] bg-[#111923] hover:bg-negative/15 border border-white/10 hover:border-negative/40 text-secondary hover:text-negative text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Dislike</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenFeedback(fullDeal, "up")}
                            className="h-8 px-3 rounded-[2px] bg-[#111923] hover:bg-[#1e2d3d] border border-white/10 text-ink hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                          >
                            <MessageSquareQuote className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
                            <span>Add a Feedback</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickReaction(fullDeal, "up")}
                            className="h-8 px-3.5 rounded-[2px] bg-[#2f5bd8] hover:bg-[#3b68e6] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Like</span>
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
              <div className="space-y-4">
                {likedItems.map(({ feedback, rec, excluded }) => {
                  const deal = rec || fullMarketDeals.find((d) => d.deal_id === feedback.deal_id);
                  if (!deal) return null;
                  return (
                    <div
                      key={feedback.deal_id}
                      className="bg-[#16202d] border border-white/10 rounded-[2px] p-6 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-white/10 pb-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="font-mono text-xs text-accent tabular-nums">
                              #{deal.rank} · {deal.deal_id}
                            </span>
                            <h4 className="text-base font-medium text-white">
                              {deal.address || `${deal.city} Property`}
                            </h4>
                            <span className="text-xs text-secondary">
                              {deal.city}, {deal.state} · {deal.market_name}
                            </span>
                            {excluded && (
                              <span className="px-2 py-0.5 rounded-[2px] bg-negative/10 border border-negative/30 text-[11px] text-negative">
                                Excluded: {excluded.rule_broken.replaceAll("_", " ")}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-secondary tabular-nums">
                            <span className="inline-flex items-center gap-1.5">
                              <Bed className="w-4 h-4 text-secondary" strokeWidth={1.5} />
                              {deal.bedrooms ?? "—"} bd
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Bath className="w-4 h-4 text-secondary" strokeWidth={1.5} />
                              {deal.baths ?? "—"} ba
                            </span>
                            {deal.lot_acres && <span>{deal.lot_acres} ac</span>}
                            <span>Ask ${deal.purchase_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right">
                            <span className="text-[11px] text-secondary block">Fit score</span>
                            <span className="font-mono text-base font-medium text-accent tabular-nums">{deal.fit_score}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickReaction(deal, "down")}
                            className="h-8 px-3 rounded-[2px] bg-[#111923] hover:bg-negative/15 border border-white/10 hover:border-negative/40 text-xs font-medium text-secondary hover:text-negative inline-flex items-center gap-1.5 transition-colors"
                            title="Remove from Liked"
                          >
                            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs bg-[#111923] border border-white/10 rounded-[2px] p-4 tabular-nums">
                        <div>
                          <span className="text-[11px] text-secondary block">Cash needed</span>
                          <span className="font-mono text-sm font-medium text-white mt-0.5 block">
                            ${deal.financials.cash_needed.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-secondary block">Annual debt service</span>
                          <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                            ${deal.financials.debt_service.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-secondary block">Setup (+10% buffer)</span>
                          <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                            ${deal.financials.setup_with_buffer.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-secondary block">Cash flow (mid)</span>
                          <span className="font-mono text-sm font-medium text-accent mt-0.5 block">
                            ${deal.financials.cash_flow.mid.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-secondary block">CoC (low / mid / high)</span>
                          <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                            {(deal.financials.coc.low * 100).toFixed(1)}% /{" "}
                            <span className="text-positive">{(deal.financials.coc.mid * 100).toFixed(1)}%</span> /{" "}
                            {(deal.financials.coc.high * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-secondary block">Year 1 tax shield</span>
                          <span className="font-mono text-sm font-medium text-ink mt-0.5 block">
                            ${deal.financials.est_year1_tax_savings.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                      </div>

                      {feedback.comment && (
                        <div className="border-l-2 border-[#2f5bd8] pl-3 py-0.5 text-xs text-ink">
                          <span className="text-secondary mr-1.5">Client note:</span>
                          {feedback.comment}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
                        <div className="space-y-1">
                          <span className="text-[11px] font-medium text-positive block">Why it fits</span>
                          <p className="text-ink/90 leading-relaxed">{deal.why_this_deal}</p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[11px] font-medium text-warning block">The tradeoff</span>
                          <p className="text-ink/90 leading-relaxed">{deal.compromise}</p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[11px] font-medium text-secondary block">Next step</span>
                          <p className="text-secondary leading-relaxed">{deal.next_step}</p>
                        </div>
                      </div>

                      {deal.highlights.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap text-[11px] text-secondary pt-1">
                          <span>Highlights:</span>
                          {deal.highlights.map((h, i) => (
                            <span key={i} className="bg-[#111923] px-2 py-0.5 rounded-[2px] text-ink/80 border border-white/10">
                              {h}
                            </span>
                          ))}
                        </div>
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
            {/* Part A */}
            <div className="bg-[#16202d] border border-white/10 rounded-[2px] p-6 space-y-5">
              <div className="border-b border-white/10 pb-4 space-y-1">
                <h2 className="text-base font-medium text-white">
                  Part A: Underwriting formulas
                </h2>
                <p className="text-xs text-secondary">
                  Client-specific financing and return math computed for every property.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#111923] border border-white/10 rounded-[2px] p-4 space-y-2">
                  <div className="text-xs font-medium text-accent">1. Setup and cash needed</div>
                  <div className="font-mono text-xs text-white tabular-nums space-y-1">
                    <div>Setup buffer = Total setup items × 1.10</div>
                    <div>Cash needed = Down payment + Closing costs + Setup buffer</div>
                  </div>
                  <p className="text-[11px] text-secondary">
                    Adds a 10% overrun buffer to all planned renovations and furnishings.
                  </p>
                </div>

                <div className="bg-[#111923] border border-white/10 rounded-[2px] p-4 space-y-2">
                  <div className="text-xs font-medium text-accent">2. Loan and annual debt service</div>
                  <div className="font-mono text-xs text-white tabular-nums space-y-1">
                    <div>Loan = Price × (1 − Down payment %)</div>
                    <div>Annual debt = 12 × Monthly payment (30-yr fixed)</div>
                  </div>
                  <p className="text-[11px] text-secondary">
                    Standard 30-year fixed monthly amortization at the deal interest rate.
                  </p>
                </div>

                <div className="bg-[#111923] border border-white/10 rounded-[2px] p-4 space-y-2">
                  <div className="text-xs font-medium text-accent">3. Cash flow and cash-on-cash</div>
                  <div className="font-mono text-xs text-white tabular-nums space-y-1">
                    <div>Cash flow = Revenue − OpEx − Cohost fee − Debt service</div>
                    <div>CoC = Cash flow / Cash needed</div>
                  </div>
                  <p className="text-[11px] text-secondary">
                    Evaluated independently across low, mid, and high revenue cases.
                  </p>
                </div>

                <div className="bg-[#111923] border border-white/10 rounded-[2px] p-4 space-y-2">
                  <div className="text-xs font-medium text-accent">4. Year 1 tax shield and tax ROI</div>
                  <div className="font-mono text-xs text-white tabular-nums space-y-1">
                    <div>Tax ROI = Est. Year 1 tax savings / Cash needed</div>
                  </div>
                  <p className="text-[11px] text-secondary">
                    Measures first-year tax-shield benefit relative to upfront cash invested.
                  </p>
                </div>
              </div>
            </div>

            {/* Part B */}
            <div className="bg-[#16202d] border border-white/10 rounded-[2px] p-6 space-y-5">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <h2 className="text-base font-medium text-white">
                  Part B: Eligibility gates and fit ranking
                </h2>
                <p className="text-xs text-secondary">
                  Hard exclusions filter out non-viable deals first; remaining properties are scored and ranked from 10.0 to 99.0.
                </p>
                <div className="bg-[#111923] border border-white/10 rounded-[2px] px-3.5 py-2 font-mono text-xs text-white tabular-nums">
                  Fit score = clamp(Base score + Market &amp; setting match + Feedback &amp; call signals, 10.0, 99.0)
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* Left: Hard Eligibility Gates Table */}
                <div className="lg:col-span-5 bg-[#111923] border border-white/10 rounded-[2px] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-white/10 text-xs font-medium text-accent">
                    1. Hard eligibility gates
                  </div>
                  <div className="divide-y divide-white/10 text-xs">
                    <div className="px-4 py-2.5 flex justify-between gap-4">
                      <span className="text-white font-medium shrink-0">Budget</span>
                      <span className="text-secondary text-right">Cash needed ≤ budget (+10% if flexible)</span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between gap-4">
                      <span className="text-white font-medium shrink-0">Market</span>
                      <span className="text-secondary text-right">Not in client avoided markets</span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between gap-4">
                      <span className="text-white font-medium shrink-0">Bedrooms</span>
                      <span className="text-secondary text-right">Verified bedrooms ≥ client minimum</span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between gap-4">
                      <span className="text-white font-medium shrink-0">Return floor</span>
                      <span className="text-secondary text-right">Low CoC ≥ 3.0% (or ≥ $0 for lifestyle)</span>
                    </div>
                  </div>
                </div>

                {/* Right: Fit Score Breakdown Table */}
                <div className="lg:col-span-7 bg-[#111923] border border-white/10 rounded-[2px] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
                    <span className="text-xs font-medium text-accent">2. Fit score components (10.0 – 99.0)</span>
                    <span className="text-[11px] font-mono text-secondary tabular-nums">Points</span>
                  </div>
                  <div className="divide-y divide-white/10 text-xs">
                    <div className="px-4 py-2.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-white font-medium">Primary focus</div>
                        <div className="text-secondary mt-0.5 space-y-0.5 font-mono text-[11px]">
                          <div>cash_flow: (0.6 × CoC_mid + 0.4 × CoC_low) × 200</div>
                          <div>tax_savings: Tax ROI × 100 · appreciation: Rate × 800</div>
                          <div>lifestyle: Setting rank (30 / 18 / 5) + Turnkey (15)</div>
                        </div>
                      </div>
                      <span className="font-mono text-ink shrink-0 tabular-nums">10–50</span>
                    </div>
                    <div className="px-4 py-2.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-white font-medium">Market and setting match</div>
                        <div className="text-secondary">Preferred market (+15) and top setting ranks (+15 / +8)</div>
                      </div>
                      <span className="font-mono text-ink shrink-0 tabular-nums">0–30</span>
                    </div>
                    <div className="px-4 py-2.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-white font-medium">Feedback and call insights</div>
                        <div className="text-secondary">Likes (+20), dislikes (−20 or −5 timing), and keyword matches from notes</div>
                      </div>
                      <span className="font-mono text-ink shrink-0 tabular-nums">±20</span>
                    </div>
                    <div className="px-4 py-2.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-white font-medium">Renovation, comps, and notes</div>
                        <div className="text-secondary">Turnkey fit (+8), conservative vs comps (+4), price drops (+3)</div>
                      </div>
                      <span className="font-mono text-ink shrink-0 tabular-nums">−6 to +15</span>
                    </div>
                  </div>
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
                      <div className="ml-auto flex items-center gap-2">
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
