import type { DatasetRow, PandasAnalyticsResult } from "../types";

interface PyodideRuntime {
  loadPackage(packages: string | string[]): Promise<void>;
  runPython(code: string): unknown;
  globals: { set(name: string, value: string): void; delete(name: string): void };
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideRuntime>;
  }
}

const PYODIDE_VERSION = "314.0.8";
const PYODIDE_INDEX = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
let runtimePromise: Promise<PyodideRuntime> | null = null;

async function getRuntime(): Promise<PyodideRuntime> {
  if (!runtimePromise) {
    runtimePromise = (async () => {
      if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = `${PYODIDE_INDEX}pyodide.js`;
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Could not load Python runtime. Check your internet connection."));
          document.head.appendChild(script);
        });
      }
      if (!window.loadPyodide) throw new Error("Python runtime did not initialize.");
      return window.loadPyodide({ indexURL: PYODIDE_INDEX });
    })().catch((error: unknown) => {
      runtimePromise = null;
      throw error;
    });
  }
  return runtimePromise;
}

export async function runPandasAnalytics(rows: DatasetRow[]): Promise<PandasAnalyticsResult> {
  if (!rows.length) throw new Error("There are no rows to analyse.");
  const pyodide = await getRuntime();
  await pyodide.loadPackage(["numpy", "pandas"]);
  pyodide.globals.set("docuinsight_rows_json", JSON.stringify(rows));
  try {
    const output = pyodide.runPython(`
import json
import numpy as np
import pandas as pd

records = json.loads(docuinsight_rows_json)
df = pd.DataFrame(records)
for column in df.columns:
    cleaned = df[column].astype(str).str.replace(r"[,₹$€£%]", "", regex=True).str.strip()
    numeric = pd.to_numeric(cleaned, errors="coerce")
    if numeric.notna().sum() >= max(2, int(len(df) * 0.8)):
        df[column] = numeric
df = df.replace(r"^\\s*$", np.nan, regex=True)
numeric_df = df.select_dtypes(include=[np.number])
summary = {}
for column in numeric_df.columns:
    series = numeric_df[column].dropna()
    summary[str(column)] = {
        "count": int(series.count()),
        "mean": None if series.empty else float(series.mean()),
        "median": None if series.empty else float(series.median()),
        "std": None if series.count() < 2 else float(series.std()),
        "min": None if series.empty else float(series.min()),
        "max": None if series.empty else float(series.max())
    }
corr = numeric_df.corr()
correlations = {str(row): {str(col): (None if pd.isna(corr.loc[row, col]) else float(corr.loc[row, col])) for col in corr.columns} for row in corr.index}
comparison_columns = [c for c in df.columns if c not in ["source_document", "source_page", "extraction_method"]]
result = {
    "rowCount": int(len(df)),
    "columnCount": int(len(df.columns)),
    "duplicateRows": int(df[comparison_columns].duplicated().sum()) if comparison_columns else 0,
    "missing": {str(col): int(count) for col, count in df.isna().sum().items()},
    "numericSummary": summary,
    "correlations": correlations
}
json.dumps(result, ensure_ascii=False, allow_nan=False)
`);
    return JSON.parse(String(output)) as PandasAnalyticsResult;
  } finally {
    pyodide.globals.delete("docuinsight_rows_json");
  }
}
