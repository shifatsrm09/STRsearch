import {
  ClientSummary,
  ClientDetail,
  RecommendationResponse,
  MarketGuidanceResponse
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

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
