import { useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDownToLine, ArrowRight, BarChart3, BookOpen, CheckCircle2,
  ChevronRight, CircleHelp, Database, FileSearch, FileText, Files, FolderOpen,
  LayoutDashboard, LoaderCircle, Plus, Search, ShieldCheck, Sparkles, Upload,
  X, AlertCircle,
} from "lucide-react";
import { db } from "./db";
import { extractPdf } from "./services/pdf";
import { profileRows } from "./services/analytics";
import { downloadText } from "./services/export";
import type { DocumentRecord } from "./types";

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Documents", icon: Files },
  { label: "Data workspace", icon: Database },
  { label: "Analytics", icon: BarChart3 },
  { label: "Insights", icon: Sparkles },
];

const formatBytes = (bytes: number) => bytes < 1024 * 1024
  ? `${(bytes / 1024).toFixed(0)} KB`
  : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [activeNav, setActiveNav] = useState("Overview");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("Your files stay in this browser. Nothing is uploaded to a server.");
  const [search, setSearch] = useState("");

  const readyDocuments = documents.filter((document) => document.status === "ready");
  const totalPages = documents.reduce((total, document) => total + document.pages, 0);
  const profile = useMemo(() => profileRows([]), []);
  const visibleDocuments = documents.filter((document) => document.name.toLowerCase().includes(search.toLowerCase()));

  async function loadDocuments() {
    const stored = await db.documents.orderBy("name").toArray();
    setDocuments(stored);
  }

  useState(() => {
    void loadDocuments();
    return undefined;
  });

  async function handleFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (!files.length) return;
    setBusy(true);
    let completed = 0;

    for (const file of files) {
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        setNotice(`Skipped ${file.name}: only PDF files are supported.`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setNotice(`Skipped ${file.name}: current MVP limit is 10 MB per PDF.`);
        continue;
      }

      const record: DocumentRecord = {
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        pages: 0,
        status: "extracting",
      };
      await db.documents.put(record);
      setDocuments(await db.documents.orderBy("name").toArray());

      try {
        const result = await extractPdf(file, record.id);
        const ready: DocumentRecord = {
          ...record,
          pages: result.pageCount,
          status: "ready",
          extractedAt: new Date().toISOString(),
          text: result.fullText,
        };
        await db.documents.put(ready);
        setDocuments(await db.documents.orderBy("name").toArray());
        completed += 1;
        setNotice(result.scannedPageNumbers.length
          ? `${file.name}: extracted text. ${result.scannedPageNumbers.length} page(s) appear scanned and need OCR support.`
          : `${file.name}: text extraction completed successfully.`);
      } catch (error) {
        const failed = {
          ...record,
          status: "error" as const,
          error: error instanceof Error ? error.message : "Unknown PDF processing error",
        };
        await db.documents.put(failed);
        setDocuments(await db.documents.orderBy("name").toArray());
      }
    }

    setBusy(false);
    if (completed) setNotice(`Processed ${completed} PDF file(s). Extracted content is stored locally in this browser.`);
  }

  async function removeDocument(id: string) {
    await db.documents.delete(id);
    await loadDocuments();
  }

  function exportExtractedText(document: DocumentRecord) {
    downloadText(document.text ?? "", `${document.name.replace(/\\.pdf$/i, "")}-extracted.txt`);
  }

  const metrics = [
    { label: "Documents", value: documents.length.toString(), hint: "Saved in this browser", icon: Files },
    { label: "Pages indexed", value: totalPages.toString(), hint: "Across added PDFs", icon: FileSearch },
    { label: "Ready to analyse", value: readyDocuments.length.toString(), hint: "Text extraction complete", icon: Database },
    { label: "Data quality", value: "—", hint: "Available after dataset creation", icon: ShieldCheck },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" onClick={() => setActiveNav("Overview")}>
          <span className="brand-mark"><Sparkles size={19} /></span>
          <span><strong>docu<span>insight</span></strong><small>AI WORKSPACE</small></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch"><span className="workspace-dot" /> My research workspace <ChevronRight size={14} /></button>
        <nav className="navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={activeNav === label ? "nav-item active" : "nav-item"} onClick={() => setActiveNav(label)}>
              <Icon size={17} /><span>{label}</span>{label === "Documents" && documents.length > 0 && <em>{documents.length}</em>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><ShieldCheck size={17} /><div><strong>Private by design</strong><p>Files are processed locally on your device.</p></div></div>
          <div className="profile-row"><div className="avatar">NS</div><div><strong>Research workspace</strong><small>Free local environment</small></div><CircleHelp size={17} /></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>{activeNav}</strong></div>
          <div className="topbar-actions"><span className="local-badge"><span /> Local processing</span><button className="help-button" title="Help"><CircleHelp size={18} /></button></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-line" /> DOCUMENT INTELLIGENCE PLATFORM</div><h1>Turn documents into <span>decisions.</span></h1><p>Bring scattered PDF information into one structured, analysis-ready workspace.</p></div>
            <button className="primary-button" onClick={() => inputRef.current?.click()} disabled={busy}><Plus size={17} /> Add documents</button>
          </section>

          <div className="notice"><ShieldCheck size={16} /><span>{notice}</span><button onClick={() => setNotice("Your files stay in this browser. Nothing is uploaded to a server.")} aria-label="Dismiss"><X size={15} /></button></div>

          <section className="metric-grid">
            {metrics.map(({ label, value, hint, icon: Icon }) => <article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><Icon size={17} /></div><strong>{value}</strong><small>{hint}</small></article>)}
          </section>

          <section className="section-heading"><div><h2>Document workspace</h2><p>Upload PDFs, extract their text, and prepare your information for analysis.</p></div><span className="step-indicator">STEP 01 <ArrowRight size={13} /> STEP 02 <ArrowRight size={13} /> STEP 03</span></section>

          <section className={dragging ? "upload-zone dragging" : "upload-zone"} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); void handleFiles(event.dataTransfer.files); }}>
            <input ref={inputRef} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(event) => { if (event.target.files) void handleFiles(event.target.files); event.target.value = ""; }} />
            <div className="upload-icon"><Upload size={23} /></div><h3>Drop your PDF files here</h3><p>or choose files from your device to begin extracting content.</p>
            <button className="outline-button" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? <><LoaderCircle className="spin" size={16} /> Processing PDFs</> : <><FolderOpen size={16} /> Browse files</>}</button>
            <div className="upload-meta"><span>PDF only</span><i /> <span>10 MB per file</span><i /> <span>Multiple files supported</span></div>
          </section>

          <section className="section-heading document-heading"><div><h2>Your documents <span className="count-pill">{documents.length}</span></h2><p>Files and extraction status in this browser.</p></div><div className="search-box"><Search size={15} /><input placeholder="Search documents" value={search} onChange={(event) => setSearch(event.target.value)} /></div></section>

          <section className="document-list">
            {visibleDocuments.length === 0 ? <div className="empty-state"><div><FileText size={22} /></div><strong>No documents yet</strong><p>Your uploaded PDFs will appear here after processing.</p></div> : visibleDocuments.map((document) => (
              <article className="document-row" key={document.id}><div className="pdf-icon"><FileText size={19} /></div><div className="document-info"><strong>{document.name}</strong><small>{formatBytes(document.size)} {document.pages ? `· ${document.pages} pages` : ""}</small></div><span className={`status status-${document.status}`}>{document.status === "ready" ? <CheckCircle2 size={14} /> : document.status === "error" ? <AlertCircle size={14} /> : <LoaderCircle className="spin" size={14} />}{document.status}</span>{document.status === "ready" && <button className="icon-button" title="Download extracted text" onClick={() => exportExtractedText(document)}><ArrowDownToLine size={16} /></button>}<button className="icon-button danger-hover" title="Remove document" onClick={() => void removeDocument(document.id)}><X size={16} /></button></article>
            ))}
          </section>

          <section className="bottom-grid"><article className="info-panel"><div className="panel-icon violet"><Activity size={18} /></div><div><h3>From PDF to analysis</h3><p>Next, convert extracted content into structured rows and columns, then run data quality checks and exploratory analysis.</p><span>EXTRACTION → STRUCTURING → ANALYSIS</span></div></article><article className="info-panel"><div className="panel-icon teal"><BookOpen size={18} /></div><div><h3>Evidence stays traceable</h3><p>Document names and page-level text are the foundation for insights that can be checked against their source.</p><span>TRACEABLE BY SOURCE</span></div></article></section>

          <footer><span>DOCUINSIGHT AI <i /> BUILT FOR PRACTICAL BUSINESS INTELLIGENCE</span><a href="https://github.com/codernav01/docuinsight-ai" target="_blank" rel="noreferrer">Project repository <ArrowRight size={13} /></a></footer>
        </div>
      </main>
    </div>
  );
}
