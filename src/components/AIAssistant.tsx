import { useState } from "react";
import { AlertCircle, Bot, CheckCircle2, CloudUpload, FileText, LoaderCircle, LockKeyhole, MessageSquare, Send, ShieldCheck, Trash2, Wifi } from "lucide-react";
import type { DocumentRecord } from "../types";
import {
  askCloudAssistant,
  checkCloudConnection,
  deleteCloudDocument,
  fetchCloudDocuments,
  generateCloudReport,
  uploadCloudDocument,
  type CloudCitation,
  type CloudDocument,
} from "../services/cloudApi";

interface Props { documents: DocumentRecord[]; }
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: CloudCitation[];
}

export default function AIAssistant({ documents }: Props) {
  const [apiUrl, setApiUrl] = useState("http://localhost:8000");
  const [token, setToken] = useState("");
  const [connected, setConnected] = useState(false);
  const [checking, setChecking] = useState(false);
  const [syncingId, setSyncingId] = useState("");
  const [cloudDocuments, setCloudDocuments] = useState<CloudDocument[]>([]);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [asking, setAsking] = useState(false);
  const [reportBusy, setReportBusy] = useState(false);
  const [report, setReport] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Connect a private DocuInsight API to enable AI document Q&A and report generation.");

  async function connect() {
    if (!token.trim()) { setError("Enter the server-side API token first."); return; }
    setChecking(true);
    setError("");
    try {
      await checkCloudConnection(apiUrl.trim(), token.trim());
      const saved = await fetchCloudDocuments(apiUrl.trim(), token.trim());
      setCloudDocuments(saved);
      setConnected(true);
      setStatus("Connected. " + saved.length + " document(s) are indexed in the hosted AI workspace.");
    } catch (cause) {
      setConnected(false);
      setError(cause instanceof Error ? cause.message : "Connection failed.");
    } finally { setChecking(false); }
  }

  async function syncDocument(document: DocumentRecord) {
    setSyncingId(document.id);
    setError("");
    try {
      const result = await uploadCloudDocument(apiUrl.trim(), token.trim(), document);
      const saved = await fetchCloudDocuments(apiUrl.trim(), token.trim());
      setCloudDocuments(saved);
      setStatus(result.duplicate
        ? result.filename + " was already indexed in the hosted workspace."
        : result.filename + " uploaded and split into " + (result.chunks ?? "searchable") + " text chunks.");
      if (result.warning) setError(result.warning);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Document upload failed.");
    } finally { setSyncingId(""); }
  }

  async function sendQuestion() {
    const prompt = question.trim();
    if (!prompt || !connected || asking) return;
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: "user", content: prompt }]);
    setQuestion("");
    setAsking(true);
    setError("");
    try {
      const result = await askCloudAssistant(apiUrl.trim(), token.trim(), prompt);
      setMessages((current) => [...current, {
        id: crypto.randomUUID(), role: "assistant", content: result.answer, citations: result.citations,
      }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The AI assistant request failed.");
    } finally { setAsking(false); }
  }

  async function makeReport() {
    if (!connected || reportBusy) return;
    setReportBusy(true);
    setError("");
    try {
      const result = await generateCloudReport(
        apiUrl.trim(), token.trim(), "Executive Document Intelligence Report",
        "Prepare an executive review of the indexed business documents.",
      );
      setReport(result.report_markdown);
      setStatus("Executive report generated from retrieved document passages. Review every citation before use.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Report generation failed.");
    } finally { setReportBusy(false); }
  }

  async function removeCloudDocument(document: CloudDocument) {
    setError("");
    try {
      await deleteCloudDocument(apiUrl.trim(), token.trim(), document.id);
      setCloudDocuments((current) => current.filter((item) => item.id !== document.id));
      setStatus(document.filename + " and its indexed text chunks were deleted from the hosted workspace.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Document deletion failed.");
    }
  }

  function downloadReport() {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([report], { type: "text/markdown;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "docuinsight-executive-report.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="ai-workspace">
      <div className="ai-intro">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> HOSTED AI WORKSPACE</span>
          <h2>Ask your documents.</h2>
          <p>Upload selected PDFs to a private API, retrieve relevant passages, ask evidence-grounded questions, and draft executive reports.</p>
        </div>
        <span className={connected ? "ai-connection connected" : "ai-connection"}><span />{connected ? "API connected" : "Not connected"}</span>
      </div>

      <div className="ai-security-note">
        <ShieldCheck size={18} />
        <div>
          <strong>Single-owner / trusted-team mode only</strong>
          <p>Documents stay in this browser until you click Upload. The API token is kept in component memory and cleared when the page reloads. This starter uses one shared workspace token, not per-user accounts or tenant isolation. Anyone holding that token can access every indexed document. Do not distribute it to public clients or embed it in frontend environment variables.</p>
        </div>
      </div>

      <div className="ai-connect-card">
        <div className="ai-card-heading"><div className="ai-icon"><Wifi size={17} /></div><div><strong>Backend connection</strong><small>FastAPI · PostgreSQL · OpenAI Responses API</small></div></div>
        <label>API base URL<input value={apiUrl} onChange={(event) => { setApiUrl(event.target.value); setConnected(false); }} placeholder="https://your-api.example.com" autoComplete="url" /></label>
        <label>Private workspace token<input type="password" value={token} onChange={(event) => { setToken(event.target.value); setConnected(false); }} placeholder="Paste DOCUINSIGHT_API_TOKEN" autoComplete="off" /></label>
        <button className="primary-button" onClick={() => void connect()} disabled={checking || !token.trim()}>
          {checking ? <><LoaderCircle size={15} className="spin" /> Connecting</> : <><LockKeyhole size={15} /> Connect securely</>}
        </button>
      </div>

      {error && <div className="ai-error"><AlertCircle size={15} />{error}</div>}
      <div className="ai-status"><CheckCircle2 size={15} />{status}</div>

      {connected && <>
        <div className="ai-two-column">
          <div className="ai-panel">
            <div className="ai-panel-title"><div><h3>Local PDFs</h3><p>Choose which extracted documents to transfer to the hosted workspace.</p></div><span>{documents.length} ready</span></div>
            {!documents.length ? <p className="ai-empty">Upload and extract PDFs in the Documents tab first.</p> : <div className="ai-document-list">
              {documents.map((document) => <div className="ai-document-row" key={document.id}>
                <FileText size={17} /><div><strong>{document.name}</strong><small>{document.pages} pages · {Math.round(document.size / 1024)} KB</small></div>
                <button className="outline-button" onClick={() => void syncDocument(document)} disabled={Boolean(syncingId) || !document.pdfBlob}>
                  {syncingId === document.id ? <LoaderCircle size={14} className="spin" /> : <CloudUpload size={14} />} Upload
                </button>
              </div>)}
            </div>}
            <div className="ai-panel-title cloud-list-title"><div><h3>Hosted index</h3><p>Documents currently stored by the API.</p></div><span>{cloudDocuments.length} indexed</span></div>
            {cloudDocuments.length ? <div className="ai-document-list">{cloudDocuments.map((document) => <div className="ai-document-row" key={document.id}>
              <FileText size={17} /><div><strong>{document.filename}</strong><small>{document.pages} pages · {document.chunks} chunks</small></div>
              <button className="icon-button danger-hover" title="Delete from hosted workspace" onClick={() => void removeCloudDocument(document)}><Trash2 size={15} /></button>
            </div>)}</div> : <p className="ai-empty">No hosted documents yet.</p>}
          </div>

          <div className="ai-panel ai-chat-panel">
            <div className="ai-panel-title"><div><h3><Bot size={17} /> DocuChat AI</h3><p>Ask questions across the indexed PDFs.</p></div><MessageSquare size={17} /></div>
            <div className="ai-messages">
              {!messages.length && <div className="ai-empty chat-empty">Example: “What are the key supplier risks mentioned in these reports? Cite the page numbers.”</div>}
              {messages.map((message) => <article className={message.role === "user" ? "ai-message user-message" : "ai-message"} key={message.id}>
                <strong>{message.role === "user" ? "You" : "DocuChat AI"}</strong>
                <p>{message.content}</p>
                {message.citations?.length ? <div className="ai-citations"><span>Sources</span>{message.citations.map((citation) => <small key={citation.document + "-" + citation.page}>{citation.document} · p. {citation.page}</small>)}</div> : null}
              </article>)}
              {asking && <div className="ai-message"><LoaderCircle size={15} className="spin" /> Retrieving evidence and generating an answer…</div>}
            </div>
            <form className="ai-chat-form" onSubmit={(event) => { event.preventDefault(); void sendQuestion(); }}>
              <textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question about your documents…" rows={3} maxLength={2000} />
              <button className="primary-button" type="submit" disabled={!question.trim() || asking}><Send size={15} /> Ask</button>
            </form>
          </div>
        </div>

        <div className="ai-report-panel">
          <div><h3>Executive report generator</h3><p>Draft a cited Markdown report using the retrieved source passages.</p></div>
          <button className="outline-button" onClick={() => void makeReport()} disabled={reportBusy || !cloudDocuments.length}>
            {reportBusy ? <><LoaderCircle size={14} className="spin" /> Generating</> : <><Bot size={14} /> Generate report</>}
          </button>
          {report && <><pre className="ai-report-preview">{report}</pre><button className="text-button" onClick={downloadReport}>Download Markdown report</button></>}
        </div>
      </>}
    </section>
  );
}
