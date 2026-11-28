import {
  ClientSummary,
  ClientDetail,
  RecommendationResponse,
  MarketGuidanceResponse
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" &&
  !["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "/api"
    : "http://localhost:8000");

export async function getClients(): Promise<ClientSummary[]> {
  const res = await fetch(`${API_BASE}/clients`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch clients");
  return res.json();
}

export async function getClientDetail(clientId: string): Promise<ClientDetail> {
  const res = await fetch(`${API_BASE}/clients/${clientId}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch client ${clientId}`);
  return res.json();
}

export async function getClientRecommendations(clientId: string): Promise<RecommendationResponse> {
  const res = await fetch(`${API_BASE}/clients/${clientId}/recommendations`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch recommendations for ${clientId}`);
  return res.json();
}

export async function getClientMarketGuidance(clientId: string): Promise<MarketGuidanceResponse> {
  const res = await fetch(`${API_BASE}/clients/${clientId}/market-guidance`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch market guidance for ${clientId}`);
  return res.json();
}

export async function postFeedback(payload: {
  client_id: string;
  deal_id: string;
  reaction: "up" | "down";
  comment?: string;
}): Promise<{ status: string; message: string; impact_summary: string }> {
  const res = await fetch(`${API_BASE}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to post feedback");
  return res.json();
}

export async function resetDatabase(): Promise<{ status: string; message: string }> {
  const res = await fetch(`${API_BASE}/feedback/reset`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to reset database");
  return res.json();
}

export interface DealFeedbackEntry {
  id: number;
  client_id: string;
  client_name: string;
  deal_id: string;
  reaction: "up" | "down";
  comment: string;
  created_at: string;
}

export async function getAllMarketDeals(clientId: string): Promise<import("./types").RecommendationItem[]> {
  const res = await fetch(`${API_BASE}/markets/deals?client_id=${encodeURIComponent(clientId)}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch all market deals");
  return res.json();
}

export async function getDealFeedback(
  dealId: string
): Promise<{ deal_id: string; feedback: DealFeedbackEntry[] }> {
  const res = await fetch(`${API_BASE}/feedback/deal/${dealId}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch feedback for ${dealId}`);
  return res.json();
}
