import type { DocumentRecord } from "../types";

export interface CloudDocument {
  id: string;
  filename: string;
  pages: number;
  chunks: number;
  created_at: string;
}

export interface CloudCitation {
  document: string;
  page: number;
  relevance?: number;
}

export interface CloudChatResult {
  answer: string;
  citations: CloudCitation[];
  retrieved_chunks: number;
}

export interface CloudReportResult {
  title: string;
  report_markdown: string;
  citations: CloudCitation[];
}

async function request<T>(
  baseUrl: string,
  token: string,
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Authorization", "Bearer " + token);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(baseUrl.replace(/\/$/, "") + path, { ...options, headers });
  } catch {
    throw new Error("Could not reach the AI API. Check the URL, server status, and CORS configuration.");
  }

  const payload = await response.json().catch(() => ({})) as { detail?: string } & T;
  if (!response.ok) {
    throw new Error(payload.detail || "AI API request failed (" + response.status + ").");
  }
  return payload;
}

export async function checkCloudConnection(baseUrl: string, token: string): Promise<void> {
  const health = await fetch(baseUrl.replace(/\/$/, "") + "/health");
  if (!health.ok) throw new Error("The API health check failed.");
  await request<{ documents: CloudDocument[] }>(baseUrl, token, "/api/v1/documents");
}

export async function fetchCloudDocuments(baseUrl: string, token: string): Promise<CloudDocument[]> {
  const result = await request<{ documents: CloudDocument[] }>(baseUrl, token, "/api/v1/documents");
  return result.documents;
}

export async function uploadCloudDocument(
  baseUrl: string,
  token: string,
  document: DocumentRecord,
): Promise<{ id: string; filename: string; pages: number; chunks?: number; duplicate?: boolean; warning?: string | null }> {
  if (!document.pdfBlob) {
    throw new Error("The original PDF is not available in this browser. Upload the source PDF again before syncing.");
  }

  const form = new FormData();
  const file = new File([document.pdfBlob], document.name, { type: "application/pdf" });
  form.append("file", file);
  form.append("page_records_json", JSON.stringify(document.pageRecords ?? []));
  return request(baseUrl, token, "/api/v1/documents", { method: "POST", body: form });
}

export async function askCloudAssistant(baseUrl: string, token: string, question: string): Promise<CloudChatResult> {
  return request(baseUrl, token, "/api/v1/ai/chat", {
    method: "POST",
    body: JSON.stringify({ question, top_k: 6 }),
  });
}

export async function generateCloudReport(
  baseUrl: string,
  token: string,
  title: string,
  businessContext: string,
): Promise<CloudReportResult> {
  return request(baseUrl, token, "/api/v1/ai/report", {
    method: "POST",
    body: JSON.stringify({
      title,
      business_context: businessContext,
      focus: "Summarise the evidence, key findings, risks, limitations, opportunities, and actionable next steps.",
    }),
  });
}

export async function deleteCloudDocument(baseUrl: string, token: string, id: string): Promise<void> {
  await request(baseUrl, token, "/api/v1/documents/" + encodeURIComponent(id), { method: "DELETE" });
}
