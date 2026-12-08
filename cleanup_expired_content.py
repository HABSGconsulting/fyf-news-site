#!/usr/bin/env python3
"""Prune news/policy markdown files and more-reads YAML older than N days (default 90)."""
import argparse
import datetime
import os
import re

def extract_date_from_filename(fn):
    m = re.match(r"^(\d{4})(\d{2})(\d{2})", fn)
    if not m:
        return None
    try:
        return datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    except ValueError:
        return None

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo-dir", default=".")
    ap.add_argument("--days", type=int, default=90)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    cutoff = datetime.date.today() - datetime.timedelta(days=args.days)
    removed = 0
    for sub in ("content/news", "content/policy", "data/more-reads"):
        base = os.path.join(args.repo_dir, sub)
        if not os.path.isdir(base):
            continue
        for root, _, files in os.walk(base):
            for fn in files:
                if fn.startswith("_") or fn.startswith("."):
                    continue
                dt = extract_date_from_filename(fn)
                if dt and dt < cutoff:
                    full = os.path.join(root, fn)
                    if args.dry_run:
                        print("[DRY-RUN] Would remove:", os.path.relpath(full, args.repo_dir))
                    else:
                        os.remove(full)
                        print("Removed expired item:", os.path.relpath(full, args.repo_dir))
                    removed += 1
    print(f"Retention check complete (cutoff < {cutoff.isoformat()}, {args.days}d). Removed: {removed}")

if __name__ == "__main__":
    main()
