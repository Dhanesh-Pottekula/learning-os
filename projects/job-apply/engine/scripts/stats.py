#!/usr/bin/env python3
"""stats.py — compute verified daily application stats directly from log files.

Usage:
    python3 engine/scripts/stats.py                  # print summary to stdout
    python3 engine/scripts/stats.py --date 2026-12-08
    python3 engine/scripts/stats.py --write          # also refresh my-data/state/daily-stats-auto.md
"""
import argparse
import os
import re
from collections import defaultdict
from pathlib import Path


def resolve_data_dir() -> Path:
    if os.environ.get("JOB_APPLY_DATA"):
        return Path(os.environ["JOB_APPLY_DATA"])
    ptr = Path.home() / ".config" / "job-apply" / "data-dir"
    if ptr.is_file():
        d = ptr.read_text().strip()
        if d and Path(d).is_dir():
            return Path(d)
    return Path(__file__).resolve().parents[2] / "my-data"


LOG_RE = re.compile(r"^log-(.+?)-(\d{4}-\d{2}-\d{2})\.md$")


def count_log(path: Path) -> dict[str, int]:
    counts = {"applied": 0, "unconfirmed": 0, "skipped": 0, "needs": 0, "stuck": 0, "sent": 0}
    for line in path.read_text(errors="ignore").splitlines():
        if not line.startswith("|"):
            continue
        cols = [c.strip().lower() for c in line.strip("|").split("|")]
        if len(cols) < 5:
            continue
        # Status column is typically column 5 or 6 depending on table shape
        status_cell = ""
        for c in cols[3:7]:
            if c in ("applied", "unconfirmed", "skipped", "stuck", "sent") or c.startswith("needs"):
                status_cell = c
                break
        if status_cell == "applied":
            counts["applied"] += 1
        elif status_cell == "unconfirmed":
            counts["unconfirmed"] += 1
        elif status_cell == "skipped":
            counts["skipped"] += 1
        elif status_cell.startswith("needs"):
            counts["needs"] += 1
        elif status_cell == "stuck":
            counts["stuck"] += 1
        elif status_cell == "sent":
            counts["sent"] += 1
    return counts


def main() -> None:
    parser = argparse.ArgumentParser(description="Summarize verified job-apply logs.")
    parser.add_argument("--date", help="Filter by YYYY-MM-DD")
    parser.add_argument("--write", action="store_true", help="Write summary to state/daily-stats-auto.md")
    args = parser.parse_args()

    data_dir = resolve_data_dir()
    logs_root = data_dir / "logs"
    by_date: dict[str, dict[str, dict[str, int]]] = defaultdict(lambda: defaultdict(dict))

    for p in sorted(logs_root.rglob("log-*.md")):
        m = LOG_RE.match(p.name)
        if not m:
            continue
        plat, dt = m.group(1), m.group(2)
        if args.date and dt != args.date:
            continue
        by_date[dt][plat] = count_log(p)

    lines = ["# Daily Application Stats (Verified from Logs)", ""]
    grand_applied = 0
    grand_sent = 0
    for dt in sorted(by_date.keys(), reverse=True):
        day_applied = sum(v["applied"] for v in by_date[dt].values())
        day_sent = sum(v["sent"] for v in by_date[dt].values())
        day_skipped = sum(v["skipped"] for v in by_date[dt].values())
        day_needs = sum(v["needs"] for v in by_date[dt].values())
        grand_applied += day_applied
        grand_sent += day_sent
        lines.append(f"## {dt} — Applied: {day_applied}" + (f" (+ {day_sent} cold/messages sent)" if day_sent else "") + f" · Skipped: {day_skipped} · Needs review: {day_needs}")
        lines.append("")
        lines.append("| Platform | Applied | Sent | Skipped | Needs Review | Unconfirmed |")
        lines.append("|---|---:|---:|---:|---:|---:|")
        for plat in sorted(by_date[dt].keys()):
            c = by_date[dt][plat]
            lines.append(f"| {plat} | {c['applied']} | {c['sent']} | {c['skipped']} | {c['needs']} | {c['unconfirmed']} |")
        lines.append("")

    lines.insert(2, f"**Total verified across logs:** {grand_applied} applied" + (f", {grand_sent} cold emails/messages sent" if grand_sent else ""))
    lines.insert(3, "")
    output = "\n".join(lines) + "\n"
    print(output)

    if args.write:
        out_file = data_dir / "state" / "daily-stats-auto.md"
        out_file.write_text(output)
        print(f"Wrote {out_file}")


if __name__ == "__main__":
    main()
