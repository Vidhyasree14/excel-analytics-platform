import pandas as pd
import numpy as np


def load_dataframe(file_field, sheet_name=None):
    """Load a dataframe from a stored file field, given an optional sheet name."""
    name = file_field.name.lower()
    file_field.open("rb")
    try:
        if name.endswith(".csv"):
            df = pd.read_csv(file_field)
        else:
            df = pd.read_excel(file_field, sheet_name=sheet_name or 0, engine="openpyxl")
    finally:
        file_field.close()
    return df


def get_sheet_names(file_field):
    name = file_field.name.lower()
    if name.endswith(".csv"):
        return ["Sheet1"]
    file_field.open("rb")
    try:
        xls = pd.ExcelFile(file_field, engine="openpyxl")
        return xls.sheet_names
    finally:
        file_field.close()


def _clean(value):
    """Convert numpy/pandas scalars into plain JSON-safe python values."""
    if pd.isna(value):
        return None
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating,)):
        return float(value)
    if isinstance(value, (np.bool_,)):
        return bool(value)
    if isinstance(value, pd.Timestamp):
        return value.isoformat()
    return value


def detect_column_types(df):
    types = {}
    for col in df.columns:
        series = df[col].dropna()
        if series.empty:
            types[col] = "empty"
            continue
        if pd.api.types.is_datetime64_any_dtype(df[col]):
            types[col] = "date"
        elif pd.api.types.is_numeric_dtype(df[col]):
            types[col] = "numeric"
        else:
            # try coercing to datetime / numeric before falling back to categorical
            coerced_dt = pd.to_datetime(series, errors="coerce", format="mixed")
            if coerced_dt.notna().mean() > 0.8:
                types[col] = "date"
                continue
            coerced_num = pd.to_numeric(series, errors="coerce")
            if coerced_num.notna().mean() > 0.8:
                types[col] = "numeric"
            else:
                types[col] = "categorical"
    return types


def compute_summary(df, file_size_bytes):
    types = detect_column_types(df)
    numeric_cols = [c for c, t in types.items() if t == "numeric"]
    categorical_cols = [c for c, t in types.items() if t == "categorical"]
    date_cols = [c for c, t in types.items() if t == "date"]

    duplicate_rows = int(df.duplicated().sum())
    missing_values = int(df.isna().sum().sum())

    return {
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "missing_values": missing_values,
        "duplicate_rows": duplicate_rows,
        "numeric_columns": len(numeric_cols),
        "categorical_columns": len(categorical_cols),
        "date_columns": len(date_cols),
        "column_types": types,
        "file_size_kb": round(file_size_bytes / 1024, 1),
    }


def compute_column_stats(df):
    types = detect_column_types(df)
    stats = []
    for col in df.columns:
        col_type = types[col]
        entry = {"column": col, "type": col_type}
        if col_type == "numeric":
            series = pd.to_numeric(df[col], errors="coerce").dropna()
            if series.empty:
                entry.update({"mean": None, "median": None, "std": None, "min": None,
                              "q1": None, "q3": None, "max": None, "variance": None})
            else:
                entry.update({
                    "mean": _clean(series.mean()),
                    "median": _clean(series.median()),
                    "std": _clean(series.std()),
                    "variance": _clean(series.var()),
                    "min": _clean(series.min()),
                    "q1": _clean(series.quantile(0.25)),
                    "q3": _clean(series.quantile(0.75)),
                    "max": _clean(series.max()),
                })
        elif col_type == "categorical":
            series = df[col].dropna()
            entry["distinct_values"] = int(series.nunique())
            entry["total_entries"] = int(series.shape[0])
            top = series.value_counts().head(1)
            entry["most_frequent"] = str(top.index[0]) if not top.empty else None
        else:
            entry["distinct_values"] = int(df[col].dropna().nunique())
        stats.append(entry)
    return stats


def compute_histogram(df, column, bins=20):
    series = pd.to_numeric(df[column], errors="coerce").dropna()
    if series.empty:
        return {"bins": [], "counts": []}
    counts, edges = np.histogram(series, bins=bins)
    return {
        "bins": [round(float(e), 4) for e in edges],
        "counts": [int(c) for c in counts],
    }


def compute_boxplot(df, column):
    series = pd.to_numeric(df[column], errors="coerce").dropna()
    if series.empty:
        return {}
    q1, median, q3 = series.quantile([0.25, 0.5, 0.75])
    iqr = q3 - q1
    lower_fence = q1 - 1.5 * iqr
    upper_fence = q3 + 1.5 * iqr
    whisker_low = series[series >= lower_fence].min()
    whisker_high = series[series <= upper_fence].max()
    outliers = series[(series < lower_fence) | (series > upper_fence)].tolist()
    return {
        "min": _clean(series.min()), "q1": _clean(q1), "median": _clean(median),
        "q3": _clean(q3), "max": _clean(series.max()),
        "whisker_low": _clean(whisker_low), "whisker_high": _clean(whisker_high),
        "outliers": [round(float(o), 4) for o in outliers[:50]],
    }


def compute_category_breakdown(df, column, top_n=15):
    series = df[column].dropna()
    counts = series.value_counts().head(top_n)
    return {
        "labels": [str(i) for i in counts.index.tolist()],
        "values": [int(v) for v in counts.values.tolist()],
    }


def compute_correlation(df):
    types = detect_column_types(df)
    numeric_cols = [c for c, t in types.items() if t == "numeric"]
    if len(numeric_cols) < 2:
        return {"columns": numeric_cols, "matrix": []}
    numeric_df = df[numeric_cols].apply(pd.to_numeric, errors="coerce")
    corr = numeric_df.corr().fillna(0)
    matrix = [[round(float(v), 3) for v in row] for row in corr.values]
    return {"columns": numeric_cols, "matrix": matrix}


def dataframe_preview(df, n=10):
    preview_df = df.head(n)
    records = preview_df.where(pd.notnull(preview_df), None).to_dict(orient="records")
    cleaned = []
    for r in records:
        cleaned.append({k: _clean(v) for k, v in r.items()})
    return cleaned


def build_ai_context(df, summary, stats):
    """Compact textual context describing the dataset, for the AI insights endpoint."""
    lines = [
        f"Dataset shape: {summary['rows']} rows x {summary['columns']} columns.",
        f"Missing values: {summary['missing_values']}. Duplicate rows: {summary['duplicate_rows']}.",
        "Columns:",
    ]
    for s in stats:
        if s["type"] == "numeric":
            lines.append(
                f"- {s['column']} (numeric): mean={s.get('mean')}, median={s.get('median')}, "
                f"std={s.get('std')}, min={s.get('min')}, max={s.get('max')}"
            )
        elif s["type"] == "categorical":
            lines.append(
                f"- {s['column']} (categorical): {s.get('distinct_values')} distinct values, "
                f"most frequent = {s.get('most_frequent')}"
            )
        else:
            lines.append(f"- {s['column']} ({s['type']})")
    return "\n".join(lines)
