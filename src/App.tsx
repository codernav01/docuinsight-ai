import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, AlertCircle, ArrowDownToLine, ArrowRight, BarChart3,
  CheckCircle2, ChevronRight, CircleHelp, Database, Download, Eye, FileSearch,
  FileText, Files, FolderOpen, LayoutDashboard, LoaderCircle, Plus, Search,
  ShieldCheck, Sparkles, Table2, Trash2, Upload, WandSparkles, X, ScanText,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { db } from "./db";
import { extractPdf } from "./services/pdf";
import { ocrPdfPages } from "./services/ocr";
import { createStructuredDataset } from "./services/structuring";
import { profileRows } from "./services/analytics";
import { generateBusinessInsights } from "./services/insights";
import { runPandasAnalytics } from "./services/pythonAnalytics";
import { downloadText, exportDataset, exportDatasetCsv, exportInsights } from "./services/export";
import type {
  BusinessInsight, DatasetMode, DocumentRecord, PandasAnalyticsResult,
  StructuredDatasetRecord,
} from "./types";

type ViewName = "Overview" | "Documents" | "Review" | "Data workspace" | "Analytics" | "Insights";

const navigation: { label: ViewName; icon: typeof LayoutDashboard }[] = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Documents", icon: Files },
  { label: "Review", icon: Eye },
  { label: "Data workspace", icon: Database },
  { label: "Analytics", icon: BarChart3 },
  { label: "Insights", icon: Sparkles },
];

const formatBytes = (bytes: number) => bytes < 1024 * 1024
  ? `${(bytes / 1024).toFixed(0)} KB`
  : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const formatNumber = (value: number) => value.toLocaleString(undefined, { maximumFractionDigits: 2 });

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [datasets, setDatasets] = useState<StructuredDatasetRecord[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState("");
  const [selectedDocumentId, setSelectedDocumentId] = useState("");
  const [reviewTab, setReviewTab] = useState<"source" | "text" | "audit">("source");
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState("");
  const [activeView, setActiveView] = useState<ViewName>("Overview");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ocrBusyId, setOcrBusyId] = useState("");
  const [pythonBusy, setPythonBusy] = useState(false);
  const [pythonResult, setPythonResult] = useState<PandasAnalyticsResult | null>(null);
  const [notice, setNotice] = useState("Your documents are processed in this browser. They are not uploaded to a project server.");
  const [search, setSearch] = useState("");
  const [datasetMode, setDatasetMode] = useState<DatasetMode>("tables");
  const [industry, setIndustry] = useState("General");
  const [showAllRows, setShowAllRows] = useState(false);

  const readyDocuments = documents.filter((document) => document.status === "ready");
  const totalPages = documents.reduce((total, document) => total + document.pages, 0);
  const selectedDataset = datasets.find((dataset) => dataset.id === selectedDatasetId) ?? datasets[0] ?? null;
  const selectedDocument = documents.find((document) => document.id === selectedDocumentId) ?? documents.find((document) => document.status === "ready") ?? null;
  const profile = useMemo(() => selectedDataset ? profileRows(selectedDataset.rows) : null, [selectedDataset]);
  const insights: BusinessInsight[] = useMemo(
    () => selectedDataset && profile ? generateBusinessInsights(selectedDataset.rows, profile) : [],
    [selectedDataset, profile],
  );
  const visibleDocuments = documents.filter((document) => document.name.toLowerCase().includes(search.toLowerCase()));
  const previewRows = selectedDataset?.rows.slice(0, showAllRows ? 100 : 12) ?? [];

  async function refreshWorkspace() {
    const [storedDocuments, storedDatasets] = await Promise.all([
      db.documents.orderBy("name").toArray(),
      db.datasets.orderBy("createdAt").reverse().toArray(),
    ]);
    setDocuments(storedDocuments);
    setDatasets(storedDatasets);
    setSelectedDatasetId((current) => current || storedDatasets[0]?.id || "");
  }

  useEffect(() => {
    void refreshWorkspace().catch((error: unknown) => {
      setNotice(error instanceof Error ? error.message : "Could not load your local workspace.");
    });
  }, []);

  useEffect(() => {
    if (!selectedDocument?.pdfBlob) {
      setSelectedDocumentUrl("");
      return;
    }
    const url = URL.createObjectURL(selectedDocument.pdfBlob);
    setSelectedDocumentUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedDocument?.id, selectedDocument?.pdfBlob]);

  useEffect(() => {
    if (!selectedDocumentId && documents.some((document) => document.status === "ready")) {
      setSelectedDocumentId(documents.find((document) => document.status === "ready")!.id);
    }
  }, [documents, selectedDocumentId]);

  async function handleFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (!files.length) return;
    setBusy(true);
    let processed = 0;
    let rejected = 0;

    for (const file of files) {
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        rejected += 1;
        setNotice(`Skipped ${file.name}: only PDF files are supported.`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        rejected += 1;
        setNotice(`Skipped ${file.name}: the current browser MVP limit is 10 MB per PDF.`);
        continue;
      }

      const id = crypto.randomUUID();
      const record: DocumentRecord = {
        id, name: file.name, size: file.size, pages: 0, status: "extracting", pdfBlob: file,
      };
      await db.documents.put(record);
      await refreshWorkspace();

      try {
        const result = await extractPdf(file, id);
        const ready: DocumentRecord = {
          ...record,
          pages: result.pageCount,
          status: "ready",
          extractedAt: new Date().toISOString(),
          text: result.fullText,
          pageRecords: result.pages,
          scannedPageNumbers: result.scannedPageNumbers,
        };
        await db.documents.put(ready);
        processed += 1;
        const flagged = result.scannedPageNumbers.length;
        setNotice(flagged
          ? `${file.name}: text extraction completed. ${flagged} page(s) appear image-based and can be sent to OCR.`
          : `${file.name}: extracted text from ${result.pageCount} page(s).`);
      } catch (error) {
        await db.documents.put({
          ...record,
          status: "error",
          error: error instanceof Error ? error.message : "Unknown PDF extraction error",
        });
      }
      await refreshWorkspace();
    }

    setBusy(false);
    if (processed) {
      setNotice(`Processed ${processed} PDF file(s). ${rejected ? `${rejected} file(s) were skipped. ` : ""}Extracted content remains in this browser.`);
    }
  }

  async function runOcr(document: DocumentRecord) {
    if (!document.pdfBlob || !document.scannedPageNumbers?.length) {
      setNotice("This PDF has no locally saved binary or no pages currently flagged for OCR. Upload it again to enable OCR.");
      return;
    }
    setOcrBusyId(document.id);
    setNotice(`Starting OCR for ${document.scannedPageNumbers.length} page(s) in ${document.name}. The English language model may need to download first.`);
    try {
      const file = new File([document.pdfBlob], document.name, { type: "application/pdf" });
      const ocrPages = await ocrPdfPages(file, document.id, document.scannedPageNumbers, (progress) => {
        setNotice(`OCR ${document.name}: ${progress.status} ${Math.round(progress.progress * 100)}%`);
      });
      const merged = new Map((document.pageRecords ?? []).map((page) => [page.pageNumber, page]));
      ocrPages.forEach((page) => {
        const existing = merged.get(page.pageNumber);
        if (!existing?.text || existing.text.length < page.text.length) merged.set(page.pageNumber, page);
      });
      const pageRecords = [...merged.values()].sort((a, b) => a.pageNumber - b.pageNumber);
      const updated: DocumentRecord = {
        ...document,
        pageRecords,
        text: pageRecords.map((page) => page.text).join("\n\n"),
        scannedPageNumbers: document.scannedPageNumbers.filter((pageNumber) => {
          const page = merged.get(pageNumber);
          return !page?.text || page.text.length < 20;
        }),
      };
      await db.documents.put(updated);
      await refreshWorkspace();
      setNotice(`OCR finished for ${document.name}. Review OCR text against the original pages before using it for analysis.`);
    } catch (error) {
      setNotice(error instanceof Error ? `OCR failed: ${error.message}` : "OCR failed unexpectedly.");
    } finally {
      setOcrBusyId("");
    }
  }

  async function removeDocument(id: string) {
    await db.documents.delete(id);
    const related = (await db.datasets.toArray()).filter((dataset) => dataset.sourceDocumentIds.includes(id));
    if (related.length) {
      setNotice("The PDF was removed. Existing datasets are retained as snapshots and may still refer to that source.");
    }
    await refreshWorkspace();
  }

  async function removeDataset(id: string) {
    await db.datasets.delete(id);
    setPythonResult(null);
    setSelectedDatasetId("");
    await refreshWorkspace();
  }

  async function buildDataset() {
    try {
      const dataset = createStructuredDataset(readyDocuments, datasetMode);
      dataset.industry = industry;
      await db.datasets.put(dataset);
      setDatasets((current) => [dataset, ...current.filter((item) => item.id !== dataset.id)]);
      setSelectedDatasetId(dataset.id);
      setActiveView("Data workspace");
      setPythonResult(null);
      setShowAllRows(false);
      setNotice(`Created ${dataset.rows.length.toLocaleString()} records from ${dataset.sourceDocumentNames.length} PDF(s). Review the extraction notes and source pages.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not create the dataset.");
    }
  }

  async function runPython() {
    if (!selectedDataset) return;
    setPythonBusy(true);
    setNotice("Loading Python runtime, Pandas, and NumPy in this browser. The first run can take a while and requires internet access.");
    try {
      const result = await runPandasAnalytics(selectedDataset.rows);
      setPythonResult(result);
      setNotice("Pandas and NumPy analysis completed locally in your browser.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Python analytics could not be completed.");
    } finally {
      setPythonBusy(false);
    }
  }

  function exportText(document: DocumentRecord) {
    downloadText(document.text ?? "", `${document.name.replace(/\.pdf$/i, "")}-extracted.txt`);
  }

  const metricCards = [
    { label: "Documents", value: documents.length.toString(), note: "Saved in this browser", icon: Files },
    { label: "Pages indexed", value: totalPages.toLocaleString(), note: "Across uploaded PDFs", icon: FileSearch },
    { label: "Ready to structure", value: readyDocuments.length.toString(), note: "Text extraction complete", icon: Database },
    { label: "Datasets", value: datasets.length.toString(), note: "Created from source PDFs", icon: Table2 },
  ];

  const chartData = profile?.columns.filter((column) => column.type === "numeric" && column.mean !== undefined)
    .slice(0, 8).map((column) => ({ field: column.column.length > 18 ? column.column.slice(0, 18) + "…" : column.column, mean: Number(column.mean?.toFixed(2)) })) ?? [];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" onClick={() => setActiveView("Overview")}>
          <span className="brand-mark"><Sparkles size={19} /></span>
          <span><strong>docu<span>insight</span></strong><small>AI WORKSPACE</small></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch"><span className="workspace-dot" /> My research workspace <ChevronRight size={14} /></div>
        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button key={label} className={activeView === label ? "nav-item active" : "nav-item"} onClick={() => setActiveView(label)}>
              <Icon size={17} /><span>{label}</span>
              {label === "Documents" && documents.length > 0 && <em>{documents.length}</em>}
              {label === "Data workspace" && datasets.length > 0 && <em>{datasets.length}</em>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><ShieldCheck size={17} /><div><strong>Local-first processing</strong><p>Your PDFs and datasets stay in this browser profile.</p></div></div>
          <div className="profile-row"><div className="avatar">DI</div><div><strong>Research workspace</strong><small>Browser storage · Free</small></div><CircleHelp size={17} /></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Intelligent Automation <ChevronRight size={14} /> Document Intelligence <ChevronRight size={14} /> <strong>{activeView}</strong></div>
          <div className="topbar-actions"><span className="local-badge"><span /> Local processing</span><a className="help-button" href="https://github.com/codernav01/docuinsight-ai" target="_blank" rel="noreferrer" title="Repository"><CircleHelp size={18} /></a></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-line" /> DOCUMENT INTELLIGENCE PLATFORM</div><h1>Turn documents into <span>decisions.</span></h1><p>Extract source evidence, structure records, analyse data, and review grounded findings.</p></div>
            <button className="primary-button" onClick={() => inputRef.current?.click()} disabled={busy}><Plus size={17} /> Add documents</button>
          </section>

          <div className="notice"><ShieldCheck size={16} /><span>{notice}</span><button onClick={() => setNotice("Your documents are processed in this browser. They are not uploaded to a project server.")} aria-label="Dismiss"><X size={15} /></button></div>

          {activeView === "Overview" && <>
            <section className="metric-grid">
              {metricCards.map(({ label, value, note, icon: Icon }) => <article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><Icon size={17} /></div><strong>{value}</strong><small>{note}</small></article>)}
            </section>
            <section className="section-heading"><div><h2>Document-to-insight workflow</h2><p>Move from original PDF pages to reviewable business evidence.</p></div><span className="step-indicator">01 EXTRACT <ArrowRight size={13} /> 02 STRUCTURE <ArrowRight size={13} /> 03 ANALYSE</span></section>
            <section className="workflow-grid">
              {[
                { number: "01", title: "Extract PDF content", body: "Read page text and identify image-heavy pages that may need OCR.", icon: FileSearch, view: "Documents" as ViewName },
                { number: "02", title: "Create a dataset", body: "Infer table rows or preserve text lines with source document and page.", icon: Table2, view: "Data workspace" as ViewName },
                { number: "03", title: "Run analytics", body: "Profile missingness, duplicates, numeric distributions, and correlations.", icon: Activity, view: "Analytics" as ViewName },
                { number: "04", title: "Review evidence", body: "Read findings with page references, calculations, and limitations.", icon: Sparkles, view: "Insights" as ViewName },
              ].map(({ number, title, body, icon: Icon, view }) => <button className="workflow-card" key={number} onClick={() => setActiveView(view)}><span className="workflow-number">{number}</span><span className="workflow-icon"><Icon size={19} /></span><strong>{title}</strong><p>{body}</p><span className="workflow-link">Open workspace <ArrowRight size={13} /></span></button>)}
            </section>
            <section className="section-heading"><div><h2>Recent documents</h2><p>Your local PDF library and extraction status.</p></div><button className="text-button" onClick={() => setActiveView("Documents")}>View all <ArrowRight size={13} /></button></section>
            <DocumentList documents={documents.slice(0, 4)} onOcr={runOcr} onRemove={removeDocument} onExport={exportText} ocrBusyId={ocrBusyId} />
            <section className="callout-row"><div><ShieldCheck size={18} /><div><strong>Evidence before narrative</strong><p>Insights are calculated from extracted records. AI-style explanations do not invent values or replace review of the original PDF.</p></div></div></section>
          </>}

          {activeView === "Documents" && <>
            <section className="section-heading"><div><h2>PDF document library</h2><p>Upload source files, extract page content, and OCR image-based pages.</p></div><span className="count-pill">{documents.length} documents</span></section>
            <section className={dragging ? "upload-zone dragging" : "upload-zone"} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); void handleFiles(event.dataTransfer.files); }}>
              <input ref={inputRef} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(event) => { if (event.target.files) void handleFiles(event.target.files); event.target.value = ""; }} />
              <div className="upload-icon"><Upload size={23} /></div><h3>Drop your PDF files here</h3><p>or browse your device. Documents are processed locally in this browser.</p>
              <button className="outline-button" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? <><LoaderCircle className="spin" size={16} /> Processing PDFs</> : <><FolderOpen size={16} /> Browse files</>}</button>
              <div className="upload-meta"><span>PDF only</span><i /><span>10 MB per file</span><i /><span>Multiple files</span></div>
            </section>
            <section className="section-heading document-heading"><div><h2>Uploaded documents</h2><p>Text extraction status, OCR option, and source text exports.</p></div><div className="search-box"><Search size={15} /><input placeholder="Search documents" value={search} onChange={(event) => setSearch(event.target.value)} /></div></section>
            <DocumentList documents={visibleDocuments} onOcr={runOcr} onRemove={removeDocument} onExport={exportText} ocrBusyId={ocrBusyId} />
            <div className="hint-panel"><ScanText size={18} /><div><strong>About scanned pages</strong><p>Pages with fewer than 20 extracted characters are flagged as possible scans. OCR is optional and may make mistakes; confirm all important text and figures against the source.</p></div></div>
          </>}

          {activeView === "Data workspace" && <>
            <section className="section-heading"><div><h2>Structured data workspace</h2><p>Convert extracted pages into reviewable records and retain source lineage.</p></div></section>
            <div className="dataset-builder">
              <div className="builder-copy"><span className="eyebrow">DATASET BUILDER</span><h3>Create a dataset from ready PDFs</h3><p>Use table-like rows when consistent columns can be inferred. Otherwise preserve meaningful lines as text records.</p></div>
              <div className="builder-controls">
                <label>Extraction approach<select value={datasetMode} onChange={(event) => setDatasetMode(event.target.value as DatasetMode)}><option value="tables">Detect table-like rows</option><option value="text">Keep text lines as records</option></select></label>
                <label>Industry context<select value={industry} onChange={(event) => setIndustry(event.target.value)}>{["General","Procurement","Finance","Inventory","Logistics","Human Resources","Market Research","Supplier Intelligence"].map((item) => <option key={item}>{item}</option>)}</select></label>
                <button className="primary-button" onClick={() => void buildDataset()} disabled={!readyDocuments.length}><WandSparkles size={16} /> Create dataset from {readyDocuments.length} PDF(s)</button>
              </div>
            </div>
            <section className="section-heading"><div><h2>Saved datasets</h2><p>Each dataset is a local snapshot and remains available in this browser.</p></div><span className="count-pill">{datasets.length}</span></section>
            {datasets.length === 0 ? <EmptyState icon={Database} title="No datasets created" body="Upload and extract one or more PDFs, then create a dataset here." /> : <div className="dataset-list">{datasets.map((dataset) => <article className={selectedDatasetId === dataset.id ? "dataset-row selected" : "dataset-row"} key={dataset.id}><button className="dataset-select" onClick={() => { setSelectedDatasetId(dataset.id); setPythonResult(null); }}><span className="dataset-icon"><Table2 size={18} /></span><span className="dataset-info"><strong>{dataset.name}</strong><small>{dataset.rows.length.toLocaleString()} rows · {dataset.columns.length} columns · {dataset.mode === "text" ? "Text records" : "Table-like records"}</small><small>{dataset.sourceDocumentNames.join(", ")}</small></span></button><button className="icon-button" title="Export Excel" onClick={() => exportDataset(dataset)}><Download size={16} /></button><button className="icon-button danger-hover" title="Delete dataset" onClick={() => void removeDataset(dataset.id)}><Trash2 size={16} /></button></article>)}</div>}
            {selectedDataset && <>
              <section className="dataset-summary"><div><span className="eyebrow">SELECTED DATASET</span><h3>{selectedDataset.name}</h3><p>{selectedDataset.industry} · Created {new Date(selectedDataset.createdAt).toLocaleString()}</p></div><div className="export-actions"><button className="outline-button" onClick={() => exportDatasetCsv(selectedDataset)}><Download size={14} /> CSV</button><button className="outline-button" onClick={() => exportDataset(selectedDataset)}><Download size={14} /> Excel</button></div></section>
              {selectedDataset.notes.map((note) => <div className="dataset-note" key={note}><AlertCircle size={15} />{note}</div>)}
              <section className="section-heading"><div><h2>Dataset preview</h2><p>Showing {previewRows.length} of {selectedDataset.rows.length.toLocaleString()} records. Source fields are retained for traceability.</p></div><button className="text-button" onClick={() => setShowAllRows((value) => !value)}>{showAllRows ? "Show fewer" : "Show up to 100"} <ChevronRight size={13} /></button></section>
              <DataTable columns={selectedDataset.columns} rows={previewRows} />
            </>}
          </>}

          {activeView === "Review" && <>
            <section className="section-heading review-heading"><div><span className="eyebrow">DOCUMENT INTELLIGENCE / REVIEW</span><h2>Document review</h2><p>Inspect the original PDF alongside extracted page text and processing evidence.</p></div><span className="local-review-badge"><ShieldCheck size={14}/> Local-only review</span></section>
            {!documents.length ? <EmptyState icon={FileSearch} title="No documents to review" body="Upload a PDF first. Once text extraction completes, select it here for source-linked review." /> : <div className="review-layout">
              <aside className="review-library"><div className="review-panel-title"><strong>Source documents</strong><span>{documents.length}</span></div>
                {documents.map((document) => <button key={document.id} className={selectedDocument?.id === document.id ? "review-document active" : "review-document"} onClick={() => {setSelectedDocumentId(document.id);setReviewTab("source");}}>
                  <FileText size={17}/><span><strong>{document.name}</strong><small>{document.status} · {document.pages || "—"} pages</small></span>
                </button>)}
              </aside>
              <section className="review-main">
                <div className="review-toolbar"><div><strong>{selectedDocument?.name ?? "Select a document"}</strong><small>{selectedDocument?.pages ?? 0} pages · {selectedDocument?.size ? formatBytes(selectedDocument.size) : "No source file"}</small></div>
                  <div className="review-tabs"><button className={reviewTab==="source"?"active":""} onClick={()=>setReviewTab("source")}>Source document</button><button className={reviewTab==="text"?"active":""} onClick={()=>setReviewTab("text")}>Extracted text</button><button className={reviewTab==="audit"?"active":""} onClick={()=>setReviewTab("audit")}>Audit trail</button></div>
                </div>
                {selectedDocument?.status === "error" && <div className="review-warning"><AlertCircle size={16}/>{selectedDocument.error ?? "Document extraction failed."}</div>}
                {reviewTab === "source" && <div className="review-source">{selectedDocumentUrl ? <iframe title="Original PDF source" src={selectedDocumentUrl} /> : <EmptyState icon={FileText} title="Original PDF unavailable" body="This browser record does not contain a PDF binary. Upload the file again to preview its source pages." />}</div>}
                {reviewTab === "text" && <div className="review-text">{selectedDocument?.pageRecords?.length ? selectedDocument.pageRecords.map((page) => <article className="review-page" key={page.pageNumber}><div><strong>Page {page.pageNumber}</strong><span>{page.extractionMethod === "ocr" ? "OCR text" : "PDF text"}{page.confidence !== undefined ? " · " + Math.round(page.confidence) + "% OCR confidence" : ""}</span></div><pre>{page.text || "No text extracted from this page."}</pre></article>) : <EmptyState icon={FileSearch} title="No extracted page text" body="Wait for extraction to finish or upload the PDF again." />}</div>}
                {reviewTab === "audit" && <div className="review-audit"><div className="audit-event"><CheckCircle2 size={17}/><div><strong>Document record created</strong><small>{selectedDocument?.extractedAt ? new Date(selectedDocument.extractedAt).toLocaleString() : "No extraction timestamp recorded"}</small><p>Document metadata is held in this browser workspace.</p></div></div><div className="audit-event"><FileSearch size={17}/><div><strong>Text extraction status: {selectedDocument?.status ?? "unknown"}</strong><small>{selectedDocument?.extractedAt ? new Date(selectedDocument.extractedAt).toLocaleString() : "No completion timestamp recorded"}</small><p>{selectedDocument?.pageRecords?.length ?? 0} page-level records retained. This is a local processing record, not a tamper-proof compliance audit log.</p></div></div>{(selectedDocument?.scannedPageNumbers?.length ?? 0)>0 && <div className="audit-event warning"><AlertCircle size={17}/><div><strong>Possible image-based pages detected</strong><small>Pages: {selectedDocument?.scannedPageNumbers?.join(", ")}</small><p>Low extracted text is a heuristic. Review the source before relying on OCR or downstream values.</p></div></div>}</div>}
              </section>
              <aside className="review-validation"><div className="review-panel-title"><strong>Extraction checks</strong><span className="review-count">{selectedDocument?.status === "ready" ? "Ready" : "Pending"}</span></div>
                <div className="review-score"><strong>{selectedDocument?.status === "ready" ? "Text extracted" : "Not ready"}</strong><small>Processing state, not an AI confidence score</small></div>
                <div className="review-check"><CheckCircle2 size={16}/><span>PDF record available</span><strong>{selectedDocument ? "Yes" : "No"}</strong></div>
                <div className="review-check"><CheckCircle2 size={16}/><span>Page count</span><strong>{selectedDocument?.pages ?? 0}</strong></div>
                <div className="review-check"><AlertCircle size={16}/><span>Possible scanned pages</span><strong>{selectedDocument?.scannedPageNumbers?.length ?? 0}</strong></div>
                <div className="review-check"><Database size={16}/><span>Page records</span><strong>{selectedDocument?.pageRecords?.length ?? 0}</strong></div>
                <p className="review-disclaimer">No invoice fields, financial totals, pass/fail rules, or confidence percentages are invented. This panel reports only values currently recorded by the extraction pipeline.</p>
              </aside>
            </div>}
          </>}

          {activeView === "Analytics" && <>
            <section className="section-heading"><div><h2>Exploratory data analysis</h2><p>Run deterministic profile checks and on-demand Pandas/NumPy analysis.</p></div>{selectedDataset && <span className="count-pill">{selectedDataset.name}</span>}</section>
            {!selectedDataset || !profile ? <EmptyState icon={BarChart3} title="No dataset available" body="Create a dataset from your extracted PDFs in Data workspace before running analytics." /> : <>
              <section className="analytics-metrics">
                <Metric label="Rows" value={profile.rowCount.toLocaleString()} />
                <Metric label="Columns" value={profile.columnCount.toString()} />
                <Metric label="Missing cells" value={profile.missingCells.toLocaleString()} detail={profile.missingPct.toFixed(1) + "% of all cells"} />
                <Metric label="Duplicate rows" value={profile.duplicateRows.toLocaleString()} />
              </section>
              <section className="analysis-grid">
                <article className="analysis-card"><div className="card-heading"><div><h3>Numeric field averages</h3><p>Descriptive values calculated from recognized numeric fields.</p></div><BarChart3 size={18} /></div>
                  {chartData.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={250}><BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 48 }}><CartesianGrid strokeDasharray="3 3" stroke="#28334a" vertical={false} /><XAxis dataKey="field" angle={-25} textAnchor="end" interval={0} height={60} tick={{ fill: "#929db5", fontSize: 10 }} /><YAxis tick={{ fill: "#929db5", fontSize: 10 }} /><Tooltip contentStyle={{ background: "#171f34", border: "1px solid #34415e", borderRadius: 8, color: "#eef1fa" }} /><Bar dataKey="mean" fill="#8a7df4" radius={[5,5,0,0]} /></BarChart></ResponsiveContainer></div> : <p className="muted-copy">No consistently numeric fields are available in this dataset.</p>}
                </article>
                <article className="analysis-card"><div className="card-heading"><div><h3>Run Python analytics</h3><p>Load Python, Pandas and NumPy in-browser for statistics and correlations.</p></div><Activity size={18} /></div><div className="python-status"><span className="python-mark">Py</span><div><strong>Python runtime on demand</strong><small>First run downloads the runtime and packages. Keep this tab open.</small></div></div><button className="primary-button" onClick={() => void runPython()} disabled={pythonBusy || !selectedDataset.rows.length}>{pythonBusy ? <><LoaderCircle className="spin" size={15} /> Running Pandas</> : <><Activity size={15} /> Run Pandas + NumPy</>}</button>{pythonResult && <div className="python-result"><strong>Python analysis complete</strong><span>{pythonResult.rowCount} rows · {pythonResult.columnCount} columns · {Object.keys(pythonResult.numericSummary).length} numeric fields</span></div>}</article>
              </section>
              <section className="section-heading"><div><h2>Column quality profile</h2><p>Missingness and type inference are calculated from the current dataset snapshot.</p></div></section>
              <div className="profile-table"><div className="profile-table-head"><span>Column</span><span>Type</span><span>Non-empty</span><span>Missing</span><span>Unique</span><span>Mean</span></div>{profile.columns.map((column) => <div className="profile-table-row" key={column.column}><strong>{column.column}</strong><span>{column.type}</span><span>{column.nonEmpty}</span><span>{column.missing} ({column.missingPct.toFixed(1)}%)</span><span>{column.unique}</span><span>{column.mean === undefined ? "—" : formatNumber(column.mean)}</span></div>)}</div>
              {pythonResult && <><section className="section-heading"><div><h2>Pandas numeric summary</h2><p>Calculated in Python using Pandas and NumPy.</p></div></section><div className="profile-table"><div className="profile-table-head python-head"><span>Column</span><span>Count</span><span>Mean</span><span>Median</span><span>Std dev</span><span>Min / Max</span></div>{Object.entries(pythonResult.numericSummary).map(([name, summary]) => <div className="profile-table-row python-head" key={name}><strong>{name}</strong><span>{summary.count}</span><span>{summary.mean === null ? "—" : formatNumber(summary.mean)}</span><span>{summary.median === null ? "—" : formatNumber(summary.median)}</span><span>{summary.std === null ? "—" : formatNumber(summary.std)}</span><span>{summary.min === null ? "—" : formatNumber(summary.min)} / {summary.max === null ? "—" : formatNumber(summary.max)}</span></div>)}</div></>}
            </>}
          </>}

          {activeView === "Insights" && <>
            <section className="section-heading"><div><h2>Evidence-backed business insights</h2><p>Findings come from the selected dataset, with source pages and calculation limitations.</p></div>{selectedDataset && <button className="outline-button" onClick={() => exportInsights(insights, selectedDataset.name)}><Download size={14} /> Export report</button>}</section>
            {!selectedDataset ? <EmptyState icon={Sparkles} title="Insights are not available yet" body="Create a dataset first. DocuInsight AI only generates findings from extracted and structured records." /> : <>
              <div className="insight-summary"><div><span className="eyebrow">CURRENT DATASET</span><h3>{selectedDataset.name}</h3><p>{insights.length} calculated finding(s) · {selectedDataset.rows.length.toLocaleString()} extracted records</p></div><span className="evidence-chip"><ShieldCheck size={15} /> Source-linked</span></div>
              <div className="insights-list">{insights.map((insight) => <InsightCard key={insight.id} insight={insight} />)}</div>
              <div className="hint-panel"><AlertCircle size={18} /><div><strong>Read before acting</strong><p>These are deterministic observations, not an AI consultant or an automatically validated business recommendation. Confirm every important value, unit, period, and assumption in the source PDF.</p></div></div>
            </>}
          </>}

          <footer><span>DOCUINSIGHT AI <i /> BUILT FOR PRACTICAL BUSINESS INTELLIGENCE</span><a href="https://github.com/codernav01/docuinsight-ai" target="_blank" rel="noreferrer">Project repository <ArrowRight size={13} /></a></footer>
        </div>
      </main>
    </div>
  );
}

function DocumentList({
  documents, onOcr, onRemove, onExport, ocrBusyId,
}: {
  documents: DocumentRecord[];
  onOcr: (document: DocumentRecord) => void;
  onRemove: (id: string) => void;
  onExport: (document: DocumentRecord) => void;
  ocrBusyId: string;
}) {
  if (!documents.length) return <EmptyState icon={FileText} title="No documents yet" body="Upload PDFs to begin extracting their page content." />;
  return <section className="document-list">{documents.map((document) => <article className="document-row" key={document.id}>
    <div className="pdf-icon"><FileText size={19} /></div>
    <div className="document-info"><strong>{document.name}</strong><small>{formatBytes(document.size)} · {document.pages ? document.pages + " pages" : "Processing"}{document.scannedPageNumbers?.length ? " · " + document.scannedPageNumbers.length + " page(s) may need OCR" : ""}</small>{document.error && <small className="error-copy">{document.error}</small>}</div>
    <span className={`status status-${document.status}`}>{document.status === "ready" ? <CheckCircle2 size={14} /> : document.status === "error" ? <AlertCircle size={14} /> : <LoaderCircle className="spin" size={14} />}{document.status}</span>
    {document.status === "ready" && document.scannedPageNumbers?.length ? <button className="icon-button ocr-action" title="Run OCR on flagged pages" onClick={() => onOcr(document)} disabled={Boolean(ocrBusyId)}>{ocrBusyId === document.id ? <LoaderCircle className="spin" size={16} /> : <ScanText size={16} />}</button> : null}
    {document.status === "ready" && <button className="icon-button" title="Download extracted text" onClick={() => onExport(document)}><ArrowDownToLine size={16} /></button>}
    <button className="icon-button danger-hover" title="Remove document" onClick={() => onRemove(document.id)}><Trash2 size={16} /></button>
  </article>)}</section>;
}

function EmptyState({ icon: Icon, title, body }: { icon: typeof FileText; title: string; body: string }) {
  return <div className="empty-state"><div><Icon size={22} /></div><strong>{title}</strong><p>{body}</p></div>;
}

function Metric({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><Activity size={16} /></div><strong>{value}</strong><small>{detail ?? "Current dataset"}</small></article>;
}

function DataTable({ columns, rows }: { columns: string[]; rows: Record<string, unknown>[] }) {
  return <div className="data-table-wrap"><table className="data-table"><thead><tr>{columns.map((column) => <th key={column}>{column.replace(/_/g, " ")}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{columns.map((column) => <td key={column}>{String(row[column] ?? "—")}</td>)}</tr>)}</tbody></table></div>;
}

function InsightCard({ insight }: { insight: BusinessInsight }) {
  const severityLabel = insight.severity === "warning" ? "Review needed" : insight.severity === "positive" ? "Positive signal" : "Observation";
  return <article className="insight-card">
    <div className="insight-top"><span className={`severity severity-${insight.severity}`}>{severityLabel}</span><span className="insight-metric">{insight.metricLabel}: <strong>{insight.metricValue}</strong></span></div>
    <h3>{insight.title}</h3><p>{insight.description}</p>
    <div className="evidence-block"><strong><Eye size={14} /> Supporting source</strong>{insight.evidence.length ? insight.evidence.map((item, index) => <span key={index}>{item.sourceDocument} · page {item.sourcePage} · record {item.recordIndex}{item.field ? ` · ${item.field}: ${item.value ?? "—"}` : ""}</span>) : <span>No direct source reference retained.</span>}</div>
    <div className="limitation"><AlertCircle size={14} /><span>{insight.limitation}</span></div>
  </article>;
}
