# Analytics and evidence standards

Extracted text is not automatically clean data. DocuInsight AI must validate values before presenting business conclusions.

## Data-quality checks

- Missing-value counts and percentages.
- Duplicate records and duplicate business keys.
- Data types and invalid numeric/date values.
- Currency, unit, tax, quantity-tier, and time-period consistency.
- Outlier flags with method and threshold disclosed.
- Extraction completeness and OCR/extraction confidence when available.
- Source document and page lineage.

## Statistical methods

Start with descriptive statistics. Apply correlation, confidence intervals, hypothesis tests, ANOVA, or regression only when the data structure and assumptions justify their use. State sample size, method, assumptions, uncertainty, and limitations.

## Insight evidence contract

Every business finding should include:

- Claim and business relevance.
- Supporting metric and exact calculation.
- Dataset row or record references.
- Source document and page reference.
- Method, filters, and time period applied.
- Evidence-strength or confidence label.
- Limitations and plausible alternative explanations.

Narrative generation may explain a computed result. It must not invent the result or fill missing evidence with assumptions.
